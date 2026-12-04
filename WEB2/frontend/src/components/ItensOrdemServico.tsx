import { type FormEvent, useCallback, useEffect, useState } from "react";
import api, { mensagemDeErro } from "../services/api";
import type { ItemServico } from "../types/ItemServico";
import type { OrdemServico } from "../types/OrdemServico";
import type { PedidoConfirmacao } from "../hooks/useConfirmacao";
import { formatarMoeda } from "../utils/formato";
import Botao from "./Botao";

const campo =
  "w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none";

interface Linha {
  descricao: string;
  quantidade: string;
  valorUnitario: string;
}
const linhaVazia: Linha = { descricao: "", quantidade: "1", valorUnitario: "" };

interface ItensOrdemServicoProps {
  ordem: OrdemServico;
  pedirConfirmacao: (pedido: PedidoConfirmacao) => void;
  /** Avisa a página para recarregar a OS (valorTotal recalculado no back-end) */
  onAlterado: (mensagem: string) => void;
  onErro: (mensagem: string) => void;
}

/** Painel expansível dentro do card da OS: adiciona, edita e exclui itens linha a linha */
export default function ItensOrdemServico({ ordem, pedirConfirmacao, onAlterado, onErro }: ItensOrdemServicoProps) {
  const [itens, setItens] = useState<ItemServico[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [nova, setNova] = useState<Linha>(linhaVazia);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [edicao, setEdicao] = useState<Linha>(linhaVazia);

  const carregar = useCallback(() => {
    return api
      .get<ItemServico[]>("/itens-servico", { params: { ordemServicoId: ordem.id } })
      .then((res) => setItens(res.data))
      .finally(() => setCarregando(false));
  }, [ordem.id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const paraEnvio = (l: Linha) => ({
    descricao: l.descricao,
    quantidade: Number(l.quantidade),
    valorUnitario: Number(l.valorUnitario),
    ordemServico: { id: ordem.id },
  });

  async function adicionar(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post("/itens-servico", paraEnvio(nova));
      await carregar();
      onAlterado(`"${nova.descricao}" adicionado à OS #${ordem.id}.`);
      setNova(linhaVazia);
    } catch (err) {
      onErro(mensagemDeErro(err, "Não foi possível adicionar o item."));
    }
  }

  function iniciarEdicao(item: ItemServico) {
    setEditandoId(item.id);
    setEdicao({
      descricao: item.descricao,
      quantidade: String(item.quantidade),
      valorUnitario: String(item.valorUnitario),
    });
  }

  function salvarEdicao(e: FormEvent, item: ItemServico) {
    e.preventDefault();
    const dados = edicao;
    pedirConfirmacao({
      titulo: "Salvar alterações do item",
      mensagem: `Confirmar as alterações em "${item.descricao}"? O total da OS será recalculado.`,
      textoConfirmar: "Salvar",
      variante: "primario",
      acao: async () => {
        try {
          await api.put(`/itens-servico/${item.id}`, paraEnvio(dados));
          setEditandoId(null);
          await carregar();
          onAlterado(`Item "${dados.descricao}" atualizado.`);
        } catch (err) {
          onErro(mensagemDeErro(err, "Não foi possível salvar o item."));
        }
      },
    });
  }

  function excluir(item: ItemServico) {
    pedirConfirmacao({
      titulo: "Excluir item",
      mensagem: `Deseja excluir "${item.descricao}" da OS #${ordem.id}? O total será recalculado.`,
      textoConfirmar: "Excluir",
      acao: async () => {
        try {
          await api.delete(`/itens-servico/${item.id}`);
          if (editandoId === item.id) setEditandoId(null);
          await carregar();
          onAlterado(`Item "${item.descricao}" excluído.`);
        } catch (err) {
          onErro(mensagemDeErro(err, "Não foi possível excluir o item."));
        }
      },
    });
  }

  const subtotal = (l: { quantidade: number | string; valorUnitario: number | string }) =>
    (Number(l.quantidade) || 0) * (Number(l.valorUnitario) || 0);

  const cabecalho = "hidden text-xs font-semibold uppercase text-gray-500 md:grid md:grid-cols-12 md:gap-2 md:px-2";
  const grade = "grid grid-cols-2 gap-2 md:grid-cols-12 md:items-center";

  return (
    <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-3" aria-label={`Itens da OS #${ordem.id}`}>
      <h3 className="mb-2 text-sm font-semibold text-gray-700">Peças e serviços da OS #{ordem.id}</h3>

      <div className={cabecalho}>
        <span className="md:col-span-5">Descrição</span>
        <span className="md:col-span-1 text-right">Qtd.</span>
        <span className="md:col-span-2 text-right">Valor unit.</span>
        <span className="md:col-span-2 text-right">Subtotal</span>
        <span className="md:col-span-2"></span>
      </div>

      {carregando ? (
        <p className="p-2 text-sm text-gray-500">Carregando itens...</p>
      ) : itens.length === 0 ? (
        <p className="p-2 text-sm text-gray-500">Nenhum item lançado nesta OS.</p>
      ) : (
        <ul className="divide-y divide-gray-200">
          {itens.map((item) =>
            editandoId === item.id ? (
              <li key={item.id} className="py-2" data-item={item.descricao}>
                <form onSubmit={(e) => salvarEdicao(e, item)} className={`${grade} rounded-md bg-blue-50 p-2`}>
                  <input
                    className={`${campo} col-span-2 md:col-span-5`}
                    value={edicao.descricao}
                    onChange={(e) => setEdicao({ ...edicao, descricao: e.target.value })}
                    aria-label="Descrição do item"
                    required
                  />
                  <input
                    className={`${campo} md:col-span-1 md:text-right`}
                    type="number"
                    min={1}
                    value={edicao.quantidade}
                    onChange={(e) => setEdicao({ ...edicao, quantidade: e.target.value })}
                    aria-label="Quantidade"
                    required
                  />
                  <input
                    className={`${campo} md:col-span-2 md:text-right`}
                    type="number"
                    min={0}
                    step="0.01"
                    value={edicao.valorUnitario}
                    onChange={(e) => setEdicao({ ...edicao, valorUnitario: e.target.value })}
                    aria-label="Valor unitário"
                    required
                  />
                  <span className="text-sm font-medium md:col-span-2 md:text-right">{formatarMoeda(subtotal(edicao))}</span>
                  <span className="flex gap-1 md:col-span-2 md:justify-end">
                    <Botao type="submit">Salvar</Botao>
                    <Botao type="button" variante="neutro" onClick={() => setEditandoId(null)}>Cancelar</Botao>
                  </span>
                </form>
              </li>
            ) : (
              <li key={item.id} className={`${grade} px-2 py-2`} data-item={item.descricao}>
                <span className="col-span-2 text-sm text-gray-800 md:col-span-5">{item.descricao}</span>
                <span className="text-sm text-gray-600 md:col-span-1 md:text-right">
                  <span className="md:hidden">Qtd.: </span>{item.quantidade}
                </span>
                <span className="text-right text-sm text-gray-600 md:col-span-2">{formatarMoeda(item.valorUnitario)}</span>
                <span className="text-sm font-semibold md:col-span-2 md:text-right">
                  <span className="font-normal text-gray-500 md:hidden">Subtotal: </span>
                  {formatarMoeda(subtotal(item))}
                </span>
                <span className="flex justify-end gap-1 md:col-span-2">
                  <Botao variante="neutro" onClick={() => iniciarEdicao(item)}>Editar</Botao>
                  <Botao variante="perigo" onClick={() => excluir(item)}>Excluir</Botao>
                </span>
              </li>
            )
          )}
        </ul>
      )}

      {/* Nova linha */}
      <form onSubmit={adicionar} className={`${grade} mt-2 border-t border-gray-200 pt-3`} aria-label="Adicionar item">
        <input
          className={`${campo} col-span-2 md:col-span-5`}
          value={nova.descricao}
          onChange={(e) => setNova({ ...nova, descricao: e.target.value })}
          placeholder="Nova peça ou serviço"
          required
        />
        <input
          className={`${campo} md:col-span-1 md:text-right`}
          type="number"
          min={1}
          value={nova.quantidade}
          onChange={(e) => setNova({ ...nova, quantidade: e.target.value })}
          aria-label="Quantidade do novo item"
          required
        />
        <input
          className={`${campo} md:col-span-2 md:text-right`}
          type="number"
          min={0}
          step="0.01"
          value={nova.valorUnitario}
          onChange={(e) => setNova({ ...nova, valorUnitario: e.target.value })}
          placeholder="Valor unit."
          aria-label="Valor unitário do novo item"
          required
        />
        <span className="text-sm text-gray-500 md:col-span-2 md:text-right">{formatarMoeda(subtotal(nova))}</span>
        <span className="col-span-2 flex justify-end md:col-span-2">
          <Botao type="submit" variante="sucesso">+ Adicionar</Botao>
        </span>
      </form>

      <p className="mt-3 text-right text-sm text-gray-600">
        Total da OS: <strong className="text-lg text-green-700">{formatarMoeda(ordem.valorTotal)}</strong>
      </p>
    </div>
  );
}
