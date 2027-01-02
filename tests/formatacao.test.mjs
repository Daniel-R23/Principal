import { test } from "node:test";
import assert from "node:assert/strict";
import { nota, plural, dataEmissao, periodoCampanha, rotuloCriterios } from "../lib/formatacao.ts";

test("nota em PT-BR com vírgula decimal", () => {
  assert.equal(nota(5), "5,0");
  assert.equal(nota(7.84), "7,8");
  assert.equal(nota(10), "10,0");
  assert.equal(nota(null), "—");
});

test("pluralização correta", () => {
  assert.equal(plural(1, "setor", "setores"), "1 setor");
  assert.equal(plural(3, "setor", "setores"), "3 setores");
  assert.equal(plural(1, "respondente", "respondentes"), "1 respondente");
  assert.equal(plural(8, "respondente", "respondentes"), "8 respondentes");
});

test("emissão no fuso de Fortaleza, não UTC", () => {
  // 02/01/2027 02:30 UTC = 01/01/2027 23:30 em Fortaleza.
  assert.equal(dataEmissao(new Date("2027-01-02T02:30:00Z")), "01/01/2027");
  assert.equal(dataEmissao(new Date("2027-01-02T12:00:00Z")), "02/01/2027");
});

test("período legível com datas ausentes", () => {
  assert.equal(periodoCampanha(null, null), "Período não informado");
  assert.equal(periodoCampanha("2027-01-01", null), "a partir de 01/01/2027");
  assert.equal(periodoCampanha(null, "2027-01-31"), "até 31/01/2027");
  assert.equal(periodoCampanha("2027-01-01", "2027-01-31"), "01/01/2027 a 31/01/2027");
});

test("rótulo compreensível dos critérios", () => {
  assert.equal(rotuloCriterios("criterios-v1"), "Versão 1 dos critérios de cálculo (criterios-v1)");
});
