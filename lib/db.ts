import { neon } from "@neondatabase/serverless";
import { BLOCOS, QUESTIONARIO_VERSAO } from "./questionario";
import { hashSenha } from "./auth";
import { CRITERIOS_VERSAO_ATUAL } from "./criterios";

export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não configurada");
  return neon(url);
}

let pronto: Promise<void> | null = null;

// Aplica a estrutura (idempotente, espelha db/migrations/), semeia o
// questionário v1 e os planos, converte o gestor inicial em admin e cria
// o gestor inicial a partir de ADMIN_EMAIL/ADMIN_PASSWORD quando ainda
// não há usuários.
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

    // --- Migração 003: fundação comercial (planos, vínculos, critérios,
    // auditoria). Idempotente; ver db/migrations/003_fundacao.sql.
    await q`create table if not exists planos (codigo text primary key check (codigo in ('avaliacao','completo','consultor')), nome text not null, modulos text[] not null, multi_empresa boolean not null default false, limite_empresas int)`;
    await q`insert into planos (codigo, nome, modulos, multi_empresa, limite_empresas) values
      ('avaliacao', 'Avaliação', array['avaliacao'], false, 1),
      ('completo', 'Completo (avaliação + GRO-P)', array['avaliacao','grop'], false, 1),
      ('consultor', 'Consultor (multi-empresa)', array['avaliacao','grop'], true, null)
      on conflict (codigo) do update set nome = excluded.nome, modulos = excluded.modulos,
        multi_empresa = excluded.multi_empresa, limite_empresas = excluded.limite_empresas`;
    await q`alter table usuarios drop constraint if exists usuarios_papel_check`;
    await q`alter table usuarios add constraint usuarios_papel_check check (papel in ('admin','gestor','gestor_empresa','responsavel_tecnico','consultor'))`;
    await q`alter table usuarios alter column papel set default 'gestor_empresa'`;
    await q`alter table empresas add column if not exists plano text not null default 'avaliacao' check (plano in ('avaliacao','completo','consultor'))`;
    await q`alter table empresas add column if not exists demonstracao boolean not null default false`;
    await q`create table if not exists usuario_empresas (usuario_id uuid not null references usuarios(id) on delete cascade, empresa_id uuid not null references empresas(id) on delete cascade, perfil text not null check (perfil in ('gestor_empresa','responsavel_tecnico','consultor')), criado_em timestamptz not null default now(), primary key (usuario_id, empresa_id))`;
    await q`create index if not exists idx_usuario_empresas_empresa on usuario_empresas(empresa_id)`;
    await q`insert into usuario_empresas (usuario_id, empresa_id, perfil)
      select criado_por, id, 'gestor_empresa' from empresas where criado_por is not null
      on conflict do nothing`;
    await q`alter table campanhas add column if not exists criterios_versao text not null default 'criterios-v1'`;
    await q`create table if not exists auditoria (id uuid primary key default gen_random_uuid(), usuario_id uuid references usuarios(id) on delete set null, empresa_id uuid references empresas(id) on delete cascade, acao text not null, entidade text not null, entidade_id text, detalhes jsonb, criado_em timestamptz not null default now())`;
    await q`create index if not exists idx_auditoria_empresa on auditoria(empresa_id, criado_em desc)`;
    await q`create index if not exists idx_auditoria_usuario on auditoria(usuario_id, criado_em desc)`;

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
      await q`insert into usuarios (email, nome, senha_hash, papel) values (${process.env.ADMIN_EMAIL}, 'Gestor', ${hashSenha(process.env.ADMIN_PASSWORD)}, 'admin')`;
    }
    // Gestor inicial do MVP vira admin e mantém acesso total.
    if (process.env.ADMIN_EMAIL) {
      await q`update usuarios set papel = 'admin'
        where lower(email) = lower(${process.env.ADMIN_EMAIL}) and papel = 'gestor'`;
    }

    if (process.env.SEED_DEMONSTRACAO === "1") await semearDemonstracao(q);
  })();
  return pronto;
}

export async function questionarioAtualId(): Promise<string> {
  const q = sql();
  const [row] = await q`select id from questionarios where versao = ${QUESTIONARIO_VERSAO}`;
  return row.id as string;
}

// Empresa fictícia de demonstração, com respostas variadas, para apresentar
// o sistema sem expor dado real. Só é criada com SEED_DEMONSTRACAO=1
// (preview/dev); em produção permanece desligada por padrão. Idempotente:
// se a empresa já existe, nada é refeito.
async function semearDemonstracao(q: ReturnType<typeof sql>): Promise<void> {
  const nome = "Empresa Fictícia (demonstração)";
  const [existente] = await q`select id from empresas where nome = ${nome} and demonstracao`;
  if (existente) return;

  const [empresa] = await q`insert into empresas (nome, plano, demonstracao)
    values (${nome}, 'completo', true) returning id`;
  const setores: string[] = [];
  for (const setor of ["Produção", "Administração", "Logística"]) {
    const [s] = await q`insert into setores (empresa_id, nome) values (${empresa.id}, ${setor}) returning id`;
    setores.push(s.id);
  }
  const [campanha] = await q`insert into campanhas
      (empresa_id, questionario_id, titulo, token, meta_respondentes, criterios_versao)
    values (${empresa.id}, ${await questionarioAtualId()},
            'Avaliação de demonstração', 'demonstracao-nao-responder', 30,
            ${CRITERIOS_VERSAO_ATUAL})
    returning id`;

  const perguntas = await q`
    select p.id, p.negativo, b.nome as bloco
    from perguntas p join blocos b on b.id = p.bloco_id
    join questionarios qt on qt.id = b.questionario_id
    where qt.versao = ${QUESTIONARIO_VERSAO}
    order by b.ordem, p.ordem`;

  // Padrão determinístico: Produção com carga alta, Administração favorável,
  // Logística intermediária. Valores sempre na escala 0/2/5/8/10.
  const saudePorSetor = [2, 8, 5];
  // Sugestões fictícias variadas, uma por setor, rotuladas como demonstração.
  const sugestoesDemonstracao = [
    "Revisar as metas nos dias de maior movimento para não acumular tarefas no fim do turno. (sugestão fictícia de demonstração)",
    "Manter a reunião semanal de alinhamento, que tem ajudado a distribuir as demandas. (sugestão fictícia de demonstração)",
    "Criar um canal claro para pedir apoio quando as entregas atrasam. (sugestão fictícia de demonstração)",
  ];
  for (let s = 0; s < setores.length; s++) {
    for (let r = 0; r < 8; r++) {
      const [resposta] = await q`insert into respostas (campanha_id, setor_id, sugestao)
        values (${campanha.id}, ${setores[s]},
                ${r === 0 ? sugestoesDemonstracao[s] : null})
        returning id`;
      for (let i = 0; i < perguntas.length; i++) {
        const p = perguntas[i];
        const saude = saudePorSetor[s] + [0, 2, -2, 0][(r + i) % 4];
        const valor = Math.max(0, Math.min(10, p.negativo ? 10 - saude : saude));
        const naEscala = [0, 2, 5, 8, 10].reduce((melhor, v) =>
          Math.abs(v - valor) < Math.abs(melhor - valor) ? v : melhor, 0);
        await q`insert into resposta_itens (resposta_id, pergunta_id, valor)
          values (${resposta.id}, ${p.id}, ${naEscala})`;
      }
    }
  }
}
