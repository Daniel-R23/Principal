import { test } from "node:test";
import assert from "node:assert/strict";
import { BIBLIOTECA, gerarIntervencoes, prioridadeDoNivel } from "../lib/intervencoes.ts";
import { corDaResposta } from "../lib/cores.ts";

const TOPICOS = ["Carga de Trabalho", "Autonomia", "Apoio da Chefia", "Apoio dos Colegas", "Ambiente e Clareza"];

test("biblioteca cobre os 5 tópicos nas 5 faixas", () => {
  for (const t of TOPICOS) {
    for (let nivel = 1; nivel <= 5; nivel++) {
      assert.ok(BIBLIOTECA[t][nivel].length >= 2, `${t} nível ${nivel}`);
      for (const a of BIBLIOTECA[t][nivel]) assert.ok(a.texto.length > 20 && a.tipo);
    }
  }
});

test("prioridade segue a gravidade da faixa", () => {
  assert.equal(prioridadeDoNivel(5), "Urgente");
  assert.equal(prioridadeDoNivel(4), "Alta");
  assert.equal(prioridadeDoNivel(3), "Média");
  assert.equal(prioridadeDoNivel(2), "Baixa");
  assert.equal(prioridadeDoNivel(1), "Manter");
});

test("intervenções ordenadas da maior gravidade para a menor", () => {
  const r = gerarIntervencoes([
    { nome: "Autonomia", escore: 9, nivel: 1, rotulo: "Muito Favorável", perguntas: [] },
    { nome: "Carga de Trabalho", escore: 1, nivel: 5, rotulo: "Crítica", perguntas: [] },
    { nome: "Apoio da Chefia", escore: 5, nivel: 3, rotulo: "Atenção Moderada", perguntas: [] },
  ]);
  assert.deepEqual(r.map((i) => i.topico), ["Carga de Trabalho", "Apoio da Chefia", "Autonomia"]);
  assert.equal(r[0].prioridade, "Urgente");
});

test("pergunta de assédio gera alerta próprio mesmo com tópico bom", () => {
  const r = gerarIntervencoes([{
    nome: "Ambiente e Clareza", escore: 8.5, nivel: 1, rotulo: "Muito Favorável",
    perguntas: [{ texto: "No trabalho já sofri com palavras grosseiras ou atitudes de assédio.", pctDesfavoravel: 33 }],
  }]);
  assert.equal(r[0].alertas.length, 1);
  assert.match(r[0].alertas[0], /assédio/);
});

test("sem alerta abaixo do limite da pergunta crítica", () => {
  const r = gerarIntervencoes([{
    nome: "Ambiente e Clareza", escore: 8.5, nivel: 1, rotulo: "Muito Favorável",
    perguntas: [{ texto: "No trabalho já sofri com palavras grosseiras ou atitudes de assédio.", pctDesfavoravel: 10 }],
  }]);
  assert.equal(r[0].alertas.length, 0);
});

test("cores da coleta: verde = saudável, vermelho = ruim, nos dois sentidos", () => {
  // Item negativo (ex.: sobrecarga): Nunca é bom (verde), Sempre é ruim.
  assert.equal(corDaResposta(0, true).nome, "verde");
  assert.equal(corDaResposta(10, true).nome, "vermelho");
  // Item positivo (ex.: autonomia): Sempre é bom (verde), Nunca é ruim.
  assert.equal(corDaResposta(10, false).nome, "verde");
  assert.equal(corDaResposta(0, false).nome, "vermelho");
  assert.equal(corDaResposta(5, true).nome, "amarelo");
  assert.equal(corDaResposta(5, false).nome, "amarelo");
});
