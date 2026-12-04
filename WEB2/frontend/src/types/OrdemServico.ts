import type { Carro } from "./Carro";
import type { MembroEquipe } from "./Usuario";

export type StatusOS = "ABERTA" | "EM_ANDAMENTO" | "CONCLUIDA";

export const STATUS_OS: { valor: StatusOS; rotulo: string }[] = [
  { valor: "ABERTA", rotulo: "Aberta" },
  { valor: "EM_ANDAMENTO", rotulo: "Em andamento" },
  { valor: "CONCLUIDA", rotulo: "Concluída" },
];

export interface OrdemServico {
  id: number;
  dataAbertura: string; // "aaaa-mm-dd"
  descricaoProblema: string;
  status: StatusOS;
  valorTotal: number;
  carro: Carro;
  mecanico: MembroEquipe | null;
}
