import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getGhlSettings } from "@/lib/settings";
import { sanitizeAttribution, type Attribution } from "@/lib/analytics-shared";
import { enviarRespostaAutomatica, parecePublicidade } from "@/lib/lead-auto-reply";

const GHL_BASE = "https://services.leadconnectorhq.com";
const GHL_VERSION = "2021-07-28";

// Registro pro dashboard de Conversão/Confiabilidade (Fase 6) — nunca deixa
// essa gravação derrubar a resposta ao visitante; um erro aqui só vira log.
async function recordLead(params: {
  name: string;
  phone: string;
  message: string;
  propertyReference: string;
  attribution?: Attribution | null;
  ghlContactId?: string;
  status: "success" | "failed";
  errorMessage?: string;
}): Promise<boolean> {
  try {
    // Service role, não o cliente público — achado nesta fase: um pedido de
    // acesso a um imóvel Fora de Mercado nunca resolvia o property_id certo,
    // porque a RLS bloqueia leitura pública desses (de propósito), e esse
    // lookup usava o cliente público. A tag do GHL já saía certa (é a
    // referência crua, não passa por RLS), só o vínculo interno que ficava
    // "sem imóvel associado" no dashboard.
    const supabase = createAdminClient();
    // Sem propertyReference é sempre a landing estática da Leça do Balio hoje
    // (único caso que não manda esse campo) — sem isso, todo o tráfego atual
    // apareceria como "sem imóvel associado" no dashboard.
    const reference = params.propertyReference || "122481641-38";
    const { data } = await supabase.from("properties").select("id").eq("reference", reference).maybeSingle();
    const propertyId = data?.id ?? null;
    const { error: insertError } = await supabase.from("leads").insert({
      name: params.name,
      phone: params.phone,
      message: params.message || null,
      property_id: propertyId,
      source: params.propertyReference ? `site-${params.propertyReference}` : "site-leca-do-balio",
      ghl_contact_id: params.ghlContactId ?? null,
      attribution: params.attribution ?? null,
      status: params.status,
      error_message: params.errorMessage ?? null,
    });
    if (insertError) throw new Error(insertError.message);
    return true;
  } catch (err) {
    console.error("lead record error", { message: String(err), timestamp: new Date().toISOString() });
    return false;
  }
}

const FIELD_IMOVEIS_DE_INTERESSE = "WAtJLnU545LLu3YWwi4F";
const FIELD_ZONAS = "Avo84eso9QlaqwFW8IAz";

// Tenta de novo em falhas de rede ou 5xx/429 do GHL (transitórias). Erros 4xx
// (ex.: payload inválido) não se resolvem repetindo, então retorna na hora.
async function fetchWithRetry(url: string, options: RequestInit, retries = 1): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, options);
      if (res.ok || attempt >= retries || (res.status >= 400 && res.status < 500)) {
        return res;
      }
    } catch (err) {
      if (attempt >= retries) throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
  }
}

// Trava de segurança para o número do Rui: numa rajada de pedidos, deixa de responder sozinho.
async function dentroDoLimite(): Promise<boolean> {
  const { count } = await createAdminClient()
    .from("leads")
    .select("id", { count: "exact", head: true })
    .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
  return (count ?? 0) <= 10;
}

export async function POST(req: Request) {
  const ghl = await getGhlSettings();

  if (!ghl) {
    return NextResponse.json({ error: "GHL not configured" }, { status: 500 });
  }
  const { apiToken: token, locationId, webhookUrl } = ghl;

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const typedMessage = typeof body?.message === "string" ? body.message.trim() : "";
  const rawEmail = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) && rawEmail.length <= 254 ? rawEmail : "";
  // O e-mail vai também dentro da mensagem: assim aparece na nota do contacto, no aviso que o Rui
  // recebe e na lista de leads do site (nenhum dos três tem campo próprio para ele).
  const message = [typedMessage, email && `E-mail: ${email}`].filter(Boolean).join("\n");
  const propertyReference = typeof body?.propertyReference === "string" ? body.propertyReference.trim() : "";
  const propertyTitle = typeof body?.propertyTitle === "string" ? body.propertyTitle.trim() : "";
  const zone = typeof body?.zone === "string" ? body.zone.trim() : "";
  const attribution = sanitizeAttribution(body?.attribution);
  const honeypot = typeof body?.referencia_interna === "string" ? body.referencia_interna.trim() : "";

  if (!name || !phone) {
    return NextResponse.json({ error: "name and phone are required" }, { status: 400 });
  }

  // Sem propertyReference (a landing da Leça do Balio hoje não manda esses
  // campos), cai no comportamento de sempre — não muda nada em produção.
  const tag = propertyReference ? `site-${propertyReference}` : "site-leca-do-balio";
  const interestLabel = propertyReference
    ? `${propertyTitle || "Imóvel"} | ${propertyReference}`
    : "Moradia T5 | Leça do Balio | Matosinhos | 122481641-38";
  // "Grande Porto" só faz sentido como default pra Leça do Balio (Matosinhos
  // é mesmo Grande Porto) — landings genéricas sem zona própria (Contacto,
  // Vender) não podem herdar esse valor, senão a Zona do lead sai errada
  // pra quem nem é da região do Porto. Vazio nesses casos, não um chute.
  const zoneValue = zone || (propertyReference ? "" : "Grande Porto");
  const source = propertyTitle ? `Site - ${propertyTitle}` : "Site - Landing Leça do Balio";

  const [firstName, ...rest] = name.split(" ");
  const lastName = rest.join(" ") || undefined;

  const headers = {
    Authorization: `Bearer ${token}`,
    Version: GHL_VERSION,
    "Content-Type": "application/json",
  };

  try {
    // "upsert" em vez de criar: se o telefone já existe como contacto (ex.: o
    // mesmo lead preenchendo de novo), atualiza em vez de rejeitar como
    // duplicado — a criação simples falha com 400 nesse caso.
    const contactRes = await fetchWithRetry(`${GHL_BASE}/contacts/upsert`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        locationId,
        firstName,
        lastName,
        phone,
        ...(email && { email }),
        tags: [tag],
        source,
        customFields: [
          { id: FIELD_IMOVEIS_DE_INTERESSE, field_value: [interestLabel] },
          { id: FIELD_ZONAS, field_value: zoneValue },
        ],
      }),
    });

    const contactData = await contactRes.json().catch(() => null);

    if (!contactRes.ok) {
      console.error("GHL contact error", {
        status: contactRes.status,
        body: contactData,
        timestamp: new Date().toISOString(),
      });
      const saved = await recordLead({
        name,
        phone,
        message,
        propertyReference,
        attribution,
        status: "failed",
        errorMessage: `GHL ${contactRes.status}: ${JSON.stringify(contactData).slice(0, 300)}`,
      });
      // GHL fora do ar (ex.: conta inativa) mas o lead ficou guardado no nosso
      // banco: o visitante não deve ver erro — o contacto fica na lista de
      // leads com falha para ser reenviado ao GHL depois.
      if (saved) return NextResponse.json({ ok: true, queued: true });
      return NextResponse.json({ error: "ghl_contact_failed" }, { status: 502 });
    }

    const contactId = contactData?.contact?.id;

    if (contactId && message) {
      await fetchWithRetry(`${GHL_BASE}/contacts/${contactId}/notes`, {
        method: "POST",
        headers,
        body: JSON.stringify({ body: `Mensagem do formulário (${propertyTitle || "Leça do Balio"}): ${message}` }),
      }).catch((err) => console.error("GHL note error", { message: String(err), timestamp: new Date().toISOString() }));
    }

    // Fase 25 — aviso por e-mail pro Rui, via um workflow separado (gatilho
    // "Webhook recebido"), não pelo "Contato Criado" genérico — esse disparava
    // pra qualquer contacto da conta inteira (93% dos mais recentes não eram
    // do site), estourando o saldo de envio à toa. Nunca deixa uma falha aqui
    // derrubar a resposta ao visitante — é só um aviso a mais, o lead já está
    // salvo no GHL de qualquer jeito.
    if (webhookUrl) {
      const linkContacto = contactId ? `https://app.agenzi.com.br/v2/location/${locationId}/contacts/detail/${contactId}` : "";
      // Awaited de propósito — um fetch solto, sem await, corre o risco de a
      // função serverless encerrar antes dele completar assim que a resposta
      // é devolvida ao visitante (mesmo motivo pelo qual a nota acima também
      // é esperada).
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: name,
          telefone: phone,
          imovel_de_interesse: interestLabel,
          zona: zoneValue,
          mensagem: message,
          link_contacto: linkContacto,
        }),
      }).catch((err) => console.error("GHL webhook notification error", { message: String(err), timestamp: new Date().toISOString() }));
    }

    await recordLead({ name, phone, message, propertyReference, attribution, ghlContactId: contactId, status: "success" });

    // Resposta imediata ao lead pelo WhatsApp do Rui. Publicidade de robô fica registada como os outros,
    // só não recebe mensagem (o aviso no grupo diz que parece spam).
    if (contactId && !parecePublicidade({ name, phone, message: typedMessage, honeypot }) && (await dentroDoLimite())) {
      await enviarRespostaAutomatica({ token, locationId, contactId, name, tag });
    }
    return NextResponse.json({ ok: true, contactId });
  } catch (err) {
    console.error("GHL request error", {
      message: err instanceof Error ? err.message : String(err),
      timestamp: new Date().toISOString(),
    });
    const saved = await recordLead({
      name,
      phone,
      message,
      propertyReference,
      attribution,
      status: "failed",
      errorMessage: err instanceof Error ? err.message : String(err),
    });
    if (saved) return NextResponse.json({ ok: true, queued: true });
    return NextResponse.json({ error: "unexpected_error" }, { status: 500 });
  }
}
