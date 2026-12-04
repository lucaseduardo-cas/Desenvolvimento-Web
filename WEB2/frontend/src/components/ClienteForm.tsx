import { type FormEvent, useState } from "react";
import type { Cliente } from "../types/Cliente";
import { mascararCpf, mascararTelefone } from "../utils/formato";
import Botao from "./Botao";

const campo =
  "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none";
const rotulo = "mb-1 block text-sm font-medium text-gray-700";

export type DadosCliente = Omit<Cliente, "id">;

interface ClienteFormProps {
  clienteEditando?: Cliente | null;
  onEnviar: (dados: DadosCliente) => Promise<boolean>;
  onCancelar?: () => void;
}

export default function ClienteForm({ clienteEditando, onEnviar, onCancelar }: ClienteFormProps) {
  const [nome, setNome] = useState(clienteEditando?.nome ?? "");
  const [cpf, setCpf] = useState(mascararCpf(clienteEditando?.cpf ?? ""));
  const [telefone, setTelefone] = useState(mascararTelefone(clienteEditando?.telefone));
  const [endereco, setEndereco] = useState(clienteEditando?.endereco ?? "");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const salvou = await onEnviar({ nome, cpf, telefone, endereco });
    if (salvou && !clienteEditando) {
      setNome("");
      setCpf("");
      setTelefone("");
      setEndereco("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 font-semibold text-gray-800">
        {clienteEditando ? `Editando cliente: ${clienteEditando.nome}` : "Cadastrar cliente"}
      </h2>
      <div className="grid gap-3 md:grid-cols-4">
        <div>
          <label className={rotulo} htmlFor="cliente-nome">Nome</label>
          <input id="cliente-nome" className={campo} value={nome} onChange={(e) => setNome(e.target.value)} required />
        </div>
        <div>
          <label className={rotulo} htmlFor="cliente-cpf">CPF</label>
          <input
            id="cliente-cpf"
            className={campo}
            value={cpf}
            onChange={(e) => setCpf(mascararCpf(e.target.value))}
            placeholder="000.000.000-00"
            inputMode="numeric"
            required
          />
        </div>
        <div>
          <label className={rotulo} htmlFor="cliente-telefone">Telefone</label>
          <input
            id="cliente-telefone"
            className={campo}
            value={telefone}
            onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
            placeholder="(00) 00000-0000"
            inputMode="tel"
          />
        </div>
        <div>
          <label className={rotulo} htmlFor="cliente-endereco">Endereço</label>
          <input id="cliente-endereco" className={campo} value={endereco} onChange={(e) => setEndereco(e.target.value)} />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Botao type="submit">{clienteEditando ? "Salvar alterações" : "Cadastrar cliente"}</Botao>
        {clienteEditando && (
          <Botao type="button" variante="neutro" onClick={onCancelar}>Cancelar</Botao>
        )}
      </div>
    </form>
  );
}
