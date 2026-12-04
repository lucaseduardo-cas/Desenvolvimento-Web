import { useEffect, useState } from "react";
import api, { mensagemDeErro } from "../services/api";
import type { Carro } from "../types/Carro";
import CarroForm from "../components/CarroForm";
import Botao from "../components/Botao";
import ConfirmModal from "../components/ConfirmModal";

export default function CarrosPage() {
  const [carros, setCarros] = useState<Carro[]>([]);
  const [editando, setEditando] = useState<Carro | null>(null);
  const [excluindo, setExcluindo] = useState<Carro | null>(null);
  const [erro, setErro] = useState("");

  function carregarCarros() {
    api.get<Carro[]>("/carros").then((res) => setCarros(res.data));
  }

  useEffect(() => {
    carregarCarros();
  }, []);

  async function confirmarExclusao() {
    if (!excluindo) return;
    setErro("");
    try {
      await api.delete(`/carros/${excluindo.id}`);
      if (editando?.id === excluindo.id) setEditando(null);
      carregarCarros();
    } catch (e) {
      // Ex.: o back-end bloqueia a exclusão quando há ordem de serviço vinculada
      setErro(mensagemDeErro(e, "Não foi possível excluir o veículo."));
    } finally {
      setExcluindo(null);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Veículos (Oficina)</h1>

      {erro && (
        <div role="alert" className="mb-4 flex items-start justify-between gap-4 rounded-md border border-red-200 bg-red-100 px-4 py-3 text-red-800">
          <span><strong>Exclusão bloqueada:</strong> {erro}</span>
          <button className="cursor-pointer font-bold" onClick={() => setErro("")} aria-label="Fechar aviso">×</button>
        </div>
      )}

      <CarroForm
        key={editando?.id ?? "novo"}
        carroEditando={editando}
        onCarroSalvo={() => {
          carregarCarros();
          setEditando(null);
        }}
        onCancelar={() => setEditando(null)}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {carros.map((c) => (
          <div key={c.id} className="flex flex-col justify-between rounded-lg bg-white p-4 shadow">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                {c.marca} {c.modelo}
              </h2>
              <p className="text-sm text-gray-500">Ano: {c.ano}</p>
              <p className="text-sm text-gray-500">Placa: {c.placa}</p>
            </div>
            <div className="flex gap-2">
              <Botao variante="neutro" onClick={() => setEditando(c)}>Editar</Botao>
              <Botao variante="perigo" onClick={() => setExcluindo(c)}>Excluir</Botao>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        aberto={excluindo !== null}
        titulo="Excluir veículo"
        mensagem={`Deseja excluir o veículo ${excluindo?.marca} ${excluindo?.modelo} (${excluindo?.placa})?`}
        textoConfirmar="Excluir"
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  );
}
