-- Migração 003: fundação comercial
-- Planos e permissões por módulo, vínculo usuário–empresa–perfil,
-- versionamento de critérios por campanha e auditoria.
-- Idempotente; espelhada em lib/db.ts (garantirBanco).

-- Planos vendáveis e módulos incluídos.
create table if not exists planos (
  codigo text primary key check (codigo in ('avaliacao','completo','consultor')),
  nome text not null,
  modulos text[] not null,
  multi_empresa boolean not null default false,
  limite_empresas int
);
insert into planos (codigo, nome, modulos, multi_empresa, limite_empresas) values
  ('avaliacao', 'Avaliação', array['avaliacao'], false, 1),
  ('completo', 'Completo (avaliação + GRO-P)', array['avaliacao','grop'], false, 1),
  ('consultor', 'Consultor (multi-empresa)', array['avaliacao','grop'], true, null)
on conflict (codigo) do update
  set nome = excluded.nome, modulos = excluded.modulos,
      multi_empresa = excluded.multi_empresa,
      limite_empresas = excluded.limite_empresas;

-- Papéis globais: admin, gestor_empresa, responsavel_tecnico, consultor.
-- 'gestor' é legado do MVP e continua aceito até a conversão para admin.
alter table usuarios drop constraint if exists usuarios_papel_check;
alter table usuarios add constraint usuarios_papel_check
  check (papel in ('admin','gestor','gestor_empresa','responsavel_tecnico','consultor'));
alter table usuarios alter column papel set default 'gestor_empresa';

-- Plano da empresa e marca de demonstração.
alter table empresas add column if not exists plano text not null default 'avaliacao'
  check (plano in ('avaliacao','completo','consultor'));
alter table empresas add column if not exists demonstracao boolean not null default false;

-- Vínculo usuário–empresa com perfil naquela empresa.
create table if not exists usuario_empresas (
  usuario_id uuid not null references usuarios(id) on delete cascade,
  empresa_id uuid not null references empresas(id) on delete cascade,
  perfil text not null check (perfil in ('gestor_empresa','responsavel_tecnico','consultor')),
  criado_em timestamptz not null default now(),
  primary key (usuario_id, empresa_id)
);
create index if not exists idx_usuario_empresas_empresa on usuario_empresas(empresa_id);

-- Quem criou a empresa mantém vínculo de gestor (não perde acesso).
insert into usuario_empresas (usuario_id, empresa_id, perfil)
select criado_por, id, 'gestor_empresa' from empresas where criado_por is not null
on conflict do nothing;

-- Versão dos critérios de cálculo vigente na criação da campanha.
alter table campanhas add column if not exists criterios_versao text not null default 'criterios-v1';

-- Auditoria: quem, quando, empresa, ação, entidade.
-- Sem respostas individuais nem dado do respondente.
create table if not exists auditoria (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid references usuarios(id) on delete set null,
  empresa_id uuid references empresas(id) on delete cascade,
  acao text not null,
  entidade text not null,
  entidade_id text,
  detalhes jsonb,
  criado_em timestamptz not null default now()
);
create index if not exists idx_auditoria_empresa on auditoria(empresa_id, criado_em desc);
create index if not exists idx_auditoria_usuario on auditoria(usuario_id, criado_em desc);
