import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { mensagemDeErro } from "../services/api";
import type { ItemServico } from "../types/ItemServico";
import type { OrdemServico } from "../types/OrdemServico";
import ItemServicoForm from "../components/ItemServicoForm";
import ConfirmModal from "../components/ConfirmModal";
import StatusBadge from "../components/StatusBadge";
import Botao from "../components/Botao";
import { formatarData, formatarMoeda } from "../utils/formato";

export default function ItensServicoPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const ordemFiltro = searchParams.get("ordem") ? Number(searchParams.get("ordem")) : null;

  const [itens, setItens] = useState<ItemServico[]>([]);
  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [editando, setEditando] = useState<ItemServico | null>(null);
  const [excluindo, setExcluindo] = useState<ItemServico | null>(null);
  const [aviso, setAviso] = useState("");

  const ordemSelecionada = ordens.find((o) => o.id === ordemFiltro) ?? null;

  // Recarrega itens e OS (o valorTotal da OS muda a cada item salvo/excluído)
  const carregar = useCallback(() => {
    api
      .get<ItemServico[]>("/itens-servico", {
        params: ordemFiltro ? { ordemServicoId: ordemFiltro } : {},
      })
      .then((res) => setItens(res.data));
    api.get<OrdemServico[]>("/ordens-servico").then((res) => setOrdens(res.data));
  }, [ordemFiltro]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function filtrar(valor: string) {
    setSearchParams(valor ? { ordem: valor } : {});
  }

  async function confirmarExclusao() {
    if (!excluindo) return;
    try {
      await api.delete(`/itens-servico/${excluindo.id}`);
      if (editando?.id === excluindo.id) setEditando(null);
      carregar();
    } catch (e) {
      setAviso(mensagemDeErro(e, "Não foi possível excluir o item."));
    } finally {
      setExcluindo(null);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Peças / Serviços</h1>

      {aviso && <div className="mb-4 rounded-md bg-red-100 px-4 py-2 text-red-800">{aviso}</div>}

      {/* Filtro por OS + total atualizado */}
      <div className="mb-6 flex flex-col gap-4 rounded-lg bg-white p-4 shadow md:flex-row md:items-center md:justify-between">
        <div className="md:w-1/2">
          <label className="mb-1 block text-sm font-medium text-gray-700">Filtrar por ordem de serviço</label>
          <select
            className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
            value={ordemFiltro ?? ""}
            onChange={(e) => filtrar(e.target.value)}
          >
            <option value="">Todas as ordens</option>
            {ordens.map((o) => (
              <option key={o.id} value={o.id}>
                OS #{o.id} - {o.carro.modelo} ({o.carro.placa})
              </option>
            ))}
          </select>
        </div>

        {ordemSelecionada && (
          <div className="text-right">
            <div className="mb-1 flex items-center justify-end gap-2">
              <StatusBadge status={ordemSelecionada.status} />
              <span className="text-sm text-gray-500">
                aberta em {formatarData(ordemSelecionada.dataAbertura)}
              </span>
            </div>
            <p className="text-sm text-gray-600">Total da OS #{ordemSelecionada.id}</p>
            <p className="text-2xl font-bold text-green-700">{formatarMoeda(ordemSelecionada.valorTotal)}</p>
          </div>
        )}
      </div>

      {ordens.length === 0 ? (
        <p className="mb-6 rounded-lg bg-white p-4 text-gray-600 shadow">
          Abra uma ordem de serviço antes de lançar peças ou serviços.
        </p>
      ) : (
        <ItemServicoForm
          key={`${editando?.id ?? "novo"}-${ordemFiltro ?? "todas"}`}
          ordens={ordens}
          ordemPadraoId={ordemFiltro}
          itemEditando={editando}
          onSalvo={() => {
            carregar();
            setEditando(null);
          }}
          onCancelar={() => setEditando(null)}
        />
      )}

      {itens.length === 0 ? (
        <p className="text-gray-500">Nenhum item lançado{ordemFiltro ? " nesta ordem de serviço" : ""}.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                {!ordemFiltro && <th className="px-4 py-3">OS</th>}
                <th className="px-4 py-3">Descrição</th>
                <th className="px-4 py-3 text-right">Qtd.</th>
                <th className="px-4 py-3 text-right">Valor unit.</th>
                <th className="px-4 py-3 text-right">Subtotal</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {itens.map((item) => (
                <tr key={item.id}>
                  {!ordemFiltro && (
                    <td className="px-4 py-3">
                      <button
                        className="cursor-pointer font-medium text-blue-600 hover:underline"
                        onClick={() => filtrar(String(item.ordemServico.id))}
                      >
                        #{item.ordemServico.id}
                      </button>
                    </td>
                  )}
                  <td className="px-4 py-3 text-gray-800">{item.descricao}</td>
                  <td className="px-4 py-3 text-right">{item.quantidade}</td>
                  <td className="px-4 py-3 text-right">{formatarMoeda(item.valorUnitario)}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatarMoeda(item.quantidade * item.valorUnitario)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Botao variante="neutro" onClick={() => setEditando(item)}>Editar</Botao>
                      <Botao variante="perigo" onClick={() => setExcluindo(item)}>Excluir</Botao>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        aberto={excluindo !== null}
        titulo="Excluir item"
        mensagem={`Deseja excluir "${excluindo?.descricao}"? O total da ordem de serviço será recalculado.`}
        textoConfirmar="Excluir"
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  );
}
