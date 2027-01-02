import { test } from "node:test";
import assert from "node:assert/strict";
import {
  podeAcessarModulo,
  podeVerEmpresa,
  podeVerAuditoria,
  modulosDoPlano,
  perfilAoCriarEmpresa,
} from "../lib/permissoes.ts";

// Contextos simulam o que lib/acesso.ts resolve no servidor a partir de
// usuarios.papel, empresas.plano e usuario_empresas.perfil. As telas,
// ações e rotas de API (dashboard, empresa, campanha, intervenções,
// exportação PDF/Word) passam por esta mesma regra.

const gestorEmpresaA = {
  papelGlobal: "gestor_empresa",
  planoEmpresa: "avaliacao",
  perfilNaEmpresa: "gestor_empresa",
};
const semVinculo = {
  papelGlobal: "gestor_empresa",
  planoEmpresa: "avaliacao",
  perfilNaEmpresa: null,
};

test("gestor acessa a avaliação da própria empresa", () => {
  assert.equal(podeAcessarModulo(gestorEmpresaA, "avaliacao"), true);
  assert.equal(podeVerEmpresa(gestorEmpresaA), true);
});

test("isolamento: usuário sem vínculo não acessa empresa de outro", () => {
  // Campanha, dashboard, intervenções e exportação usam esta trava.
  assert.equal(podeAcessarModulo(semVinculo, "avaliacao"), false);
  assert.equal(podeAcessarModulo(semVinculo, "grop"), false);
  assert.equal(podeVerEmpresa(semVinculo), false);
  assert.equal(podeVerAuditoria(semVinculo), false);
});

test("plano avaliação não libera o módulo GRO-P", () => {
  assert.equal(podeAcessarModulo(gestorEmpresaA, "grop"), false);
});

test("plano completo libera avaliação e GRO-P para vinculado", () => {
  const ctx = { ...gestorEmpresaA, planoEmpresa: "completo" };
  assert.equal(podeAcessarModulo(ctx, "avaliacao"), true);
  assert.equal(podeAcessarModulo(ctx, "grop"), true);
});

test("consultor acessa só empresas vinculadas, com os dois módulos", () => {
  const vinculada = {
    papelGlobal: "consultor",
    planoEmpresa: "consultor",
    perfilNaEmpresa: "consultor",
  };
  const naoVinculada = { ...vinculada, perfilNaEmpresa: null };
  assert.equal(podeAcessarModulo(vinculada, "avaliacao"), true);
  assert.equal(podeAcessarModulo(vinculada, "grop"), true);
  assert.equal(podeAcessarModulo(naoVinculada, "avaliacao"), false);
  assert.equal(podeAcessarModulo(naoVinculada, "grop"), false);
});

test("responsável técnico vinculado acessa conforme o plano", () => {
  const ctx = {
    papelGlobal: "responsavel_tecnico",
    planoEmpresa: "completo",
    perfilNaEmpresa: "responsavel_tecnico",
  };
  assert.equal(podeAcessarModulo(ctx, "grop"), true);
  assert.equal(podeVerAuditoria(ctx), true);
});

test("admin acessa todas as empresas e módulos sem vínculo", () => {
  const admin = { papelGlobal: "admin", planoEmpresa: "avaliacao", perfilNaEmpresa: null };
  assert.equal(podeAcessarModulo(admin, "avaliacao"), true);
  assert.equal(podeAcessarModulo(admin, "grop"), true);
  assert.equal(podeVerEmpresa(admin), true);
  assert.equal(podeVerAuditoria(admin), true);
});

test("plano desconhecido não libera módulo algum", () => {
  assert.deepEqual(modulosDoPlano("inexistente"), []);
  const ctx = { ...gestorEmpresaA, planoEmpresa: "inexistente" };
  assert.equal(podeAcessarModulo(ctx, "avaliacao"), false);
});

test("perfil de vínculo ao criar empresa segue o papel global", () => {
  assert.equal(perfilAoCriarEmpresa("consultor"), "consultor");
  assert.equal(perfilAoCriarEmpresa("responsavel_tecnico"), "responsavel_tecnico");
  assert.equal(perfilAoCriarEmpresa("admin"), "gestor_empresa");
  assert.equal(perfilAoCriarEmpresa("gestor_empresa"), "gestor_empresa");
});
