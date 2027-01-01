import { redirect } from "next/navigation";
import Link from "next/link";
import { garantirBanco, sql } from "@/lib/db";
import { usuarioDaSessao, encerrarSessao, hashSenha, verificarSenha } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function novaEmpresa(form: FormData) {
  "use server";
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const nome = String(form.get("nome") || "").trim();
  const cnpj = String(form.get("cnpj") || "").trim() || null;
  if (!nome) redirect("/dashboard");
  const q = sql();
  const [e] = await q`insert into empresas (nome, cnpj, criado_por) values (${nome}, ${cnpj}, ${uid}) returning id`;
  redirect(`/empresas/${e.id}`);
}

async function trocarSenha(form: FormData) {
  "use server";
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const atual = String(form.get("atual") || "");
  const nova = String(form.get("nova") || "");
  const q = sql();
  const [u] = await q`select senha_hash from usuarios where id = ${uid}`;
  if (!u || !verificarSenha(atual, u.senha_hash) || nova.length < 8) redirect("/dashboard?senha=erro");
  await q`update usuarios set senha_hash = ${hashSenha(nova)} where id = ${uid}`;
  redirect("/dashboard?senha=ok");
}

async function sair() { "use server"; await encerrarSessao(); redirect("/login"); }

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ senha?: string }> }) {
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const { senha } = await searchParams;
  const q = sql();
  const empresas = await q`
    select e.id, e.nome, e.cnpj,
      (select count(*)::int from setores s where s.empresa_id = e.id) as setores,
      (select count(*)::int from campanhas c where c.empresa_id = e.id) as campanhas,
      (select count(*)::int from respostas r join campanhas c on c.id = r.campanha_id where c.empresa_id = e.id) as respostas
    from empresas e order by e.criado_em desc`;
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <h1>🏭 Empresas</h1>
        <form action={sair}><button className="secundario">🚪 Sair</button></form>
      </div>
      <p className="suave" style={{ fontSize: "1.05rem" }}>Toque numa empresa para ver setores, campanhas e resultados com gráficos.</p>
      {senha === "ok" && <p className="ok">✅ Senha alterada.</p>}
      {senha === "erro" && <p className="erro">❌ Não foi possível trocar a senha (atual incorreta ou nova com menos de 8 caracteres).</p>}
      {empresas.length === 0
        ? <div className="card"><p style={{ fontSize: "1.1rem" }}>Nenhuma empresa cadastrada ainda. Cadastre a primeira abaixo 👇</p></div>
        : (
          <div className="grade duas">
            {empresas.map((e: any) => (
              <Link key={e.id} href={`/empresas/${e.id}`} className="card empresa-card" style={{ margin: 0 }}>
                <h2 style={{ marginBottom: 4 }}>{e.nome}</h2>
                {e.cnpj && <p className="suave" style={{ margin: "0 0 10px" }}>CNPJ {e.cnpj}</p>}
                <p style={{ margin: 0, fontSize: "1.05rem" }}>
                  🗂️ {e.setores} setor(es) · 📋 {e.campanhas} campanha(s) · 💬 <strong>{e.respostas}</strong> resposta(s)
                </p>
                <p style={{ margin: "12px 0 0", fontWeight: 800, color: "var(--azul)" }}>Abrir empresa ➡️</p>
              </Link>
            ))}
          </div>
        )}
      <div className="grade duas">
        <div className="card">
          <h2>➕ Nova empresa</h2>
          <form action={novaEmpresa}>
            <label>Nome da empresa<input name="nome" required placeholder="Ex.: Transportes Exemplo LTDA" /></label>
            <label>CNPJ (opcional)<input name="cnpj" placeholder="00.000.000/0001-00" /></label>
            <button type="submit" className="grande verde">Cadastrar empresa</button>
          </form>
        </div>
        <div className="card">
          <h2>🔐 Trocar minha senha</h2>
          <form action={trocarSenha}>
            <label>Senha atual<input name="atual" type="password" required autoComplete="current-password" /></label>
            <label>Nova senha (mín. 8 caracteres)<input name="nova" type="password" required autoComplete="new-password" /></label>
            <button type="submit" className="secundario" style={{ width: "100%" }}>Trocar senha</button>
          </form>
        </div>
      </div>
    </>
  );
}
