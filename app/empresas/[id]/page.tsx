import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { garantirBanco, sql, questionarioAtualId } from "@/lib/db";
import { usuarioDaSessao } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function novoSetor(form: FormData) {
  "use server";
  if (!(await usuarioDaSessao())) redirect("/login");
  await garantirBanco();
  const empresaId = String(form.get("empresa_id"));
  const nome = String(form.get("nome") || "").trim();
  if (nome) {
    const q = sql();
    await q`insert into setores (empresa_id, nome) values (${empresaId}, ${nome}) on conflict do nothing`;
  }
  redirect(`/empresas/${empresaId}`);
}

async function novaCampanha(form: FormData) {
  "use server";
  if (!(await usuarioDaSessao())) redirect("/login");
  await garantirBanco();
  const empresaId = String(form.get("empresa_id"));
  const titulo = String(form.get("titulo") || "").trim();
  const meta = Math.max(0, Number(form.get("meta") || 0) || 0);
  const inicio = String(form.get("inicio") || "") || null;
  const fim = String(form.get("fim") || "") || null;
  if (!titulo) redirect(`/empresas/${empresaId}`);
  const q = sql();
  const token = randomBytes(18).toString("base64url");
  const [c] = await q`insert into campanhas (empresa_id, questionario_id, titulo, token, meta_respondentes, inicio, fim)
    values (${empresaId}, ${await questionarioAtualId()}, ${titulo}, ${token}, ${meta}, ${inicio}, ${fim}) returning id`;
  redirect(`/campanhas/${c.id}`);
}

export default async function Empresa({ params }: { params: Promise<{ id: string }> }) {
  if (!(await usuarioDaSessao())) redirect("/login");
  await garantirBanco();
  const { id } = await params;
  const q = sql();
  const [empresa] = await q`select id, nome, cnpj from empresas where id = ${id}`;
  if (!empresa) notFound();
  const setores = await q`select id, nome from setores where empresa_id = ${id} order by nome`;
  const campanhas = await q`
    select c.id, c.titulo, c.token, c.meta_respondentes, c.inicio, c.fim, c.ativa,
      (select count(*)::int from respostas r where r.campanha_id = c.id) as respostas
    from campanhas c where c.empresa_id = ${id} order by c.criado_em desc`;
  const h = await headers();
  const origem = `${h.get("x-forwarded-proto") || "https"}://${h.get("host")}`;
  return (
    <>
      <p><Link href="/dashboard">← Empresas</Link></p>
      <h1>{empresa.nome}</h1>
      {empresa.cnpj && <p><small>CNPJ {empresa.cnpj}</small></p>}
      <div className="card">
        <h2>Setores</h2>
        {setores.length === 0 ? <p>Nenhum setor. Cadastre os setores antes de divulgar o link — o colaborador escolhe o setor ao responder.</p>
          : <ul>{setores.map((s: any) => <li key={s.id}>{s.nome}</li>)}</ul>}
        <form action={novoSetor} style={{ display: "flex", gap: 8 }}>
          <input type="hidden" name="empresa_id" value={empresa.id} />
          <input name="nome" placeholder="Nome do setor" required style={{ margin: 0 }} />
          <button type="submit" className="secundario">Adicionar</button>
        </form>
      </div>
      <div className="card">
        <h2>Campanhas de avaliação</h2>
        {campanhas.length === 0 ? <p>Nenhuma campanha ainda.</p> : (
          <table><thead><tr><th>Título</th><th>Respostas / meta</th><th>Período</th><th>Link público</th><th></th></tr></thead>
          <tbody>{campanhas.map((c: any) => (
            <tr key={c.id}>
              <td>{c.titulo}{c.ativa ? "" : " (encerrada)"}</td>
              <td>{c.respostas} / {c.meta_respondentes || "—"}</td>
              <td>{c.inicio ? new Date(c.inicio).toLocaleDateString("pt-BR") : "—"} a {c.fim ? new Date(c.fim).toLocaleDateString("pt-BR") : "—"}</td>
              <td><code style={{ wordBreak: "break-all" }}>{origem}/responder/{c.token}</code></td>
              <td><Link href={`/campanhas/${c.id}`}>Resultados</Link></td>
            </tr>
          ))}</tbody></table>
        )}
      </div>
      <div className="card">
        <h2>Nova campanha</h2>
        <form action={novaCampanha}>
          <input type="hidden" name="empresa_id" value={empresa.id} />
          <label>Título<input name="titulo" required placeholder="Ex.: Avaliação 2027 — 1º ciclo" /></label>
          <label>Meta de respondentes<input name="meta" type="number" min="0" defaultValue="0" /></label>
          <label>Início<input name="inicio" type="date" /></label>
          <label>Fim<input name="fim" type="date" /></label>
          <button type="submit">Criar campanha e gerar link</button>
        </form>
      </div>
    </>
  );
}
