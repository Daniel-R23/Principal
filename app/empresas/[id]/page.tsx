import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { garantirBanco, sql, questionarioAtualId } from "@/lib/db";
import { usuarioDaSessao } from "@/lib/auth";
import { acessoAoModulo } from "@/lib/acesso";
import { PLANOS, planoValido, podeVerAuditoria } from "@/lib/permissoes";
import { CRITERIOS_VERSAO_ATUAL } from "@/lib/criterios";
import { registrarEvento } from "@/lib/auditoria";
import CopiarLink from "@/app/components/copiar";
import { plural, periodoCampanha } from "@/lib/formatacao";

export const dynamic = "force-dynamic";

async function novoSetor(form: FormData) {
  "use server";
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const empresaId = String(form.get("empresa_id"));
  if (!(await acessoAoModulo(uid, empresaId, "avaliacao"))) redirect("/dashboard");
  const nome = String(form.get("nome") || "").trim();
  if (nome) {
    const q = sql();
    const inserido = await q`insert into setores (empresa_id, nome) values (${empresaId}, ${nome}) on conflict do nothing returning id`;
    if (inserido.length > 0) {
      await registrarEvento(q, {
        usuarioId: uid, empresaId, acao: "criar", entidade: "setor",
        entidadeId: inserido[0].id, detalhes: { nome },
      });
    }
  }
  redirect(`/empresas/${empresaId}`);
}

async function novaCampanha(form: FormData) {
  "use server";
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const empresaId = String(form.get("empresa_id"));
  if (!(await acessoAoModulo(uid, empresaId, "avaliacao"))) redirect("/dashboard");
  const titulo = String(form.get("titulo") || "").trim();
  const meta = Math.max(0, Number(form.get("meta") || 0) || 0);
  const inicio = String(form.get("inicio") || "") || null;
  const fim = String(form.get("fim") || "") || null;
  if (!titulo) redirect(`/empresas/${empresaId}`);
  const q = sql();
  const token = randomBytes(18).toString("base64url");
  const [c] = await q`insert into campanhas (empresa_id, questionario_id, titulo, token, meta_respondentes, inicio, fim, criterios_versao)
    values (${empresaId}, ${await questionarioAtualId()}, ${titulo}, ${token}, ${meta}, ${inicio}, ${fim}, ${CRITERIOS_VERSAO_ATUAL}) returning id`;
  await registrarEvento(q, {
    usuarioId: uid, empresaId, acao: "criar", entidade: "campanha",
    entidadeId: c.id, detalhes: { titulo, criterios_versao: CRITERIOS_VERSAO_ATUAL },
  });
  redirect(`/campanhas/${c.id}`);
}

export default async function Empresa({ params }: { params: Promise<{ id: string }> }) {
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const { id } = await params;
  const acesso = await acessoAoModulo(uid, id, "avaliacao");
  if (!acesso) notFound();
  const q = sql();
  const [empresa] = await q`select id, nome, cnpj, plano, demonstracao from empresas where id = ${id}`;
  if (!empresa) notFound();
  const temGrop = (await acessoAoModulo(uid, id, "grop")) !== null;
  const setores = await q`select id, nome,
      (select count(*)::int from respostas r join campanhas c on c.id = r.campanha_id
       where r.setor_id = setores.id and c.empresa_id = ${id}) as respostas
    from setores where empresa_id = ${id} order by nome`;
  const campanhas = await q`
    select c.id, c.titulo, c.token, c.meta_respondentes, c.inicio, c.fim, c.ativa, c.criterios_versao,
      (select count(*)::int from respostas r where r.campanha_id = c.id) as respostas
    from campanhas c where c.empresa_id = ${id} order by c.criado_em desc`;
  const historico = podeVerAuditoria(acesso)
    ? await q`select a.acao, a.entidade, a.criado_em, u.nome as usuario
        from auditoria a left join usuarios u on u.id = a.usuario_id
        where a.empresa_id = ${id} order by a.criado_em desc limit 20`
    : [];
  const h = await headers();
  const origem = `${h.get("x-forwarded-proto") || "https"}://${h.get("host")}`;
  return (
    <>
      <p className="trilha"><Link href="/dashboard">Empresas</Link> / {empresa.nome}</p>
      <div className="cabecalho-pagina">
        <h1>{empresa.nome}</h1>
        <p className="contexto">
          {empresa.cnpj ? `CNPJ ${empresa.cnpj} · ` : ""}
          Plano: {planoValido(empresa.plano) ? PLANOS[empresa.plano as keyof typeof PLANOS].nome : empresa.plano}
          {empresa.demonstracao ? " · dados fictícios de demonstração" : ""}
        </p>
      </div>

      <div className="card">
        <h2>Módulos</h2>
        <p className="legenda" style={{ marginBottom: 12 }}>
          Avaliação de riscos psicossociais: ativa neste plano.
        </p>
        {temGrop ? (
          <p style={{ margin: 0 }}>
            GRO-P: incluído no plano.{" "}
            <Link href={`/empresas/${empresa.id}/grop`}>Abrir módulo GRO-P</Link>
          </p>
        ) : (
          <p className="suave" style={{ margin: 0 }}>
            GRO-P: não incluído no plano atual.
          </p>
        )}
      </div>

      <div className="card">
        <h2>Campanhas de avaliação</h2>
        <p className="legenda">Link público de resposta, sem login, com anonimato dos respondentes.</p>
        {campanhas.length === 0 ? <p className="suave">Nenhuma campanha criada.</p> : (
          <div style={{ display: "grid", gap: 16 }}>
            {campanhas.map((c: any) => {
              const pct = c.meta_respondentes > 0 ? Math.min(100, Math.round((c.respostas / c.meta_respondentes) * 100)) : null;
              const link = `${origem}/responder/${c.token}`;
              return (
                <div key={c.id} className="campanha-item">
                  <h3>{c.titulo}{c.ativa ? "" : " (encerrada)"}</h3>
                  <p className="suave" style={{ margin: "4px 0 10px" }}>
                    <strong>{c.respostas}</strong> {c.respostas === 1 ? "resposta" : "respostas"}{c.meta_respondentes > 0 ? ` de ${c.meta_respondentes} esperadas (adesão de ${pct}%)` : ""}
                    {" · "}{periodoCampanha(c.inicio, c.fim) === "Período não informado" ? "Período não informado" : `Período: ${periodoCampanha(c.inicio, c.fim)}`}
                    {" · "}Critérios: {c.criterios_versao}
                  </p>
                  {pct !== null && (
                    <div className="barra-fundo" role="img" aria-label={`Adesão de ${pct}%`} style={{ marginBottom: 12 }}>
                      <div className="barra-preenchida" style={{ width: `${pct}%`, background: pct >= 70 ? "#1e7a46" : pct >= 40 ? "#b98a00" : "#b3261e" }} />
                    </div>
                  )}
                  <p className="link-publico" style={{ margin: "0 0 12px" }}>{link}</p>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <CopiarLink texto={link} />
                    <Link href={`/campanhas/${c.id}`} className="btn">Ver resultados</Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grade duas">
        <div className="card">
          <h2>Setores</h2>
          <p className="legenda">Setores disponíveis para seleção no questionário.</p>
          {setores.length === 0
            ? <p className="suave">Nenhum setor cadastrado.</p>
            : (
              <div className="chips">
                {setores.map((s: any) => (
                  <span key={s.id} className="chip">{s.nome} · {plural(s.respostas, "resposta", "respostas")}</span>
                ))}
              </div>
            )}
          <form action={novoSetor} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <input type="hidden" name="empresa_id" value={empresa.id} />
            <input name="nome" placeholder="Nome do setor (ex.: Produção)" required style={{ margin: 0 }} aria-label="Nome do setor" />
            <button type="submit">Adicionar</button>
          </form>
        </div>

        <div className="card">
          <h2>Nova campanha</h2>
          <form action={novaCampanha}>
            <input type="hidden" name="empresa_id" value={empresa.id} />
            <label>Título<input name="titulo" required placeholder="Ex.: Avaliação 2027 — 1º ciclo" /></label>
            <label>Meta de respondentes<input name="meta" type="number" min="0" defaultValue="0" /></label>
            <label>Data de início<input name="inicio" type="date" /></label>
            <label>Data de término<input name="fim" type="date" /></label>
            <button type="submit">Criar campanha e gerar link</button>
          </form>
        </div>
      </div>

      {historico.length > 0 && (
        <div className="card">
          <h2>Histórico</h2>
          <p className="legenda">Registro de ações nesta empresa. Respostas individuais não são registradas.</p>
          <div style={{ display: "grid", gap: 6 }}>
            {historico.map((a: any, i: number) => (
              <p key={i} className="suave" style={{ margin: 0 }}>
                {new Date(a.criado_em).toLocaleString("pt-BR")} · {a.usuario ?? "usuário"} · {a.acao} · {a.entidade}
              </p>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
