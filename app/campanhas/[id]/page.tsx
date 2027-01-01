import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { headers } from "next/headers";
import { garantirBanco, sql } from "@/lib/db";
import { usuarioDaSessao } from "@/lib/auth";
import { escoreSaude, desfavoravel, classificar, media, MINIMO_SETOR } from "@/lib/scoring";
import { COR_FAIXA, ICONE_TOPICO } from "@/lib/cores";
import { gerarIntervencoes, intervencaoParaTexto } from "@/lib/intervencoes";
import { AnelAdesao, BarrasTopicos, RadarTopicos, DistribuicaoPergunta, MapaCalorSetores, SeloFaixa } from "./graficos";
import CopiarLink from "@/app/components/copiar";

export const dynamic = "force-dynamic";

async function salvarIntervencao(form: FormData) {
  "use server";
  if (!(await usuarioDaSessao())) redirect("/login");
  await garantirBanco();
  const campanhaId = String(form.get("campanha_id"));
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
  redirect(`/campanhas/${campanhaId}#intervencoes`);
}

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
    if (desfavoravel(it.valor, it.negativo)) pg.desfavoraveis++;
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
      const c = classificar(escore);
      return { nome, escore, nivel: c.nivel, rotulo: c.rotulo };
    });
  const perguntas = [...perguntaMap.values()];
  const escoreGeral = topicos.length ? media(topicos.map((t) => t.escore)) : null;
  const piorTopico = topicos.length ? [...topicos].sort((a, b) => a.escore - b.escore)[0] : null;
  const melhorTopico = topicos.length ? [...topicos].sort((a, b) => b.escore - a.escore)[0] : null;
  const perguntasCriticas = perguntas
    .map((p) => ({ ...p, pct: p.total ? (p.desfavoraveis / p.total) * 100 : 0 }))
    .filter((p) => p.pct >= 40)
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

  return (
    <>
      <p><Link href={`/empresas/${campanha.empresa_id}`}>⬅️ {campanha.empresa}</Link></p>
      <h1>📊 {campanha.titulo}</h1>
      <div className="card">
        <h2>🔗 Link para os colaboradores</h2>
        <p className="suave">Envie por WhatsApp, QR code ou cartaz. Não precisa de login e as respostas são anônimas.</p>
        <p className="link-publico">{link}</p>
        <CopiarLink texto={link} />
      </div>

      {total === 0 ? (
        <div className="card" style={{ textAlign: "center" }}>
          <p style={{ fontSize: "3rem", margin: 0 }} aria-hidden>⏳</p>
          <h2>Ainda não há respostas</h2>
          <p style={{ fontSize: "1.1rem" }}>Divulgue o link acima. Assim que os colaboradores responderem, os gráficos e as propostas de intervenção aparecem aqui.</p>
        </div>
      ) : (
        <>
          <div className="grade kpis">
            <div className="card kpi" style={{ margin: 0 }}>
              <AnelAdesao respostas={total} meta={meta} />
              <div className="rotulo">Adesão</div>
            </div>
            <div className="card kpi" style={{ margin: 0 }}>
              <div className="numero">{total}</div>
              <div className="rotulo">💬 Respostas recebidas</div>
              <p className="suave">{setorMap.size} setor(es) com respostas</p>
            </div>
            <div className="card kpi" style={{ margin: 0 }}>
              <div className="numero">{escoreGeral?.toFixed(1)}</div>
              <div className="rotulo">Nota geral (0–10)</div>
              {escoreGeral !== null && <p><SeloFaixa nivel={classificar(escoreGeral).nivel} rotulo={classificar(escoreGeral).rotulo} /></p>}
            </div>
            <div className="card kpi" style={{ margin: 0 }}>
              <div className="numero" style={{ color: piorTopico ? COR_FAIXA[piorTopico.nivel].forte : undefined }}>
                {piorTopico?.escore.toFixed(1)}
              </div>
              <div className="rotulo">⚠️ Tópico mais crítico</div>
              <p><strong>{piorTopico ? `${ICONE_TOPICO[piorTopico.nome] || ""} ${piorTopico.nome}` : "—"}</strong></p>
            </div>
          </div>

          <div className="card">
            <h2>⭐ Pontos fortes e pontos de atenção</h2>
            <div className="pontos">
              {melhorTopico && (
                <div className="ponto bom">✅<span><strong>Ponto forte:</strong> {melhorTopico.nome} com nota {melhorTopico.escore.toFixed(1)} ({melhorTopico.nivel}/5 — {melhorTopico.rotulo}). Manter o que está funcionando.</span></div>
              )}
              {piorTopico && piorTopico.nome !== melhorTopico?.nome && (
                <div className={`ponto ${piorTopico.nivel >= 4 ? "critico" : "atencao"}`}>
                  {piorTopico.nivel >= 4 ? "🚨" : "⚠️"}
                  <span><strong>Precisa de atenção primeiro:</strong> {piorTopico.nome} com nota {piorTopico.escore.toFixed(1)} ({piorTopico.nivel}/5 — {piorTopico.rotulo}). Veja as propostas de intervenção abaixo.</span>
                </div>
              )}
              {perguntasCriticas.slice(0, 3).map((p, i) => (
                <div key={i} className="ponto critico">🚨<span><strong>Pergunta crítica</strong> ({p.bloco}): “{p.texto}” — <strong>{Math.round(p.pct)}%</strong> de respostas desfavoráveis.</span></div>
              ))}
              {perguntasCriticas.length === 0 && (
                <div className="ponto bom">✅<span>Nenhuma pergunta isolada com 40% ou mais de respostas desfavoráveis.</span></div>
              )}
            </div>
            <p className="legenda">🟢 Verde = situação boa · 🔵 azul = boa · 🟡 amarelo = atenção moderada · 🟠 laranja = atenção alta · 🔴 vermelho = crítica. A nota vai de 0 (pior) a 10 (melhor); a classificação vai de 1/5 (muito favorável) a 5/5 (crítica).</p>
          </div>

          <div className="grade duas">
            <div className="card" style={{ margin: 0 }}>
              <h2>📶 Nota de cada tópico</h2>
              <BarrasTopicos topicos={topicos} />
            </div>
            <div className="card" style={{ margin: 0 }}>
              <h2>🕸️ Visão geral (radar)</h2>
              <RadarTopicos topicos={topicos} />
              <p className="legenda">Quanto mais a forma azul chega perto da borda, melhor. “Afundado” num canto = tópico que precisa de atenção.</p>
            </div>
          </div>

          <div className="card" id="intervencoes">
            <h2>🛠️ Propostas de intervenção</h2>
            <p className="aviso" style={{ marginTop: 0 }}>
              ⚠️ <strong>Propostas sugeridas automaticamente</strong> a partir da nota de cada tópico —{" "}
              <strong>validar com o responsável técnico</strong> antes de usar. A norma (NR-1/GRO e NR-17) exige
              medidas de prevenção no plano de ação do PGR, com responsáveis, prazos e acompanhamento;
              ela não traz textos prontos por nota. Edite o texto de cada tópico e salve; apagar o texto e
              salvar restaura a sugestão automática.
            </p>
            <div style={{ display: "grid", gap: 18 }}>
              {intervencoes.map((i) => {
                const cor = COR_FAIXA[i.nivel];
                const editado = textoEditado.get(i.topico);
                return (
                  <div key={i.topico} className="intervencao" style={{ borderLeftColor: cor.forte, background: "#fbfdff", borderRadius: 12, padding: "14px 16px" }}>
                    <h3 style={{ fontSize: "1.2rem" }}>
                      {ICONE_TOPICO[i.topico] || "📌"} {i.topico} — nota {i.escore.toFixed(1)}{" "}
                      <SeloFaixa nivel={i.nivel} rotulo={i.rotulo} />{" "}
                      <span className="selo-faixa" style={{ background: cor.fundo, color: cor.texto }}>Prioridade: {i.prioridade}</span>
                      {editado && <span className="selo-faixa" style={{ background: "#e3edf5", color: "#16232e" }}>✏️ editado pelo gestor</span>}
                    </h3>
                    {i.alertas.map((a, k) => <p key={k} className="erro" style={{ margin: "8px 0" }}>🚨 {a}</p>)}
                    <ul>
                      {i.acoes.map((a, k) => (
                        <li key={k}><span className="tipo-medida">[{a.tipo}]</span> {a.texto}</li>
                      ))}
                    </ul>
                    <details>
                      <summary style={{ fontWeight: 800, cursor: "pointer", padding: "8px 0" }}>✏️ Editar o texto deste tópico</summary>
                      <form action={salvarIntervencao}>
                        <input type="hidden" name="campanha_id" value={campanha.id} />
                        <input type="hidden" name="bloco" value={i.topico} />
                        <textarea className="intervencao-texto" name="texto" defaultValue={editado ?? intervencaoParaTexto(i)} />
                        <button type="submit" className="verde">💾 Salvar texto</button>
                        <small style={{ display: "block", marginTop: 8 }}>Para voltar à sugestão automática, apague todo o texto e salve.</small>
                      </form>
                    </details>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h2>❓ Respostas de cada pergunta</h2>
            <p className="legenda">
              Cada barra mostra <strong>como as pessoas responderam</strong> aquela pergunta, nas mesmas cores da coleta:
              🟢 verde = situação boa, 🟡 amarelo = meio, 🔴 vermelho = situação ruim.
              “% desfavoráveis” = respostas nos dois extremos ruins da pergunta.
            </p>
            {topicos.map((t) => (
              <div key={t.nome} style={{ marginTop: 22 }}>
                <h3 style={{ fontSize: "1.2rem" }}>{ICONE_TOPICO[t.nome] || "📌"} {t.nome} — nota {t.escore.toFixed(1)} <SeloFaixa nivel={t.nivel} rotulo={t.rotulo} /></h3>
                <div style={{ display: "grid", gap: 18 }}>
                  {perguntas.filter((p) => p.bloco === t.nome).sort((a, b) => a.ordem - b.ordem).map((p) => {
                    const pct = p.total ? Math.round((p.desfavoraveis / p.total) * 100) : 0;
                    return (
                      <div key={p.texto}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                          <strong style={{ flex: 1, minWidth: 240 }}>{p.texto}</strong>
                          <span className="selo-faixa" style={{
                            background: pct >= 40 ? "#fee2e2" : pct >= 20 ? "#fef9c3" : "#dcfce7",
                            color: pct >= 40 ? "#7f1d1d" : pct >= 20 ? "#713f12" : "#14532d",
                          }}>{pct >= 40 ? "🚨 " : ""}{pct}% desfavoráveis ({p.desfavoraveis}/{p.total})</span>
                        </div>
                        <div style={{ marginTop: 8 }}>
                          <DistribuicaoPergunta contagens={p.contagens} negativo={p.negativo} total={p.total} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2>🗺️ Nota por setor e tópico (mapa de calor)</h2>
            <p className="legenda">
              🟢 Verde = setor bem naquele tópico · 🔴 vermelho = setor em situação crítica.
              Setores com menos de {MINIMO_SETOR} respondentes ficam <strong>ocultos (🔒)</strong> para ninguém
              conseguir identificar quem respondeu.
            </p>
            {setoresGrafico.length === 0
              ? <p>Ainda não há respostas por setor.</p>
              : <MapaCalorSetores topicos={topicos.map((t) => t.nome)} setores={setoresGrafico} minimo={MINIMO_SETOR} />}
          </div>

          <div className="card">
            <h2>💡 Sugestões dos colaboradores ({sugestoes.length})</h2>
            {sugestoes.length === 0
              ? <p>Nenhuma sugestão escrita ainda.</p>
              : (
                <div style={{ display: "grid", gap: 10 }}>
                  {sugestoes.map((s: any, i: number) => (
                    <p key={i} style={{ background: "#f2f7fb", borderRadius: 12, padding: "12px 14px", margin: 0 }}>“{s.sugestao}”</p>
                  ))}
                </div>
              )}
          </div>
        </>
      )}

      <p className="aviso">
        Escala (Nunca=0, Raramente=2, Às vezes=5, Frequentemente=8, Sempre=10), faixas de classificação x/5,
        definição de resposta desfavorável e biblioteca de intervenções são <strong>proposta a validar com
        Montenegro</strong> (responsável técnico). O sistema não promete conformidade legal automática:
        a análise, as medidas do plano de ação e a assinatura são do responsável técnico designado.
      </p>
    </>
  );
}
