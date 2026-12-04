import type { Usuario } from "../types/Usuario";
import UsuarioCard from "./UsuarioCard";

interface UsuarioListaProps {
  usuarios: Usuario[];
  usernameLogado?: string;
  onEditar: (usuario: Usuario) => void;
  onExcluir: (usuario: Usuario) => void;
}

/** Listagem da equipe em cards */
export default function UsuarioLista({ usuarios, usernameLogado, onEditar, onExcluir }: UsuarioListaProps) {
  if (usuarios.length === 0) return <p className="text-gray-500">Nenhum membro da equipe cadastrado.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {usuarios.map((u) => (
        <UsuarioCard
          key={u.id}
          usuario={u}
          ehVoce={u.username === usernameLogado}
          onEditar={onEditar}
          onExcluir={onExcluir}
        />
      ))}
    </div>
  );
}
