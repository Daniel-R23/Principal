-- Migração 001: estrutura inicial do MVP (avaliação de riscos psicossociais)
-- Multi-empresa desde o início. Respostas anônimas: nenhum dado identificador, sem IP.
create table if not exists usuarios (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  nome text not null,
  senha_hash text not null,
  papel text not null default 'gestor' check (papel in ('gestor','consultor')),
  criado_em timestamptz not null default now()
);
create table if not exists empresas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cnpj text,
  criado_por uuid references usuarios(id),
  criado_em timestamptz not null default now()
);
create table if not exists setores (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null,
  unique (empresa_id, nome)
);
create table if not exists questionarios (
  id uuid primary key default gen_random_uuid(),
  versao text not null unique,
  criado_em timestamptz not null default now()
);
create table if not exists blocos (
  id uuid primary key default gen_random_uuid(),
  questionario_id uuid not null references questionarios(id) on delete cascade,
  nome text not null,
  ordem int not null,
  unique (questionario_id, ordem)
);
create table if not exists perguntas (
  id uuid primary key default gen_random_uuid(),
  bloco_id uuid not null references blocos(id) on delete cascade,
  texto text not null,
  negativo boolean not null,
  ordem int not null,
  unique (bloco_id, ordem)
);
create table if not exists campanhas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  questionario_id uuid not null references questionarios(id),
  titulo text not null,
  token text not null unique,
  meta_respondentes int not null default 0,
  inicio date,
  fim date,
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);
create table if not exists respostas (
  id uuid primary key default gen_random_uuid(),
  campanha_id uuid not null references campanhas(id) on delete cascade,
  setor_id uuid references setores(id) on delete set null,
  sugestao text,
  criado_em timestamptz not null default now()
);
create table if not exists resposta_itens (
  resposta_id uuid not null references respostas(id) on delete cascade,
  pergunta_id uuid not null references perguntas(id),
  valor int not null check (valor in (0,2,5,8,10)),
  primary key (resposta_id, pergunta_id)
);
create index if not exists idx_respostas_campanha on respostas(campanha_id);
create index if not exists idx_setores_empresa on setores(empresa_id);
create index if not exists idx_campanhas_empresa on campanhas(empresa_id);
