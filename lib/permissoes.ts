// Planos, módulos e perfis — regra pura, testada em tests/permissoes.test.mjs.
// A trava é aplicada no servidor (lib/acesso.ts) em telas, ações e rotas de
// API; o menu apenas reflete o resultado desta regra.

export type Modulo = "avaliacao" | "grop";
export type Plano = "avaliacao" | "completo" | "consultor";
export type Perfil =
  | "admin"
  | "gestor_empresa"
  | "responsavel_tecnico"
  | "consultor";

export const PLANOS: Record<
  Plano,
  { nome: string; modulos: Modulo[]; multiEmpresa: boolean; limiteEmpresas: number | null }
> = {
  avaliacao: {
    nome: "Avaliação",
    modulos: ["avaliacao"],
    multiEmpresa: false,
    limiteEmpresas: 1,
  },
  completo: {
    nome: "Completo (avaliação + GRO-P)",
    modulos: ["avaliacao", "grop"],
    multiEmpresa: false,
    limiteEmpresas: 1,
  },
  consultor: {
    nome: "Consultor (multi-empresa)",
    modulos: ["avaliacao", "grop"],
    multiEmpresa: true,
    limiteEmpresas: null,
  },
};

export const PERFIS: Record<Perfil, string> = {
  admin: "Administrador",
  gestor_empresa: "Gestor da empresa",
  responsavel_tecnico: "Responsável técnico",
  consultor: "Consultor",
};

export function planoValido(valor: string): valor is Plano {
  return valor === "avaliacao" || valor === "completo" || valor === "consultor";
}

export function modulosDoPlano(plano: string): Modulo[] {
  return planoValido(plano) ? PLANOS[plano].modulos : [];
}

export type ContextoAcesso = {
  papelGlobal: string; // usuarios.papel
  planoEmpresa: string; // empresas.plano
  perfilNaEmpresa: string | null; // usuario_empresas.perfil, null sem vínculo
};

// Admin acessa todas as empresas e módulos. Os demais só acessam empresa
// com vínculo explícito e apenas os módulos incluídos no plano da empresa.
// No plano consultor, o vínculo é criado por empresa atendida; sem vínculo,
// sem acesso — é o isolamento entre clientes do mesmo consultor.
export function podeAcessarModulo(ctx: ContextoAcesso, modulo: Modulo): boolean {
  if (ctx.papelGlobal === "admin") return true;
  if (!ctx.perfilNaEmpresa) return false;
  return modulosDoPlano(ctx.planoEmpresa).includes(modulo);
}

export function podeVerEmpresa(ctx: ContextoAcesso): boolean {
  if (ctx.papelGlobal === "admin") return true;
  return ctx.perfilNaEmpresa !== null;
}

// Histórico de auditoria: admin e gestor da empresa; consultor e
// responsável técnico vinculados também consultam o histórico da empresa
// que atendem.
export function podeVerAuditoria(ctx: ContextoAcesso): boolean {
  if (ctx.papelGlobal === "admin") return true;
  return (
    ctx.perfilNaEmpresa === "gestor_empresa" ||
    ctx.perfilNaEmpresa === "consultor" ||
    ctx.perfilNaEmpresa === "responsavel_tecnico"
  );
}

// Perfil de vínculo ao criar uma empresa, conforme o papel global de quem cria.
export function perfilAoCriarEmpresa(papelGlobal: string): Perfil {
  if (papelGlobal === "consultor") return "consultor";
  if (papelGlobal === "responsavel_tecnico") return "responsavel_tecnico";
  return "gestor_empresa";
}
