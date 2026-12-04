import type { Carro } from "../types/Carro";
import type { Cliente } from "../types/Cliente";
import ClienteCard, { type FormVeiculo } from "./ClienteCard";
import type { DadosVeiculo } from "./VeiculoForm";

interface ClienteListaProps {
  clientes: Cliente[];
  todosClientes: Cliente[];
  veiculosPorCliente: Map<number, Carro[]>;
  formVeiculo: FormVeiculo;
  vazio: string;
  onEditar: (cliente: Cliente) => void;
  onExcluir: (cliente: Cliente) => void;
  onAbrirFormVeiculo: (clienteId: number, veiculo: Carro | null) => void;
  onFecharFormVeiculo: () => void;
  onEnviarVeiculo: (dados: DadosVeiculo) => Promise<boolean>;
  onExcluirVeiculo: (veiculo: Carro) => void;
}

/** Listagem de clientes em cards, cada um com seus veículos */
export default function ClienteLista({ clientes, todosClientes, veiculosPorCliente, vazio, ...acoes }: ClienteListaProps) {
  if (clientes.length === 0) return <p className="text-gray-500">{vazio}</p>;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {clientes.map((c) => (
        <ClienteCard
          key={c.id}
          cliente={c}
          veiculos={veiculosPorCliente.get(c.id) ?? []}
          clientes={todosClientes}
          {...acoes}
        />
      ))}
    </div>
  );
}
