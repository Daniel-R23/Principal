import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CRITERIOS,
  CRITERIOS_VERSAO_ATUAL,
  criteriosDaVersao,
} from "../lib/criterios.ts";
import { classificar, desfavoravel } from "../lib/scoring.ts";

test("versão atual existe no registro", () => {
  assert.ok(CRITERIOS[CRITERIOS_VERSAO_ATUAL]);
  assert.equal(criteriosDaVersao(CRITERIOS_VERSAO_ATUAL).versao, CRITERIOS_VERSAO_ATUAL);
});

test("campanha antiga mantém os critérios da versão guardada", () => {
  const v1 = criteriosDaVersao("criterios-v1");
  assert.deepEqual(v1.escala.map((e) => e.valor), [0, 2, 5, 8, 10]);
  assert.equal(v1.minimoSetor, 5);
  assert.equal(v1.alertas.assedioPct, 20);
  assert.equal(classificar(8, v1).nivel, 1);
  assert.equal(classificar(1.9, v1).nivel, 5);
  assert.equal(desfavoravel(2, false, v1), true);
  assert.equal(desfavoravel(5, false, v1), false);
});

test("versão desconhecida ou ausente cai na atual, sem quebrar", () => {
  assert.equal(criteriosDaVersao(null).versao, CRITERIOS_VERSAO_ATUAL);
  assert.equal(criteriosDaVersao(undefined).versao, CRITERIOS_VERSAO_ATUAL);
  assert.equal(criteriosDaVersao("criterios-inexistente").versao, CRITERIOS_VERSAO_ATUAL);
});

test("critérios diferentes produzem classificação diferente", () => {
  // Simula uma versão futura com cortes mais exigentes: a mesma nota muda
  // de faixa, provando que o cálculo segue a versão da campanha.
  const futura = {
    ...criteriosDaVersao("criterios-v1"),
    versao: "criterios-teste",
    cortesFaixa: [
      { nivel: 1, minimo: 9, rotulo: "Muito Favorável" },
      { nivel: 2, minimo: 7, rotulo: "Satisfatória" },
      { nivel: 3, minimo: 5, rotulo: "Atenção Moderada" },
      { nivel: 4, minimo: 3, rotulo: "Atenção Alta" },
    ],
  };
  assert.equal(classificar(8.5, criteriosDaVersao("criterios-v1")).nivel, 1);
  assert.equal(classificar(8.5, futura).nivel, 2);
});
