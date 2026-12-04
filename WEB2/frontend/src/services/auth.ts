const TOKEN = "token";
const USUARIO = "usuario";

export interface Sessao {
  token: string;
  nome: string;
  username: string;
  permissoes: string[];
}

export function salvarSessao(sessao: Sessao) {
  localStorage.setItem(TOKEN, sessao.token);
  localStorage.setItem(USUARIO, JSON.stringify(sessao));
}

export function obterToken() {
  return localStorage.getItem(TOKEN);
}

/** Lê o "sub" (username) do JWT — usado para sessões salvas antes do login devolver o username */
function usernameDoToken(token: string): string {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).sub ?? "";
  } catch {
    return "";
  }
}

export function obterSessao(): Sessao | null {
  const u = localStorage.getItem(USUARIO);
  if (!u) return null;
  const sessao = JSON.parse(u) as Sessao;
  return sessao.username ? sessao : { ...sessao, username: usernameDoToken(sessao.token) };
}

export function temPapel(papel: string) {
  return obterSessao()?.permissoes.includes(papel) ?? false;
}

export function sair() {
  localStorage.removeItem(TOKEN);
  localStorage.removeItem(USUARIO);
}
