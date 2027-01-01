"use client";
import { useState } from "react";
import { ESCALA } from "@/lib/scoring";

type Pergunta = { id: string; texto: string; bloco: string };
type Setor = { id: string; nome: string };

export default function Responder({ token, empresa, titulo, setores, perguntas }:
  { token: string; empresa: string; titulo: string; setores: Setor[]; perguntas: Pergunta[] }) {
  const [etapa, setEtapa] = useState<"consentimento" | "setor" | "perguntas" | "sugestao" | "fim">("consentimento");
  const [setorId, setSetorId] = useState<string>("");
  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState<Record<string, number>>({});
  const [sugestao, setSugestao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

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

  if (etapa === "consentimento") return (
    <div className="card" style={{ maxWidth: 560, margin: "32px auto" }}>
      <h1>Avaliação de riscos psicossociais</h1>
      <p><strong>{empresa}</strong> — {titulo}</p>
      <p>Sua participação é voluntária e <strong>anônima</strong>: não pedimos nome, e-mail nem qualquer dado que identifique você.
      As respostas são analisadas de forma agrupada, para melhorar as condições de trabalho.
      Resultados por setor só são exibidos quando há pelo menos 5 respondentes naquele setor.</p>
      <p>São {perguntas.length} afirmações rápidas. Responda pensando na sua experiência recente de trabalho.</p>
      <button onClick={() => setEtapa("setor")} style={{ width: "100%" }}>Aceitar e começar</button>
    </div>
  );

  if (etapa === "setor") return (
    <div className="card" style={{ maxWidth: 560, margin: "32px auto" }}>
      <h1>Qual é o seu setor?</h1>
      <div className="opcoes">
        {setores.map((s) => (
          <button key={s.id} className={setorId === s.id ? "selecionada" : ""}
            onClick={() => { setSetorId(s.id); setEtapa("perguntas"); }}>{s.nome}</button>
        ))}
      </div>
      {setores.length === 0 && <p>Nenhum setor cadastrado para esta empresa. Avise o responsável pela avaliação.</p>}
    </div>
  );

  if (etapa === "perguntas") {
    const p = perguntas[indice];
    return (
      <div className="card" style={{ maxWidth: 560, margin: "32px auto" }}>
        <small>{p.bloco} · Pergunta {indice + 1} de {perguntas.length}</small>
        <div className="progresso"><div style={{ width: `${((indice) / perguntas.length) * 100}%` }} /></div>
        <h1 style={{ fontSize: "1.25rem" }}>{p.texto}</h1>
        <div className="opcoes">
          {ESCALA.map((o) => (
            <button key={o.valor} className={respostas[p.id] === o.valor ? "selecionada" : ""}
              onClick={() => {
                setRespostas({ ...respostas, [p.id]: o.valor });
                setTimeout(() => indice + 1 < perguntas.length ? setIndice(indice + 1) : setEtapa("sugestao"), 250);
              }}>{o.rotulo}</button>
          ))}
        </div>
        <p style={{ marginTop: 16 }}>
          <button className="secundario" disabled={indice === 0} onClick={() => setIndice(indice - 1)}>← Voltar</button>
        </p>
      </div>
    );
  }

  if (etapa === "sugestao") return (
    <div className="card" style={{ maxWidth: 560, margin: "32px auto" }}>
      <h1>Quer deixar uma sugestão?</h1>
      <p><small>Opcional. Não escreva seu nome nem dados que identifiquem você.</small></p>
      {erro && <p className="erro">{erro}</p>}
      <textarea rows={4} value={sugestao} onChange={(e) => setSugestao(e.target.value)} maxLength={2000} />
      <button onClick={enviar} disabled={enviando} style={{ width: "100%" }}>
        {enviando ? "Enviando…" : "Enviar respostas"}</button>
      <p><button className="secundario" onClick={() => { setEtapa("perguntas"); setIndice(perguntas.length - 1); }}>← Voltar às perguntas</button></p>
    </div>
  );

  return (
    <div className="card" style={{ maxWidth: 560, margin: "32px auto", textAlign: "center" }}>
      <h1>Obrigado pela participação!</h1>
      <p>Suas respostas foram registradas de forma anônima e ajudarão a melhorar as condições de trabalho.</p>
    </div>
  );
}
