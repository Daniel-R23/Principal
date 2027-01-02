// Critérios de cálculo versionados. Cada campanha guarda a versão vigente
// na criação (campanhas.criterios_versao) e o cálculo usa essa versão, não
// a atual — mudar critério não altera resultado de campanha antiga.
//
// Para criar nova versão quando o responsável técnico validar mudanças:
// 1. Adicione uma entrada nova em CRITERIOS (ex.: "criterios-v2") com os
//    valores aprovados. Nunca edite uma versão já usada por campanhas.
// 2. Atualize CRITERIOS_VERSAO_ATUAL para a nova versão.
// 3. Se os limites de alerta mudarem, atualize também PERGUNTAS_CRITICAS em
//    lib/intervencoes.ts e registre a decisão em docs/intervencoes-fontes.md.
// Campanhas novas nascem com a versão atual; as antigas mantêm a delas.

export type Criterios = {
  versao: string;
  escala: { rotulo: string; valor: number }[];
  // Cortes mínimos de cada faixa, do nível 1 ao 4 (abaixo do último: nível 5).
  cortesFaixa: { nivel: number; minimo: number; rotulo: string }[];
  rotuloNivel5: string;
  desfavoravelMaximo: number; // escore de saúde <= este valor é desfavorável
  minimoSetor: number; // respondentes mínimos para exibir corte por setor
  limiteItemCriticoPct: number; // % desfavorável que destaca item isolado
  alertas: { assedioPct: number; prazosPct: number; semPausaPct: number };
};

export const CRITERIOS: Record<string, Criterios> = {
  "criterios-v1": {
    versao: "criterios-v1",
    escala: [
      { rotulo: "Nunca", valor: 0 },
      { rotulo: "Raramente", valor: 2 },
      { rotulo: "Às vezes", valor: 5 },
      { rotulo: "Frequentemente", valor: 8 },
      { rotulo: "Sempre", valor: 10 },
    ],
    cortesFaixa: [
      { nivel: 1, minimo: 8, rotulo: "Muito Favorável" },
      { nivel: 2, minimo: 6, rotulo: "Satisfatória" },
      { nivel: 3, minimo: 4, rotulo: "Atenção Moderada" },
      { nivel: 4, minimo: 2, rotulo: "Atenção Alta" },
    ],
    rotuloNivel5: "Crítica",
    desfavoravelMaximo: 2,
    minimoSetor: 5,
    limiteItemCriticoPct: 40,
    alertas: { assedioPct: 20, prazosPct: 40, semPausaPct: 40 },
  },
};

export const CRITERIOS_VERSAO_ATUAL = "criterios-v1";

export function criteriosDaVersao(versao: string | null | undefined): Criterios {
  return (versao && CRITERIOS[versao]) || CRITERIOS[CRITERIOS_VERSAO_ATUAL];
}
