"use client";
import { useRef, useState } from "react";
import { ESCALA } from "@/lib/scoring";
import { corDaResposta, APOIO_ESCALA, ICONE_TOPICO } from "@/lib/cores";

type Pergunta = { id: string; texto: string; bloco: string; negativo: boolean };
type Setor = { id: string; nome: string };
type Etapa = "consentimento" | "setor" | "perguntas" | "revisao" | "sugestao" | "fim";

// Interface do colaborador pensada para celular e pouco estudo: fonte
// grande, botões enormes com cor + ícone + palavra, 1 pergunta por tela.
// Cores do protótipo de Daniel: verde sempre = resposta mais saudável,
// vermelho = menos saudável, amarelo no meio.
export default function Responder({ token, empresa, titulo, setores, perguntas }:
  { token: string; empresa: string; titulo: string; setores: Setor[]; perguntas: Pergunta[] }) {
  const [etapa, setEtapa] = useState<Etapa>("consentimento");
  const [setorId, setSetorId] = useState<string>("");
  const [setorNome, setSetorNome] = useState<string>("");
  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState<Record<string, number>>({});
  const [sugestao, setSugestao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const respondidas = Object.keys(respostas).length;

  function responder(p: Pergunta, valor: number) {
    if (timer.current) clearTimeout(timer.current);
    setRespostas((r) => ({ ...r, [p.id]: valor }));
    timer.current = setTimeout(() => {
      if (indice + 1 < perguntas.length) setIndice(indice + 1);
      else setEtapa("revisao");
    }, 450);
  }

  function voltar() {
    if (timer.current) clearTimeout(timer.current);
    if (indice > 0) setIndice(indice - 1);
    else setEtapa("setor");
  }

  async function enviar() {
    setEnviando(true); setErro("");
    try {
      const r = await fetch(`/api/responder/${token}`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ setorId, respostas, sugestao }),
      });
      if (!r.ok) throw new Error((await r.json()).erro || "Falha ao enviar");
      setEtapa("fim");
    } catch (e: any) { setErro(e.message); }
    setEnviando(false);
  }

  const passos = (atual: number) => (
    <div className="passos" aria-hidden>
      {perguntas.map((_, i) => (
        <span key={i} className={i < atual ? "feito" : i === atual ? "atual" : ""} />
      ))}
    </div>
  );

  if (etapa === "consentimento") return (
    <div className="card" style={{ maxWidth: 620, margin: "24px auto" }}>
      <h1>😊 Como está o seu trabalho?</h1>
      <p style={{ fontSize: "1.15rem" }}><strong>{empresa}</strong> — {titulo}</p>
      <div className="explicacao">
        <div><span className="icone">🔒</span><span><strong>É secreto.</strong> Não pedimos seu nome. Ninguém vai saber o que <em>você</em> respondeu.</span></div>
        <div><span className="icone">👥</span><span>As respostas de todo mundo são <strong>juntadas</strong> para melhorar o trabalho. Resultado de setor só aparece com pelo menos 5 pessoas.</span></div>
        <div><span className="icone">👆</span><span>São <strong>{perguntas.length} perguntas rápidas</strong>. É só tocar na resposta colorida que combina com você.</span></div>
        <div><span className="icone">🟢</span><span><strong>Verde</strong> quer dizer situação boa. <strong>🔴 Vermelho</strong> quer dizer situação ruim. <strong>🟡 Amarelo</strong> é o meio.</span></div>
        <div><span className="icone">✋</span><span>Participar é <strong>voluntário</strong>. Responda pensando no seu trabalho nas últimas semanas. Não existe resposta certa ou errada.</span></div>
      </div>
      <button className="grande verde" onClick={() => setEtapa("setor")}>✅ Aceitar e começar</button>
    </div>
  );

  if (etapa === "setor") return (
    <div className="card" style={{ maxWidth: 620, margin: "24px auto" }}>
      <h1>🏭 Qual é o seu setor?</h1>
      <p className="suave" style={{ fontSize: "1.1rem" }}>Toque no nome do lugar onde você trabalha.</p>
      <div className="setores">
        {setores.map((s) => (
          <button key={s.id} className="setor-btn"
            onClick={() => { setSetorId(s.id); setSetorNome(s.nome); setEtapa("perguntas"); }}>
            <span>{s.nome}</span><span aria-hidden>➡️</span>
          </button>
        ))}
      </div>
      {setores.length === 0 && <p className="erro">Nenhum setor cadastrado para esta empresa. Avise o responsável pela avaliação.</p>}
      <p style={{ marginTop: 18 }}>
        <button className="secundario" onClick={() => setEtapa("consentimento")}>⬅️ Voltar</button>
      </p>
    </div>
  );

  if (etapa === "perguntas") {
    const p = perguntas[indice];
    return (
      <div className="card" style={{ maxWidth: 620, margin: "24px auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span className="chip-topico">{ICONE_TOPICO[p.bloco] || "📌"} {p.bloco}</span>
          <strong>Pergunta {indice + 1} de {perguntas.length}</strong>
        </div>
        {passos(indice)}
        <p className="suave" style={{ margin: 0 }}>Setor: {setorNome} · 🟢 verde = bom · 🟡 amarelo = meio · 🔴 vermelho = ruim</p>
        <p className="pergunta">{p.texto}</p>
        <div className="opcoes-resposta" role="radiogroup" aria-label={p.texto}>
          {ESCALA.map((o) => {
            const cor = corDaResposta(o.valor, p.negativo);
            const selecionada = respostas[p.id] === o.valor;
            return (
              <button key={o.valor} role="radio" aria-checked={selecionada}
                className={`opcao-resposta${selecionada ? " selecionada" : ""}`}
                style={{ background: cor.fundo, color: cor.texto }}
                onClick={() => responder(p, o.valor)}>
                <span className="barras" aria-hidden>{APOIO_ESCALA[o.valor].barras}</span>
                <span>{o.rotulo}<span className="apoio">{APOIO_ESCALA[o.valor].apoio}</span></span>
                {selecionada && <span className="confere" aria-hidden>✔️</span>}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, gap: 12 }}>
          <button className="secundario" onClick={voltar}>⬅️ Voltar</button>
          {respondidas === perguntas.length && (
            <button className="verde" onClick={() => setEtapa("revisao")}>Ver minhas respostas ➡️</button>
          )}
        </div>
      </div>
    );
  }

  if (etapa === "revisao") {
    let topicoAtual = "";
    return (
      <div className="card" style={{ maxWidth: 620, margin: "24px auto" }}>
        <h1>👀 Confira suas respostas</h1>
        <p style={{ fontSize: "1.1rem" }}>Se quiser mudar alguma, é só tocar nela. Quando estiver tudo certo, toque no botão verde no fim.</p>
        <div style={{ display: "grid", gap: 10 }}>
          {perguntas.map((p, i) => {
            const valor = respostas[p.id];
            const rotulo = ESCALA.find((o) => o.valor === valor)?.rotulo ?? "sem resposta";
            const cor = valor === undefined ? null : corDaResposta(valor, p.negativo);
            const cabecalho = p.bloco !== topicoAtual ? (topicoAtual = p.bloco) : null;
            return (
              <div key={p.id} style={{ display: "grid", gap: 10 }}>
                {cabecalho && <h3 style={{ marginTop: 12 }}>{ICONE_TOPICO[p.bloco] || "📌"} {p.bloco}</h3>}
                <button className="revisao-item" onClick={() => { setIndice(i); setEtapa("perguntas"); }}>
                  <span style={{ flex: 1 }}>{i + 1}. {p.texto}</span>
                  <span className="selo-resposta" style={cor ? { background: cor.fundo, color: cor.texto } : { background: "#eee" }}>{rotulo}</span>
                </button>
              </div>
            );
          })}
        </div>
        <p style={{ marginTop: 22 }}>
          <button className="grande verde" onClick={() => setEtapa("sugestao")}>✅ Está tudo certo, continuar</button>
        </p>
      </div>
    );
  }

  if (etapa === "sugestao") return (
    <div className="card" style={{ maxWidth: 620, margin: "24px auto" }}>
      <h1>💡 Quer deixar uma sugestão?</h1>
      <p style={{ fontSize: "1.12rem" }}>O que poderia melhorar no seu trabalho? Escrever é <strong>opcional</strong>. Não escreva seu nome.</p>
      {erro && <p className="erro">{erro}</p>}
      <textarea rows={4} value={sugestao} onChange={(e) => setSugestao(e.target.value)} maxLength={2000}
        placeholder="Escreva aqui, se quiser…" style={{ fontSize: "1.15rem" }} />
      <button className="grande verde" onClick={enviar} disabled={enviando}>
        {enviando ? "⏳ Enviando…" : "📩 Enviar minhas respostas"}
      </button>
      <p style={{ marginTop: 14 }}>
        <button className="secundario" onClick={() => setEtapa("revisao")}>⬅️ Voltar e conferir</button>
      </p>
    </div>
  );

  return (
    <div className="card" style={{ maxWidth: 620, margin: "24px auto", textAlign: "center" }}>
      <p style={{ fontSize: "4rem", margin: 0 }} aria-hidden>🎉</p>
      <h1>Muito obrigado!</h1>
      <p style={{ fontSize: "1.2rem" }}>Suas respostas foram enviadas de forma <strong>secreta</strong> e vão ajudar a melhorar as condições de trabalho de todo mundo.</p>
      <p className="suave">Você já pode fechar esta página.</p>
    </div>
  );
}
