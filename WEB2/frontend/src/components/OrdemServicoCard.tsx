import type { OrdemServico } from "../types/OrdemServico";
import type { PedidoConfirmacao } from "../hooks/useConfirmacao";
import { formatarCpf, formatarData, formatarMoeda } from "../utils/formato";
import Botao from "./Botao";
import ItensOrdemServico from "./ItensOrdemServico";
import StatusBadge from "./StatusBadge";

export interface OrdemServicoCardProps {
  os: OrdemServico;
  emEdicao: boolean; // a OS está aberta no formulário de edição
  itensAbertos: boolean;
  versaoItens: number; // muda para o painel recarregar os itens
  onAlternarItens: (os: OrdemServico) => void;
  onEditar: (os: OrdemServico) => void;
  onExcluir: (os: OrdemServico) => void;
  pedirConfirmacao: (pedido: PedidoConfirmacao) => void;
  onItensAlterados: (mensagem: string) => void;
  onErro: (mensagem: string) => void;
}

/** Item da listagem de OS: cliente, veículo, mecânico, status, total e painel de itens */
export default function OrdemServicoCard({
  os,
  emEdicao,
  itensAbertos,
  versaoItens,
  onAlternarItens,
  onEditar,
  onExcluir,
  pedirConfirmacao,
  onItensAlterados,
  onErro,
}: OrdemServicoCardProps) {
  return (
    <article className="rounded-lg bg-white p-4 shadow" aria-label={`OS #${os.id}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-800">OS #{os.id}</h2>
          <StatusBadge status={os.status} />
          <span className="text-sm text-gray-500">aberta em {formatarData(os.dataAbertura)}</span>
        </div>
        <span className="text-2xl font-bold text-green-700">{formatarMoeda(os.valorTotal)}</span>
      </div>

      <dl className="mb-3 grid gap-3 text-sm md:grid-cols-3">
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Cliente</dt>
          <dd className="text-gray-800">{os.carro.cliente.nome}</dd>
          <dd className="text-gray-500">CPF {formatarCpf(os.carro.cliente.cpf)}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Veículo</dt>
          <dd className="text-gray-800">{os.carro.marca} {os.carro.modelo} ({os.carro.ano})</dd>
          <dd className="font-mono text-gray-500">{os.carro.placa}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase text-gray-500">Mecânico responsável</dt>
          <dd className="text-gray-800">{os.mecanico?.nome ?? "Não atribuído"}</dd>
          {os.mecanico && <dd className="text-gray-500">{os.mecanico.cargo}</dd>}
        </div>
      </dl>

      <p className="mb-3 rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-700">
        <span className="font-semibold">Problema: </span>{os.descricaoProblema}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {emEdicao ? (
          <span className="rounded-md bg-amber-50 px-3 py-1.5 text-sm text-amber-800">
            Itens em edição no formulário acima
          </span>
        ) : (
          <Botao onClick={() => onAlternarItens(os)} aria-expanded={itensAbertos}>
            {itensAbertos ? "Fechar Itens / Peças" : "Gerenciar Itens / Peças"}
          </Botao>
        )}
        <Botao variante="neutro" onClick={() => onEditar(os)}>Editar</Botao>
        <Botao variante="perigo" onClick={() => onExcluir(os)}>Excluir</Botao>
      </div>

      {itensAbertos && !emEdicao && (
        <ItensOrdemServico
          key={versaoItens}
          ordem={os}
          pedirConfirmacao={pedirConfirmacao}
          onAlterado={onItensAlterados}
          onErro={onErro}
        />
      )}
    </article>
  );
}
