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

/** "52998224725" → "529.982.247-25" */
export function formatarCpf(cpf: string | null | undefined): string {
  const d = (cpf ?? "").replace(/\D/g, "");
  return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4") : cpf ?? "";
}

/** Máscara de digitação: aplica pontos e traço conforme o usuário digita */
export function mascararCpf(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

/**
 * Máscara de telefone brasileiro, ao digitar e ao exibir:
 * 11 dígitos → "(00) 00000-0000" (celular) | 10 dígitos → "(00) 0000-0000" (fixo)
 */
export function mascararTelefone(valor: string | null | undefined): string {
  const d = (valor ?? "").replace(/\D/g, "").slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
