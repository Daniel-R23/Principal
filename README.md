# Avaliação de Riscos Psicossociais — MVP (fase 1: avaliação)

Aplicativo Next.js + TypeScript com banco Neon (Postgres), hospedado na Vercel.
Gestor/consultor cadastra empresas e setores, cria campanhas com link público;
colaboradores respondem anonimamente (sem login, sem IP gravado, sem dado
identificador); o gestor vê adesão, escore por bloco, classificação x/5,
% de respostas desfavoráveis por pergunta e corte por setor (oculto abaixo de
5 respondentes, para preservar o anonimato).

> Escala (Nunca=0, Raramente=2, Às vezes=5, Frequentemente=8, Sempre=10),
> faixas x/5 e definição de resposta desfavorável são **proposta a validar
> com Montenegro**. O sistema não promete conformidade legal automática:
> a análise e a assinatura são do responsável técnico designado.

## Como rodar

```bash
npm install
DATABASE_URL=... SESSION_SECRET=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run dev
npm test   # testes da regra de pontuação/classificação
```

## Variáveis de ambiente (só nomes)

- `DATABASE_URL` / `DATABASE_URL_UNPOOLED` — injetadas pela integração Neon–Vercel.
- `SESSION_SECRET` — segredo de assinatura da sessão do gestor.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — gestor inicial, criado apenas se ainda não
  houver usuários. Troque a senha no dashboard após o primeiro acesso.

## Estrutura

- `app/` — telas (login, dashboard, empresa, campanha, responder) e API pública de respostas.
- `lib/db.ts` — conexão Neon e garantia idempotente da estrutura + seed do questionário.
- `lib/scoring.ts` — regra de pontuação/classificação (testada em `tests/`).
- `lib/questionario.ts` — questionário v1 (21 perguntas do protótipo, sem alteração).
- `db/migrations/001_init.sql` — migração versionada equivalente à estrutura aplicada.

## Decisões

- Multi-empresa desde a primeira tabela; sem cadastro público (usuários criados pelo gestor).
- Cores neutras na coleta para não induzir respostas; verde/vermelho só em relatórios futuros.
- SQL puro versionado, sem ORM, para manter simples.
- Fase 2 (depois): GRO-P guiado, anexo editável, histórico entre ciclos. IA só numa fase posterior.
