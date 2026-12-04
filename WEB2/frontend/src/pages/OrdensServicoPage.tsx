import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { mensagemDeErro } from "../services/api";
import type { Carro } from "../types/Carro";
import type { Cliente } from "../types/Cliente";
import type { MembroEquipe } from "../types/Usuario";
import { STATUS_OS, type OrdemServico, type StatusOS } from "../types/OrdemServico";
import OrdemServicoForm, { type DadosOrdem } from "../components/OrdemServicoForm";
import ItensOrdemServico from "../components/ItensOrdemServico";
import StatusBadge from "../components/StatusBadge";
import Botao from "../components/Botao";
import Aviso, { type AvisoTipo } from "../components/Aviso";
import { useConfirmacao } from "../hooks/useConfirmacao";
import { type AlteracoesItens, sincronizarItens } from "../services/itensServico";
import { formatarCpf, formatarData, formatarMoeda } from "../utils/formato";

export default function OrdensServicoPage() {
  const [searchParams] = useSearchParams();
  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [carros, setCarros] = useState<Carro[]>([]);
  const [equipe, setEquipe] = useState<MembroEquipe[]>([]);
  const [editando, setEditando] = useState<OrdemServico | null>(null);
  // OS com o painel de itens aberto (?ordem=N abre direto, ex.: vindo de /itens-servico)
  const [itensAbertos, setItensAbertos] = useState<number | null>(
    searchParams.get("ordem") ? Number(searchParams.get("ordem")) : null
  );
  // muda após salvar itens pelo formulário, para o painel do card recarregar
  const [versaoItens, setVersaoItens] = useState(0);
  const [filtroStatus, setFiltroStatus] = useState<StatusOS | "">("");
  const [aviso, setAviso] = useState<AvisoTipo>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);
  const { modalConfirmacao, pedirConfirmacao } = useConfirmacao();

  const carregarOrdens = useCallback(() => {
    api.get<OrdemServico[]>("/ordens-servico").then((res) => setOrdens(res.data));
  }, []);

  useEffect(() => {
    carregarOrdens();
    api.get<Cliente[]>("/clientes").then((res) => setClientes(res.data));
    api.get<Carro[]>("/carros").then((res) => setCarros(res.data));
    api.get<MembroEquipe[]>("/usuarios/equipe").then((res) => setEquipe(res.data));
  }, [carregarOrdens]);

  const erro = (e: unknown, padrao: string) => setAviso({ tipo: "erro", texto: mensagemDeErro(e, padrao) });

  const resumoItens = (a: AlteracoesItens) =>
    [
      a.novos.length && `${a.novos.length} item(ns) adicionado(s)`,
      a.alterados.length && `${a.alterados.length} alterado(s)`,
      a.removidos.length && `${a.removidos.length} removido(s)`,
    ]
      .filter(Boolean)
      .join(", ");

  async function enviar(dados: DadosOrdem, itens: AlteracoesItens): Promise<boolean> {
    if (editando) {
      const alvo = editando;
      const resumo = resumoItens(itens);
      pedirConfirmacao({
        titulo: "Salvar alterações da OS",
        mensagem: `Confirmar as alterações da OS #${alvo.id}?${resumo ? ` Itens: ${resumo}.` : ""}`,
        textoConfirmar: "Salvar",
        variante: "primario",
        acao: async () => {
          try {
            await api.put(`/ordens-servico/${alvo.id}`, dados);
          } catch (e) {
            erro(e, "Não foi possível salvar a ordem de serviço.");
            return;
          }
          try {
            await sincronizarItens(alvo.id, itens);
            setAviso({ tipo: "sucesso", texto: `OS #${alvo.id} atualizada${resumo ? ` (${resumo})` : ""}.` });
            setEditando(null);
          } catch (e) {
            erro(e, `OS #${alvo.id} salva, mas houve erro ao sincronizar os itens.`);
          } finally {
            setVersaoItens((v) => v + 1);
            carregarOrdens(); // total recalculado pelo back-end
          }
        },
      });
      return false;
    }

    let nova: OrdemServico;
    try {
      nova = (await api.post<OrdemServico>("/ordens-servico", dados)).data;
    } catch (e) {
      erro(e, "Não foi possível abrir a ordem de serviço.");
      return false;
    }
    // Em seguida, lança os itens preenchidos vinculados à OS recém-criada
    try {
      await sincronizarItens(nova.id, itens);
      setAviso({
        tipo: "sucesso",
        texto: `OS #${nova.id} aberta${itens.novos.length ? ` com ${itens.novos.length} item(ns)` : ""}.`,
      });
    } catch (e) {
      erro(e, `OS #${nova.id} aberta, mas alguns itens não foram salvos. Lance-os em "Gerenciar Itens / Peças".`);
    }
    setItensAbertos(nova.id);
    setVersaoItens((v) => v + 1);
    carregarOrdens();
    return true;
  }

  function excluir(os: OrdemServico) {
    pedirConfirmacao({
      titulo: "Excluir ordem de serviço",
      mensagem: `Deseja excluir a OS #${os.id} de ${os.carro.cliente.nome}? Todos os itens vinculados também serão excluídos.`,
      textoConfirmar: "Excluir",
      acao: async () => {
        try {
          await api.delete(`/ordens-servico/${os.id}`);
          if (editando?.id === os.id) setEditando(null);
          setAviso({ tipo: "sucesso", texto: `OS #${os.id} excluída.` });
          carregarOrdens();
        } catch (e) {
          erro(e, "Não foi possível excluir a ordem de serviço.");
        }
      },
    });
  }

  const ordensFiltradas = filtroStatus ? ordens.filter((o) => o.status === filtroStatus) : ordens;

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Ordens de Serviço</h1>

      <Aviso aviso={aviso} onFechar={fecharAviso} />

      <OrdemServicoForm
        key={editando?.id ?? "nova"}
        clientes={clientes}
        carros={carros}
        equipe={equipe}
        ordemEditando={editando}
        onEnviar={enviar}
        onCancelar={() => setEditando(null)}
      />

      {/* Filtro por status */}
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por status">
        {[{ valor: "" as const, rotulo: "Todas" }, ...STATUS_OS].map((s) => (
          <button
            key={s.valor || "todas"}
            onClick={() => setFiltroStatus(s.valor)}
            className={`cursor-pointer rounded-full px-3 py-1 text-sm font-medium ${
              filtroStatus === s.valor ? "bg-blue-600 text-white" : "bg-white text-gray-700 shadow hover:bg-gray-50"
            }`}
          >
            {s.rotulo} ({s.valor ? ordens.filter((o) => o.status === s.valor).length : ordens.length})
          </button>
        ))}
      </div>

      {ordensFiltradas.length === 0 && <p className="text-gray-500">Nenhuma ordem de serviço encontrada.</p>}

      <div className="space-y-4">
        {ordensFiltradas.map((os) => (
          <article key={os.id} className="rounded-lg bg-white p-4 shadow" aria-label={`OS #${os.id}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-800">OS #{os.id}</h2>
                <StatusBadge status={os.status} />
                <span className="text-sm text-gray-500">aberta em {formatarData(os.dataAbertura)}</span>
              </div>
              <span className="text-2xl font-bold text-green-700">{formatarMoeda(os.valorTotal)}</span>
            </div>

            <dl className="mb-3 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase text-gray-500">Cliente</dt>
                <dd className="text-gray-800">{os.carro.cliente.nome}</dd>
                <dd className="text-gray-500">CPF {formatarCpf(os.carro.cliente.cpf)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-gray-500">Veículo</dt>
                <dd className="text-gray-800">{os.carro.marca} {os.carro.modelo} ({os.carro.ano})</dd>
                <dd className="font-mono text-gray-500">{os.carro.placa}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase text-gray-500">Mecânico responsável</dt>
                <dd className="text-gray-800">{os.mecanico?.nome ?? "Não atribuído"}</dd>
                {os.mecanico && <dd className="text-gray-500">{os.mecanico.cargo}</dd>}
              </div>
            </dl>

            <p className="mb-3 rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-700">
              <span className="font-semibold">Problema: </span>{os.descricaoProblema}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {editando?.id === os.id ? (
                <span className="rounded-md bg-amber-50 px-3 py-1.5 text-sm text-amber-800">
                  Itens em edição no formulário acima
                </span>
              ) : (
                <Botao
                  onClick={() => setItensAbertos(itensAbertos === os.id ? null : os.id)}
                  aria-expanded={itensAbertos === os.id}
                >
                  {itensAbertos === os.id ? "Fechar Itens / Peças" : "Gerenciar Itens / Peças"}
                </Botao>
              )}
              <Botao variante="neutro" onClick={() => { setEditando(os); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                Editar
              </Botao>
              <Botao variante="perigo" onClick={() => excluir(os)}>Excluir</Botao>
            </div>

            {itensAbertos === os.id && editando?.id !== os.id && (
              <ItensOrdemServico
                key={versaoItens}
                ordem={os}
                pedirConfirmacao={pedirConfirmacao}
                onAlterado={(msg) => {
                  setAviso({ tipo: "sucesso", texto: msg });
                  carregarOrdens(); // traz o valorTotal recalculado
                }}
                onErro={(msg) => setAviso({ tipo: "erro", texto: msg })}
              />
            )}
          </article>
        ))}
      </div>

      {modalConfirmacao}
    </div>
  );
}
