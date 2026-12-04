import { type FormEvent, useState } from "react";
import api, { mensagemDeErro } from "../services/api";
import type { ItemServico } from "../types/ItemServico";
import type { OrdemServico } from "../types/OrdemServico";
import { formatarMoeda } from "../utils/formato";
import Botao from "./Botao";

const campo =
  "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none";
const rotulo = "mb-1 block text-sm font-medium text-gray-700";

interface ItemServicoFormProps {
  ordens: OrdemServico[];
  ordemPadraoId?: number | null; // OS pré-selecionada (filtro da página)
  itemEditando?: ItemServico | null;
  onSalvo: () => void;
  onCancelar?: () => void;
}

export default function ItemServicoForm({
  ordens,
  ordemPadraoId,
  itemEditando,
  onSalvo,
  onCancelar,
}: ItemServicoFormProps) {
  const [ordemId, setOrdemId] = useState(
    String(itemEditando?.ordemServico.id ?? ordemPadraoId ?? "")
  );
  const [descricao, setDescricao] = useState(itemEditando?.descricao ?? "");
  const [quantidade, setQuantidade] = useState(String(itemEditando?.quantidade ?? 1));
  const [valorUnitario, setValorUnitario] = useState(
    itemEditando ? String(itemEditando.valorUnitario) : ""
  );
  const [erro, setErro] = useState("");

  const subtotal = (Number(quantidade) || 0) * (Number(valorUnitario) || 0);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErro("");
    const dados = {
      descricao,
      quantidade: Number(quantidade),
      valorUnitario: Number(valorUnitario),
      ordemServico: { id: Number(ordemId) },
    };

    try {
      if (itemEditando) {
        await api.put(`/itens-servico/${itemEditando.id}`, dados);
      } else {
        await api.post("/itens-servico", dados);
        setDescricao("");
        setQuantidade("1");
        setValorUnitario("");
      }
      onSalvo();
    } catch (e) {
      setErro(mensagemDeErro(e, "Não foi possível salvar o item."));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 font-semibold text-gray-800">
        {itemEditando ? `Editando item #${itemEditando.id}` : "Adicionar peça / serviço"}
      </h2>

      <div className="grid gap-3 md:grid-cols-6">
        <div className="md:col-span-2">
          <label className={rotulo}>Ordem de serviço</label>
          <select className={campo} value={ordemId} onChange={(e) => setOrdemId(e.target.value)} required>
            <option value="">Selecione...</option>
            {ordens.map((o) => (
              <option key={o.id} value={o.id}>
                OS #{o.id} - {o.carro.modelo} ({o.carro.placa})
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className={rotulo}>Descrição</label>
          <input
            className={campo}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex.: Pastilha de freio"
            required
          />
        </div>
        <div>
          <label className={rotulo}>Quantidade</label>
          <input
            type="number"
            min={1}
            className={campo}
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={rotulo}>Valor unitário (R$)</label>
          <input
            type="number"
            min={0}
            step="0.01"
            className={campo}
            value={valorUnitario}
            onChange={(e) => setValorUnitario(e.target.value)}
            placeholder="0,00"
            required
          />
        </div>
      </div>

      {erro && <p className="mt-3 rounded-md bg-red-100 px-3 py-2 text-sm text-red-800">{erro}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Botao type="submit">{itemEditando ? "Salvar alterações" : "Adicionar item"}</Botao>
        {itemEditando && (
          <Botao type="button" variante="neutro" onClick={onCancelar}>Cancelar</Botao>
        )}
        <span className="ml-auto text-sm text-gray-600">
          Subtotal: <strong>{formatarMoeda(subtotal)}</strong>
        </span>
      </div>
    </form>
  );
}
