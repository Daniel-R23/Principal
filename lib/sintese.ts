// Síntese dos resultados: leitura fiel dos números, sem elogiar faixa
// intermediária nem omitir alerta disparado. Regras:
// - "Ponto forte" só existe em faixa 1/5 ou 2/5; fora disso, a síntese
//   diz explicitamente que não há ponto forte.
// - Empates (mesma nota exibida, uma casa decimal) são declarados como
//   empate, nunca resolvidos escolhendo um tópico arbitrariamente.
// - Alertas críticos de itens com limite próprio (ex.: assédio, 20%)
//   aparecem com o seu limite, mesmo abaixo do limite genérico de item.
import { nota } from "./formatacao.ts";

export type TopicoSintese = {
  nome: string;
  escore: number;
  nivel: number;
  rotulo: string;
};

export type AlertaDisparado = {
  texto: string;
  bloco: string;
  pct: number;
  limitePct: number;
};

export type ItemCritico = { texto: string; bloco: string; pct: number };

export type PontoSintese = {
  tom: "bom" | "atencao" | "critico";
  titulo: string;
  texto: string;
};

function empatados(topicos: TopicoSintese[], alvo: number): TopicoSintese[] {
  const exibida = nota(alvo);
  return topicos.filter((t) => nota(t.escore) === exibida);
}

function listarNomes(topicos: TopicoSintese[]): string {
  const nomes = topicos.map((t) => t.nome);
  if (nomes.length <= 1) return nomes[0] ?? "";
  return `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`;
}

export function gerarSintese(
  topicos: TopicoSintese[],
  alertas: AlertaDisparado[],
  itensCriticos: ItemCritico[],
  limiteItemCriticoPct: number,
): PontoSintese[] {
  const pontos: PontoSintese[] = [];
  if (topicos.length === 0) return pontos;

  const maior = Math.max(...topicos.map((t) => t.escore));
  const menor = Math.min(...topicos.map((t) => t.escore));
  const melhores = empatados(topicos, maior);
  const piores = empatados(topicos, menor);
  const todosEmpatados = melhores.length === topicos.length;
  const melhor = melhores[0];

  if (melhor.nivel <= 2) {
    pontos.push({
      tom: "bom",
      titulo: melhores.length > 1 ? "Pontos fortes:" : "Ponto forte:",
      texto:
        `${listarNomes(melhores)}${melhores.length > 1 ? ", empatados," : ","} ` +
        `nota ${nota(melhor.escore)} (${melhor.nivel}/5 — ${melhor.rotulo}). ` +
        "Manter as práticas atuais.",
    });
  } else {
    pontos.push({
      tom: "atencao",
      titulo: "Sem ponto forte nesta avaliação:",
      texto:
        `a melhor nota é ${nota(melhor.escore)} (${melhor.nivel}/5 — ${melhor.rotulo})` +
        `${todosEmpatados ? ", igual em todos os tópicos" : `, em ${listarNomes(melhores)}`}, ` +
        "faixa que não caracteriza ponto forte.",
    });
  }

  if (todosEmpatados) {
    pontos.push({
      tom: melhor.nivel >= 4 ? "critico" : "atencao",
      titulo: "Empate entre os tópicos:",
      texto:
        `todos com nota ${nota(melhor.escore)} (${melhor.nivel}/5 — ${melhor.rotulo}), ` +
        "sem um tópico isolado mais crítico. A prioridade deve seguir as " +
        "propostas de intervenção e os alertas de item abaixo.",
    });
  } else {
    const pior = piores[0];
    pontos.push({
      tom: pior.nivel >= 4 ? "critico" : "atencao",
      titulo: "Prioridade de intervenção:",
      texto:
        `${listarNomes(piores)}${piores.length > 1 ? ", empatados como tópicos mais críticos," : ","} ` +
        `nota ${nota(pior.escore)} (${pior.nivel}/5 — ${pior.rotulo}). ` +
        "Ver propostas de intervenção abaixo.",
    });
  }

  for (const a of alertas) {
    pontos.push({
      tom: "critico",
      titulo: "Alerta crítico:",
      texto:
        `“${a.texto}” (${a.bloco}) — ${Math.round(a.pct)}% de respostas ` +
        `desfavoráveis, acima do limite de ${a.limitePct}% definido para este item.`,
    });
  }

  const textosAlertados = new Set(alertas.map((a) => a.texto));
  const genericos = itensCriticos
    .filter((p) => !textosAlertados.has(p.texto))
    .slice(0, 3);
  for (const p of genericos) {
    pontos.push({
      tom: "critico",
      titulo: "Item crítico:",
      texto:
        `“${p.texto}” (${p.bloco}) — ${Math.round(p.pct)}% de respostas ` +
        `desfavoráveis (limite de ${limiteItemCriticoPct}%).`,
    });
  }

  if (alertas.length === 0 && genericos.length === 0) {
    pontos.push({
      tom: "bom",
      titulo: "Itens isolados:",
      texto:
        `nenhum item atingiu ${limiteItemCriticoPct}% de respostas ` +
        "desfavoráveis, nem os limites próprios dos itens de alerta " +
        "(assédio: 20%; prazos inviáveis e trabalho sem pausa: 40%).",
    });
  }

  return pontos;
}
