import { redirect } from "next/navigation";
import { garantirBanco, sql } from "@/lib/db";
import { verificarSenha, criarSessao, usuarioDaSessao } from "@/lib/auth";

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
  redirect("/dashboard");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await usuarioDaSessao()) redirect("/dashboard");
  const { erro } = await searchParams;
  return (
    <div className="card" style={{ maxWidth: 420, margin: "48px auto" }}>
      <h1>Avaliação de Riscos Psicossociais</h1>
      <p><small>Acesso do gestor/consultor. Colaboradores respondem pelo link da campanha, sem login.</small></p>
      {erro && <p className="erro">E-mail ou senha inválidos.</p>}
      <form action={entrar}>
        <label>E-mail<input name="email" type="email" required autoComplete="username" /></label>
        <label>Senha<input name="senha" type="password" required autoComplete="current-password" /></label>
        <button type="submit" style={{ width: "100%" }}>Entrar</button>
      </form>
    </div>
  );
}
