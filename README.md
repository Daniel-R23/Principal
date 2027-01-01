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

## Interface pensada para pouco estudo

- **Colaborador (celular):** linguagem simples, fonte grande, botões
  enormes com **cor + ícone + palavra**, 1 pergunta por tela, progresso
  visual, consentimento com ícones, setor em botões grandes, revisão das
  respostas antes de enviar e agradecimento claro.
- **Cores do protótipo restauradas na coleta** (decisão de Daniel,
  01/01/2027): verde sempre = resposta mais saudável, vermelho = menos
  saudável, amarelo no meio — a cor segue a polaridade da pergunta, como
  no `script.js` original. Cor nunca vai sozinha: sempre com rótulo.
- **Perguntas exatamente as do protótipo** (21, mesmos textos, blocos e
  polaridades), organizadas por tópico: Carga de Trabalho, Autonomia,
  Apoio da Chefia, Apoio dos Colegas, Ambiente e Clareza.

## Dashboard com gráficos

- **Adesão:** anel com % e respostas/meta.
- **Nota por tópico:** barras horizontais 0–10 na cor da faixa, com
  classificação x/5.
- **Visão geral:** radar dos 5 tópicos (como no protótipo).
- **Pontos fortes e de atenção** automáticos, incluindo perguntas
  críticas (ex.: assédio) mesmo quando o tópico está bem.
- **Cada pergunta:** barra empilhada 100% com a distribuição das 5
  respostas nas cores da coleta + % de respostas desfavoráveis.
- **Setor × tópico:** mapa de calor com nota e faixa; setor com menos de
  5 respondentes fica oculto para preservar o anonimato.
- **Sugestões abertas** listadas. Legendas em linguagem simples e valores
  sempre visíveis (nada só por cor). Gráficos em SVG/divs próprios, sem
  biblioteca nem serviço pago.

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
npm test   # testes de pontuação/classificação, intervenções e cores
```

## Variáveis de ambiente (só nomes)

- `DATABASE_URL` / `DATABASE_URL_UNPOOLED` — injetadas pela integração Neon–Vercel.
- `SESSION_SECRET` — segredo de assinatura da sessão do gestor.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — gestor inicial, criado apenas se ainda não
  houver usuários. Troque a senha no dashboard após o primeiro acesso.

## Estrutura

- `app/` — telas (login, dashboard, empresa, campanha/resultados, responder) e API pública de respostas.
- `app/campanhas/[id]/graficos.tsx` — gráficos do dashboard (SVG próprio).
- `lib/db.ts` — conexão Neon e garantia idempotente da estrutura + seed do questionário.
- `lib/scoring.ts` — regra de pontuação/classificação (testada em `tests/`).
- `lib/cores.ts` — cores da coleta (protótipo) e das faixas x/5.
- `lib/intervencoes.ts` — biblioteca e regras das propostas de intervenção.
- `lib/questionario.ts` — questionário v1 (21 perguntas do protótipo, sem alteração).
- `db/migrations/` — migrações versionadas equivalentes à estrutura aplicada.
- `docs/intervencoes-fontes.md` — pesquisa normativa e origem dos textos.

## Decisões

- Multi-empresa desde a primeira tabela; sem cadastro público (usuários criados pelo gestor).
- Cores do protótipo na coleta para resposta intuitiva de quem tem pouco
  estudo (verde = saudável, vermelho = ruim), sempre com rótulo e ícone.
- SQL puro versionado, sem ORM, para manter simples.
- Fase 2 (depois): GRO-P guiado, anexo editável, histórico entre ciclos. IA só numa fase posterior.
