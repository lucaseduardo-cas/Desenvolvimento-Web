import { useEffect } from "react";

export type AvisoTipo = { tipo: "sucesso" | "erro"; texto: string } | null;

interface AvisoProps {
  aviso: AvisoTipo;
  onFechar: () => void;
}

/** Banner de feedback. Mensagens de sucesso somem sozinhas após 4s; erros ficam até fechar. */
export default function Aviso({ aviso, onFechar }: AvisoProps) {
  useEffect(() => {
    if (aviso?.tipo !== "sucesso") return;
    const t = setTimeout(onFechar, 4000);
    return () => clearTimeout(t);
  }, [aviso, onFechar]);

  if (!aviso) return null;
  const cores =
    aviso.tipo === "sucesso"
      ? "border-green-200 bg-green-100 text-green-800"
      : "border-red-200 bg-red-100 text-red-800";

  return (
    <div
      role={aviso.tipo === "erro" ? "alert" : "status"}
      className={`mb-4 flex items-start justify-between gap-4 rounded-md border px-4 py-3 ${cores}`}
    >
      <span>{aviso.texto}</span>
      <button className="cursor-pointer font-bold" onClick={onFechar} aria-label="Fechar aviso">
        ×
      </button>
    </div>
  );
}
