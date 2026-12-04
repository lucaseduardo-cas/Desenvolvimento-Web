import type { Carro } from "../types/Carro";
import type { Cliente } from "../types/Cliente";
import { formatarCpf, mascararTelefone } from "../utils/formato";
import Botao from "./Botao";
import VeiculoForm, { type DadosVeiculo } from "./VeiculoForm";
import VeiculoItem from "./VeiculoItem";

/** Formulário de veículo aberto no card: novo (veiculo = null) ou edição */
export type FormVeiculo = { clienteId: number; veiculo: Carro | null } | null;

interface ClienteCardProps {
  cliente: Cliente;
  veiculos: Carro[];
  clientes: Cliente[]; // para transferir o dono na edição do veículo
  formVeiculo: FormVeiculo;
  onEditar: (cliente: Cliente) => void;
  onExcluir: (cliente: Cliente) => void;
  onAbrirFormVeiculo: (clienteId: number, veiculo: Carro | null) => void;
  onFecharFormVeiculo: () => void;
  onEnviarVeiculo: (dados: DadosVeiculo) => Promise<boolean>;
  onExcluirVeiculo: (veiculo: Carro) => void;
}

/** Item da listagem: dados do cliente + seus veículos (1 cliente : N veículos) */
export default function ClienteCard({
  cliente,
  veiculos,
  clientes,
  formVeiculo,
  onEditar,
  onExcluir,
  onAbrirFormVeiculo,
  onFecharFormVeiculo,
  onEnviarVeiculo,
  onExcluirVeiculo,
}: ClienteCardProps) {
  const formAberto = formVeiculo?.clienteId === cliente.id;
  const adicionando = formAberto && !formVeiculo?.veiculo;

  return (
    <section className="rounded-lg bg-white p-4 shadow" aria-label={`Cliente ${cliente.nome}`}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">{cliente.nome}</h2>
          <p className="text-sm text-gray-500">CPF: {formatarCpf(cliente.cpf)}</p>
          {cliente.telefone && <p className="text-sm text-gray-500">Telefone: {mascararTelefone(cliente.telefone)}</p>}
          {cliente.endereco && <p className="text-sm text-gray-500">{cliente.endereco}</p>}
        </div>
        <div className="flex gap-2">
          <Botao variante="neutro" onClick={() => onEditar(cliente)}>Editar</Botao>
          <Botao variante="perigo" onClick={() => onExcluir(cliente)}>Excluir</Botao>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">Veículos ({veiculos.length})</h3>
          {!adicionando && (
            <Botao variante="sucesso" onClick={() => onAbrirFormVeiculo(cliente.id, null)}>
              + Adicionar Veículo
            </Botao>
          )}
        </div>

        {veiculos.length === 0 && !formAberto && (
          <p className="text-sm text-gray-500">Nenhum veículo cadastrado para este cliente.</p>
        )}

        <ul className="divide-y divide-gray-100">
          {veiculos.map((v) =>
            formVeiculo?.veiculo?.id === v.id ? (
              <li key={v.id}>
                <VeiculoForm
                  clienteId={cliente.id}
                  clientes={clientes}
                  veiculoEditando={v}
                  onEnviar={onEnviarVeiculo}
                  onCancelar={onFecharFormVeiculo}
                />
              </li>
            ) : (
              <VeiculoItem
                key={v.id}
                veiculo={v}
                onEditar={(veiculo) => onAbrirFormVeiculo(cliente.id, veiculo)}
                onExcluir={onExcluirVeiculo}
              />
            )
          )}
        </ul>

        {adicionando && (
          <VeiculoForm
            clienteId={cliente.id}
            clientes={clientes}
            onEnviar={onEnviarVeiculo}
            onCancelar={onFecharFormVeiculo}
          />
        )}
      </div>
    </section>
  );
}
