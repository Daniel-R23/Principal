"use client";
import { useRef, useState } from "react";
import { ESCALA } from "@/lib/scoring";
import { corDaResposta, APOIO_ESCALA } from "@/lib/cores";
import {
  BarrasFrequencia, IconeCadeado, IconeConfere, IconeInformacao,
  IconeLista, IconePessoas, IconeSetaDireita, IconeSetaEsquerda, IconeVoluntario,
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
        <h1>Avaliação do ambiente de trabalho</h1>
        <p style={{ fontSize: "1.08rem" }}>
          Queremos saber como está o seu trabalho no dia a dia. Suas
          respostas ajudam a empresa a melhorar as condições de trabalho.
        </p>
        <div className="explicacao">
          <div>
            <span className="icone"><IconeCadeado /></span>
            <p><strong>É sigiloso.</strong> Não pedimos seu nome. Ninguém vai saber o que você respondeu.</p>
          </div>
          <div>
            <span className="icone"><IconePessoas /></span>
            <p>As respostas de todos são <strong>somadas</strong>. O resultado de um setor só aparece quando pelo menos 5 pessoas responderam.</p>
          </div>
          <div>
            <span className="icone"><IconeLista /></span>
            <p>São <strong>{perguntas.length} perguntas</strong>, uma de cada vez. Toque na resposta que combina com a sua situação.</p>
          </div>
          <div>
            <span className="icone"><IconeInformacao /></span>
            <p>
              A cor ajuda a entender: <span className="amostra-cor" style={{ background: "#1e7a46" }} /><strong>verde</strong> é
              situação boa, <span className="amostra-cor" style={{ background: "#b98a00" }} /><strong>amarelo</strong> é o
              meio e <span className="amostra-cor" style={{ background: "#b3261e" }} /><strong>vermelho</strong> é
              situação ruim. As barrinhas mostram quantas vezes aquilo acontece.
            </p>
          </div>
          <div>
            <span className="icone"><IconeVoluntario /></span>
            <p>Participar é <strong>voluntário</strong>. Responda pensando nas últimas semanas. Não existe resposta certa ou errada.</p>
          </div>
        </div>
        <button className="grande" onClick={() => setEtapa("setor")}>
          Aceitar e começar <IconeSetaDireita tamanho={20} />
        </button>
      </div>
    </div>
  );

  if (etapa === "setor") return (
    <div className="formulario">
      <div className="card">
        {contexto}
        <h1>Qual é o seu setor?</h1>
        <p className="suave" style={{ fontSize: "1.05rem" }}>Toque no nome do setor onde você trabalha.</p>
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
                    <BarrasFrequencia nivel={APOIO_ESCALA[o.valor].nivel} />
                  </span>
                  <span>{o.rotulo}<span className="apoio">{APOIO_ESCALA[o.valor].apoio}</span></span>
                  {selecionada && <span className="confere"><IconeConfere tamanho={26} /></span>}
                </button>
              );
            })}
          </div>
          <p className="legenda" style={{ marginTop: 16 }}>
            <span className="amostra-cor" style={{ background: "#1e7a46" }} />verde = situação boa ·{" "}
            <span className="amostra-cor" style={{ background: "#b98a00" }} />amarelo = meio ·{" "}
            <span className="amostra-cor" style={{ background: "#b3261e" }} />vermelho = situação ruim
          </p>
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
          <p style={{ fontSize: "1.05rem" }}>
            Para mudar uma resposta, toque nela. Quando estiver tudo certo,
            toque no botão no fim da página.
          </p>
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
              Está tudo certo, continuar <IconeSetaDireita tamanho={20} />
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
        <p style={{ fontSize: "1.05rem" }}>
          O que poderia melhorar no seu trabalho? Escrever é opcional.
          Não escreva seu nome.
        </p>
        {erro && <p className="erro">{erro}</p>}
        <label htmlFor="sugestao">Sua sugestão</label>
        <textarea id="sugestao" rows={4} value={sugestao}
          onChange={(e) => setSugestao(e.target.value)} maxLength={2000}
          placeholder="Escreva aqui, se quiser" style={{ fontSize: "1.1rem" }} />
        <button className="grande" onClick={enviar} disabled={enviando}>
          {enviando ? "Enviando..." : "Enviar minhas respostas"}
        </button>
        <div className="acoes-formulario">
          <button className="secundario" onClick={() => setEtapa("revisao")}>
            <IconeSetaEsquerda tamanho={18} /> Voltar e conferir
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
        <p style={{ fontSize: "1.1rem" }}>
          Obrigado pela participação. Suas respostas foram enviadas de forma
          sigilosa e serão somadas às dos demais colaboradores para orientar
          melhorias nas condições de trabalho.
        </p>
        <p className="suave">Você já pode fechar esta página.</p>
      </div>
    </div>
  );
}
