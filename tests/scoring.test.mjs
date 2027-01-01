import { test } from "node:test";
import assert from "node:assert/strict";
import { escoreSaude, desfavoravel, classificar, media } from "../lib/scoring.ts";

test("item positivo mantém o valor", () => {
  assert.equal(escoreSaude(10, false), 10);
  assert.equal(escoreSaude(0, false), 0);
});
test("item negativo inverte", () => {
  assert.equal(escoreSaude(10, true), 0);
  assert.equal(escoreSaude(0, true), 10);
  assert.equal(escoreSaude(5, true), 5);
});
test("desfavorável nos extremos ruins", () => {
  assert.equal(desfavoravel(0, false), true);
  assert.equal(desfavoravel(2, false), true);
  assert.equal(desfavoravel(5, false), false);
  assert.equal(desfavoravel(8, true), true);
  assert.equal(desfavoravel(10, true), true);
  assert.equal(desfavoravel(5, true), false);
});
test("faixas x/5 nas bordas", () => {
  assert.equal(classificar(10).nivel, 1);
  assert.equal(classificar(8).nivel, 1);
  assert.equal(classificar(7.9).nivel, 2);
  assert.equal(classificar(6).nivel, 2);
  assert.equal(classificar(5.9).nivel, 3);
  assert.equal(classificar(4).nivel, 3);
  assert.equal(classificar(3.9).nivel, 4);
  assert.equal(classificar(2).nivel, 4);
  assert.equal(classificar(1.9).nivel, 5);
  assert.equal(classificar(0).nivel, 5);
});
test("média vazia é null", () => {
  assert.equal(media([]), null);
  assert.equal(media([10, 0]), 5);
});
