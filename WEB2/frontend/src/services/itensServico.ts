import api from "./api";
import type { ItemServico } from "../types/ItemServico";

/** Linha de item como editada no formulário da OS */
export interface LinhaItem {
  chave: string; // identificador local da linha (React key)
  id?: number; // presente quando o item já existe no back-end
  descricao: string;
  quantidade: string;
  valorUnitario: string;
}

export interface AlteracoesItens {
  novos: LinhaItem[];
  alterados: LinhaItem[];
  removidos: number[];
}

export function buscarItensDaOrdem(ordemId: number) {
  return api
    .get<ItemServico[]>("/itens-servico", { params: { ordemServicoId: ordemId } })
    .then((res) => res.data);
}

/** Uma linha conta quando tem descrição ou valor; linhas totalmente vazias são ignoradas */
export const linhaPreenchida = (l: LinhaItem) => l.descricao.trim() !== "" || l.valorUnitario !== "";

export const subtotalLinha = (l: Pick<LinhaItem, "quantidade" | "valorUnitario">) =>
  (Number(l.quantidade) || 0) * (Number(l.valorUnitario) || 0);

/** Compara as linhas do formulário com os itens originais da OS */
export function calcularAlteracoes(linhas: LinhaItem[], originais: ItemServico[]): AlteracoesItens {
  const preenchidas = linhas.filter(linhaPreenchida);
  const idsMantidos = new Set(preenchidas.filter((l) => l.id).map((l) => l.id));

  return {
    novos: preenchidas.filter((l) => !l.id),
    alterados: preenchidas.filter((l) => {
      const o = originais.find((i) => i.id === l.id);
      return (
        o !== undefined &&
        (o.descricao !== l.descricao.trim() ||
          o.quantidade !== Number(l.quantidade) ||
          Number(o.valorUnitario) !== Number(l.valorUnitario))
      );
    }),
    removidos: originais.filter((o) => !idsMantidos.has(o.id)).map((o) => o.id),
  };
}

/**
 * Aplica as alterações em sequência (excluir → atualizar → criar).
 * Sequencial de propósito: cada chamada recalcula o valorTotal da OS no back-end.
 */
export async function sincronizarItens(ordemId: number, alt: AlteracoesItens) {
  const corpo = (l: LinhaItem) => ({
    descricao: l.descricao.trim(),
    quantidade: Number(l.quantidade),
    valorUnitario: Number(l.valorUnitario),
    ordemServico: { id: ordemId },
  });
  for (const id of alt.removidos) await api.delete(`/itens-servico/${id}`);
  for (const l of alt.alterados) await api.put(`/itens-servico/${l.id}`, corpo(l));
  for (const l of alt.novos) await api.post("/itens-servico", corpo(l));
}
