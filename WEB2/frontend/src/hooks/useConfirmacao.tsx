import { useCallback, useState } from "react";
import ConfirmModal from "../components/ConfirmModal";

export interface PedidoConfirmacao {
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  variante?: "perigo" | "primario";
  /** Executada ao confirmar; o modal fecha quando ela termina (com sucesso ou erro) */
  acao: () => Promise<void> | void;
}

/**
 * Um único ConfirmModal por página.
 * Uso: const { modalConfirmacao, pedirConfirmacao } = useConfirmacao();
 */
export function useConfirmacao() {
  const [pedido, setPedido] = useState<PedidoConfirmacao | null>(null);
  const [processando, setProcessando] = useState(false);

  const cancelar = useCallback(() => {
    if (!processando) setPedido(null);
  }, [processando]);

  async function confirmar() {
    if (!pedido) return;
    setProcessando(true);
    try {
      await pedido.acao();
    } finally {
      setProcessando(false);
      setPedido(null);
    }
  }

  const modalConfirmacao = (
    <ConfirmModal
      aberto={pedido !== null}
      titulo={pedido?.titulo ?? ""}
      mensagem={pedido?.mensagem ?? ""}
      textoConfirmar={pedido?.textoConfirmar}
      variante={pedido?.variante}
      processando={processando}
      onConfirmar={confirmar}
      onCancelar={cancelar}
    />
  );

  return { modalConfirmacao, pedirConfirmacao: setPedido };
}
