import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { mensagemDeErro } from "../services/api";
import { PERFIS_DO_SISTEMA, type Permissao } from "../types/Permissao";
import PermissaoForm, { type DadosPermissao } from "../components/PermissaoForm";
import PermissaoLista from "../components/PermissaoLista";
import Aviso, { type AvisoTipo } from "../components/Aviso";
import { useConfirmacao } from "../hooks/useConfirmacao";

/** CRUD dos perfis de acesso (Permissao) — somente ADMIN */
export default function PermissoesPage() {
  const [permissoes, setPermissoes] = useState<Permissao[]>([]);
  const [editando, setEditando] = useState<Permissao | null>(null);
  const [aviso, setAviso] = useState<AvisoTipo>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);
  const { modalConfirmacao, pedirConfirmacao } = useConfirmacao();

  function carregar() {
    api.get<Permissao[]>("/permissoes").then((res) => setPermissoes(res.data));
  }

  useEffect(() => {
    carregar();
  }, []);

  const erro = (e: unknown, padrao: string) => setAviso({ tipo: "erro", texto: mensagemDeErro(e, padrao) });

  async function enviar(dados: DadosPermissao): Promise<boolean> {
    if (editando) {
      const alvo = editando;
      pedirConfirmacao({
        titulo: "Salvar alterações do perfil",
        mensagem: `Confirmar as alterações do perfil ${alvo.nome}?`,
        textoConfirmar: "Salvar",
        variante: "primario",
        acao: async () => {
          try {
            await api.put(`/permissoes/${alvo.id}`, { ...dados, nome: dados.nome || alvo.nome });
            setAviso({ tipo: "sucesso", texto: `Perfil ${alvo.nome} atualizado.` });
            setEditando(null);
            carregar();
          } catch (e) {
            erro(e, "Não foi possível salvar o perfil.");
          }
        },
      });
      return false;
    }
    try {
      const res = await api.post<Permissao>("/permissoes", dados);
      setAviso({ tipo: "sucesso", texto: `Perfil ${res.data.nome} cadastrado. Atribua-o na tela de Equipe.` });
      carregar();
      return true;
    } catch (e) {
      erro(e, "Não foi possível cadastrar o perfil.");
      return false;
    }
  }

  function excluir(permissao: Permissao) {
    pedirConfirmacao({
      titulo: "Excluir perfil de acesso",
      mensagem: `Deseja excluir o perfil ${permissao.nome}?`,
      textoConfirmar: "Excluir",
      acao: async () => {
        try {
          await api.delete(`/permissoes/${permissao.id}`);
          if (editando?.id === permissao.id) setEditando(null);
          setAviso({ tipo: "sucesso", texto: `Perfil ${permissao.nome} excluído.` });
          carregar();
        } catch (e) {
          erro(e, "Não foi possível excluir o perfil.");
        }
      },
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-gray-800">Perfis de Acesso</h1>
        <Link to="/usuarios" className="text-sm font-medium text-blue-600 hover:underline">
          ← Voltar para Equipe
        </Link>
      </div>

      <Aviso aviso={aviso} onFechar={fecharAviso} />

      <PermissaoForm
        key={editando?.id ?? "novo"}
        permissaoEditando={editando}
        perfilDoSistema={!!editando && PERFIS_DO_SISTEMA.includes(editando.nome)}
        onEnviar={enviar}
        onCancelar={() => setEditando(null)}
      />

      <PermissaoLista permissoes={permissoes} onEditar={setEditando} onExcluir={excluir} />

      {modalConfirmacao}
    </div>
  );
}
