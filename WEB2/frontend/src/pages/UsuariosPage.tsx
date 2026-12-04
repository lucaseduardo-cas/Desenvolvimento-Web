import { useCallback, useEffect, useState } from "react";
import api, { mensagemDeErro } from "../services/api";
import { obterSessao } from "../services/auth";
import type { Usuario } from "../types/Usuario";
import UsuarioForm, { type DadosUsuario } from "../components/UsuarioForm";
import Botao from "../components/Botao";
import Aviso, { type AvisoTipo } from "../components/Aviso";
import { useConfirmacao } from "../hooks/useConfirmacao";

const coresPerfil: Record<string, string> = {
  ADMIN: "bg-purple-100 text-purple-800",
  USER: "bg-gray-100 text-gray-700",
};

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [aviso, setAviso] = useState<AvisoTipo>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);
  const { modalConfirmacao, pedirConfirmacao } = useConfirmacao();
  const usernameLogado = obterSessao()?.username;

  function carregarUsuarios() {
    api.get<Usuario[]>("/usuarios").then((res) => setUsuarios(res.data));
  }

  useEffect(() => {
    carregarUsuarios();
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
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Equipe da Oficina</h1>

      <Aviso aviso={aviso} onFechar={fecharAviso} />

      <UsuarioForm
        key={editando?.id ?? "novo"}
        usuarioEditando={editando}
        onEnviar={enviar}
        onCancelar={() => setEditando(null)}
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {usuarios.map((usuario) => {
          const ehVoce = usuario.username === usernameLogado;
          return (
          <div key={usuario.id} className="flex flex-col justify-between rounded-lg bg-white p-4 shadow">
            <div className="mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-800">{usuario.nome}</h2>
                {ehVoce && (
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Você</span>
                )}
              </div>
              <p className="mb-2 text-sm font-medium text-blue-700">{usuario.cargo ?? "Sem cargo"}</p>
              <p className="text-sm text-gray-500">Login: {usuario.username}</p>
              {usuario.email && <p className="text-sm text-gray-500">{usuario.email}</p>}
              <div className="mt-2 flex flex-wrap gap-1">
                {usuario.permissoes?.map((p) => (
                  <span
                    key={p.id}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${coresPerfil[p.nome] ?? "bg-gray-100 text-gray-700"}`}
                  >
                    {p.nome}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Botao variante="neutro" onClick={() => setEditando(usuario)}>Editar</Botao>
              {!ehVoce && <Botao variante="perigo" onClick={() => excluir(usuario)}>Excluir</Botao>}
            </div>
          </div>
          );
        })}
      </div>

      {modalConfirmacao}
    </div>
  );
}
