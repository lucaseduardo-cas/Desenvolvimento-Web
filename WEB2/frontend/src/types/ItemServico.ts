import type { OrdemServico } from "./OrdemServico";

export interface ItemServico {
  id: number;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  ordemServico: OrdemServico;
}
