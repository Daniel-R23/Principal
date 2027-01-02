# Planos, permissões, auditoria e versionamento

Fundação comercial do sistema: um único sistema, módulos liberados por
plano. A separação é comercial e de permissão, não de código nem de banco.

## Planos

| Plano | Módulos | Uso |
|---|---|---|
| `avaliacao` | avaliação | Empresa que roda o questionário periodicamente. |
| `completo` | avaliação + GRO-P | Empresa com responsável técnico próprio. |
| `consultor` | avaliação + GRO-P, multi-empresa | Profissional que atende várias empresas; o vínculo é criado por empresa atendida. |

O plano fica em `empresas.plano`; a tabela `planos` registra módulos,
multi-empresa e limite. Limites comerciais (empresas ativas, vidas) são
aplicados na contratação; a estrutura já guarda o limite por plano.

## Perfis e vínculo

- Papel global em `usuarios.papel`: `admin`, `gestor_empresa`,
  `responsavel_tecnico`, `consultor`.
- Vínculo em `usuario_empresas` (usuário, empresa, perfil na empresa:
  `gestor_empresa`, `responsavel_tecnico` ou `consultor`).
- Admin acessa todas as empresas e módulos. Os demais só acessam empresa
  com vínculo explícito e apenas os módulos do plano da empresa.
- Quem cria uma empresa ganha vínculo automaticamente, com perfil conforme
  o papel global. O gestor inicial do MVP foi convertido em admin e mantém
  acesso total.

A regra pura fica em `lib/permissoes.ts` (testada em
`tests/permissoes.test.mjs`, incluindo isolamento entre empresas e entre
clientes do mesmo consultor). A trava é aplicada no servidor por
`lib/acesso.ts` em telas, ações e rotas de API — dashboard, empresa,
campanha, edição de intervenção, exportação PDF/Word e rota do GRO-P.
O menu apenas reflete o resultado.

## Módulo GRO-P

A rota `/empresas/[id]/grop` existe e é protegida pelo plano. As telas de
caracterização, inventário, matriz e plano de ação entram na fase
seguinte, sobre esta mesma trava.

## Versionamento de critérios

Cada campanha guarda `questionario_id` e `criterios_versao` vigentes na
criação. O cálculo (escala, faixas, resposta desfavorável, corte de setor,
limite de item crítico) usa a versão da campanha, definida em
`lib/criterios.ts`. Mudar critério não altera resultado antigo.

Para nova versão após validação do responsável técnico: adicionar entrada
em `CRITERIOS` (nunca editar versão já usada), atualizar
`CRITERIOS_VERSAO_ATUAL` e, se os limites de alerta mudarem, atualizar
`PERGUNTAS_CRITICAS` em `lib/intervencoes.ts` registrando a decisão em
`docs/intervencoes-fontes.md`.

## Auditoria

Tabela `auditoria`: usuário, empresa, ação, entidade, identificador,
detalhes e data. Registra login, criação de empresa, setor e campanha,
edição/restauração de intervenção e exportação de relatório (PDF e Word).
Nunca registra respostas individuais nem dado do respondente. O histórico
da empresa aparece na tela da empresa para admin, gestor, consultor e
responsável técnico vinculados.

## Empresa de demonstração

Seed idempotente de empresa fictícia rotulada "(demonstração)", com setores
e campanha com respostas fictícias variadas. Desligada por padrão; ativar
apenas em preview/dev com a variável de ambiente `SEED_DEMONSTRACAO=1`.
Em produção, não ativar: a empresa de exemplo existente já serve à
demonstração inicial sem dados fictícios de resposta.
