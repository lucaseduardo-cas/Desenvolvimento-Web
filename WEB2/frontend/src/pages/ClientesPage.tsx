import { useCallback, useEffect, useMemo, useState } from "react";
import api, { mensagemDeErro } from "../services/api";
import type { Cliente } from "../types/Cliente";
import type { Carro } from "../types/Carro";
import ClienteForm, { type DadosCliente } from "../components/ClienteForm";
import VeiculoForm, { type DadosVeiculo } from "../components/VeiculoForm";
import Botao from "../components/Botao";
import Aviso, { type AvisoTipo } from "../components/Aviso";
import { useConfirmacao } from "../hooks/useConfirmacao";
import { formatarCpf, mascararTelefone } from "../utils/formato";

/** Qual formulário de veículo está aberto (no máximo um por vez) */
type FormVeiculo = { clienteId: number; veiculo: Carro | null } | null;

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

      {clientesFiltrados.length === 0 && (
        <p className="text-gray-500">{clientes.length === 0 ? "Nenhum cliente cadastrado." : "Nenhum cliente encontrado."}</p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {clientesFiltrados.map((cliente) => {
          const veiculos = veiculosPorCliente.get(cliente.id) ?? [];
          const formAberto = formVeiculo?.clienteId === cliente.id;
          return (
            <section key={cliente.id} className="rounded-lg bg-white p-4 shadow" aria-label={`Cliente ${cliente.nome}`}>
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">{cliente.nome}</h2>
                  <p className="text-sm text-gray-500">CPF: {formatarCpf(cliente.cpf)}</p>
                  {cliente.telefone && <p className="text-sm text-gray-500">Telefone: {mascararTelefone(cliente.telefone)}</p>}
                  {cliente.endereco && <p className="text-sm text-gray-500">{cliente.endereco}</p>}
                </div>
                <div className="flex gap-2">
                  <Botao variante="neutro" onClick={() => setEditando(cliente)}>Editar</Botao>
                  <Botao variante="perigo" onClick={() => excluirCliente(cliente)}>Excluir</Botao>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-3">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-700">Veículos ({veiculos.length})</h3>
                  {!(formAberto && !formVeiculo?.veiculo) && (
                    <Botao variante="sucesso" onClick={() => setFormVeiculo({ clienteId: cliente.id, veiculo: null })}>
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
                          onEnviar={enviarVeiculo}
                          onCancelar={() => setFormVeiculo(null)}
                        />
                      </li>
                    ) : (
                      <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                        <span className="text-sm text-gray-800">
                          <strong>{v.marca} {v.modelo}</strong> · {v.ano} ·{" "}
                          <span className="font-mono">{v.placa}</span>
                        </span>
                        <span className="flex gap-2">
                          <Botao variante="neutro" onClick={() => setFormVeiculo({ clienteId: cliente.id, veiculo: v })}>
                            Editar
                          </Botao>
                          <Botao variante="perigo" onClick={() => excluirVeiculo(v)}>Excluir</Botao>
                        </span>
                      </li>
                    )
                  )}
                </ul>

                {formAberto && !formVeiculo?.veiculo && (
                  <VeiculoForm
                    clienteId={cliente.id}
                    clientes={clientes}
                    onEnviar={enviarVeiculo}
                    onCancelar={() => setFormVeiculo(null)}
                  />
                )}
              </div>
            </section>
          );
        })}
      </div>

      {modalConfirmacao}
    </div>
  );
}
