import { useCallback, useEffect, useMemo, useState } from "react";
import api, { mensagemDeErro } from "../services/api";
import type { Cliente } from "../types/Cliente";
import type { Carro } from "../types/Carro";
import ClienteForm, { type DadosCliente } from "../components/ClienteForm";
import { type DadosVeiculo } from "../components/VeiculoForm";
import ClienteLista from "../components/ClienteLista";
import { type FormVeiculo } from "../components/ClienteCard";
import Aviso, { type AvisoTipo } from "../components/Aviso";
import { useConfirmacao } from "../hooks/useConfirmacao";

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carros, setCarros] = useState<Carro[]>([]);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [formVeiculo, setFormVeiculo] = useState<FormVeiculo>(null);
  const [busca, setBusca] = useState("");
  const [aviso, setAviso] = useState<AvisoTipo>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);
  const { modalConfirmacao, pedirConfirmacao } = useConfirmacao();

  function carregar() {
    api.get<Cliente[]>("/clientes").then((res) => setClientes(res.data));
    api.get<Carro[]>("/carros").then((res) => setCarros(res.data));
  }

  useEffect(() => {
    carregar();
  }, []);

  const veiculosPorCliente = useMemo(() => {
    const mapa = new Map<number, Carro[]>();
    carros.forEach((c) => mapa.set(c.cliente.id, [...(mapa.get(c.cliente.id) ?? []), c]));
    return mapa;
  }, [carros]);

  const termo = busca.trim().toLowerCase();
  const digitos = termo.replace(/\D/g, "");
  const clientesFiltrados = clientes.filter(
    (c) => !termo || c.nome.toLowerCase().includes(termo) || (digitos !== "" && c.cpf.includes(digitos))
  );

  const erro = (e: unknown, padrao: string) => setAviso({ tipo: "erro", texto: mensagemDeErro(e, padrao) });

  // ---------- Cliente ----------
  async function enviarCliente(dados: DadosCliente): Promise<boolean> {
    if (editando) {
      const alvo = editando;
      pedirConfirmacao({
        titulo: "Salvar alterações do cliente",
        mensagem: `Confirmar as alterações de ${alvo.nome}?`,
        textoConfirmar: "Salvar",
        variante: "primario",
        acao: async () => {
          try {
            await api.put(`/clientes/${alvo.id}`, dados);
            setAviso({ tipo: "sucesso", texto: `Cliente ${dados.nome} atualizado.` });
            setEditando(null);
            carregar();
          } catch (e) {
            erro(e, "Não foi possível salvar o cliente.");
          }
        },
      });
      return false;
    }
    try {
      await api.post("/clientes", dados);
      setAviso({ tipo: "sucesso", texto: `Cliente ${dados.nome} cadastrado. Agora adicione os veículos dele.` });
      carregar();
      return true;
    } catch (e) {
      erro(e, "Não foi possível cadastrar o cliente.");
      return false;
    }
  }

  function excluirCliente(cliente: Cliente) {
    pedirConfirmacao({
      titulo: "Excluir cliente",
      mensagem: `Deseja excluir o cliente ${cliente.nome}?`,
      textoConfirmar: "Excluir",
      acao: async () => {
        try {
          await api.delete(`/clientes/${cliente.id}`);
          if (editando?.id === cliente.id) setEditando(null);
          setAviso({ tipo: "sucesso", texto: `Cliente ${cliente.nome} excluído.` });
          carregar();
        } catch (e) {
          erro(e, "Não foi possível excluir o cliente.");
        }
      },
    });
  }

  // ---------- Veículo ----------
  async function enviarVeiculo(dados: DadosVeiculo): Promise<boolean> {
    const alvo = formVeiculo?.veiculo;
    if (alvo) {
      pedirConfirmacao({
        titulo: "Salvar alterações do veículo",
        mensagem: `Confirmar as alterações do veículo ${alvo.placa}?`,
        textoConfirmar: "Salvar",
        variante: "primario",
        acao: async () => {
          try {
            await api.put(`/carros/${alvo.id}`, dados);
            setAviso({ tipo: "sucesso", texto: `Veículo ${dados.placa.toUpperCase()} atualizado.` });
            setFormVeiculo(null);
            carregar();
          } catch (e) {
            erro(e, "Não foi possível salvar o veículo.");
          }
        },
      });
      return false;
    }
    try {
      await api.post("/carros", dados);
      setAviso({ tipo: "sucesso", texto: `Veículo ${dados.placa.toUpperCase()} adicionado.` });
      setFormVeiculo(null);
      carregar();
      return true;
    } catch (e) {
      erro(e, "Não foi possível cadastrar o veículo.");
      return false;
    }
  }

  function excluirVeiculo(veiculo: Carro) {
    pedirConfirmacao({
      titulo: "Excluir veículo",
      mensagem: `Deseja excluir o veículo ${veiculo.marca} ${veiculo.modelo} (${veiculo.placa}) de ${veiculo.cliente.nome}?`,
      textoConfirmar: "Excluir",
      acao: async () => {
        try {
          await api.delete(`/carros/${veiculo.id}`);
          if (formVeiculo?.veiculo?.id === veiculo.id) setFormVeiculo(null);
          setAviso({ tipo: "sucesso", texto: `Veículo ${veiculo.placa} excluído.` });
          carregar();
        } catch (e) {
          erro(e, "Não foi possível excluir o veículo.");
        }
      },
    });
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Clientes e Veículos</h1>

      <Aviso aviso={aviso} onFechar={fecharAviso} />

      <ClienteForm
        key={editando?.id ?? "novo"}
        clienteEditando={editando}
        onEnviar={enviarCliente}
        onCancelar={() => setEditando(null)}
      />

      <input
        className="mb-4 w-full rounded-md border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none md:w-1/2"
        placeholder="Buscar cliente por nome ou CPF..."
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        aria-label="Buscar cliente"
      />

      <ClienteLista
        clientes={clientesFiltrados}
        todosClientes={clientes}
        veiculosPorCliente={veiculosPorCliente}
        formVeiculo={formVeiculo}
        vazio={clientes.length === 0 ? "Nenhum cliente cadastrado." : "Nenhum cliente encontrado."}
        onEditar={setEditando}
        onExcluir={excluirCliente}
        onAbrirFormVeiculo={(clienteId, veiculo) => setFormVeiculo({ clienteId, veiculo })}
        onFecharFormVeiculo={() => setFormVeiculo(null)}
        onEnviarVeiculo={enviarVeiculo}
        onExcluirVeiculo={excluirVeiculo}
      />

      {modalConfirmacao}
    </div>
  );
}
