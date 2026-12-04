const moedaBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 360 → "R$ 360,00" */
export function formatarMoeda(valor: number | null | undefined): string {
  return moedaBRL.format(Number(valor ?? 0));
}

/** "2026-12-04" → "04/12/2026" (sem passar por Date, para não sofrer com fuso horário) */
export function formatarData(data: string | null | undefined): string {
  if (!data) return "-";
  const [ano, mes, dia] = data.split("T")[0].split("-");
  return `${dia}/${mes}/${ano}`;
}

/** Data de hoje no formato aceito por <input type="date"> ("aaaa-mm-dd") */
export function hojeISO(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}
