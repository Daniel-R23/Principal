import { redirect } from "next/navigation";
import { garantirBanco, sql } from "@/lib/db";
import { verificarSenha, criarSessao, usuarioDaSessao } from "@/lib/auth";
import { registrarEvento } from "@/lib/auditoria";

export const dynamic = "force-dynamic";

async function entrar(form: FormData) {
  "use server";
  await garantirBanco();
  const email = String(form.get("email") || "").trim().toLowerCase();
  const senha = String(form.get("senha") || "");
  const q = sql();
  const [u] = await q`select id, senha_hash from usuarios where lower(email) = ${email}`;
  if (!u || !verificarSenha(senha, u.senha_hash)) redirect("/login?erro=1");
  await criarSessao(u.id);
  await registrarEvento(q, {
    usuarioId: u.id, acao: "login", entidade: "usuario", entidadeId: u.id,
  });
  redirect("/dashboard");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await usuarioDaSessao()) redirect("/dashboard");
  const { erro } = await searchParams;
  return (
    <div className="card" style={{ maxWidth: 440, margin: "48px auto 0" }}>
      <h1>Área do gestor</h1>
      <p className="suave">Acesso restrito ao gestor ou consultor responsável.</p>
      {erro && <p className="erro">E-mail ou senha inválidos. Confira os dados e tente novamente.</p>}
      <form action={entrar}>
        <label>E-mail<input name="email" type="email" required autoComplete="username" placeholder="seu@email.com" /></label>
        <label>Senha<input name="senha" type="password" required autoComplete="current-password" /></label>
        <button type="submit" className="grande">Entrar</button>
      </form>
    </div>
  );
}
