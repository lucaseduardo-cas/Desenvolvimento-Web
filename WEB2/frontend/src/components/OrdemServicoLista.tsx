import type { OrdemServico } from "../types/OrdemServico";
import OrdemServicoCard, { type OrdemServicoCardProps } from "./OrdemServicoCard";

type AcoesCard = Omit<OrdemServicoCardProps, "os" | "emEdicao" | "itensAbertos">;

interface OrdemServicoListaProps extends AcoesCard {
  ordens: OrdemServico[];
  idEmEdicao: number | null;
  idItensAbertos: number | null;
}

/** Listagem de ordens de serviço em cards */
export default function OrdemServicoLista({ ordens, idEmEdicao, idItensAbertos, ...acoes }: OrdemServicoListaProps) {
  if (ordens.length === 0) return <p className="text-gray-500">Nenhuma ordem de serviço encontrada.</p>;
  return (
    <div className="space-y-4">
      {ordens.map((os) => (
        <OrdemServicoCard
          key={os.id}
          os={os}
          emEdicao={idEmEdicao === os.id}
          itensAbertos={idItensAbertos === os.id}
          {...acoes}
        />
      ))}
    </div>
  );
}
