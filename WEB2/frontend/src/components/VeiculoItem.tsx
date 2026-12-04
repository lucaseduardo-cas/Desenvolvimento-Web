import type { Carro } from "../types/Carro";
import Botao from "./Botao";

interface VeiculoItemProps {
  veiculo: Carro;
  onEditar: (veiculo: Carro) => void;
  onExcluir: (veiculo: Carro) => void;
}

/** Linha de um veículo dentro do card do cliente */
export default function VeiculoItem({ veiculo, onEditar, onExcluir }: VeiculoItemProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2">
      <span className="text-sm text-gray-800">
        <strong>{veiculo.marca} {veiculo.modelo}</strong> · {veiculo.ano} ·{" "}
        <span className="font-mono">{veiculo.placa}</span>
      </span>
      <span className="flex gap-2">
        <Botao variante="neutro" onClick={() => onEditar(veiculo)}>Editar</Botao>
        <Botao variante="perigo" onClick={() => onExcluir(veiculo)}>Excluir</Botao>
      </span>
    </li>
  );
}
