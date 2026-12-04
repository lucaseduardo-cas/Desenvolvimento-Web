import { type FormEvent, useState } from "react";
import api, { mensagemDeErro } from "../services/api";
import type { Carro } from "../types/Carro";
import { STATUS_OS, type OrdemServico, type StatusOS } from "../types/OrdemServico";
import { hojeISO } from "../utils/formato";
import Botao from "./Botao";

const campo =
  "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none";
const rotulo = "mb-1 block text-sm font-medium text-gray-700";

interface OrdemServicoFormProps {
  carros: Carro[];
  ordemEditando?: OrdemServico | null;
  onSalva: () => void;
  onCancelar?: () => void;
}

export default function OrdemServicoForm({ carros, ordemEditando, onSalva, onCancelar }: OrdemServicoFormProps) {
  const [carroId, setCarroId] = useState(ordemEditando ? String(ordemEditando.carro.id) : "");
  const [dataAbertura, setDataAbertura] = useState(ordemEditando?.dataAbertura ?? hojeISO());
  const [descricaoProblema, setDescricaoProblema] = useState(ordemEditando?.descricaoProblema ?? "");
  const [status, setStatus] = useState<StatusOS>(ordemEditando?.status ?? "ABERTA");
  const [erro, setErro] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErro("");
    const dados = {
      dataAbertura,
      descricaoProblema,
      status,
      carro: { id: Number(carroId) },
    };

    try {
      if (ordemEditando) {
        await api.put(`/ordens-servico/${ordemEditando.id}`, dados);
      } else {
        await api.post("/ordens-servico", dados);
        setCarroId("");
        setDescricaoProblema("");
        setStatus("ABERTA");
        setDataAbertura(hojeISO());
      }
      onSalva();
    } catch (e) {
      setErro(mensagemDeErro(e, "Não foi possível salvar a ordem de serviço."));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 font-semibold text-gray-800">
        {ordemEditando ? `Editando OS #${ordemEditando.id}` : "Abrir nova ordem de serviço"}
      </h2>

      <div className="grid gap-3 md:grid-cols-4">
        <div>
          <label className={rotulo}>Veículo</label>
          <select className={campo} value={carroId} onChange={(e) => setCarroId(e.target.value)} required>
            <option value="">Selecione...</option>
            {carros.map((c) => (
              <option key={c.id} value={c.id}>
                {c.marca} {c.modelo} - {c.placa}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={rotulo}>Data de abertura</label>
          <input
            type="date"
            className={campo}
            value={dataAbertura}
            onChange={(e) => setDataAbertura(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={rotulo}>Status</label>
          <select className={campo} value={status} onChange={(e) => setStatus(e.target.value as StatusOS)}>
            {STATUS_OS.map((s) => (
              <option key={s.valor} value={s.valor}>{s.rotulo}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-4">
          <label className={rotulo}>Descrição do problema</label>
          <textarea
            className={campo}
            rows={2}
            value={descricaoProblema}
            onChange={(e) => setDescricaoProblema(e.target.value)}
            placeholder="Ex.: barulho na suspensão dianteira"
            required
          />
        </div>
      </div>

      {erro && <p className="mt-3 rounded-md bg-red-100 px-3 py-2 text-sm text-red-800">{erro}</p>}

      <div className="mt-3 flex gap-2">
        <Botao type="submit">{ordemEditando ? "Salvar alterações" : "Abrir OS"}</Botao>
        {ordemEditando && (
          <Botao type="button" variante="neutro" onClick={onCancelar}>Cancelar</Botao>
        )}
      </div>
    </form>
  );
}
