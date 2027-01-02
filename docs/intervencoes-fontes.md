# Propostas de intervenção — o que a norma padroniza e o que é nosso

Pesquisa feita em 01/01/2027 para responder à lembrança de Daniel de que,
segundo Montenegro, "as propostas de intervenção são padronizadas de
acordo com a norma".

## O que a norma realmente padroniza

A NR-1 (capítulo 1.5, Gerenciamento de Riscos Ocupacionais — GRO) e a
NR-17 (ergonomia/organização do trabalho) padronizam o **processo**, não
textos prontos de intervenção por nota de questionário:

- Os fatores de risco psicossociais relacionados ao trabalho entram no
  GRO (NR-1, item 1.5.3.1.4, redação da Portaria MTE nº 1.419/2024),
  considerando as condições de trabalho nos termos da NR-17 — cuja
  Avaliação Ergonômica Preliminar (AEP) é a porta de entrada.
- A organização deve: evitar/eliminar perigos, identificar perigos e
  possíveis agravos, avaliar e classificar os riscos, implementar
  medidas de prevenção conforme a classificação e acompanhar o controle
  (NR-1, item 1.5.3.2), ouvidos os trabalhadores.
- O PGR deve conter, no mínimo, o **inventário de riscos** e o **plano
  de ação**: medidas a introduzir, aprimorar ou manter, com cronograma,
  responsáveis, forma de acompanhamento e aferição de resultados
  (NR-1, item 1.5.7.1). O número de trabalhadores possivelmente
  atingidos aumenta a prioridade das ações.
- **Hierarquia das medidas de prevenção** (NR-1, item 1.4.1, alínea g):
  1. eliminação dos fatores de risco;
  2. minimização e controle com proteção coletiva;
  3. minimização e controle com medidas administrativas ou de
     organização do trabalho;
  4. proteção individual.
  Para riscos psicossociais, isso significa priorizar mudanças na
  organização do trabalho (metas, jornadas, dimensionamento, clareza de
  papéis, prevenção do assédio) em vez de ações só individuais.
- A NR-17 (item 17.4.1) manda considerar, na organização do trabalho:
  normas de produção, modo operatório, exigência de tempo, ritmo,
  conteúdo das tarefas, meios técnicos e aspectos cognitivos. Sistemas
  de avaliação de desempenho ligados a remuneração devem considerar a
  repercussão sobre a saúde (item 17.4.4). Pausas e alternância de
  atividades são medidas previstas contra sobrecarga, sem compensação
  por aceleração do ritmo.
- Os materiais oficiais do MTE são orientativos e não criam tabela
  nota → intervenção:
  1. **Guia de Informações sobre Fatores de Risco Psicossociais
     Relacionados ao Trabalho (2025)** — lista **exemplificativa** de 13
     fatores: assédio de qualquer natureza; má gestão de mudanças
     organizacionais; baixa clareza de papel ou função; baixas
     recompensas e reconhecimento; falta de suporte ou apoio; baixo
     controle ou falta de autonomia; baixa justiça organizacional;
     eventos violentos ou traumáticos; baixa demanda (subcarga); excesso
     de demandas (sobrecarga); maus relacionamentos; trabalho em
     condições de difícil comunicação; trabalho remoto e isolado. A
     lista não esgota os fatores possíveis.
  2. **Manual do GRO/PGR (2026)** — interpretação e aplicação do
     capítulo 1.5 da NR-1, com exemplos práticos e o formato esperado do
     inventário de riscos e do plano de ação.
  3. **Perguntas e Respostas sobre o capítulo 1.5 da NR-1 (2026)** —
     esclarecimentos de caráter orientativo.
  Nenhum deles impõe ferramenta, metodologia ou instrumento oficial
  único, nem checklist nacional padronizado de intervenções: quem
  determina os meios é a organização, com método tecnicamente
  fundamentado e registrado; questionário sozinho não comprova a gestão
  do risco.

Conclusão honesta: **não existe tabela oficial "nota → texto de
intervenção"**. O que é padronizado é a obrigação de ter medidas de
prevenção no plano de ação, na hierarquia acima, com responsável, prazo
e acompanhamento. Os textos sugeridos pelo sistema são uma biblioteca
parametrizada nossa, a validar e adaptar pelo responsável técnico.

## Alinhamento aos 13 fatores do Guia do MTE (2025)

A biblioteca é parametrizada nossa; o alinhamento abaixo apenas relaciona
cada tópico do questionário aos fatores exemplificativos do Guia, para a
validação do responsável técnico. Não transforma texto nosso em texto
oficial.

| Tópico do questionário | Fatores do Guia relacionados |
| --- | --- |
| Carga de Trabalho | Excesso de demandas (sobrecarga); baixa demanda (subcarga) |
| Autonomia | Baixo controle no trabalho ou falta de autonomia |
| Apoio da Chefia | Falta de suporte ou apoio; baixas recompensas e reconhecimento; baixa justiça organizacional |
| Apoio dos Colegas | Falta de suporte ou apoio; maus relacionamentos; trabalho remoto e isolado |
| Ambiente e Clareza | Assédio de qualquer natureza; baixa clareza de papel ou função; má gestão de mudanças organizacionais; maus relacionamentos; trabalho em condições de difícil comunicação |

Fatores do Guia sem cobertura direta no questionário atual — eventos
violentos ou traumáticos e, parcialmente, trabalho remoto e isolado —
devem ser avaliados pelo responsável técnico por outros meios quando
aplicáveis à empresa. Os exemplos práticos de medidas organizacionais
do Manual do GRO/PGR (2026) orientam o formato das ações sugeridas
(medida, responsável, prazo e acompanhamento no plano de ação), sem que
os textos da biblioteca sejam transcrições oficiais.

## De onde veio cada parte da biblioteca (`lib/intervencoes.ts`)

- **Do protótipo de Daniel** (`script.js`, `getTextoIntervencao`):
  textos-base por categoria nos níveis "ruim" e "médio" — reaproveitados
  e expandidos (ex.: pausas de 10 min a cada 90 min, feedback 1:1,
  código de conduta e canal de assédio, padrinhos/madrinhas).
- **Das dimensões do HSE Management Standards** (Health and Safety
  Executive, Reino Unido — demandas, controle, apoio, relacionamentos,
  papel e mudanças), que inspiram os 5 tópicos do questionário: as
  soluções práticas por dimensão (priorizar tarefas, revisar carga e
  quadro de pessoal, autonomia de ritmo/pausa, check-ins estruturados,
  código de civilidade/antiassédio, clareza de papel e comunicação de
  mudanças) orientaram a expansão dos textos.
- **Da hierarquia da NR-1**: cada ação sugerida é classificada como
  "Eliminar o fator de risco", "Proteção coletiva", "Organização do
  trabalho" ou "Acompanhamento", para o plano de ação nascer na ordem
  de prioridade da norma.
- **Proposta nossa, a validar com Montenegro**: a associação
  classificação x/5 → conjunto de ações (5 tópicos × 5 faixas), as
  prioridades (Urgente/Alta/Média/Baixa/Manter), os limites de alerta
  por pergunta crítica (assédio ≥ 20% de respostas desfavoráveis;
  prazos inviáveis e trabalho sem pausa ≥ 40%) e todos os textos
  novos. Nada disso é texto oficial.

## Regras implementadas

1. A classificação x/5 do tópico escolhe o conjunto de ações da
   biblioteca; tópicos são ordenados da maior para a menor gravidade.
2. Perguntas críticas acima do limite geram alerta próprio, mesmo se o
   tópico estiver em faixa boa (assédio não pode sumir na média).
3. O gestor/responsável técnico pode editar o texto de cada tópico
   (fica salvo por campanha; apagar restaura a sugestão).
4. A tela e o relatório apresentam as propostas como sugestões sujeitas
   à validação do responsável técnico. O sistema não promete
   conformidade automática; análise, medidas do plano de ação e
   assinatura são do responsável técnico designado, e a
   responsabilidade legal é da empresa.

## Fontes consultadas (01/01/2027)

- NR-1, capítulo 1.5 (GRO) e item 1.4.1 — texto e resumos em
  https://saudemental.wiki/index.php?title=Gerenciamento_de_Riscos_Ocupacionais
  e https://saudemental.wiki/index.php?title=Programa_de_Gerenciamento_de_Riscos
- MTE, Perguntas e Respostas sobre o capítulo 1.5 da NR-1 (2026) —
  https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/manuais-e-publicacoes/2026/perguntas-e-respostas-gro-pgr-maio-2026
- NR-17, itens 17.3 (AEP/AET) e 17.4 (organização do trabalho) —
  resumos em http://www.c2consult.com.br/normas/riscos-psicossociais-nr-1-nr-17
- HSE Management Standards (dimensões e soluções práticas) —
  https://www.hseni.gov.uk/mental-well-being-questions-and-answers e
  https://westlothian.gov.uk/media/46670/Management-Guidance-Workplace-Stressors/pdf/Management_Guidance_-_Workplace_Stressors_A12911184.pdf

Antes do uso comercial, reconferir os textos oficiais vigentes da NR-1,
da NR-17 e do manual/guia do MTE.

## Correspondência tópico → fator oficial → medidas por faixa

Construída pelo sistema a partir dos fatores exemplificativos do Guia do
MTE (2025), da hierarquia de medidas da NR-1 (eliminar → proteção
coletiva → organização do trabalho → proteção individual), dos exemplos
práticos e do formato do plano de ação do Manual do GRO/PGR (2026), dos
esclarecimentos orientativos de Perguntas e Respostas sobre o capítulo
1.5 da NR-1 (2026) e da organização do trabalho na NR-17 (item 17.4).
A intensidade escala com a faixa: 1/5–2/5 manter e monitorar; 3/5
ajustes organizacionais; 4/5 intervenção estrutural com responsáveis e
prazos no plano de ação; 5/5 intervenção imediata, prazo curto e
acompanhamento próximo até a reavaliação. **A redação das medidas é
nossa**, a validar pelo responsável técnico; as fontes citadas são a
base de cada medida, não transcrição oficial.

| Tópico | Fator(es) oficial(is) — Guia MTE 2025 | Medidas por faixa (resumo) | Base |
| --- | --- | --- | --- |
| Carga de Trabalho | Excesso de demandas (sobrecarga); baixa demanda (subcarga) | 1–2: manter, monitorar picos e horas extras. 3: revisar metas/prazos com margem, pausas reais, eliminar/redistribuir tarefas. 4: renegociar prazos inviáveis, pausas programadas, dimensionar equipe à demanda, regra de priorização, registro no plano de ação. 5: suspender/reduzir metas incompatíveis, escuta registrada dos trabalhadores, acompanhamento semanal de horas extras, faltas e afastamentos. | Guia (fator); NR-17 17.4 (ritmo, exigência de tempo, pausas); NR-1 1.4.1/1.5.7 (hierarquia e plano de ação); Manual GRO/PGR (exemplos e formato) |
| Autonomia | Baixo controle no trabalho ou falta de autonomia | 1–2: manter combinados de pausa/ordem, escuta de sugestões com retorno. 3: participação nas decisões de método, ordem e ritmo; pausas autogeridas com cobertura. 4: planejamento pela própria equipe, revisão de normas que engessam sem justificativa, capacitação de lideranças. 5: redesenho da organização do trabalho com participação dos trabalhadores e acompanhamento mensal. | Guia (fator); NR-17 17.4 (modo operatório, ritmo, conteúdo das tarefas); NR-1 1.5.3.2 (participação dos trabalhadores) |
| Apoio da Chefia | Falta de suporte ou apoio; baixas recompensas e reconhecimento; baixa justiça organizacional | 1–2: reconhecimento e reuniões regulares de alinhamento. 3: retorno frequente sobre o trabalho, canal e prazo de resposta da chefia. 4: capacitação de lideranças em comunicação e distribuição justa, reuniões individuais periódicas, revisão de abrangência de subordinados. 5: capacitação obrigatória, canal seguro sem retaliação, avaliação de conduta com RH/responsável técnico, reavaliação em ciclo curto. | Guia (fatores); Manual GRO/PGR (medidas organizacionais e plano de ação); NR-1 1.5.3.2 |
| Apoio dos Colegas | Falta de suporte ou apoio; maus relacionamentos; trabalho remoto e isolado | 1–2: integração de novos funcionários com colega de referência. 3: regras de cobertura mútua, metas coletivas. 4: revisão de escalas que isolam ou geram disputa, mediação registrada de conflitos. 5: intervenção nas causas organizacionais do isolamento/conflito, integração estruturada, canal seguro de relato com retorno. | Guia (fatores); Manual GRO/PGR (exemplos práticos); NR-1 1.4.1 (hierarquia) |
| Ambiente e Clareza | Assédio de qualquer natureza; baixa clareza de papel ou função; má gestão de mudanças; maus relacionamentos; difícil comunicação | 1–2: combinados internos explícitos, descrições de função atualizadas, comunicação prévia de mudanças. 3: responsabilidades por escrito, explicação prévia de mudanças com adaptação, código de conduta e canais de relato. 4: código de conduta com exemplos e consequências, canal sigiloso com apuração e retorno, eliminação de ordens contraditórias. 5: ação imediata contra assédio com proteção contra retaliação, reorganização de papéis e comunicação de mudanças, formação de lideranças e equipe, acompanhamento mensal. | Guia (fatores); NR-1 1.5 (inventário e plano de ação); Manual GRO/PGR; Perguntas e Respostas NR-1 2026 (orientativo) |

Alertas por item crítico (redação e limites nossos): assédio com 20% ou
mais de respostas desfavoráveis gera prioridade própria,
independentemente da média do tópico; prazos inviáveis e trabalho sem
pausa com 40% ou mais geram alerta de revisão de metas, dimensionamento
e pausas.
