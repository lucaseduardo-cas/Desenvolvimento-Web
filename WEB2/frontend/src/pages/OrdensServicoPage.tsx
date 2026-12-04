import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { mensagemDeErro } from "../services/api";
import type { Carro } from "../types/Carro";
import type { Cliente } from "../types/Cliente";
import type { MembroEquipe } from "../types/Usuario";
import { STATUS_OS, type OrdemServico, type StatusOS } from "../types/OrdemServico";
import OrdemServicoForm, { type DadosOrdem } from "../components/OrdemServicoForm";
import OrdemServicoLista from "../components/OrdemServicoLista";
import Aviso, { type AvisoTipo } from "../components/Aviso";
import { useConfirmacao } from "../hooks/useConfirmacao";
import { type AlteracoesItens, sincronizarItens } from "../services/itensServico";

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

      <OrdemServicoLista
        ordens={ordensFiltradas}
        idEmEdicao={editando?.id ?? null}
        idItensAbertos={itensAbertos}
        versaoItens={versaoItens}
        onAlternarItens={(os) => setItensAbertos(itensAbertos === os.id ? null : os.id)}
        onEditar={(os) => {
          setEditando(os);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onExcluir={excluir}
        pedirConfirmacao={pedirConfirmacao}
        onItensAlterados={(msg) => {
          setAviso({ tipo: "sucesso", texto: msg });
          carregarOrdens(); // traz o valorTotal recalculado
        }}
        onErro={(msg) => setAviso({ tipo: "erro", texto: msg })}
      />

      {modalConfirmacao}
    </div>
  );
}
