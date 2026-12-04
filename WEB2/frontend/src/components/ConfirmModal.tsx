import { useEffect } from "react";
import Botao from "./Botao";

interface ConfirmModalProps {
  aberto: boolean;
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  /** "perigo" (vermelho) para exclusões, "primario" (azul) para salvar edições */
  variante?: "perigo" | "primario";
  processando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export default function ConfirmModal({
  aberto,
  titulo,
  mensagem,
  textoConfirmar = "Confirmar",
  variante = "perigo",
  processando = false,
  onConfirmar,
  onCancelar,
}: ConfirmModalProps) {
  // Fecha com a tecla Esc
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && onCancelar();
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, onCancelar]);

  if (!aberto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onCancelar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-titulo"
        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-titulo" className="mb-2 text-lg font-bold text-gray-800">
          {titulo}
        </h2>
        <p className="mb-6 text-gray-600">{mensagem}</p>
        <div className="flex justify-end gap-2">
          <Botao variante="neutro" onClick={onCancelar} disabled={processando}>Cancelar</Botao>
          <Botao variante={variante} onClick={onConfirmar} disabled={processando} autoFocus>
            {processando ? "Aguarde..." : textoConfirmar}
          </Botao>
        </div>
      </div>
    </div>
  );
}
