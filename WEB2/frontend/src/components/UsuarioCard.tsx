import type { Usuario } from "../types/Usuario";
import Botao from "./Botao";

const coresPerfil: Record<string, string> = {
  ADMIN: "bg-purple-100 text-purple-800",
  USER: "bg-gray-100 text-gray-700",
};

interface UsuarioCardProps {
  usuario: Usuario;
  ehVoce: boolean;
  onEditar: (usuario: Usuario) => void;
  onExcluir: (usuario: Usuario) => void;
}

/** Item da listagem da equipe: dados, cargo e perfis de acesso */
export default function UsuarioCard({ usuario, ehVoce, onEditar, onExcluir }: UsuarioCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-lg bg-white p-4 shadow">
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
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${coresPerfil[p.nome] ?? "bg-amber-100 text-amber-800"}`}
            >
              {p.nome}
            </span>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <Botao variante="neutro" onClick={() => onEditar(usuario)}>Editar</Botao>
        {!ehVoce && <Botao variante="perigo" onClick={() => onExcluir(usuario)}>Excluir</Botao>}
      </div>
    </div>
  );
}
