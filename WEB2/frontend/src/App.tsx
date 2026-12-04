import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import RequireAuth from "./components/RequireAuth";
import LoginPage from "./pages/LoginPage";
import Home from "./pages/Home";
import UsuariosPage from "./pages/UsuariosPage";
import PermissoesPage from "./pages/PermissoesPage";
import ClientesPage from "./pages/ClientesPage";
import OrdensServicoPage from "./pages/OrdensServicoPage";

const soAdmin = (pagina: React.ReactNode) => <RequireAuth papel="ADMIN">{pagina}</RequireAuth>;

/** Redireciona rotas antigas mantendo a query string (ex.: /itens-servico?ordem=1) */
function Redirecionar({ para }: { para: string }) {
  const { search } = useLocation();
  return <Navigate to={`${para}${search}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireAuth><Layout /></RequireAuth>}>
        <Route path="/" element={<Home />} />
        <Route path="/usuarios" element={soAdmin(<UsuariosPage />)} />
        <Route path="/permissoes" element={soAdmin(<PermissoesPage />)} />
        <Route path="/clientes" element={<ClientesPage />} />
        <Route path="/ordens-servico" element={<OrdensServicoPage />} />

        {/* Rotas antigas, unificadas nas telas acima */}
        <Route path="/carros" element={<Redirecionar para="/clientes" />} />
        <Route path="/itens-servico" element={<Redirecionar para="/ordens-servico" />} />
        <Route path="/usuarios/:id" element={<Navigate to="/usuarios" replace />} />
        <Route path="/permissoes/:id" element={<Navigate to="/permissoes" replace />} />
        <Route path="/atribuir-permissoes" element={<Navigate to="/usuarios" replace />} />

        <Route
          path="*"
          element={<h1 className="text-2xl font-bold text-gray-800">404 - Página não encontrada</h1>}
        />
      </Route>
    </Routes>
  );
}
