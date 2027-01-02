// Gráficos do dashboard em SVG/divs próprios (sem biblioteca, sem serviço
// pago). Paleta contida e rotulagem direta: valores e faixas sempre
// visíveis, cor nunca como única informação. Sem emojis.
import { COR_FAIXA, corDaResposta } from "@/lib/cores";
import { ESCALA, classificar } from "@/lib/scoring";
import { nota, plural } from "@/lib/formatacao";

export function SeloFaixa({ nivel, rotulo }: { nivel: number; rotulo: string }) {
  const cor = COR_FAIXA[nivel];
  return (
    <span className="selo-faixa" style={{ background: cor.fundo, color: cor.texto }}>
      {nivel}/5 — {rotulo}
    </span>
  );
}

// Adesão: anel com percentual e respostas/meta.
export function AnelAdesao({ respostas, meta }: { respostas: number; meta: number }) {
  const pct = meta > 0 ? Math.min(100, Math.round((respostas / meta) * 100)) : null;
  const r = 52, circ = 2 * Math.PI * r;
  const cor = pct === null ? "#0f4c5c" : pct >= 70 ? "#1e7a46" : pct >= 40 ? "#b98a00" : "#b3261e";
  return (
    <div className="anel-adesao" style={{ textAlign: "center" }}>
      <svg width="132" height="132" viewBox="0 0 140 140" role="img"
        aria-label={pct === null ? `${respostas} respostas` : `Adesão de ${pct}%, ${respostas} de ${meta} respostas`}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="#e7edf2" strokeWidth="13" />
        {pct !== null && (
          <circle cx="70" cy="70" r={r} fill="none" stroke={cor} strokeWidth="13"
            strokeDasharray={circ}
            strokeDashoffset={circ - (circ * pct) / 100}
            transform="rotate(-90 70 70)" />
        )}
        <text x="70" y="68" textAnchor="middle" fontSize="29" fontWeight="700" fill="#1c2733">
          {pct === null ? respostas : `${pct}%`}
        </text>
        <text x="70" y="92" textAnchor="middle" fontSize="13" fill="#5b6b7a">
          {meta > 0 ? `${respostas} de ${meta}` : "respostas"}
        </text>
      </svg>
      <p className="detalhe" style={{ margin: 0 }}>
        {meta > 0
          ? pct! >= 70 ? "Adesão adequada." : pct! >= 40 ? "Adesão parcial." : "Adesão baixa."
          : "Meta não definida."}
      </p>
    </div>
  );
}

export type TopicoGrafico = { nome: string; escore: number; nivel: number; rotulo: string };

// Escore por tópico: barras horizontais 0–10 na cor da faixa.
// A legenda da escala aparece uma única vez, abaixo das barras.
export function BarrasTopicos({ topicos }: { topicos: TopicoGrafico[] }) {
  return (
    <div className="barras-topicos">
      {topicos.map((t) => {
        const cor = COR_FAIXA[t.nivel];
        return (
          <div key={t.nome} className="barra-topico">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
              <strong>{t.nome}</strong>
              <span><strong style={{ fontSize: "1.2rem" }}>{nota(t.escore)}</strong>{" "}
                <SeloFaixa nivel={t.nivel} rotulo={t.rotulo} /></span>
            </div>
            <div className="barra-fundo" role="img"
              aria-label={`${t.nome}: nota ${nota(t.escore)} de 10, classificação ${t.nivel} de 5, ${t.rotulo}`}>
              <div className="barra-preenchida" style={{ width: `${t.escore * 10}%`, background: cor.forte }} />
            </div>
          </div>
        );
      })}
      <div className="legenda-escala suave">
        <small>0 — pior situação</small><small>10 — melhor situação</small>
      </div>
    </div>
  );
}

// Visão geral: radar dos tópicos, escala 0–10. Geometria com margem
// generosa para os rótulos: viewBox 440x360, âncoras laterais conforme
// a posição do vértice e nomes completos em até duas linhas, de modo
// que nenhum texto seja cortado ou sobreposto em desktop, mobile ou
// impressão. A legenda da escala fica fora do SVG, no cartão.
const LINHAS_TOPICO: Record<string, string[]> = {
  "Carga de Trabalho": ["Carga de", "Trabalho"],
  "Autonomia": ["Autonomia"],
  "Apoio da Chefia": ["Apoio da", "Chefia"],
  "Apoio dos Colegas": ["Apoio dos", "Colegas"],
  "Ambiente e Clareza": ["Ambiente e", "Clareza"],
};

export function RadarTopicos({ topicos }: { topicos: TopicoGrafico[] }) {
  const cx = 220, cy = 188, raio = 116;
  const angulo = (i: number) => (Math.PI * 2 * i) / topicos.length - Math.PI / 2;
  const ponto = (i: number, valor: number) => {
    const ang = angulo(i);
    return [cx + (raio * valor / 10) * Math.cos(ang), cy + (raio * valor / 10) * Math.sin(ang)] as const;
  };
  const poligono = (valor: number | ((t: TopicoGrafico) => number)) =>
    topicos.map((t, i) => ponto(i, typeof valor === "function" ? valor(t) : valor).join(",")).join(" ");
  return (
    <svg className="radar-topicos" viewBox="0 0 440 360" style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "0 auto" }}
      role="img" aria-label={"Radar dos tópicos, escala de 0 no centro a 10 na borda: " + topicos.map((t) => `${t.nome} ${nota(t.escore)}`).join(", ")}>
      {[2.5, 5, 7.5, 10].map((v) => (
        <polygon key={v} points={poligono(v)} fill="none" stroke="#d9e0e7" strokeWidth="1" />
      ))}
      {topicos.map((t, i) => {
        const [x, y] = ponto(i, 10);
        return <line key={t.nome} x1={cx} y1={cy} x2={x} y2={y} stroke="#d9e0e7" />;
      })}
      <polygon points={poligono((t) => t.escore)} fill="rgba(15,76,92,.14)" stroke="#0f4c5c" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Referências da escala ao longo do eixo superior. */}
      {[0, 5, 10].map((v) => (
        <text key={v} x={cx + 7} y={cy - (raio * v) / 10 + 4} fontSize="11" fill="#5b6b7a"
          stroke="#ffffff" strokeWidth="3" paintOrder="stroke">{v}</text>
      ))}
      {topicos.map((t, i) => {
        const [x, y] = ponto(i, t.escore);
        const ang = angulo(i);
        const cos = Math.cos(ang), sen = Math.sin(ang);
        // Rótulo fora do vértice, ancorado para dentro do viewBox.
        const lx = cx + (raio + 18) * cos;
        const ly = cy + (raio + 18) * sen;
        const ancora = sen > 0.7 || Math.abs(cos) <= 0.3 ? "middle" : cos > 0.3 ? "start" : "end";
        const linhas = LINHAS_TOPICO[t.nome] ?? [t.nome];
        // Bloco nome+nota: acima no topo, abaixo na base, centrado nas laterais.
        const topoBloco = sen < -0.8 ? ly - 34 : sen > 0.7 ? ly + 4 : ly - (linhas.length * 16) / 2;
        const cor = COR_FAIXA[t.nivel];
        return (
          <g key={t.nome}>
            <circle cx={x} cy={y} r="5" fill={cor.forte} stroke="#fff" strokeWidth="1.5" />
            {linhas.map((linha, k) => (
              <text key={linha} x={lx} y={topoBloco + k * 16} textAnchor={ancora}
                fontSize="13.5" fontWeight="600" fill="#1c2733">{linha}</text>
            ))}
            <text x={lx} y={topoBloco + linhas.length * 16 + 2} textAnchor={ancora}
              fontSize="14.5" fontWeight="700" fill={cor.texto}>
              {nota(t.escore)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Por pergunta: barra empilhada 100% com a distribuição das cinco
// respostas, nas cores da coleta em tons contidos.
export function DistribuicaoPergunta({ contagens, negativo, total }:
  { contagens: Record<number, number>; negativo: boolean; total: number }) {
  if (total === 0) return null;
  return (
    <div>
      <div className="distribuicao" role="img"
        aria-label={ESCALA.map((o) => `${o.rotulo}: ${Math.round(((contagens[o.valor] || 0) / total) * 100)}%`).join(", ")}>
        {ESCALA.map((o) => {
          const n = contagens[o.valor] || 0;
          if (n === 0) return null;
          const pct = (n / total) * 100;
          const cor = corDaResposta(o.valor, negativo);
          return (
            <div key={o.valor} style={{ width: `${pct}%`, background: cor.forte, color: cor.textoForte }}
              title={`${o.rotulo}: ${n} (${Math.round(pct)}%)`}>
              {pct >= 9 ? `${Math.round(pct)}%` : ""}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", marginTop: 6 }}>
        {ESCALA.map((o) => {
          const n = contagens[o.valor] || 0;
          const cor = corDaResposta(o.valor, negativo);
          return (
            <small key={o.valor}>
              <span className="amostra-cor" aria-hidden style={{ background: cor.forte }} />
              {o.rotulo}: <strong>{n}</strong> ({Math.round((n / total) * 100)}%)
            </small>
          );
        })}
      </div>
    </div>
  );
}

// Corte por setor: mapa de calor tópico x setor (cor da faixa + nota).
// Setor abaixo do mínimo aparece oculto, com explicação.
export function MapaCalorSetores({ topicos, setores, minimo }:
  {
    topicos: string[];
    setores: { nome: string; respondentes: number; escores: Record<string, number | null> }[];
    minimo: number;
  }) {
  return (
    <div className="mapa-calor">
      <table>
        <thead>
          <tr>
            <th>Setor</th>
            {topicos.map((t) => <th key={t} style={{ textAlign: "center" }}>{t}</th>)}
          </tr>
        </thead>
        <tbody>
          {setores.map((s) => (
            <tr key={s.nome}>
              <td><strong>{s.nome}</strong><br /><small>{plural(s.respondentes, "respondente", "respondentes")}</small></td>
              {s.respondentes < minimo
                ? topicos.map((t) => (
                    <td key={t} className="celula oculto">Oculto<br /><small>mínimo de {minimo}</small></td>
                  ))
                : topicos.map((t) => {
                    const escore = s.escores[t];
                    if (escore === null || escore === undefined)
                      return <td key={t} className="celula oculto">—</td>;
                    const c = classificar(escore);
                    const cor = COR_FAIXA[c.nivel];
                    return (
                      <td key={t} className="celula" style={{ background: cor.fundo, color: cor.texto }}
                        title={`${s.nome} · ${t}: ${nota(escore)} (${c.nivel}/5 — ${c.rotulo})`}>
                        {nota(escore)}<br /><small>{c.nivel}/5</small>
                      </td>
                    );
                  })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
