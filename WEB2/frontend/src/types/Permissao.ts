export interface Permissao {
  id: number;
  nome: string;
  descricao: string;
}
/** Perfis usados pelo próprio sistema: não podem ser renomeados nem excluídos */
export const PERFIS_DO_SISTEMA = ["ADMIN", "USER"];
