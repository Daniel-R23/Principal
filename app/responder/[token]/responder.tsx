"use client";
import { useRef, useState } from "react";
import { ESCALA } from "@/lib/scoring";
import { corDaResposta, NIVEL_FREQUENCIA } from "@/lib/cores";
import {
  BarrasFrequencia, IconeConfere, IconeSetaDireita, IconeSetaEsquerda,
} from "@/app/components/icones";

type Pergunta = { id: string; texto: string; bloco: string; negativo: boolean };
type Setor = { id: string; nome: string };
type Etapa = "consentimento" | "setor" | "perguntas" | "revisao" | "sugestao" | "fim";

// Questionário do colaborador: intuitivo para quem tem pouco estudo, sem
// infantilizar. Uma pergunta por tela, fonte grande, alvo de toque
// amplo, linguagem simples e a cor por polaridade definida por Daniel
// (verde = situação mais saudável, vermelho = menos saudável) aplicada
// como faixa lateral e fundo suave, sempre com rótulo e barras de
// frequência. Referências: docs/design-referencias.md.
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

  const contexto = (
    <p className="contexto-formulario">
      <strong>{empresa}</strong> · {titulo}
    </p>
  );

  if (etapa === "consentimento") return (
    <div className="formulario">
      <div className="card">
        {contexto}
        <h1>Avaliação de riscos psicossociais</h1>
        <p>
          Questionário com {perguntas.length} itens sobre as condições de
          trabalho, referente às últimas semanas. A participação é
          voluntária.
        </p>
        <p>
          As respostas são anônimas: não há identificação do respondente e
          os resultados são apresentados de forma agregada, com corte por
          setor apenas a partir de 5 respondentes.
        </p>
        <button className="grande" onClick={() => setEtapa("setor")}>
          Iniciar avaliação <IconeSetaDireita tamanho={20} />
        </button>
      </div>
    </div>
  );

  if (etapa === "setor") return (
    <div className="formulario">
      <div className="card">
        {contexto}
        <h1>Qual é o seu setor?</h1>
        <p className="suave">Selecione o seu setor.</p>
        <div className="setores">
          {setores.map((s) => (
            <button key={s.id} className="setor-btn"
              onClick={() => { setSetorId(s.id); setSetorNome(s.nome); setEtapa("perguntas"); }}>
              <span>{s.nome}</span><IconeSetaDireita tamanho={22} />
            </button>
          ))}
        </div>
        {setores.length === 0 && <p className="erro">Nenhum setor cadastrado para esta empresa. Avise o responsável pela avaliação.</p>}
        <div className="acoes-formulario">
          <button className="secundario" onClick={() => setEtapa("consentimento")}>
            <IconeSetaEsquerda tamanho={18} /> Voltar
          </button>
        </div>
      </div>
    </div>
  );

  if (etapa === "perguntas") {
    const p = perguntas[indice];
    const pct = Math.round(((indice + 1) / perguntas.length) * 100);
    return (
      <div className="formulario">
        <div className="card">
          <span className="topico-atual">{p.bloco}</span>
          <div className="progresso">
            <div className="rotulo-progresso">
              <span>Pergunta {indice + 1} de {perguntas.length}</span>
              <span>Setor: {setorNome}</span>
            </div>
            <div className="trilho" role="progressbar" aria-valuenow={indice + 1}
              aria-valuemin={1} aria-valuemax={perguntas.length}
              aria-label={`Pergunta ${indice + 1} de ${perguntas.length}`}>
              <div className="preenchido" style={{ width: `${pct}%` }} />
            </div>
          </div>
          <p className="pergunta">{p.texto}</p>
          <div className="opcoes-resposta" role="radiogroup" aria-label={p.texto}>
            {ESCALA.map((o) => {
              const cor = corDaResposta(o.valor, p.negativo);
              const selecionada = respostas[p.id] === o.valor;
              return (
                <button key={o.valor} role="radio" aria-checked={selecionada}
                  className={`opcao-resposta${selecionada ? " selecionada" : ""}`}
                  style={{ background: cor.fundo, borderLeftColor: cor.forte, color: cor.texto }}
                  onClick={() => responder(p, o.valor)}>
                  <span style={{ color: cor.forte }}>
                    <BarrasFrequencia nivel={NIVEL_FREQUENCIA[o.valor]} />
                  </span>
                  <span>{o.rotulo}</span>
                  {selecionada && <span className="confere"><IconeConfere tamanho={26} /></span>}
                </button>
              );
            })}
          </div>
          <div className="acoes-formulario">
            <button className="secundario" onClick={voltar}>
              <IconeSetaEsquerda tamanho={18} /> Voltar
            </button>
            {respondidas === perguntas.length && (
              <button onClick={() => setEtapa("revisao")}>
                Revisar respostas <IconeSetaDireita tamanho={18} />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (etapa === "revisao") {
    let topicoAtual = "";
    return (
      <div className="formulario">
        <div className="card">
          {contexto}
          <h1>Confira suas respostas</h1>
          <p className="suave">Selecione um item para alterar a resposta.</p>
          <div style={{ display: "grid", gap: 8 }}>
            {perguntas.map((p, i) => {
              const valor = respostas[p.id];
              const rotulo = ESCALA.find((o) => o.valor === valor)?.rotulo ?? "sem resposta";
              const cor = valor === undefined ? null : corDaResposta(valor, p.negativo);
              const cabecalho = p.bloco !== topicoAtual ? (topicoAtual = p.bloco) : null;
              return (
                <div key={p.id} style={{ display: "grid", gap: 8 }}>
                  {cabecalho && <p className="revisao-topico">{p.bloco}</p>}
                  <button className="revisao-item"
                    style={cor ? { borderLeftColor: cor.forte } : undefined}
                    onClick={() => { setIndice(i); setEtapa("perguntas"); }}>
                    <span style={{ flex: 1 }}>{i + 1}. {p.texto}</span>
                    <span className="selo-resposta"
                      style={cor ? { background: cor.fundo, color: cor.texto } : { background: "#eef2f5" }}>
                      {rotulo}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 24 }}>
            <button className="grande" onClick={() => setEtapa("sugestao")}>
              Continuar <IconeSetaDireita tamanho={20} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (etapa === "sugestao") return (
    <div className="formulario">
      <div className="card">
        {contexto}
        <h1>Sugestão (opcional)</h1>
        <p className="suave">Campo opcional. Não inclua informações que identifiquem você.</p>
        {erro && <p className="erro">{erro}</p>}
        <label htmlFor="sugestao">Sua sugestão</label>
        <textarea id="sugestao" rows={4} value={sugestao}
          onChange={(e) => setSugestao(e.target.value)} maxLength={2000}
          placeholder="Descreva sua sugestão" />
        <button className="grande" onClick={enviar} disabled={enviando}>
          {enviando ? "Enviando..." : "Enviar respostas"}
        </button>
        <div className="acoes-formulario">
          <button className="secundario" onClick={() => setEtapa("revisao")}>
            <IconeSetaEsquerda tamanho={18} /> Voltar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="formulario">
      <div className="card conclusao">
        <div className="icone-conclusao"><IconeConfere tamanho={44} /></div>
        <h1>Respostas enviadas</h1>
        <p>
          Obrigado pela participação. As respostas foram registradas de
          forma anônima.
        </p>
      </div>
    </div>
  );
}
