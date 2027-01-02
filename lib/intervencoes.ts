// Biblioteca de propostas de intervenção — correspondência construída
// entre cada tópico do questionário, os fatores exemplificativos do Guia
// do MTE (2025) e medidas de prevenção com intensidade proporcional à
// faixa x/5. Redação nossa, a validar com Montenegro (responsável
// técnico); nenhum texto abaixo é transcrição oficial. A norma (NR-1,
// cap. 1.5/GRO; NR-17) padroniza o
// PROCESSO: identificar perigos, avaliar/classificar riscos, registrar no
// inventário e definir medidas de prevenção no plano de ação da empresa, com
// cronograma, responsáveis, acompanhamento e aferição de resultados,
// seguindo a hierarquia: eliminação do fator de risco → proteção coletiva →
// medidas administrativas/organização do trabalho → proteção individual.
// A norma NÃO traz uma tabela oficial "nota do questionário → texto de
// intervenção". Os textos abaixo são uma biblioteca parametrizada nossa,
// construída a partir da biblioteca do protótipo de Daniel (script.js,
// getTextoIntervencao, níveis ruim/médio) expandida para os 5 tópicos ×
// 5 faixas, alinhada às dimensões do HSE Management Standards (demandas,
// controle, apoio, relacionamentos, papel/mudanças) e às medidas típicas de
// organização do trabalho citadas nas orientações do MTE. Fontes e limites
// documentados em docs/intervencoes-fontes.md.

export type TipoMedida =
  | "Eliminar o fator de risco"
  | "Proteção coletiva"
  | "Organização do trabalho"
  | "Acompanhamento";

export type AcaoSugerida = { texto: string; tipo: TipoMedida };

export type IntervencaoTopico = {
  topico: string;
  fatoresOficiais: string[];
  escore: number;
  nivel: number; // 1 (muito favorável) .. 5 (crítica)
  rotulo: string;
  prioridade: "Urgente" | "Alta" | "Média" | "Baixa" | "Manter";
  acoes: AcaoSugerida[];
  alertas: string[]; // perguntas críticas dentro do tópico
};

const MANTER: AcaoSugerida[] = [
  { texto: "Manter as práticas atuais deste tópico e registrar o que está funcionando, para preservação em mudanças de equipe ou de gestão.", tipo: "Acompanhamento" },
  { texto: "Reavaliar no próximo ciclo e acompanhar indicadores (faltas, rotatividade, horas extras) para verificar a manutenção da situação.", tipo: "Acompanhamento" },
];

// Correspondência tópico -> fatores exemplificativos do Guia de
// Informações sobre Fatores de Risco Psicossociais Relacionados ao
// Trabalho (MTE, 2025). Tabela completa e fontes em
// docs/intervencoes-fontes.md.
export const FATORES_OFICIAIS: Record<string, string[]> = {
  "Carga de Trabalho": [
    "Excesso de demandas no trabalho (sobrecarga)",
    "Baixa demanda no trabalho (subcarga)",
  ],
  "Autonomia": ["Baixo controle no trabalho ou falta de autonomia"],
  "Apoio da Chefia": [
    "Falta de suporte ou apoio no trabalho",
    "Baixas recompensas e reconhecimento",
    "Baixa justiça organizacional",
  ],
  "Apoio dos Colegas": [
    "Falta de suporte ou apoio no trabalho",
    "Maus relacionamentos no local de trabalho",
    "Trabalho remoto e isolado",
  ],
  "Ambiente e Clareza": [
    "Assédio de qualquer natureza no trabalho",
    "Baixa clareza de papel ou função",
    "Má gestão de mudanças organizacionais",
    "Maus relacionamentos no local de trabalho",
    "Trabalho em condições de difícil comunicação",
  ],
};

// Biblioteca por tópico e faixa (nível 1..5). Níveis 4–5 reaproveitam e
// expandem os textos "ruim" do protótipo; nível 3 expande os "medio".
export const BIBLIOTECA: Record<string, Record<number, AcaoSugerida[]>> = {
  "Carga de Trabalho": {
    1: MANTER,
    2: [
      { texto: "Monitorar picos de demanda (sazonalidade, campanhas, fechamentos) e planejar reforço temporário antes que virem sobrecarga.", tipo: "Organização do trabalho" },
      { texto: "Evitar horas extras excessivas e recorrentes no setor; acompanhar o banco de horas mensalmente.", tipo: "Acompanhamento" },
    ],
    3: [
      { texto: "Revisar metas e prazos com os gestores de área, incluindo margem para imprevistos, e definir prioridades claras quando tudo parecer urgente.", tipo: "Organização do trabalho" },
      { texto: "Garantir pausas reais durante a jornada (fora do posto, sem acelerar o ritmo depois para compensar).", tipo: "Organização do trabalho" },
      { texto: "Mapear tarefas que podem ser eliminadas, automatizadas ou redistribuídas entre setores.", tipo: "Eliminar o fator de risco" },
    ],
    4: [
      { texto: "Revisar metas diárias junto aos gestores de área, incluindo margem para imprevistos, e renegociar prazos inviáveis.", tipo: "Organização do trabalho" },
      { texto: "Instituir pausas oficiais de 10 min a cada 90 min de trabalho contínuo, computadas como tempo de trabalho.", tipo: "Organização do trabalho" },
      { texto: "Dimensionar a equipe para a demanda real: redistribuir tarefas, contratar reforço ou reduzir o escopo até a carga caber na jornada.", tipo: "Eliminar o fator de risco" },
      { texto: "Criar regra clara de priorização: quem pode pedir o quê, por qual canal, e o que espera quando há conflito de pedidos.", tipo: "Proteção coletiva" },
      { texto: "Registrar medidas, responsáveis e prazos no plano de ação da empresa e reavaliar o tópico no ciclo seguinte.", tipo: "Acompanhamento" },
    ],
    5: [
      { texto: "Intervenção imediata na organização do trabalho: suspender ou reduzir metas/prazos incompatíveis com a equipe disponível até nova avaliação.", tipo: "Eliminar o fator de risco" },
      { texto: "Revisar metas diárias junto aos gestores de área, incluindo margem para imprevistos; instituir pausas oficiais de 10 min a cada 90 min.", tipo: "Organização do trabalho" },
      { texto: "Ouvir os trabalhadores do setor (roda de conversa registrada) para identificar as fontes concretas da sobrecarga e pactuar medidas com responsáveis e prazos.", tipo: "Proteção coletiva" },
      { texto: "Acompanhar semanalmente horas extras, faltas e afastamentos até o indicador sair da faixa crítica; registrar no plano de ação da empresa.", tipo: "Acompanhamento" },
    ],
  },
  "Autonomia": {
    1: MANTER,
    2: [
      { texto: "Incentivar a escuta de sugestões de melhoria contínua trazidas pela operação e dar retorno sobre cada sugestão.", tipo: "Organização do trabalho" },
      { texto: "Manter combinados claros sobre pausas e ordem das tarefas, sem microgerenciamento desnecessário.", tipo: "Acompanhamento" },
    ],
    3: [
      { texto: "Ampliar a participação dos colaboradores nas decisões sobre como executar as tarefas (método, ordem e ritmo, dentro dos padrões de segurança e qualidade).", tipo: "Organização do trabalho" },
      { texto: "Combinar com cada equipe janelas de pausa autogeridas, respeitando a cobertura do posto.", tipo: "Organização do trabalho" },
    ],
    4: [
      { texto: "Aumentar a participação dos colaboradores nas decisões sobre como executar suas tarefas, com reuniões curtas de planejamento da própria equipe.", tipo: "Organização do trabalho" },
      { texto: "Revisar normas internas que engessam ritmo, pausas e ordem das tarefas sem justificativa de segurança/qualidade.", tipo: "Eliminar o fator de risco" },
      { texto: "Treinar lideranças para delegar o 'como' e cobrar o resultado, em vez de controlar cada passo.", tipo: "Proteção coletiva" },
    ],
    5: [
      { texto: "Redesenhar a organização do trabalho do setor com participação dos trabalhadores: onde é possível decidir pausa, ritmo, método e ordem das tarefas.", tipo: "Eliminar o fator de risco" },
      { texto: "Aumentar de imediato a participação nas decisões sobre a execução das tarefas e registrar os combinados por escrito.", tipo: "Organização do trabalho" },
      { texto: "Acompanhar mensalmente se a autonomia combinada está sendo respeitada na prática (escuta da equipe + indicadores).", tipo: "Acompanhamento" },
    ],
  },
  "Apoio da Chefia": {
    1: MANTER,
    2: [
      { texto: "Criar rituais de reconhecimento por boas entregas e dedicação (público ou individual, conforme o perfil da equipe).", tipo: "Organização do trabalho" },
      { texto: "Manter reuniões rápidas e regulares de alinhamento entre chefia e equipe.", tipo: "Acompanhamento" },
    ],
    3: [
      { texto: "Implantar retorno regular sobre o trabalho (feedback curto e frequente, não só quando há problema).", tipo: "Organização do trabalho" },
      { texto: "Definir canal e tempo de resposta da chefia para problemas trazidos pela equipe.", tipo: "Organização do trabalho" },
    ],
    4: [
      { texto: "Realizar treinamento de comunicação e liderança para as chefias (escuta, feedback, distribuição justa de tarefas).", tipo: "Proteção coletiva" },
      { texto: "Implementar reuniões de feedback 1:1 periódicas entre chefia e cada colaborador.", tipo: "Organização do trabalho" },
      { texto: "Revisar a carga e o número de subordinados por chefia: condição necessária para o exercício do apoio à equipe.", tipo: "Eliminar o fator de risco" },
    ],
    5: [
      { texto: "Plano imediato de apoio à liderança: treinamento obrigatório de comunicação não violenta e gestão de pessoas para as chefias do setor.", tipo: "Proteção coletiva" },
      { texto: "Implementar reuniões de feedback 1:1 periódicas e canal seguro para a equipe relatar problemas com a chefia sem retaliação.", tipo: "Organização do trabalho" },
      { texto: "Avaliar, com o responsável técnico e o RH, se há conduta de chefia que precise de medida corretiva formal.", tipo: "Eliminar o fator de risco" },
      { texto: "Reavaliar o tópico em ciclo curto (pulse) após as medidas, registrando responsáveis e prazos no plano de ação.", tipo: "Acompanhamento" },
    ],
  },
  "Apoio dos Colegas": {
    1: MANTER,
    2: [
      { texto: "Desenvolver um programa de integração de novos funcionários, com colega de referência designado.", tipo: "Organização do trabalho" },
      { texto: "Manter momentos de integração da equipe dentro da jornada, sem custo para o trabalhador.", tipo: "Acompanhamento" },
    ],
    3: [
      { texto: "Criar regras de cobertura mútua nos picos de trabalho, com canal definido para solicitação de apoio.", tipo: "Organização do trabalho" },
      { texto: "Incluir metas coletivas de equipe, e não só individuais, para reduzir competição interna.", tipo: "Organização do trabalho" },
    ],
    4: [
      { texto: "Implementar dinâmicas de integração e metas coletivas; revisar escalas que isolam trabalhadores ou geram disputa por recursos.", tipo: "Proteção coletiva" },
      { texto: "Mediar conflitos conhecidos entre colegas/turnos com registro e acompanhamento.", tipo: "Organização do trabalho" },
    ],
    5: [
      { texto: "Intervir nas causas organizacionais do isolamento/conflito: escalas, divisão de tarefas, metas que colocam colegas em competição e falta de cobertura.", tipo: "Eliminar o fator de risco" },
      { texto: "Programa estruturado de integração (integração estruturada, colega de referência para novos funcionários e metas coletivas) com responsáveis e prazos.", tipo: "Proteção coletiva" },
      { texto: "Garantir canal seguro de relato de desrespeito entre colegas, com retorno a quem relatou.", tipo: "Organização do trabalho" },
    ],
  },
  "Ambiente e Clareza": {
    1: MANTER,
    2: [
      { texto: "Definição explícita de combinados internos (prazos entre setores, canais de pedido) para reduzir atritos de comunicação.", tipo: "Organização do trabalho" },
      { texto: "Manter descrições de função atualizadas e comunicar mudanças com antecedência.", tipo: "Acompanhamento" },
    ],
    3: [
      { texto: "Deixar por escrito o que se espera de cada função (responsabilidades, limites, a quem recorrer) e revisar com a equipe.", tipo: "Organização do trabalho" },
      { texto: "Toda mudança de processo/equipe deve vir com explicação prévia de como vai funcionar e período de adaptação.", tipo: "Organização do trabalho" },
      { texto: "Reforçar o código de conduta e os canais de relato de desrespeito/assédio.", tipo: "Proteção coletiva" },
    ],
    4: [
      { texto: "Elaborar ou revisar o código de conduta interno, com exemplos práticos de comportamento inaceitável e consequências.", tipo: "Proteção coletiva" },
      { texto: "Reforçar o uso de canais oficiais e sigilosos para reporte de assédio moral/sexual, com fluxo de apuração e retorno.", tipo: "Organização do trabalho" },
      { texto: "Clarificar papéis e responsabilidades por função e eliminar ordens contraditórias entre chefias/setores.", tipo: "Eliminar o fator de risco" },
    ],
    5: [
      { texto: "Ação imediata contra assédio e desrespeito: código de conduta, canal sigiloso ativo, apuração dos relatos e proteção contra retaliação.", tipo: "Eliminar o fator de risco" },
      { texto: "Reorganizar papéis, responsabilidades e comunicação de mudanças com participação dos trabalhadores; registrar no inventário de riscos e no plano de ação da empresa.", tipo: "Organização do trabalho" },
      { texto: "Formação de lideranças e de toda a equipe sobre respeito, assédio e como relatar; acompanhamento mensal dos relatos e do clima.", tipo: "Proteção coletiva" },
    ],
  },
};

// Perguntas cuja resposta desfavorável alta exige alerta próprio, mesmo que
// o tópico esteja em faixa boa (ex.: assédio diluído na média do bloco).
export const PERGUNTAS_CRITICAS: { trecho: string; limitePct: number; alerta: string }[] = [
  {
    trecho: "assédio",
    limitePct: 20,
    alerta:
      "Pergunta de assédio com % de respostas desfavoráveis alto: tratar como prioridade própria — código de conduta, canal sigiloso de relato, apuração e proteção contra retaliação, independentemente da média do tópico.",
  },
  {
    trecho: "prazos que não consigo cumprir",
    limitePct: 40,
    alerta:
      "Prazos inviáveis relatados por grande parte da equipe: revisar metas/prazos e dimensionamento antes de exigir cumprimento de metas.",
  },
  {
    trecho: "sem conseguir parar",
    limitePct: 40,
    alerta:
      "Trabalho prolongado sem pausa relatado por grande parte da equipe: garantir pausas reais na jornada e cobertura do posto.",
  },
];

export function prioridadeDoNivel(nivel: number): IntervencaoTopico["prioridade"] {
  if (nivel >= 5) return "Urgente";
  if (nivel === 4) return "Alta";
  if (nivel === 3) return "Média";
  if (nivel === 2) return "Baixa";
  return "Manter";
}

export type ResumoTopico = {
  nome: string;
  escore: number;
  nivel: number;
  rotulo: string;
  perguntas: { texto: string; pctDesfavoravel: number }[];
};

// Regra determinística: classificação x/5 do tópico escolhe o conjunto de
// ações da biblioteca; perguntas críticas acima do limite geram alerta
// próprio. Ordena por gravidade (nível maior primeiro; desempate: menor
// escore). Não usa IA e não promete conformidade: é sugestão para o
// responsável técnico validar, adaptar e registrar no plano de ação.
export function gerarIntervencoes(topicos: ResumoTopico[]): IntervencaoTopico[] {
  return topicos
    .map((t) => {
      const acoes = BIBLIOTECA[t.nome]?.[t.nivel] ?? [
        { texto: "Realizar diagnóstico detalhado com a equipe para mapear as causas do problema e definir medidas com responsáveis e prazos.", tipo: "Organização do trabalho" as TipoMedida },
      ];
      const alertas: string[] = [];
      for (const p of t.perguntas) {
        for (const regra of PERGUNTAS_CRITICAS) {
          if (p.texto.toLowerCase().includes(regra.trecho) && p.pctDesfavoravel >= regra.limitePct) {
            alertas.push(`${regra.alerta} (${Math.round(p.pctDesfavoravel)}% de respostas desfavoráveis em "${p.texto}")`);
          }
        }
      }
      return {
        topico: t.nome,
        fatoresOficiais: FATORES_OFICIAIS[t.nome] ?? [],
        escore: t.escore,
        nivel: t.nivel,
        rotulo: t.rotulo,
        prioridade: prioridadeDoNivel(t.nivel),
        acoes,
        alertas,
      };
    })
    .sort((a, b) => b.nivel - a.nivel || a.escore - b.escore);
}

export function intervencaoParaTexto(i: IntervencaoTopico): string {
  const linhas = i.acoes.map((a) => `• [${a.tipo}] ${a.texto}`);
  for (const al of i.alertas) linhas.push(`• [Alerta] ${al}`);
  return linhas.join("\n");
}
