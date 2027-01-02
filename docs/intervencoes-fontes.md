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

---

# Associação pergunta → fator oficial → medidas

Documento de parametrização para avaliação do responsável técnico
(Montenegro). Versão do questionário: `v1-prototipo` (21 perguntas,
extraídas do protótipo sem alteração de texto).

## Premissa

O questionário não é padronizado por norma e não existe tabela oficial
"nota → texto de intervenção". O que os materiais oficiais padronizam
é o repertório de fatores, o processo de gestão e a hierarquia das
medidas. A associação abaixo é parametrização nossa: cada pergunta foi
relacionada ao(s) fator(es) oficial(is) que ela mede, e as medidas
derivam dos exemplos oficiais e da hierarquia, com intensidade
conforme a faixa do tópico. Cabe ao responsável técnico validar,
ajustar ou substituir cada associação.

Fontes:

- **Guia MTE 2025** — Guia de Informações sobre Fatores de Risco
  Psicossociais Relacionados ao Trabalho: lista exemplificativa de 13
  fatores, com possíveis consequências para a saúde. Lista não
  exaustiva.
- **Manual do GRO/PGR 2026** — interpretação do capítulo 1.5 da NR-1,
  exemplos práticos e formato do inventário de riscos e do plano de
  ação (medida, cronograma, responsáveis, acompanhamento, aferição).
- **Perguntas e Respostas NR-1 2026** — esclarecimentos orientativos;
  questionário isolado não comprova a gestão do risco.
- **NR-1, capítulo 1.5 (GRO)** — identificar perigos, avaliar e
  classificar riscos, implementar medidas conforme a classificação,
  acompanhar; inventário de riscos e plano de ação no PGR; hierarquia
  das medidas (item 1.4.1, alínea g): eliminação do fator → proteção
  coletiva → medidas administrativas/organização do trabalho →
  proteção individual.
- **NR-17, item 17.4** — organização do trabalho: normas de produção,
  modo operatório, exigência de tempo, ritmo, conteúdo das tarefas,
  meios técnicos, aspectos cognitivos; pausas e alternância contra
  sobrecarga.

## Tabela principal — 21 perguntas

Polaridade: **negativa** = "Sempre" é a resposta desfavorável;
**positiva** = "Nunca" é a resposta desfavorável. Resposta
desfavorável, para fins de percentual e alerta: escore de saúde ≤ 2
(Frequentemente/Sempre em pergunta negativa; Nunca/Raramente em
positiva).

| Nº | Pergunta | Tópico | Polaridade | Fator(es) oficial(is) — Guia MTE 2025 | Fundamento | Resposta desfavorável indica | Medidas associadas (resumo) | Alerta crítico |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | No trabalho, diferentes pessoas ou setores pedem coisas difíceis de dar conta. | Carga de Trabalho | Negativa | Excesso de demandas (sobrecarga); secundário: baixa clareza de papel | Guia: sobrecarga é fator exemplificativo ligado a transtorno mental e DORT. NR-17 17.4: normas de produção e exigência de tempo devem ser consideradas na organização do trabalho. | Demandas concorrentes sem priorização; ordens de várias fontes sem coordenação. | Regra de priorização única; canal único de demandas; eliminação/redistribuição de tarefas; dimensionamento da equipe. | Não |
| 2 | Tenho prazos que não consigo cumprir. | Carga de Trabalho | Negativa | Excesso de demandas (sobrecarga) | Guia: metas/prazos incompatíveis com os recursos caracterizam sobrecarga. NR-17 17.4: exigência de tempo e ritmo. | Metas ou prazos incompatíveis com equipe, tempo ou meios disponíveis. | Revisar metas e prazos com margem; renegociar prazos inviáveis; dimensionar equipe à demanda; registrar no plano de ação. | **Sim — ≥ 40% desfavoráveis** |
| 3 | Tenho coisas demais para fazer. | Carga de Trabalho | Negativa | Excesso de demandas (sobrecarga) | Guia: volume excessivo de trabalho é a manifestação central da sobrecarga. | Volume acima da capacidade da função/equipe. | Redistribuir tarefas; reforço nos picos; eliminar tarefas sem valor; revisar quadro. | Não |
| 4 | Trabalho por muito tempo sem conseguir parar. | Carga de Trabalho | Negativa | Excesso de demandas (sobrecarga) | NR-17 17.4: pausas e alternância de atividades como medida contra sobrecarga, sem compensação por aceleração do ritmo. | Pausas inexistentes ou inviáveis na prática; jornada contínua. | Pausas programadas com cobertura; escala que viabiliza a pausa; acompanhamento de horas extras. | **Sim — ≥ 40% desfavoráveis** |
| 5 | Tenho que acelerar meu trabalho para conseguir terminar as tarefas. | Carga de Trabalho | Negativa | Excesso de demandas (sobrecarga) | NR-17 17.4: ritmo de trabalho é elemento da organização do trabalho a considerar; aceleração como compensação é vedada na lógica das pausas. | Ritmo imposto acima do sustentável para cumprir a demanda. | Revisar ritmo/metas; meios técnicos adequados; redistribuição; acompanhamento de afastamentos e DORT. | Não |
| 6 | Posso decidir quando fazer uma pausa. | Autonomia | Positiva | Baixo controle ou falta de autonomia | Guia: baixo controle inclui pausas controladas e nenhuma participação nas decisões sobre o próprio trabalho. NR-17 17.4: ritmo e modo operatório. | Pausa depende de autorização ou é inviável; controle externo total do ritmo. | Pausas autogeridas com cobertura combinada; combinados de equipe. | Não |
| 7 | Posso escolher o ritmo do meu trabalho. | Autonomia | Positiva | Baixo controle ou falta de autonomia | Guia: ritmo imposto sem margem de ajuste caracteriza baixo controle. NR-17 17.4: ritmo. | Ritmo totalmente imposto por sistema, máquina ou chefia, sem margem. | Margem de ajuste de ritmo; participação nas decisões de método e ritmo; revisão de normas que engessam. | Não |
| 8 | Posso escolher como fazer meu trabalho. | Autonomia | Positiva | Baixo controle ou falta de autonomia | Guia: ausência de participação nas decisões sobre o próprio trabalho. NR-17 17.4: modo operatório e conteúdo das tarefas. | Método totalmente prescrito, sem espaço de decisão do trabalhador. | Autonomia de método dentro de padrões de segurança/qualidade; escuta de sugestões com retorno. | Não |
| 9 | Tenho autonomia para organizar a ordem das minhas tarefas. | Autonomia | Positiva | Baixo controle ou falta de autonomia | Guia: baixo controle sobre a organização do próprio trabalho. NR-1 1.5: participação dos trabalhadores no processo de gestão. | Ordem das tarefas imposta sem possibilidade de organização própria. | Planejamento pela própria equipe; autonomia de sequenciamento; combinados de prioridade. | Não |
| 10 | Recebo retorno do meu chefe sobre o trabalho que faço. | Apoio da Chefia | Positiva | Falta de suporte ou apoio; secundário: baixas recompensas e reconhecimento | Guia: falta de suporte inclui liderança ausente; baixas recompensas incluem esforço não reconhecido e ausência de retorno. | Ausência de feedback; trabalhador sem referência sobre desempenho e expectativas. | Retorno frequente e estruturado; reuniões individuais periódicas; reconhecimento explícito. | Não |
| 11 | Posso contar com meu chefe para resolver problemas. | Apoio da Chefia | Positiva | Falta de suporte ou apoio | Guia: falta de suporte é liderança inacessível ou ausente diante de dificuldades da tarefa. | Chefia inacessível; problemas sem canal de resolução. | Canal e prazo de resposta da chefia; capacitação de lideranças; revisão de abrangência de subordinados. | Não |
| 12 | Meu chefe me dá apoio e motivação. | Apoio da Chefia | Positiva | Falta de suporte ou apoio; secundário: baixas recompensas e reconhecimento; baixa justiça organizacional | Guia: suporte, reconhecimento e justiça na distribuição de oportunidades e tratamento são fatores distintos que esta pergunta mistura. | Liderança percebida como distante, desmotivadora ou injusta. | Capacitação de lideranças em comunicação e distribuição justa; reconhecimento; canal seguro sem retaliação nas faixas críticas. | Não |
| 13 | Quando o trabalho fica difícil, meus colegas me ajudam. | Apoio dos Colegas | Positiva | Falta de suporte ou apoio (pares) | Guia: falta de suporte abrange ausência de apoio de colegas, não só da chefia. | Isolamento prático diante de dificuldade; cada um por si. | Regras de cobertura mútua; metas coletivas; integração com colega de referência. | Não |
| 14 | Posso contar com o respeito dos meus colegas. | Apoio dos Colegas | Positiva | Maus relacionamentos; secundário: assédio de qualquer natureza | Guia: maus relacionamentos são conflitos e desrespeito recorrentes; assédio é conduta vexatória/humilhante — a pergunta mede o ambiente, não o ato. | Ambiente de desrespeito entre pares; risco de escalada para assédio. | Código de conduta; mediação de conflitos; canal de relato com retorno. | Não |
| 15 | Meus colegas estão dispostos a ouvir meus problemas do trabalho. | Apoio dos Colegas | Positiva | Falta de suporte ou apoio (pares); secundário: trabalho remoto e isolado | Guia: suporte entre pares e isolamento são fatores relacionados; a pergunta capta disponibilidade percebida, não isolamento físico. | Falta de escuta entre pares; isolamento social no trabalho. | Integração estruturada; rotinas de passagem de turno; atenção a postos isolados/remotos. | Não |
| 16 | No trabalho já sofri com palavras grosseiras ou atitudes de assédio. | Ambiente e Clareza | Negativa | Assédio de qualquer natureza | Guia: assédio (moral, sexual, psicológico) é fator próprio, ligado a transtorno mental. NR-1 1.5: perigo identificado exige medida e registro no inventário/plano de ação. | Ocorrência relatada de conduta de assédio — fato, não só percepção de clima. | Código de conduta com exemplos e consequências; canal sigiloso com apuração e retorno; proteção contra retaliação; ação imediata na faixa crítica. | **Sim — ≥ 20% desfavoráveis** |
| 17 | Já houve atrito ou desentendimento entre colegas. | Ambiente e Clareza | Negativa | Maus relacionamentos | Guia: conflitos interpessoais recorrentes caracterizam maus relacionamentos. | Conflitos entre pares já ocorridos; pode ser episódio isolado ou padrão — a pergunta não distingue frequência nem gravidade. | Mediação registrada; regras de convivência; intervenção nas causas organizacionais (escalas, disputa por recursos). | Não |
| 18 | Os relacionamentos no trabalho são tensos. | Ambiente e Clareza | Negativa | Maus relacionamentos; secundário: assédio de qualquer natureza | Guia: tensão relacional persistente compõe maus relacionamentos e pode sinalizar ambiente propício a assédio. | Clima relacional deteriorado de forma contínua. | Diagnóstico por setor; mediação; código de conduta; formação de lideranças. | Não |
| 19 | Sei claramente o que esperam de mim no trabalho. | Ambiente e Clareza | Positiva | Baixa clareza de papel ou função | Guia: baixa clareza é indefinição de responsabilidades, metas e expectativas. | Expectativas indefinidas ou contraditórias sobre a função. | Descrição de função e expectativas por escrito; alinhamento com a chefia; eliminação de ordens contraditórias. | Não |
| 20 | As orientações que recebo para executar minhas atividades são claras. | Ambiente e Clareza | Positiva | Baixa clareza de papel ou função; secundário: trabalho em condições de difícil comunicação | Guia: clareza de papel e comunicação difícil são fatores distintos; esta pergunta mistura instrução da tarefa com qualidade da comunicação. | Instruções vagas, contraditórias ou canal de comunicação falho. | Padrões de instrução; confirmação de entendimento; canal de comunicação funcional. | Não |
| 21 | Quando há mudanças, recebo explicação de como elas vão funcionar. | Ambiente e Clareza | Positiva | Má gestão de mudanças organizacionais | Guia: mudança sem informação, sem treinamento e sem tempo de adaptação caracteriza má gestão de mudanças, ligada a transtorno mental e DORT. | Mudanças impostas sem comunicação prévia nem preparo. | Comunicação prévia de mudanças; treinamento antes da implantação; período de adaptação; escuta dos afetados. | Não |

## Parametrização do cálculo

| Parâmetro | Regra implementada | Origem |
| --- | --- | --- |
| Escala de resposta | Nunca = 0; Raramente = 2; Às vezes = 5; Frequentemente = 8; Sempre = 10 | Protótipo; intervalos desiguais (2, 3, 3, 2) a validar |
| Escore de saúde do item | Pergunta positiva: valor. Pergunta negativa: 10 − valor. 10 = cenário mais saudável | Parametrização nossa |
| Nota do tópico | Média dos escores de saúde de todas as respostas do tópico | Parametrização nossa |
| Faixas de classificação | 8,0–10 → 1/5 Muito Favorável; 6,0–7,9 → 2/5 Satisfatória; 4,0–5,9 → 3/5 Atenção Moderada; 2,0–3,9 → 4/5 Atenção Alta; 0–1,9 → 5/5 Crítica | Parametrização nossa |
| Resposta desfavorável | Escore de saúde ≤ 2 (Frequentemente/Sempre em negativa; Nunca/Raramente em positiva) | Parametrização nossa |
| Intensidade da intervenção | 1/5–2/5: manter e monitorar. 3/5: ajustes organizacionais. 4/5: intervenção estrutural com responsáveis e prazos no plano de ação. 5/5: intervenção imediata, prazo curto, acompanhamento próximo até a reavaliação | Hierarquia NR-1 1.4.1 + formato do plano de ação (Manual GRO/PGR 2026); gradação nossa |
| Alerta por pergunta crítica | Assédio (nº 16) ≥ 20% desfavoráveis; prazos inviáveis (nº 2) e trabalho sem pausa (nº 4) ≥ 40% — alerta próprio mesmo com tópico em faixa boa | Parametrização nossa |
| Corte por setor | Exibido apenas com mínimo de 5 respondentes no setor; abaixo disso, oculto com explicação | Proteção de anonimato; valor nosso |
| Anonimato | Sem nome, documento, e-mail, função ou IP; apenas setor e respostas | Desenho do sistema |
| Edição das propostas | Gestor/responsável técnico edita o texto por tópico; edição salva por campanha e prevalece no relatório; apagar restaura a sugestão | Desenho do sistema |

## Cobertura dos 13 fatores do Guia MTE 2025

| Fator oficial | Coberto por | Situação |
| --- | --- | --- |
| Assédio de qualquer natureza | Pergunta 16 (direta); 14 e 18 (ambiente) | Coberto |
| Má gestão de mudanças organizacionais | Pergunta 21 | Coberto por item único |
| Baixa clareza de papel ou função | Perguntas 19, 20; secundário na 1 | Coberto |
| Baixas recompensas e reconhecimento | Perguntas 10 e 12 (secundário) | Parcial — nenhum item direto sobre recompensa/remuneração |
| Falta de suporte ou apoio | Perguntas 10, 11, 12 (chefia); 13, 15 (colegas) | Coberto |
| Baixo controle ou falta de autonomia | Perguntas 6, 7, 8, 9 | Coberto |
| Baixa justiça organizacional | Pergunta 12 (secundário, misturado) | Parcial — nenhum item direto sobre justiça em escalas, promoções, distribuição |
| Eventos violentos ou traumáticos | Nenhuma | **Não coberto** — avaliar por outros meios (histórico de ocorrências, natureza da atividade) |
| Baixa demanda (subcarga) | Nenhuma direta; tópico Carga mede o polo oposto | **Não coberto** — nota boa em Carga não exclui subcarga |
| Excesso de demandas (sobrecarga) | Perguntas 1–5 | Coberto |
| Maus relacionamentos | Perguntas 14, 17, 18; secundário na 15 | Coberto |
| Trabalho em condições de difícil comunicação | Pergunta 20 (secundário, misturado) | Parcial — nenhum item direto sobre canal/meios de comunicação |
| Trabalho remoto e isolado | Pergunta 15 (secundário, percepção) | Parcial — nenhum item sobre posto isolado, trabalho remoto ou contato de emergência |

## Pontos para avaliação do responsável técnico

1. **Valores da escala**: manter 0/2/5/8/10 (intervalos desiguais,
   herdados do protótipo) ou adotar escala linear 0/2,5/5/7,5/10.
   Afeta todas as notas e faixas.
2. **Faixas x/5**: os cortes 8/6/4/2 são proposta nossa, sem base
   normativa. Confirmar ou recalibrar com a experiência de campo.
3. **Ambiente e Clareza mistura cinco fatores** (assédio, relações,
   clareza, mudanças, comunicação) em uma nota só. Separar em
   Relacionamentos, Clareza de Papel e Mudanças — como no HSE-IT —
   daria leitura mais precisa, ao custo de mudar o questionário.
4. **Perguntas que misturam fatores**: nº 1 (sobrecarga + clareza),
   nº 12 (suporte + reconhecimento + justiça), nº 14 (relações +
   assédio), nº 20 (clareza + comunicação). A associação principal
   adotada está na tabela; confirmar.
5. **Fatores sem cobertura**: eventos violentos ou traumáticos e
   subcarga não são medidos; recompensas, justiça organizacional,
   comunicação difícil e trabalho remoto/isolado só aparecem de forma
   secundária. Decidir: incluir perguntas, avaliar por outros meios
   no GRO-P, ou registrar como fora do escopo do instrumento.
6. **Limites de alerta**: assédio ≥ 20%, prazos e pausa ≥ 40% são
   valores nossos. Confirmar se o limite de assédio deve ser menor
   (qualquer ocorrência relevante) e se outras perguntas merecem
   alerta próprio.
7. **Pergunta 17** ("já houve atrito") mede ocorrência passada, não
   frequência atual; respondida com escala de frequência, pode
   inflar o tópico. Avaliar reformulação ou peso menor.
8. **Pergunta 16** também é de ocorrência ("já sofri") em escala de
   frequência; o alerta por percentual depende dessa leitura.
9. **Corte mínimo de setor (5)**: confirmar o valor frente ao tamanho
   típico das equipes atendidas — anonimato versus utilidade do corte.
10. **Textos das medidas**: redação nossa a partir dos exemplos
    oficiais; validar conteúdo, intensidade por faixa e adequação ao
    porte das empresas atendidas.
