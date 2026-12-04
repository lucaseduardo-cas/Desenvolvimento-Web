import { PERFIS_DO_SISTEMA, type Permissao } from "../types/Permissao";
import PermissaoItem from "./PermissaoItem";

interface PermissaoListaProps {
  permissoes: Permissao[];
  onEditar: (permissao: Permissao) => void;
  onExcluir: (permissao: Permissao) => void;
}

/** Listagem dos perfis de acesso */
export default function PermissaoLista({ permissoes, onEditar, onExcluir }: PermissaoListaProps) {
  if (permissoes.length === 0) return <p className="text-gray-500">Nenhum perfil cadastrado.</p>;
  return (
    <ul className="divide-y divide-gray-200 rounded-lg bg-white shadow">
      {permissoes.map((p) => (
        <PermissaoItem
          key={p.id}
          permissao={p}
          perfilDoSistema={PERFIS_DO_SISTEMA.includes(p.nome)}
          onEditar={onEditar}
          onExcluir={onExcluir}
        />
      ))}
    </ul>
  );
}
