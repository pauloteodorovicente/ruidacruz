// Campo-armadilha: fica fora do ecrã, por isso só um robô o preenche (ver lib/lead-auto-reply.ts).
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Não preencher
        <input type="text" name="referencia_interna" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
