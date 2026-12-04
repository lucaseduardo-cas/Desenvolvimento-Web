import { STATUS_OS, type StatusOS } from "../types/OrdemServico";

const cores: Record<StatusOS, string> = {
  ABERTA: "bg-yellow-100 text-yellow-800",
  EM_ANDAMENTO: "bg-blue-100 text-blue-800",
  CONCLUIDA: "bg-green-100 text-green-800",
};

export default function StatusBadge({ status }: { status: StatusOS }) {
  const rotulo = STATUS_OS.find((s) => s.valor === status)?.rotulo ?? status;
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cores[status] ?? "bg-gray-100 text-gray-800"}`}>
      {rotulo}
    </span>
  );
}
