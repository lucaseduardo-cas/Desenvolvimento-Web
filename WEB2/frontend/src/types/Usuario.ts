import type { Permissao } from "./Permissao";

export const CARGOS = ["Gerente", "Mecânico Geral", "Eletricista", "Lanterneiro", "Atendente"] as const;

export interface Usuario {
  id: number;
  nome: string;
  username: string;
  email: string;
  cargo: string;
  permissoes?: Permissao[];
}

/** Versão resumida (GET /usuarios/equipe), usada para escolher o mecânico da OS */
export interface MembroEquipe {
  id: number;
  nome: string;
  cargo: string;
}
