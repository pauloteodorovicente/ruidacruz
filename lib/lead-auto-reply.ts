// Primeira resposta automática por WhatsApp (número do Rui, via CRM) a quem preenche um formulário do site.
import { isValidPhoneNumber } from "libphonenumber-js";

const GHL_BASE = "https://services.leadconnectorhq.com";
const GHL_VERSION = "2021-04-15";
const SEM_REPETIR_MS = 24 * 60 * 60 * 1000;

// A landing de Leça já tem mensagem própria num workflow do CRM — mandar daqui também duplicaria.
const TAGS_COM_MENSAGEM_PROPRIA = new Set(["site-leca-do-balio"]);

// Links que um interessado verdadeiro cola na mensagem (o anúncio que viu).
const DOMINIOS_DE_IMOVEIS = /^(?:[a-z0-9-]+\.)*(?:ruidacruzconsultor\.com|remax\.pt|idealista\.(?:pt|com)|imovirtual\.com|sapo\.pt)$/i;
const LINK = /(?:https?:\/\/)?(?:www\.)?((?:[a-z0-9-]+\.)+(?:com|net|org|io|ru|xyz|info|biz|online|site|shop|top|pt))\b/gi;

export function parecePublicidade(input: { name: string; phone: string; message: string; honeypot: string }): string | null {
  if (input.honeypot) return "campo-armadilha preenchido";
  if (!isValidPhoneNumber(input.phone)) return "telefone inválido";
  if (input.name.length > 80 || new RegExp(LINK.source, "i").test(input.name)) return "nome com link";
  const semEmails = input.message.replace(/[\w.+-]+@[\w.-]+/g, "");
  if ([...semEmails.matchAll(LINK)].some((m) => !DOMINIOS_DE_IMOVEIS.test(m[1]))) return "mensagem com link";
  return null;
}

export function textoDaResposta(name: string): string {
  const primeiro = name.trim().split(/\s+/)[0] ?? "";
  // Só usa o nome se parecer um nome; e arruma quando vem todo em maiúsculas ou minúsculas.
  const valido = /^\p{L}[\p{L}'’-]{1,19}$/u.test(primeiro);
  const arrumado =
    primeiro === primeiro.toUpperCase() || primeiro === primeiro.toLowerCase()
      ? primeiro.charAt(0).toUpperCase() + primeiro.slice(1).toLowerCase()
      : primeiro;
  const saudacao = valido ? `Olá ${arrumado}` : "Olá";
  return `${saudacao}, aqui é o Rui da Cruz. Recebi o seu contacto através do meu site e respondo-lhe muito em breve. Se preferir, diga-me qual a melhor hora para lhe ligar`;
}

// Nunca lança: o lead já está guardado, uma falha aqui só vira log.
export async function enviarRespostaAutomatica(params: {
  token: string;
  locationId: string;
  contactId: string;
  name: string;
  tag: string;
}): Promise<"enviada" | "ignorada" | "falhou"> {
  const { token, locationId, contactId, name, tag } = params;
  if (TAGS_COM_MENSAGEM_PROPRIA.has(tag)) return "ignorada";
  const headers = { Authorization: `Bearer ${token}`, Version: GHL_VERSION, "Content-Type": "application/json" };
  const pedir = async (url: string, init?: RequestInit) => {
    const res = await fetch(url, { ...init, headers, signal: AbortSignal.timeout(8000), cache: "no-store" });
    if (!res.ok) throw new Error(`GHL ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return res.json();
  };

  try {
    // Se já houve conversa nas últimas 24 h, não se mete uma resposta automática pelo meio.
    const busca = await pedir(`${GHL_BASE}/conversations/search?locationId=${locationId}&contactId=${contactId}`);
    for (const conversa of busca.conversations ?? []) {
      const dados = await pedir(`${GHL_BASE}/conversations/${conversa.id}/messages?limit=30`);
      const recente = (dados.messages?.messages ?? []).some(
        (m: { messageType?: string; dateAdded: string }) =>
          m.messageType !== "TYPE_EMAIL" &&
          !m.messageType?.startsWith("TYPE_ACTIVITY") &&
          Date.now() - Date.parse(m.dateAdded) < SEM_REPETIR_MS,
      );
      if (recente) return "ignorada";
    }

    await pedir(`${GHL_BASE}/conversations/messages`, {
      method: "POST",
      body: JSON.stringify({ type: "SMS", contactId, message: textoDaResposta(name) }),
    });
    return "enviada";
  } catch (err) {
    console.error("auto reply error", { message: String(err), timestamp: new Date().toISOString() });
    return "falhou";
  }
}
