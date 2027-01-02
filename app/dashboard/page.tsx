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
      <div className="cabecalho-pagina" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1>Empresas</h1>
          <p className="contexto">Empresas atendidas, campanhas de avaliação e resultados.</p>
        </div>
        <form action={sair}><button className="secundario">Sair</button></form>
      </div>
      {senha === "ok" && <p className="ok">Senha alterada com sucesso.</p>}
      {senha === "erro" && <p className="erro">Não foi possível trocar a senha: confira a senha atual e use ao menos 8 caracteres na nova.</p>}
      {empresas.length === 0
        ? <div className="card vazio"><h2>Nenhuma empresa cadastrada</h2><p className="suave">Cadastre a primeira empresa no formulário abaixo para criar setores e campanhas de avaliação.</p></div>
        : (
          <div className="grade duas">
            {empresas.map((e: any) => (
              <Link key={e.id} href={`/empresas/${e.id}`} className="card empresa-card">
                <h2 style={{ marginBottom: 2 }}>{e.nome}</h2>
                {e.cnpj && <p className="suave" style={{ margin: 0 }}>CNPJ {e.cnpj}</p>}
                <p className="metricas">
                  {e.setores} setor(es) · {e.campanhas} campanha(s) · <strong>{e.respostas}</strong> resposta(s) recebida(s)
                </p>
                <p className="abrir">Abrir empresa</p>
              </Link>
            ))}
          </div>
        )}
      <div className="grade duas">
        <div className="card">
          <h2>Nova empresa</h2>
          <form action={novaEmpresa}>
            <label>Nome da empresa<input name="nome" required placeholder="Ex.: Transportes Exemplo LTDA" /></label>
            <label>CNPJ (opcional)<input name="cnpj" placeholder="00.000.000/0001-00" /></label>
            <button type="submit">Cadastrar empresa</button>
          </form>
        </div>
        <div className="card">
          <h2>Alterar senha</h2>
          <form action={trocarSenha}>
            <label>Senha atual<input name="atual" type="password" required autoComplete="current-password" /></label>
            <label>Nova senha (mínimo de 8 caracteres)<input name="nova" type="password" required autoComplete="new-password" /></label>
            <button type="submit" className="secundario">Alterar senha</button>
          </form>
        </div>
      </div>
    </>
  );
}
