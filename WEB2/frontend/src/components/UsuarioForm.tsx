import { type FormEvent, useState } from "react";
import { CARGOS, type Usuario } from "../types/Usuario";
import type { Permissao } from "../types/Permissao";
import Botao from "./Botao";

const campo =
  "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none";
const rotulo = "mb-1 block text-sm font-medium text-gray-700";

export interface DadosUsuario {
  nome: string;
  username: string;
  email: string;
  senha?: string;
  cargo: string;
  permissoes: string[]; // nomes: ["ADMIN", "USER"]
}

interface UsuarioFormProps {
  usuarioEditando?: Usuario | null;
  perfisDisponiveis: Permissao[]; // vindos de GET /api/permissoes
  /** Devolve true quando salvou (o formulário de cadastro é limpo) */
  onEnviar: (dados: DadosUsuario) => Promise<boolean>;
  onCancelar?: () => void;
}

export default function UsuarioForm({ usuarioEditando, perfisDisponiveis, onEnviar, onCancelar }: UsuarioFormProps) {
  const [nome, setNome] = useState(usuarioEditando?.nome ?? "");
  const [username, setUsername] = useState(usuarioEditando?.username ?? "");
  const [email, setEmail] = useState(usuarioEditando?.email ?? "");
  const [senha, setSenha] = useState("");
  const [cargo, setCargo] = useState(usuarioEditando?.cargo ?? "");
  const [perfis, setPerfis] = useState<string[]>(
    usuarioEditando?.permissoes?.map((p) => p.nome) ?? ["USER"]
  );
  const [erro, setErro] = useState("");

  function alternarPerfil(nomePerfil: string) {
    setPerfis((atual) =>
      atual.includes(nomePerfil) ? atual.filter((p) => p !== nomePerfil) : [...atual, nomePerfil]
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (perfis.length === 0) {
      setErro("Selecione ao menos um perfil de acesso.");
      return;
    }
    setErro("");
    const dados: DadosUsuario = { nome, username, email, cargo, permissoes: perfis };
    if (senha) dados.senha = senha;

    const salvou = await onEnviar(dados);
    if (salvou && !usuarioEditando) {
      setNome("");
      setUsername("");
      setEmail("");
      setSenha("");
      setCargo("");
      setPerfis(["USER"]);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 font-semibold text-gray-800">
        {usuarioEditando ? `Editando: ${usuarioEditando.nome}` : "Cadastrar membro da equipe"}
      </h2>

      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={rotulo} htmlFor="usuario-nome">Nome</label>
          <input id="usuario-nome" className={campo} value={nome} onChange={(e) => setNome(e.target.value)} required />
        </div>
        <div>
          <label className={rotulo} htmlFor="usuario-cargo">Cargo</label>
          <select id="usuario-cargo" className={campo} value={cargo} onChange={(e) => setCargo(e.target.value)} required>
            <option value="">Selecione...</option>
            {CARGOS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={rotulo} htmlFor="usuario-email">E-mail</label>
          <input id="usuario-email" className={campo} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className={rotulo} htmlFor="usuario-login">Usuário (login)</label>
          <input id="usuario-login" className={campo} value={username} onChange={(e) => setUsername(e.target.value)} required />
        </div>
        <div>
          <label className={rotulo} htmlFor="usuario-senha">
            {usuarioEditando ? "Nova senha (opcional)" : "Senha"}
          </label>
          <input
            id="usuario-senha"
            className={campo}
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required={!usuarioEditando}
          />
        </div>
        <fieldset>
          <legend className={rotulo}>Perfis de acesso</legend>
          <div className="flex flex-col gap-1 pt-1">
            {perfisDisponiveis.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={perfis.includes(p.nome)}
                  onChange={() => alternarPerfil(p.nome)}
                />
                {p.nome} - {p.descricao}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {erro && <p className="mt-3 rounded-md bg-red-100 px-3 py-2 text-sm text-red-800">{erro}</p>}

      <div className="mt-4 flex gap-2">
        <Botao type="submit">{usuarioEditando ? "Salvar alterações" : "Cadastrar"}</Botao>
        {usuarioEditando && (
          <Botao type="button" variante="neutro" onClick={onCancelar}>Cancelar</Botao>
        )}
      </div>
    </form>
  );
}
