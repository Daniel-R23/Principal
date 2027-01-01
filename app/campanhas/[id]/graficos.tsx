// Gráficos do dashboard em SVG/divs próprios (sem biblioteca, sem serviço
// pago). Cada gráfico tem legenda em linguagem simples, valores visíveis e
// nunca depende só da cor: número + rótulo acompanham sempre.
import { COR_FAIXA, corDaResposta, ICONE_TOPICO } from "@/lib/cores";
import { ESCALA, classificar } from "@/lib/scoring";

export function SeloFaixa({ nivel, rotulo }: { nivel: number; rotulo: string }) {
  const cor = COR_FAIXA[nivel];
  return (
    <span className="selo-faixa" style={{ background: cor.fundo, color: cor.texto }}>
      {nivel}/5 — {rotulo}
    </span>
  );
}

// Adesão: anel com % no meio + respostas/meta.
export function AnelAdesao({ respostas, meta }: { respostas: number; meta: number }) {
  const pct = meta > 0 ? Math.min(100, Math.round((respostas / meta) * 100)) : null;
  const r = 52, circ = 2 * Math.PI * r;
  const cor = pct === null ? "#155e9c" : pct >= 70 ? "#16a34a" : pct >= 40 ? "#ca8a04" : "#dc2626";
  return (
    <div style={{ textAlign: "center" }}>
      <svg width="140" height="140" viewBox="0 0 140 140" role="img"
        aria-label={pct === null ? `${respostas} respostas` : `Adesão de ${pct}%, ${respostas} de ${meta} respostas`}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="#e3edf5" strokeWidth="16" />
        {pct !== null && (
          <circle cx="70" cy="70" r={r} fill="none" stroke={cor} strokeWidth="16"
            strokeLinecap="round" strokeDasharray={circ}
            strokeDashoffset={circ - (circ * pct) / 100}
            transform="rotate(-90 70 70)" />
        )}
        <text x="70" y="68" textAnchor="middle" fontSize="30" fontWeight="900" fill="#16232e">
          {pct === null ? respostas : `${pct}%`}
        </text>
        <text x="70" y="92" textAnchor="middle" fontSize="13" fill="#54687a">
          {meta > 0 ? `${respostas} de ${meta}` : "respostas"}
        </text>
      </svg>
      <p className="suave" style={{ margin: 0 }}>
        {meta > 0
          ? pct! >= 70 ? "Boa participação ✅" : pct! >= 40 ? "Participação média — vale reforçar o convite" : "Pouca participação — reforce a divulgação"
          : "Sem meta definida para esta campanha"}
      </p>
    </div>
  );
}

export type TopicoGrafico = { nome: string; escore: number; nivel: number; rotulo: string };

// Escore por tópico: barras horizontais 0–10 na cor da faixa.
export function BarrasTopicos({ topicos }: { topicos: TopicoGrafico[] }) {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      {topicos.map((t) => {
        const cor = COR_FAIXA[t.nivel];
        return (
          <div key={t.nome}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <strong style={{ fontSize: "1.1rem" }}>{ICONE_TOPICO[t.nome] || "📌"} {t.nome}</strong>
              <span><strong style={{ fontSize: "1.3rem" }}>{t.escore.toFixed(1)}</strong> <SeloFaixa nivel={t.nivel} rotulo={t.rotulo} /></span>
            </div>
            <div className="barra-fundo" role="img" aria-label={`${t.nome}: nota ${t.escore.toFixed(1)} de 10, ${t.nivel} de 5, ${t.rotulo}`}>
              <div className="barra-preenchida" style={{ width: `${t.escore * 10}%`, background: cor.forte }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }} className="suave">
              <small>0 = pior</small><small>10 = melhor</small>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Visão geral: radar dos tópicos (como no protótipo), escala 0–10.
export function RadarTopicos({ topicos }: { topicos: TopicoGrafico[] }) {
  const cx = 170, cy = 160, raio = 105;
  const ponto = (i: number, valor: number) => {
    const ang = (Math.PI * 2 * i) / topicos.length - Math.PI / 2;
    return [cx + (raio * valor / 10) * Math.cos(ang), cy + (raio * valor / 10) * Math.sin(ang)] as const;
  };
  const poligono = (valor: number | ((t: TopicoGrafico) => number)) =>
    topicos.map((t, i) => ponto(i, typeof valor === "function" ? valor(t) : valor).join(",")).join(" ");
  return (
    <svg viewBox="0 0 340 330" style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }}
      role="img" aria-label={"Radar dos tópicos: " + topicos.map((t) => `${t.nome} ${t.escore.toFixed(1)}`).join(", ")}>
      {[2, 4, 6, 8, 10].map((v) => (
        <polygon key={v} points={poligono(v)} fill="none" stroke="#d5e0e8" strokeWidth="1" />
      ))}
      {topicos.map((t, i) => {
        const [x, y] = ponto(i, 10);
        return <line key={t.nome} x1={cx} y1={cy} x2={x} y2={y} stroke="#d5e0e8" />;
      })}
      <polygon points={poligono((t) => t.escore)} fill="rgba(21,94,156,.25)" stroke="#155e9c" strokeWidth="3" />
      {topicos.map((t, i) => {
        const [x, y] = ponto(i, t.escore);
        const [lx, ly] = ponto(i, 12.4);
        const cor = COR_FAIXA[t.nivel];
        return (
          <g key={t.nome}>
            <circle cx={x} cy={y} r="6" fill={cor.forte} stroke="#fff" strokeWidth="2" />
            <text x={lx} y={ly - 6} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#16232e">
              {t.nome.replace(" de Trabalho", "").replace(" da ", " ").replace(" dos ", " ")}
            </text>
            <text x={lx} y={ly + 10} textAnchor="middle" fontSize="13" fontWeight="900" fill={cor.forte}>
              {t.escore.toFixed(1)}
            </text>
          </g>
        );
      })}
      <text x={cx} y={cy - raio - 26} textAnchor="middle" fontSize="11" fill="#54687a">borda = 10 (melhor) · centro = 0 (pior)</text>
    </svg>
  );
}

// Por pergunta: barra empilhada 100% com a distribuição das 5 respostas,
// nas cores da coleta (verde = saudável … vermelho = ruim).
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
            <div key={o.valor} style={{ width: `${pct}%`, background: cor.fundo, color: cor.texto }}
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
              <span aria-hidden style={{ display: "inline-block", width: 12, height: 12, borderRadius: 3, background: cor.fundo, verticalAlign: -1, marginRight: 4 }} />
              {o.rotulo}: <strong>{n}</strong> ({Math.round((n / total) * 100)}%)
            </small>
          );
        })}
      </div>
    </div>
  );
}

// Corte por setor: mapa de calor tópico × setor (cor da faixa + nota).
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
            {topicos.map((t) => <th key={t} style={{ textAlign: "center" }}>{ICONE_TOPICO[t] || ""}<br />{t}</th>)}
          </tr>
        </thead>
        <tbody>
          {setores.map((s) => (
            <tr key={s.nome}>
              <td><strong>{s.nome}</strong><br /><small>{s.respondentes} respondente(s)</small></td>
              {s.respondentes < minimo
                ? topicos.map((t) => (
                    <td key={t} className="celula oculto">🔒 oculto<br /><small>mín. {minimo}</small></td>
                  ))
                : topicos.map((t) => {
                    const escore = s.escores[t];
                    if (escore === null || escore === undefined)
                      return <td key={t} className="celula oculto">—</td>;
                    const c = classificar(escore);
                    const cor = COR_FAIXA[c.nivel];
                    return (
                      <td key={t} className="celula" style={{ background: cor.fundo, color: cor.texto }}
                        title={`${s.nome} · ${t}: ${escore.toFixed(1)} (${c.nivel}/5 — ${c.rotulo})`}>
                        {escore.toFixed(1)}<br /><small>{c.nivel}/5</small>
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
