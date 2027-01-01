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
      (select count(*)::int from campanhas c where c.empresa_id = e.id) as campanhas,
      (select count(*)::int from respostas r join campanhas c on c.id = r.campanha_id where c.empresa_id = e.id) as respostas
    from empresas e order by e.criado_em desc`;
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Empresas</h1>
        <form action={sair}><button className="secundario">Sair</button></form>
      </div>
      {senha === "ok" && <p className="aviso">Senha alterada.</p>}
      {senha === "erro" && <p className="erro">Não foi possível trocar a senha (atual incorreta ou nova com menos de 8 caracteres).</p>}
      <div className="card">
        {empresas.length === 0 ? <p>Nenhuma empresa cadastrada ainda.</p> : (
          <table><thead><tr><th>Empresa</th><th>CNPJ</th><th>Campanhas</th><th>Respostas</th><th></th></tr></thead>
          <tbody>{empresas.map((e: any) => (
            <tr key={e.id}><td>{e.nome}</td><td>{e.cnpj || "—"}</td><td>{e.campanhas}</td><td>{e.respostas}</td>
            <td><Link href={`/empresas/${e.id}`}>Abrir</Link></td></tr>
          ))}</tbody></table>
        )}
      </div>
      <div className="card">
        <h2>Nova empresa</h2>
        <form action={novaEmpresa}>
          <label>Nome<input name="nome" required /></label>
          <label>CNPJ (opcional)<input name="cnpj" /></label>
          <button type="submit">Cadastrar empresa</button>
        </form>
      </div>
      <div className="card">
        <h2>Trocar minha senha</h2>
        <form action={trocarSenha}>
          <label>Senha atual<input name="atual" type="password" required autoComplete="current-password" /></label>
          <label>Nova senha (mín. 8)<input name="nova" type="password" required autoComplete="new-password" /></label>
          <button type="submit" className="secundario">Trocar senha</button>
        </form>
      </div>
    </>
  );
}
