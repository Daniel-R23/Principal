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
    <div className="card" style={{ maxWidth: 460, margin: "40px auto" }}>
      <p style={{ fontSize: "3rem", margin: 0, textAlign: "center" }} aria-hidden>📊</p>
      <h1 style={{ textAlign: "center" }}>Área do gestor</h1>
      <p className="suave" style={{ textAlign: "center", fontSize: "1.05rem" }}>
        Aqui o gestor ou consultor vê os resultados. Os colaboradores respondem pelo link da campanha, sem login e de forma anônima.
      </p>
      {erro && <p className="erro">❌ E-mail ou senha inválidos. Confira e tente de novo.</p>}
      <form action={entrar}>
        <label>E-mail<input name="email" type="email" required autoComplete="username" placeholder="seu@email.com" /></label>
        <label>Senha<input name="senha" type="password" required autoComplete="current-password" placeholder="••••••••" /></label>
        <button type="submit" className="grande">🔑 Entrar</button>
      </form>
    </div>
  );
}
