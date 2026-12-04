import { type FormEvent, useState } from "react";
import type { Permissao } from "../types/Permissao";
import Botao from "./Botao";

const campo =
  "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100";
const rotulo = "mb-1 block text-sm font-medium text-gray-700";

export type DadosPermissao = Omit<Permissao, "id">;

interface PermissaoFormProps {
  permissaoEditando?: Permissao | null;
  perfilDoSistema?: boolean; // ADMIN/USER: o nome não pode mudar
  onEnviar: (dados: DadosPermissao) => Promise<boolean>;
  onCancelar?: () => void;
}

/** Formulário controlado de perfil de acesso */
export default function PermissaoForm({ permissaoEditando, perfilDoSistema, onEnviar, onCancelar }: PermissaoFormProps) {
  const [nome, setNome] = useState(permissaoEditando?.nome ?? "");
  const [descricao, setDescricao] = useState(permissaoEditando?.descricao ?? "");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const salvou = await onEnviar({ nome, descricao });
    if (salvou && !permissaoEditando) {
      setNome("");
      setDescricao("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 font-semibold text-gray-800">
        {permissaoEditando ? `Editando perfil: ${permissaoEditando.nome}` : "Cadastrar perfil de acesso"}
      </h2>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={rotulo} htmlFor="perfil-nome">Nome do perfil</label>
          <input
            id="perfil-nome"
            className={campo}
            value={nome}
            onChange={(e) => setNome(e.target.value.toUpperCase().replace(/\s/g, "_"))}
            placeholder="Ex.: FINANCEIRO"
            disabled={perfilDoSistema}
            required
          />
          {perfilDoSistema && (
            <p className="mt-1 text-xs text-gray-500">Perfil do sistema: só a descrição pode ser alterada.</p>
          )}
        </div>
        <div className="md:col-span-2">
          <label className={rotulo} htmlFor="perfil-descricao">Descrição</label>
          <input
            id="perfil-descricao"
            className={campo}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex.: Acesso ao caixa e relatórios"
            required
          />
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Botao type="submit">{permissaoEditando ? "Salvar alterações" : "Cadastrar perfil"}</Botao>
        {permissaoEditando && (
          <Botao type="button" variante="neutro" onClick={onCancelar}>Cancelar</Botao>
        )}
      </div>
    </form>
  );
}
