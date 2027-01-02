import { test } from "node:test";
import assert from "node:assert/strict";
import { gerarSintese } from "../lib/sintese.ts";

const topico = (nome, escore, nivel, rotulo) => ({ nome, escore, nivel, rotulo });
const demo = [
  topico("Carga de Trabalho", 5, 3, "Atenção Moderada"),
  topico("Autonomia", 5, 3, "Atenção Moderada"),
  topico("Apoio da Chefia", 5, 3, "Atenção Moderada"),
  topico("Apoio dos Colegas", 5, 3, "Atenção Moderada"),
  topico("Ambiente e Clareza", 5, 3, "Atenção Moderada"),
];

test("demonstração: sem ponto forte, empate declarado, alerta de assédio destacado", () => {
  const pontos = gerarSintese(demo, [
    { texto: "Já sofri assédio moral ou sexual no trabalho.", bloco: "Ambiente e Clareza", pct: 33.3, limitePct: 20 },
  ], [], 40);
  const texto = pontos.map((p) => `${p.titulo} ${p.texto}`).join("\n");
  assert.match(texto, /Sem ponto forte/);
  assert.doesNotMatch(texto, /Ponto forte:/);
  assert.doesNotMatch(texto, /Manter as práticas atuais/);
  assert.match(texto, /Empate entre os tópicos/);
  assert.match(texto, /Alerta crítico:.*33%.*limite de 20%/s);
  assert.doesNotMatch(texto, /nenhum item atingiu/i);
});

test("ponto forte só em faixa 1/5 ou 2/5", () => {
  const pontos = gerarSintese([
    topico("Autonomia", 7.8, 2, "Satisfatória"),
    topico("Carga de Trabalho", 2.3, 4, "Atenção Alta"),
  ], [], [], 40);
  assert.match(pontos[0].titulo, /Ponto forte/);
  assert.match(pontos[1].texto, /Carga de Trabalho.*2,3/);
  assert.match(pontos[2].texto, /nenhum item atingiu 40%/i);
});

test("empate parcial nos mais críticos é declarado", () => {
  const pontos = gerarSintese([
    topico("Autonomia", 8.5, 1, "Muito Favorável"),
    topico("Carga de Trabalho", 3.0, 4, "Atenção Alta"),
    topico("Apoio da Chefia", 3.0, 4, "Atenção Alta"),
  ], [], [{ texto: "Item X", bloco: "Carga de Trabalho", pct: 55 }], 40);
  const texto = pontos.map((p) => `${p.titulo} ${p.texto}`).join("\n");
  assert.match(texto, /empatados como tópicos mais críticos/);
  assert.match(texto, /Item crítico:.*55%.*limite de 40%/s);
});
