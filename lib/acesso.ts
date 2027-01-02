// Trava de acesso no servidor: resolve papel global, plano da empresa e
// vínculo do usuário, e aplica a regra pura de lib/permissoes.ts.
// Usado em telas, ações de servidor e rotas de API.
import { sql } from "./db";
import {
  podeAcessarModulo,
  podeVerEmpresa,
  type ContextoAcesso,
  type Modulo,
} from "./permissoes";

export type AcessoEmpresa = ContextoAcesso & {
  usuarioId: string;
  empresaId: string;
  empresaNome: string;
};

export async function contextoEmpresa(
  usuarioId: string,
  empresaId: string,
): Promise<AcessoEmpresa | null> {
  const q = sql();
  const [row] = await q`
    select u.papel as papel_global, e.plano as plano_empresa, e.nome as empresa_nome,
           ue.perfil as perfil_na_empresa
    from usuarios u
    join empresas e on e.id = ${empresaId}
    left join usuario_empresas ue
      on ue.usuario_id = u.id and ue.empresa_id = e.id
    where u.id = ${usuarioId}`;
  if (!row) return null;
  return {
    usuarioId,
    empresaId,
    empresaNome: row.empresa_nome,
    papelGlobal: row.papel_global,
    planoEmpresa: row.plano_empresa,
    perfilNaEmpresa: row.perfil_na_empresa,
  };
}

// Retorna o contexto se o usuário pode acessar o módulo na empresa;
// caso contrário null (quem chama decide entre redirect, 403 ou 404).
export async function acessoAoModulo(
  usuarioId: string,
  empresaId: string,
  modulo: Modulo,
): Promise<AcessoEmpresa | null> {
  const ctx = await contextoEmpresa(usuarioId, empresaId);
  if (!ctx || !podeAcessarModulo(ctx, modulo)) return null;
  return ctx;
}

export async function acessoAEmpresa(
  usuarioId: string,
  empresaId: string,
): Promise<AcessoEmpresa | null> {
  const ctx = await contextoEmpresa(usuarioId, empresaId);
  if (!ctx || !podeVerEmpresa(ctx)) return null;
  return ctx;
}

// Empresa dona de uma campanha, para travar rotas e telas por campanha.
export async function empresaDaCampanha(campanhaId: string): Promise<string | null> {
  const q = sql();
  const [row] = await q`select empresa_id from campanhas where id = ${campanhaId}`;
  return row ? (row.empresa_id as string) : null;
}

export async function acessoACampanha(
  usuarioId: string,
  campanhaId: string,
  modulo: Modulo = "avaliacao",
): Promise<AcessoEmpresa | null> {
  const empresaId = await empresaDaCampanha(campanhaId);
  if (!empresaId) return null;
  return acessoAoModulo(usuarioId, empresaId, modulo);
}
