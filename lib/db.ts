import { neon } from "@neondatabase/serverless";
import { BLOCOS, QUESTIONARIO_VERSAO } from "./questionario";
import { hashSenha } from "./auth";

export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não configurada");
  return neon(url);
}

let pronto: Promise<void> | null = null;

// Aplica a estrutura (idempotente, espelha db/migrations/001_init.sql),
// semeia o questionário v1 e cria o gestor inicial a partir de
// ADMIN_EMAIL/ADMIN_PASSWORD quando ainda não há usuários.
export function garantirBanco(): Promise<void> {
  if (!pronto) pronto = (async () => {
    const q = sql();
    await q`create table if not exists usuarios (id uuid primary key default gen_random_uuid(), email text not null unique, nome text not null, senha_hash text not null, papel text not null default 'gestor' check (papel in ('gestor','consultor')), criado_em timestamptz not null default now())`;
    await q`create table if not exists empresas (id uuid primary key default gen_random_uuid(), nome text not null, cnpj text, criado_por uuid references usuarios(id), criado_em timestamptz not null default now())`;
    await q`create table if not exists setores (id uuid primary key default gen_random_uuid(), empresa_id uuid not null references empresas(id) on delete cascade, nome text not null, unique (empresa_id, nome))`;
    await q`create table if not exists questionarios (id uuid primary key default gen_random_uuid(), versao text not null unique, criado_em timestamptz not null default now())`;
    await q`create table if not exists blocos (id uuid primary key default gen_random_uuid(), questionario_id uuid not null references questionarios(id) on delete cascade, nome text not null, ordem int not null, unique (questionario_id, ordem))`;
    await q`create table if not exists perguntas (id uuid primary key default gen_random_uuid(), bloco_id uuid not null references blocos(id) on delete cascade, texto text not null, negativo boolean not null, ordem int not null, unique (bloco_id, ordem))`;
    await q`create table if not exists campanhas (id uuid primary key default gen_random_uuid(), empresa_id uuid not null references empresas(id) on delete cascade, questionario_id uuid not null references questionarios(id), titulo text not null, token text not null unique, meta_respondentes int not null default 0, inicio date, fim date, ativa boolean not null default true, criado_em timestamptz not null default now())`;
    await q`create table if not exists respostas (id uuid primary key default gen_random_uuid(), campanha_id uuid not null references campanhas(id) on delete cascade, setor_id uuid references setores(id) on delete set null, sugestao text, criado_em timestamptz not null default now())`;
    await q`create table if not exists resposta_itens (resposta_id uuid not null references respostas(id) on delete cascade, pergunta_id uuid not null references perguntas(id), valor int not null check (valor in (0,2,5,8,10)), primary key (resposta_id, pergunta_id))`;

    await q`create table if not exists intervencoes_editadas (campanha_id uuid not null references campanhas(id) on delete cascade, bloco text not null, texto text not null, atualizado_em timestamptz not null default now(), primary key (campanha_id, bloco))`;

    const existente = await q`select id from questionarios where versao = ${QUESTIONARIO_VERSAO}`;
    if (existente.length === 0) {
      const [quest] = await q`insert into questionarios (versao) values (${QUESTIONARIO_VERSAO}) returning id`;
      for (let i = 0; i < BLOCOS.length; i++) {
        const [bloco] = await q`insert into blocos (questionario_id, nome, ordem) values (${quest.id}, ${BLOCOS[i].nome}, ${i + 1}) returning id`;
        for (let j = 0; j < BLOCOS[i].perguntas.length; j++) {
          const p = BLOCOS[i].perguntas[j];
          await q`insert into perguntas (bloco_id, texto, negativo, ordem) values (${bloco.id}, ${p.texto}, ${p.negativo}, ${j + 1})`;
        }
      }
    }

    const usuarios = await q`select count(*)::int as n from usuarios`;
    if (usuarios[0].n === 0 && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      await q`insert into usuarios (email, nome, senha_hash, papel) values (${process.env.ADMIN_EMAIL}, 'Gestor', ${hashSenha(process.env.ADMIN_PASSWORD)}, 'gestor')`;
    }
  })();
  return pronto;
}

export async function questionarioAtualId(): Promise<string> {
  const q = sql();
  const [row] = await q`select id from questionarios where versao = ${QUESTIONARIO_VERSAO}`;
  return row.id as string;
}
