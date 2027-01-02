# Avaliação de Riscos Psicossociais — MVP (fase 1: avaliação)

Aplicativo Next.js + TypeScript com banco Neon (Postgres), hospedado na Vercel.
Gestor/consultor cadastra empresas e setores, cria campanhas com link público;
colaboradores respondem anonimamente (sem login, sem IP gravado, sem dado
identificador); o gestor vê os resultados com gráficos e propostas de
intervenção sugeridas por regra.

> Escala (Nunca=0, Raramente=2, Às vezes=5, Frequentemente=8, Sempre=10),
> faixas x/5, definição de resposta desfavorável e biblioteca de
> intervenções são **proposta a validar com Montenegro**. O sistema não
> promete conformidade legal automática: a análise, as medidas do plano
> de ação e a assinatura são do responsável técnico designado.

## Planos, permissões e auditoria

Um único sistema, módulos liberados por plano da empresa: `avaliacao`,
`completo` (avaliação + GRO-P) e `consultor` (multi-empresa). Vínculo
usuário–empresa–perfil (`gestor_empresa`, `responsavel_tecnico`,
`consultor`); admin acessa tudo. A trava é aplicada no servidor em telas,
ações e rotas de API, com isolamento testado entre empresas e entre
clientes do mesmo consultor. Cada campanha guarda a versão dos critérios
de cálculo vigente na criação. Ações relevantes ficam registradas em
auditoria, sem dado do respondente. Detalhes em
`docs/planos-permissoes.md`.

## Interface

- **Questionário:** uma pergunta por tela, opções Nunca a Sempre com a cor
  por polaridade como indicador discreto (verde = resposta mais saudável,
  vermelho = menos saudável, amarelo no meio, como no protótipo), sempre
  com rótulo. Textos curtos e adultos; facilidade por clareza e ordem.
- **Painel do gestor:** sistema B2B sóbrio, sem emojis, linguagem técnica
  direta e textos objetivos.
- **Perguntas exatamente as do protótipo** (21, mesmos textos, blocos e
  polaridades), organizadas por tópico: Carga de Trabalho, Autonomia,
  Apoio da Chefia, Apoio dos Colegas, Ambiente e Clareza.

## Dashboard e relatório

- **Adesão:** anel com % e respostas/meta.
- **Nota por tópico:** barras horizontais 0–10 na cor da faixa, com
  classificação x/5; radar dos 5 tópicos.
- **Pontos fortes e de atenção** automáticos, incluindo perguntas
  críticas (ex.: assédio) mesmo quando o tópico está bem.
- **Cada pergunta:** barra empilhada 100% com a distribuição das 5
  respostas + % de respostas desfavoráveis.
- **Setor × tópico:** mapa de calor com nota e faixa; setor abaixo do
  mínimo de respondentes da versão de critérios fica oculto.
- **Sugestões abertas** listadas. Gráficos em SVG/divs próprios, sem
  biblioteca nem serviço pago.
- **Exportação:** relatório em PDF (impressão formatada A4) e em Word
  editável (.docx), com identificação, adesão, notas, itens, setores,
  intervenções, sugestões, nota metodológica e assinatura.

## Propostas de intervenção

Geradas por **regra determinística** (sem IA): a classificação x/5 de
cada tópico escolhe um conjunto de ações de uma biblioteca versionada
(`lib/intervencoes.ts`, 5 tópicos × 5 faixas), ordenadas por prioridade,
com alertas próprios para perguntas críticas. Cada ação é classificada
pela hierarquia da NR-1 (eliminar o fator de risco → proteção coletiva →
organização do trabalho → acompanhamento). O gestor pode **editar o
texto** de cada tópico (salvo por campanha; apagar restaura a sugestão).

A norma padroniza o processo (inventário + plano de ação do PGR com
responsáveis, prazos e acompanhamento), **não** textos por nota — a
biblioteca é proposta nossa a validar com o responsável técnico.
Pesquisa e fontes em `docs/intervencoes-fontes.md`.

## Como rodar

```bash
npm install
DATABASE_URL=<sua-url-do-neon> npm run dev
npm test   # pontuação, intervenções, permissões/isolamento, critérios e Word
```

## Variáveis de ambiente (só nomes)

- `DATABASE_URL` / `DATABASE_URL_UNPOOLED` — injetadas pela integração Neon–Vercel.
- `SESSION_SECRET` — segredo de assinatura da sessão do gestor.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — gestor inicial, criado apenas se ainda não
  houver usuários; convertido em admin. Troque a senha no dashboard após o
  primeiro acesso.
- `SEED_DEMONSTRACAO` — apenas em preview/dev: com valor `1`, cria empresa
  fictícia de demonstração com respostas variadas. Não ativar em produção.

## Estrutura

- `app/` — telas (login, dashboard, empresa, GRO-P, campanha/resultados,
  responder) e APIs (respostas públicas, exportação e relatório Word).
- `app/campanhas/[id]/graficos.tsx` — gráficos do dashboard (SVG próprio).
- `lib/db.ts` — conexão Neon, garantia idempotente da estrutura, seed do
  questionário, dos planos e da demonstração opcional.
- `lib/permissoes.ts` / `lib/acesso.ts` — planos, perfis e trava de acesso
  no servidor.
- `lib/criterios.ts` / `lib/scoring.ts` — critérios de cálculo versionados
  e regra de pontuação/classificação.
- `lib/auditoria.ts` — registro de ações, sem dado do respondente.
- `lib/docx.ts` — geração do relatório Word editável, sem dependência.
- `lib/cores.ts` — cores da coleta (protótipo) e das faixas x/5.
- `lib/intervencoes.ts` — biblioteca e regras das propostas de intervenção.
- `lib/questionario.ts` — questionário v1 (21 perguntas do protótipo, sem alteração).
- `db/migrations/` — migrações versionadas equivalentes à estrutura aplicada.
- `docs/intervencoes-fontes.md` — pesquisa normativa e origem dos textos.
- `docs/planos-permissoes.md` — planos, perfis, auditoria e versionamento.
- `docs/design-referencias.md` — referências e princípios de design.

## Decisões

- Multi-empresa desde a primeira tabela; sem cadastro público (usuários
  criados pelo gestor). Módulos liberados por plano, com isolamento entre
  empresas garantido no servidor e testado.
- SQL puro versionado, sem ORM, para manter simples.
- Fase 2 (depois): telas do GRO-P guiado sobre a trava de módulo já pronta,
  histórico entre ciclos. IA só numa fase posterior.
