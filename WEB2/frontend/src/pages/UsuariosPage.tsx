import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { mensagemDeErro } from "../services/api";
import { obterSessao } from "../services/auth";
import type { Usuario } from "../types/Usuario";
import type { Permissao } from "../types/Permissao";
import UsuarioForm, { type DadosUsuario } from "../components/UsuarioForm";
import UsuarioLista from "../components/UsuarioLista";
import Aviso, { type AvisoTipo } from "../components/Aviso";
import { useConfirmacao } from "../hooks/useConfirmacao";


export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [perfis, setPerfis] = useState<Permissao[]>([]);
  const [aviso, setAviso] = useState<AvisoTipo>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);
  const { modalConfirmacao, pedirConfirmacao } = useConfirmacao();
  const usernameLogado = obterSessao()?.username;

  function carregarUsuarios() {
    api.get<Usuario[]>("/usuarios").then((res) => setUsuarios(res.data));
  }

  useEffect(() => {
    carregarUsuarios();
    api.get<Permissao[]>("/permissoes").then((res) => setPerfis(res.data));
  }, []);

  async function enviar(dados: DadosUsuario): Promise<boolean> {
    // Edição: só salva depois de confirmar no modal
    if (editando) {
      const alvo = editando;
      pedirConfirmacao({
        titulo: "Salvar alterações",
        mensagem: `Confirmar as alterações de ${alvo.nome} (cargo e perfis de acesso incluídos)?`,
        textoConfirmar: "Salvar",
        variante: "primario",
        acao: async () => {
          try {
            await api.put(`/usuarios/${alvo.id}`, dados);
            setAviso({ tipo: "sucesso", texto: `Dados de ${dados.nome} atualizados.` });
            setEditando(null);
            carregarUsuarios();
          } catch (e) {
            setAviso({ tipo: "erro", texto: mensagemDeErro(e, "Não foi possível salvar as alterações.") });
          }
        },
      });
      return false;
    }

    try {
      await api.post("/usuarios", dados);
      setAviso({ tipo: "sucesso", texto: `${dados.nome} foi adicionado(a) à equipe.` });
      carregarUsuarios();
      return true;
    } catch (e) {
      setAviso({ tipo: "erro", texto: mensagemDeErro(e, "Não foi possível cadastrar o membro da equipe.") });
      return false;
    }
  }

  function excluir(usuario: Usuario) {
    pedirConfirmacao({
      titulo: "Excluir membro da equipe",
      mensagem: `Deseja excluir ${usuario.nome} (${usuario.cargo ?? "sem cargo"})? Essa ação não pode ser desfeita.`,
      textoConfirmar: "Excluir",
      acao: async () => {
        try {
          await api.delete(`/usuarios/${usuario.id}`);
          if (editando?.id === usuario.id) setEditando(null);
          setAviso({ tipo: "sucesso", texto: `${usuario.nome} foi removido(a) da equipe.` });
          carregarUsuarios();
        } catch (e) {
          setAviso({ tipo: "erro", texto: mensagemDeErro(e, "Não foi possível excluir o membro da equipe.") });
        }
      },
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-gray-800">Equipe da Oficina</h1>
        <Link to="/permissoes" className="text-sm font-medium text-blue-600 hover:underline">
          Gerenciar perfis de acesso →
        </Link>
      </div>

      <Aviso aviso={aviso} onFechar={fecharAviso} />

      <UsuarioForm
        key={editando?.id ?? "novo"}
        usuarioEditando={editando}
        perfisDisponiveis={perfis}
        onEnviar={enviar}
        onCancelar={() => setEditando(null)}
      />

      <UsuarioLista
        usuarios={usuarios}
        usernameLogado={usernameLogado}
        onEditar={setEditando}
        onExcluir={excluir}
      />

      {modalConfirmacao}
    </div>
  );
}
