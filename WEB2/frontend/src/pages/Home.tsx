import { Link } from "react-router-dom";
import { obterSessao, temPapel } from "../services/auth";

const atalho = "block rounded-lg bg-white p-5 shadow transition hover:shadow-md";

export default function Home() {
  const sessao = obterSessao();
  return (
    <div>
      <div className="mb-6 rounded-lg bg-white p-8 text-center shadow">
        <h1 className="mb-2 text-3xl font-bold text-blue-600">Oficina Mecânica</h1>
        <p className="text-gray-600">
          Olá, {sessao?.nome}. Gerencie clientes, veículos e ordens de serviço da oficina.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/ordens-servico" className={atalho}>
          <h2 className="mb-1 text-lg font-semibold text-gray-800">Ordens de Serviço</h2>
          <p className="text-sm text-gray-500">Abrir OS, atribuir mecânico e lançar peças e serviços.</p>
        </Link>
        <Link to="/clientes" className={atalho}>
          <h2 className="mb-1 text-lg font-semibold text-gray-800">Clientes e Veículos</h2>
          <p className="text-sm text-gray-500">Cadastro de clientes e dos veículos de cada um.</p>
        </Link>
        {temPapel("ADMIN") && (
          <Link to="/usuarios" className={atalho}>
            <h2 className="mb-1 text-lg font-semibold text-gray-800">Equipe</h2>
            <p className="text-sm text-gray-500">Funcionários, cargos e perfis de acesso.</p>
          </Link>
        )}
      </div>
    </div>
  );
}
