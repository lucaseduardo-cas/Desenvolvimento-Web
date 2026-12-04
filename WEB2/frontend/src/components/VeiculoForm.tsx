import { type FormEvent, useState } from "react";
import type { Carro } from "../types/Carro";
import type { Cliente } from "../types/Cliente";
import Botao from "./Botao";

const campo =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none";

export interface DadosVeiculo {
  marca: string;
  modelo: string;
  ano: number;
  placa: string;
  cliente: { id: number };
}

interface VeiculoFormProps {
  clienteId: number;
  clientes: Cliente[]; // para transferir o veículo de dono na edição
  veiculoEditando?: Carro | null;
  onEnviar: (dados: DadosVeiculo) => Promise<boolean>;
  onCancelar: () => void;
}

/** Formulário inline exibido dentro do card do cliente */
export default function VeiculoForm({ clienteId, clientes, veiculoEditando, onEnviar, onCancelar }: VeiculoFormProps) {
  const [marca, setMarca] = useState(veiculoEditando?.marca ?? "");
  const [modelo, setModelo] = useState(veiculoEditando?.modelo ?? "");
  const [ano, setAno] = useState(veiculoEditando ? String(veiculoEditando.ano) : "");
  const [placa, setPlaca] = useState(veiculoEditando?.placa ?? "");
  const [dono, setDono] = useState(String(clienteId));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await onEnviar({ marca, modelo, ano: Number(ano), placa, cliente: { id: Number(dono) } });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 rounded-md border border-blue-200 bg-blue-50 p-3"
      aria-label={veiculoEditando ? "Editar veículo" : "Adicionar veículo"}
    >
      <p className="mb-2 text-sm font-semibold text-blue-900">
        {veiculoEditando ? `Editando ${veiculoEditando.placa}` : "Novo veículo"}
      </p>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <input className={campo} value={marca} onChange={(e) => setMarca(e.target.value)} placeholder="Marca" required />
        <input className={campo} value={modelo} onChange={(e) => setModelo(e.target.value)} placeholder="Modelo" required />
        <input
          className={campo}
          type="number"
          min={1950}
          max={2100}
          value={ano}
          onChange={(e) => setAno(e.target.value)}
          placeholder="Ano"
          required
        />
        <input
          className={campo}
          value={placa}
          onChange={(e) => setPlaca(e.target.value.toUpperCase())}
          placeholder="Placa"
          maxLength={8}
          required
        />
        {veiculoEditando && (
          <label className="col-span-2 text-sm text-gray-700 md:col-span-4">
            Dono do veículo
            <select className={`${campo} mt-1`} value={dono} onChange={(e) => setDono(e.target.value)}>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <Botao type="submit">{veiculoEditando ? "Salvar veículo" : "Adicionar"}</Botao>
        <Botao type="button" variante="neutro" onClick={onCancelar}>Cancelar</Botao>
      </div>
    </form>
  );
}
