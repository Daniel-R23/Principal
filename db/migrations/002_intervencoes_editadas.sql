-- Migração 002: texto de intervenção editado pelo gestor/responsável
-- técnico por campanha e tópico (sobrepõe a sugestão automática da
-- biblioteca em lib/intervencoes.ts; apagar a linha restaura a sugestão).
create table if not exists intervencoes_editadas (
  campanha_id uuid not null references campanhas(id) on delete cascade,
  bloco text not null,
  texto text not null,
  atualizado_em timestamptz not null default now(),
  primary key (campanha_id, bloco)
);
