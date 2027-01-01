import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import { garantirBanco, sql } from "@/lib/db";
import { usuarioDaSessao } from "@/lib/auth";
import { escoreSaude, desfavoravel, classificar, media, MINIMO_SETOR } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function Campanha({ params }: { params: Promise<{ id: string }> }) {
  if (!(await usuarioDaSessao())) redirect("/login");
  await garantirBanco();
  const { id } = await params;
  const q = sql();
  const [campanha] = await q`
    select c.id, c.titulo, c.token, c.meta_respondentes, c.empresa_id, e.nome as empresa
    from campanhas c join empresas e on e.id = c.empresa_id where c.id = ${id}`;
  if (!campanha) notFound();

  const itens = await q`
    select r.setor_id, s.nome as setor, b.nome as bloco, b.ordem as bloco_ordem,
           p.id as pergunta_id, p.texto, p.negativo, p.ordem as pergunta_ordem, ri.valor
    from respostas r
    join resposta_itens ri on ri.resposta_id = r.id
    join perguntas p on p.id = ri.pergunta_id
    join blocos b on b.id = p.bloco_id
    left join setores s on s.id = r.setor_id
    where r.campanha_id = ${id}
    order by b.ordem, p.ordem`;
  const [contagem] = await q`select count(*)::int as n from respostas where campanha_id = ${id}`;
  const total: number = contagem.n;
  const meta: number = campanha.meta_respondentes;
  const sugestoes = await q`select sugestao from respostas where campanha_id = ${id} and sugestao is not null and sugestao <> '' order by criado_em`;

  const blocos = new Map<string, { escores: number[] }>();
  const perguntas = new Map<string, { texto: string; bloco: string; total: number; desfavoraveis: number }>();
  const setores = new Map<string, { nome: string; respondentes: Set<string>; escores: number[] }>();
  const respSetor = await q`select id, setor_id from respostas where campanha_id = ${id}`;
  const setorPorResposta = new Map(respSetor.map((r: any) => [r.id, r.setor_id]));
  // itens não trazem resposta_id; contagem de respondentes por setor vem de respSetor + nomes
  const nomesSetor = new Map<string, string>();
  for (const it of itens as any[]) if (it.setor_id) nomesSetor.set(it.setor_id, it.setor);
  for (const r of respSetor as any[]) {
    if (!r.setor_id) continue;
    if (!setores.has(r.setor_id)) setores.set(r.setor_id, { nome: nomesSetor.get(r.setor_id) || "Setor", respondentes: new Set(), escores: [] });
    setores.get(r.setor_id)!.respondentes.add(r.id);
  }
  for (const it of itens as any[]) {
    const saude = escoreSaude(it.valor, it.negativo);
    if (!blocos.has(it.bloco)) blocos.set(it.bloco, { escores: [] });
    blocos.get(it.bloco)!.escores.push(saude);
    if (!perguntas.has(it.pergunta_id)) perguntas.set(it.pergunta_id, { texto: it.texto, bloco: it.bloco, total: 0, desfavoraveis: 0 });
    const pg = perguntas.get(it.pergunta_id)!;
    pg.total++; if (desfavoravel(it.valor, it.negativo)) pg.desfavoraveis++;
    if (it.setor_id && setores.has(it.setor_id)) setores.get(it.setor_id)!.escores.push(saude);
  }
  void setorPorResposta;

  const h = await headers();
  const origem = `${h.get("x-forwarded-proto") || "https"}://${h.get("host")}`;

  return (
    <>
      <p><Link href={`/empresas/${campanha.empresa_id}`}>← {campanha.empresa}</Link></p>
      <h1>{campanha.titulo}</h1>
      <p>Link público para os colaboradores:<br /><code style={{ wordBreak: "break-all" }}>{origem}/responder/{campanha.token}</code></p>
      <div className="card">
        <h2>Adesão</h2>
        <p style={{ fontSize: "1.4rem", margin: 0 }}>{total} respostas{meta > 0 ? ` de ${meta} (${Math.round((total / meta) * 100)}%)` : ""}</p>
      </div>
      <p className="aviso">Escala (Nunca=0 … Sempre=10), faixas de classificação x/5 e a definição de resposta
      desfavorável são <strong>proposta a validar com Montenegro</strong> antes do uso oficial.</p>
      <div className="card">
        <h2>Escore por bloco (0–10, maior = mais saudável)</h2>
        {total === 0 ? <p>Ainda não há respostas.</p> : (
          <table><thead><tr><th>Bloco</th><th>Escore</th><th>Classificação</th></tr></thead>
          <tbody>{[...blocos.entries()].map(([nome, b]) => {
            const m = media(b.escores)!; const c = classificar(m);
            return <tr key={nome}><td>{nome}</td><td>{m.toFixed(1)}</td><td>{c.nivel}/5 — {c.rotulo}</td></tr>;
          })}</tbody></table>
        )}
      </div>
      <div className="card">
        <h2>Respostas desfavoráveis por pergunta</h2>
        {total === 0 ? <p>Ainda não há respostas.</p> : (
          <table><thead><tr><th>Pergunta</th><th>Bloco</th><th>% desfavoráveis</th></tr></thead>
          <tbody>{[...perguntas.values()]
            .sort((a, b) => (b.desfavoraveis / b.total) - (a.desfavoraveis / a.total))
            .map((p, i) => (
              <tr key={i}><td>{p.texto}</td><td>{p.bloco}</td>
              <td>{Math.round((p.desfavoraveis / p.total) * 100)}% ({p.desfavoraveis}/{p.total})</td></tr>
            ))}</tbody></table>
        )}
      </div>
      <div className="card">
        <h2>Corte por setor</h2>
        <p><small>Setores com menos de {MINIMO_SETOR} respondentes são ocultados para preservar o anonimato.</small></p>
        {setores.size === 0 ? <p>Ainda não há respostas.</p> : (
          <table><thead><tr><th>Setor</th><th>Respondentes</th><th>Escore geral</th></tr></thead>
          <tbody>{[...setores.values()].map((s, i) => (
            <tr key={i}><td>{s.nome}</td><td>{s.respondentes.size}</td>
            <td>{s.respondentes.size >= MINIMO_SETOR
              ? `${media(s.escores)!.toFixed(1)} (${classificar(media(s.escores)!).nivel}/5 — ${classificar(media(s.escores)!).rotulo})`
              : "oculto (mínimo de 5 respondentes)"}</td></tr>
          ))}</tbody></table>
        )}
      </div>
      <div className="card">
        <h2>Sugestões abertas ({sugestoes.length})</h2>
        {sugestoes.length === 0 ? <p>Nenhuma sugestão registrada.</p>
          : <ul>{sugestoes.map((s: any, i: number) => <li key={i}>{s.sugestao}</li>)}</ul>}
      </div>
    </>
  );
}
