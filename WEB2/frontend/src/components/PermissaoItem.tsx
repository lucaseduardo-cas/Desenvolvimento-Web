import type { Permissao } from "../types/Permissao";
import Botao from "./Botao";

interface PermissaoItemProps {
  permissao: Permissao;
  perfilDoSistema: boolean;
  onEditar: (permissao: Permissao) => void;
  onExcluir: (permissao: Permissao) => void;
}

/** Linha de um perfil de acesso na listagem */
export default function PermissaoItem({ permissao, perfilDoSistema, onEditar, onExcluir }: PermissaoItemProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 p-4" aria-label={`Perfil ${permissao.nome}`}>
      <div>
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold text-gray-800">{permissao.nome}</span>
          {perfilDoSistema && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">do sistema</span>
          )}
        </div>
        <p className="text-sm text-gray-500">{permissao.descricao}</p>
      </div>
      <div className="flex gap-2">
        <Botao variante="neutro" onClick={() => onEditar(permissao)}>Editar</Botao>
        {!perfilDoSistema && <Botao variante="perigo" onClick={() => onExcluir(permissao)}>Excluir</Botao>}
      </div>
    </li>
  );
}
