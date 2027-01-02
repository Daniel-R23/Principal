import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import { garantirBanco, sql } from "@/lib/db";
import { usuarioDaSessao } from "@/lib/auth";
import { acessoACampanha } from "@/lib/acesso";
import { criteriosDaVersao } from "@/lib/criterios";
import { registrarEvento } from "@/lib/auditoria";
import { escoreSaude, desfavoravel, classificar, media } from "@/lib/scoring";
import { COR_FAIXA } from "@/lib/cores";
import { gerarIntervencoes, intervencaoParaTexto } from "@/lib/intervencoes";
import { AnelAdesao, BarrasTopicos, RadarTopicos, DistribuicaoPergunta, MapaCalorSetores, SeloFaixa } from "./graficos";
import CopiarLink from "@/app/components/copiar";
import { IconeAlerta, IconeConfere } from "@/app/components/icones";
import ExportarPdf from "@/app/components/imprimir";

export const dynamic = "force-dynamic";

async function salvarIntervencao(form: FormData) {
  "use server";
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const campanhaId = String(form.get("campanha_id"));
  const acesso = await acessoACampanha(uid, campanhaId, "avaliacao");
  if (!acesso) redirect("/dashboard");
  const bloco = String(form.get("bloco"));
  const texto = String(form.get("texto") || "").trim();
  const q = sql();
  if (texto) {
    await q`insert into intervencoes_editadas (campanha_id, bloco, texto)
      values (${campanhaId}, ${bloco}, ${texto})
      on conflict (campanha_id, bloco) do update set texto = excluded.texto, atualizado_em = now()`;
  } else {
    await q`delete from intervencoes_editadas where campanha_id = ${campanhaId} and bloco = ${bloco}`;
  }
  await registrarEvento(q, {
    usuarioId: uid, empresaId: acesso.empresaId,
    acao: texto ? "editar" : "restaurar", entidade: "intervencao",
    entidadeId: campanhaId, detalhes: { bloco },
  });
  redirect(`/campanhas/${campanhaId}#intervencoes`);
}

export default async function Campanha({ params }: { params: Promise<{ id: string }> }) {
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const { id } = await params;
  const acesso = await acessoACampanha(uid, id, "avaliacao");
  if (!acesso) notFound();
  const q = sql();
  const [campanha] = await q`
    select c.id, c.titulo, c.token, c.meta_respondentes, c.inicio, c.fim, c.empresa_id, c.criterios_versao, e.nome as empresa
    from campanhas c join empresas e on e.id = c.empresa_id where c.id = ${id}`;
  if (!campanha) notFound();
  // Cálculo com a versão de critérios guardada na campanha.
  const criterios = criteriosDaVersao(campanha.criterios_versao);
  const minimoSetor = criterios.minimoSetor;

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
  const editadas = await q`select bloco, texto from intervencoes_editadas where campanha_id = ${id}`;
  const textoEditado = new Map<string, string>(editadas.map((e: any) => [e.bloco, e.texto]));
  const respSetor = await q`
    select r.id, r.setor_id, s.nome as setor from respostas r
    left join setores s on s.id = r.setor_id where r.campanha_id = ${id}`;

  // Agregações: tópicos, perguntas (distribuição completa) e setor × tópico.
  type Perg = { texto: string; bloco: string; negativo: boolean; ordem: number; total: number; desfavoraveis: number; contagens: Record<number, number> };
  const topicoMap = new Map<string, { ordem: number; escores: number[] }>();
  const perguntaMap = new Map<string, Perg>();
  const setorMap = new Map<string, { nome: string; respondentes: Set<string>; porTopico: Map<string, number[]> }>();
  for (const r of respSetor as any[]) {
    if (!r.setor_id) continue;
    if (!setorMap.has(r.setor_id)) setorMap.set(r.setor_id, { nome: r.setor || "Setor", respondentes: new Set(), porTopico: new Map() });
    setorMap.get(r.setor_id)!.respondentes.add(r.id);
  }
  for (const it of itens as any[]) {
    const saude = escoreSaude(it.valor, it.negativo);
    if (!topicoMap.has(it.bloco)) topicoMap.set(it.bloco, { ordem: it.bloco_ordem, escores: [] });
    topicoMap.get(it.bloco)!.escores.push(saude);
    if (!perguntaMap.has(it.pergunta_id))
      perguntaMap.set(it.pergunta_id, { texto: it.texto, bloco: it.bloco, negativo: it.negativo, ordem: it.pergunta_ordem, total: 0, desfavoraveis: 0, contagens: {} });
    const pg = perguntaMap.get(it.pergunta_id)!;
    pg.total++;
    pg.contagens[it.valor] = (pg.contagens[it.valor] || 0) + 1;
    if (desfavoravel(it.valor, it.negativo, criterios)) pg.desfavoraveis++;
    const setor = it.setor_id ? setorMap.get(it.setor_id) : undefined;
    if (setor) {
      if (!setor.porTopico.has(it.bloco)) setor.porTopico.set(it.bloco, []);
      setor.porTopico.get(it.bloco)!.push(saude);
    }
  }

  const topicos = [...topicoMap.entries()]
    .sort((a, b) => a[1].ordem - b[1].ordem)
    .map(([nome, t]) => {
      const escore = media(t.escores) ?? 0;
      const c = classificar(escore, criterios);
      return { nome, escore, nivel: c.nivel, rotulo: c.rotulo };
    });
  const perguntas = [...perguntaMap.values()];
  const escoreGeral = topicos.length ? media(topicos.map((t) => t.escore)) : null;
  const piorTopico = topicos.length ? [...topicos].sort((a, b) => a.escore - b.escore)[0] : null;
  const melhorTopico = topicos.length ? [...topicos].sort((a, b) => b.escore - a.escore)[0] : null;
  const perguntasCriticas = perguntas
    .map((p) => ({ ...p, pct: p.total ? (p.desfavoraveis / p.total) * 100 : 0 }))
    .filter((p) => p.pct >= criterios.limiteItemCriticoPct)
    .sort((a, b) => b.pct - a.pct);
  const intervencoes = gerarIntervencoes(topicos.map((t) => ({
    ...t,
    perguntas: perguntas.filter((p) => p.bloco === t.nome)
      .map((p) => ({ texto: p.texto, pctDesfavoravel: p.total ? (p.desfavoraveis / p.total) * 100 : 0 })),
  })));
  const setoresGrafico = [...setorMap.values()]
    .sort((a, b) => b.respondentes.size - a.respondentes.size)
    .map((s) => ({
      nome: s.nome,
      respondentes: s.respondentes.size,
      escores: Object.fromEntries(topicos.map((t) => [t.nome, media(s.porTopico.get(t.nome) || [])])),
    }));

  const h = await headers();
  const origem = `${h.get("x-forwarded-proto") || "https"}://${h.get("host")}`;
  const link = `${origem}/responder/${campanha.token}`;

  const legendaFaixas = (
    <p className="legenda">
      Classificação por faixa:{" "}
      <span className="amostra-cor" style={{ background: COR_FAIXA[1].forte }} />1/5 muito favorável ·{" "}
      <span className="amostra-cor" style={{ background: COR_FAIXA[2].forte }} />2/5 satisfatória ·{" "}
      <span className="amostra-cor" style={{ background: COR_FAIXA[3].forte }} />3/5 atenção moderada ·{" "}
      <span className="amostra-cor" style={{ background: COR_FAIXA[4].forte }} />4/5 atenção alta ·{" "}
      <span className="amostra-cor" style={{ background: COR_FAIXA[5].forte }} />5/5 crítica.
      A nota de cada tópico varia de 0 (pior situação) a 10 (melhor situação).
    </p>
  );

  return (
    <>
      {/* Correções de impressão: cartões longos podem quebrar entre páginas;
          blocos curtos e títulos não ficam órfãos. */}
      <style>{`@media print {
        .card { break-inside: auto; }
        .intervencao, .ponto, .kpi { break-inside: avoid; }
        h2, h3 { break-after: avoid; }
        svg { max-width: 100%; height: auto; }
      }`}</style>
      <p className="trilha">
        <Link href="/dashboard">Empresas</Link> /{" "}
        <Link href={`/empresas/${campanha.empresa_id}`}>{campanha.empresa}</Link> / {campanha.titulo}
      </p>
      <div className="cabecalho-pagina" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1>{campanha.titulo}</h1>
          <p className="contexto">{campanha.empresa} · Resultados da avaliação de riscos psicossociais</p>
        </div>
        <span className="nao-imprimir" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <ExportarPdf
            campanhaId={campanha.id}
            nomeArquivo={`relatorio-riscos-psicossociais-${campanha.empresa}-${campanha.titulo}`.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}
          />
          <a href={`/api/campanhas/${campanha.id}/relatorio`} className="btn secundario">
            Exportar relatório (Word)
          </a>
        </span>
      </div>

      <div className="somente-impressao cabecalho-relatorio">
        <p className="titulo-sistema">Avaliação de Riscos Psicossociais — Relatório de resultados</p>
        <h1>{campanha.titulo}</h1>
        <table>
          <tbody>
            <tr><td>Empresa</td><td>{campanha.empresa}</td></tr>
            <tr><td>Período da campanha</td><td>
              {campanha.inicio ? new Date(campanha.inicio).toLocaleDateString("pt-BR") : "não definido"}
              {" a "}
              {campanha.fim ? new Date(campanha.fim).toLocaleDateString("pt-BR") : "não definido"}
            </td></tr>
            <tr><td>Data de emissão</td><td>{new Date().toLocaleDateString("pt-BR")}</td></tr>
            <tr><td>Respostas</td><td>{total}{meta > 0 ? ` de ${meta} esperadas (adesão de ${Math.min(100, Math.round((total / meta) * 100))}%)` : ""}</td></tr>
            <tr><td>Versão dos critérios</td><td>{criterios.versao}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="card nao-imprimir">
        <h2>Link do questionário</h2>
        <p className="legenda">Acesso sem login. Respostas anônimas.</p>
        <p className="link-publico" style={{ margin: "0 0 12px" }}>{link}</p>
        <CopiarLink texto={link} />
      </div>

      {total === 0 ? (
        <div className="card vazio">
          <h2>Aguardando respostas</h2>
          <p className="suave" style={{ margin: 0 }}>
            Os indicadores serão exibidos após o recebimento das primeiras respostas.
          </p>
        </div>
      ) : (
        <>
          <div className="grade kpis">
            <div className="card kpi">
              <AnelAdesao respostas={total} meta={meta} />
              <div className="rotulo">Adesão</div>
            </div>
            <div className="card kpi">
              <div className="numero">{total}</div>
              <div className="rotulo">Respostas recebidas</div>
              <p className="detalhe">{setorMap.size} setor(es) com respostas</p>
            </div>
            <div className="card kpi">
              <div className="numero">{escoreGeral?.toFixed(1)}</div>
              <div className="rotulo">Nota geral (0–10)</div>
              {escoreGeral !== null && (
                <p className="detalhe">
                  <SeloFaixa nivel={classificar(escoreGeral, criterios).nivel} rotulo={classificar(escoreGeral, criterios).rotulo} />
                </p>
              )}
            </div>
            <div className="card kpi">
              <div className="numero" style={{ color: piorTopico ? COR_FAIXA[piorTopico.nivel].forte : undefined }}>
                {piorTopico?.escore.toFixed(1)}
              </div>
              <div className="rotulo">Tópico mais crítico</div>
              <p className="detalhe"><strong>{piorTopico?.nome ?? "—"}</strong></p>
            </div>
          </div>

          <div className="card">
            <h2>Síntese dos resultados</h2>
            {legendaFaixas}
            <div className="pontos">
              {melhorTopico && (
                <div className="ponto bom">
                  <span className="icone"><IconeConfere /></span>
                  <span><strong>Ponto forte:</strong> {melhorTopico.nome}, nota {melhorTopico.escore.toFixed(1)} ({melhorTopico.nivel}/5 — {melhorTopico.rotulo}). Manter as práticas atuais.</span>
                </div>
              )}
              {piorTopico && piorTopico.nome !== melhorTopico?.nome && (
                <div className={`ponto ${piorTopico.nivel >= 4 ? "critico" : "atencao"}`}>
                  <span className="icone"><IconeAlerta /></span>
                  <span><strong>Prioridade de intervenção:</strong> {piorTopico.nome}, nota {piorTopico.escore.toFixed(1)} ({piorTopico.nivel}/5 — {piorTopico.rotulo}). Ver propostas de intervenção abaixo.</span>
                </div>
              )}
              {perguntasCriticas.slice(0, 3).map((p, i) => (
                <div key={i} className="ponto critico">
                  <span className="icone"><IconeAlerta /></span>
                  <span><strong>Item crítico</strong> ({p.bloco}): “{p.texto}” — <strong>{Math.round(p.pct)}%</strong> de respostas desfavoráveis.</span>
                </div>
              ))}
              {perguntasCriticas.length === 0 && (
                <div className="ponto bom">
                  <span className="icone"><IconeConfere /></span>
                  <span>Nenhum item isolado atingiu {criterios.limiteItemCriticoPct}% de respostas desfavoráveis.</span>
                </div>
              )}
            </div>
          </div>

          <div className="grade duas">
            <div className="card">
              <h2>Nota por tópico</h2>
              <BarrasTopicos topicos={topicos} />
            </div>
            <div className="card">
              <h2>Visão geral por tópico</h2>
              <RadarTopicos topicos={topicos} />
              <p className="legenda" style={{ margin: "8px 0 0" }}>
                Escala de 0 (centro) a 10 (borda) por tópico.
              </p>
            </div>
          </div>

          <div className="card" id="intervencoes">
            <h2>Propostas de intervenção</h2>
            <p className="aviso">
              Sugestões geradas a partir da classificação de cada tópico,
              sujeitas à validação do responsável técnico antes da inclusão
              no plano de ação do PGR (NR-1/GRO e NR-17).
            </p>
            <div style={{ display: "grid", gap: 16 }}>
              {intervencoes.map((i) => {
                const cor = COR_FAIXA[i.nivel];
                const editado = textoEditado.get(i.topico);
                return (
                  <div key={i.topico} className="intervencao" style={{ borderLeftColor: cor.forte }}>
                    <h3>
                      {i.topico} — nota {i.escore.toFixed(1)}{" "}
                      <SeloFaixa nivel={i.nivel} rotulo={i.rotulo} />{" "}
                      <span className="selo-faixa" style={{ background: cor.fundo, color: cor.texto }}>
                        Prioridade: {i.prioridade}
                      </span>
                      {editado && <span className="selo-faixa selo-neutro">Texto editado pelo gestor</span>}
                    </h3>
                    <p className="legenda" style={{ margin: "6px 0 0" }}>
                      Fatores relacionados (Guia MTE, 2025): {i.fatoresOficiais.join("; ")}.
                    </p>
                    {i.alertas.map((a, k) => <p key={k} className="erro" style={{ margin: "10px 0" }}>{a}</p>)}
                    {editado ? (
                      <p style={{ whiteSpace: "pre-wrap", margin: "10px 0" }}>{editado}</p>
                    ) : (
                      <ul>
                        {i.acoes.map((a, k) => (
                          <li key={k}><span className="tipo-medida">[{a.tipo}]</span> {a.texto}</li>
                        ))}
                      </ul>
                    )}
                    <details>
                      <summary>Editar texto deste tópico</summary>
                      <form action={salvarIntervencao}>
                        <input type="hidden" name="campanha_id" value={campanha.id} />
                        <input type="hidden" name="bloco" value={i.topico} />
                        <textarea className="intervencao-texto" name="texto"
                          aria-label={`Texto de intervenção — ${i.topico}`}
                          defaultValue={editado ?? intervencaoParaTexto(i)} />
                        <button type="submit">Salvar texto</button>
                        <small style={{ display: "block", marginTop: 8 }}>
                          Para restaurar a sugestão automática, apague todo o texto e salve.
                        </small>
                      </form>
                    </details>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h2>Distribuição das respostas por item</h2>
            <p className="legenda">
              Distribuição percentual por alternativa. Respostas
              desfavoráveis: dois extremos desfavoráveis do item.
            </p>
            {topicos.map((t) => (
              <div key={t.nome} style={{ marginTop: 24 }}>
                <h3>{t.nome} — nota {t.escore.toFixed(1)}{" "}
                  <SeloFaixa nivel={t.nivel} rotulo={t.rotulo} /></h3>
                <div style={{ display: "grid", gap: 18, marginTop: 12 }}>
                  {perguntas.filter((p) => p.bloco === t.nome).sort((a, b) => a.ordem - b.ordem).map((p) => {
                    const pct = p.total ? Math.round((p.desfavoraveis / p.total) * 100) : 0;
                    return (
                      <div key={p.texto}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 6 }}>
                          <strong style={{ flex: 1, minWidth: 240 }}>{p.texto}</strong>
                          <span className="selo-faixa" style={{
                            background: pct >= 40 ? COR_FAIXA[5].fundo : pct >= 20 ? COR_FAIXA[3].fundo : COR_FAIXA[1].fundo,
                            color: pct >= 40 ? COR_FAIXA[5].texto : pct >= 20 ? COR_FAIXA[3].texto : COR_FAIXA[1].texto,
                          }}>{pct}% desfavoráveis ({p.desfavoraveis}/{p.total})</span>
                        </div>
                        <DistribuicaoPergunta contagens={p.contagens} negativo={p.negativo} total={p.total} />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2>Nota por setor e tópico</h2>
            <p className="legenda">
              Notas médias por setor. Setores com menos de {minimoSetor}{" "}
              respondentes são ocultados para preservar o anonimato.
            </p>
            {setoresGrafico.length === 0
              ? <p className="suave">Ainda não há respostas por setor.</p>
              : <MapaCalorSetores topicos={topicos.map((t) => t.nome)} setores={setoresGrafico} minimo={minimoSetor} />}
          </div>

          <div className="card">
            <h2>Sugestões dos colaboradores ({sugestoes.length})</h2>
            {sugestoes.length === 0
              ? <p className="suave">Nenhuma sugestão registrada.</p>
              : (
                <div style={{ display: "grid", gap: 10 }}>
                  {sugestoes.map((s: any, i: number) => (
                    <p key={i} className="sugestao-item">“{s.sugestao}”</p>
                  ))}
                </div>
              )}
          </div>
        </>
      )}

      <div className="card somente-impressao">
        <h2>Nota metodológica</h2>
        <p style={{ margin: 0 }}>
          Questionário anônimo com 21 itens em cinco tópicos, escala de
          frequência de cinco pontos ({criterios.escala.map((e) => `${e.rotulo} = ${e.valor}`).join(", ")}).
          A nota de cada tópico é a média dos escores de saúde dos itens
          (itens negativos invertidos), de 0 (pior situação) a 10 (melhor
          situação), classificada em faixas de 1/5 (muito favorável) a 5/5
          (crítica), conforme a versão de critérios {criterios.versao}.
          Cortes por setor são exibidos apenas com {minimoSetor} ou mais
          respondentes, para preservar o anonimato. As propostas de
          intervenção são sugestões parametrizadas, sujeitas à validação do
          responsável técnico e à inclusão no plano de ação do PGR
          (NR-1/GRO e NR-17).
        </p>
        <div className="assinatura">
          <div><div className="linha">Responsável técnico (nome e registro)</div></div>
          <div><div className="linha">Assinatura e data</div></div>
        </div>
      </div>

      <p className="aviso nao-imprimir">
        Escala, faixas de classificação e biblioteca de intervenções em
        validação com o responsável técnico. A análise, o plano de ação e a
        assinatura são de responsabilidade do profissional designado.
      </p>
    </>
  );
}
