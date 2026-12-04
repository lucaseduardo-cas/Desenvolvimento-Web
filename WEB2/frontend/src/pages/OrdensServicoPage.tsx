import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { mensagemDeErro } from "../services/api";
import type { Carro } from "../types/Carro";
import type { OrdemServico } from "../types/OrdemServico";
import OrdemServicoForm from "../components/OrdemServicoForm";
import ConfirmModal from "../components/ConfirmModal";
import StatusBadge from "../components/StatusBadge";
import Botao from "../components/Botao";
import { formatarData, formatarMoeda } from "../utils/formato";

export default function OrdensServicoPage() {
  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [carros, setCarros] = useState<Carro[]>([]);
  const [editando, setEditando] = useState<OrdemServico | null>(null);
  const [excluindo, setExcluindo] = useState<OrdemServico | null>(null);
  const [aviso, setAviso] = useState("");
  const navigate = useNavigate();

  function carregarOrdens() {
    api.get<OrdemServico[]>("/ordens-servico").then((res) => setOrdens(res.data));
  }

  useEffect(() => {
    carregarOrdens();
    api.get<Carro[]>("/carros").then((res) => setCarros(res.data));
  }, []);

  async function confirmarExclusao() {
    if (!excluindo) return;
    try {
      await api.delete(`/ordens-servico/${excluindo.id}`);
      if (editando?.id === excluindo.id) setEditando(null);
      carregarOrdens();
    } catch (e) {
      setAviso(mensagemDeErro(e, "Não foi possível excluir a ordem de serviço."));
    } finally {
      setExcluindo(null);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Ordens de Serviço</h1>

      {aviso && (
        <div className="mb-4 rounded-md bg-red-100 px-4 py-2 text-red-800">{aviso}</div>
      )}

      {carros.length === 0 ? (
        <p className="mb-6 rounded-lg bg-white p-4 text-gray-600 shadow">
          Cadastre um veículo antes de abrir uma ordem de serviço.
        </p>
      ) : (
        <OrdemServicoForm
          key={editando?.id ?? "nova"}
          carros={carros}
          ordemEditando={editando}
          onSalva={() => {
            carregarOrdens();
            setEditando(null);
          }}
          onCancelar={() => setEditando(null)}
        />
      )}

      {ordens.length === 0 ? (
        <p className="text-gray-500">Nenhuma ordem de serviço cadastrada.</p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-lg bg-white shadow">
          {ordens.map((os) => (
            <li key={os.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-800">OS #{os.id}</span>
                  <StatusBadge status={os.status} />
                  <span className="text-sm text-gray-500">{formatarData(os.dataAbertura)}</span>
                </div>
                <p className="text-sm text-gray-700">
                  {os.carro.marca} {os.carro.modelo} <span className="text-gray-500">({os.carro.placa})</span>
                </p>
                <p className="text-sm text-gray-500">{os.descricaoProblema}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <span className="mr-2 text-lg font-bold text-green-700">{formatarMoeda(os.valorTotal)}</span>
                <Botao onClick={() => navigate(`/itens-servico?ordem=${os.id}`)}>Itens</Botao>
                <Botao variante="neutro" onClick={() => setEditando(os)}>Editar</Botao>
                <Botao variante="perigo" onClick={() => setExcluindo(os)}>Excluir</Botao>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmModal
        aberto={excluindo !== null}
        titulo="Excluir ordem de serviço"
        mensagem={`Deseja excluir a OS #${excluindo?.id}? Todos os itens vinculados também serão excluídos.`}
        textoConfirmar="Excluir"
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  );
}
