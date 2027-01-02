// Esquema de cores da coleta, definido por Daniel a partir do protótipo
// dele e mantido na correção de design de 01/01/2027: verde sempre =
// resposta mais saudável, vermelho = menos saudável, amarelo no meio.
// A cor segue o escore de saúde do item (positivo: valor; negativo:
// 10 - valor): saúde 10 verde, 8 azul, 5 amarelo, 2 laranja, 0 vermelho.
//
// Apresentação profissional: tons contidos, aplicados como faixa
// lateral, fundo suave e indicador — nunca botão inteiro saturado, e
// nunca como única informação: rótulo, texto de apoio e barras de
// frequência acompanham sempre (ver docs/design-referencias.md).

export type CorEscala = {
  /** Fundo suave da opção selecionável. */
  fundo: string;
  /** Cor forte: faixa lateral, barras e segmentos de gráfico. */
  forte: string;
  /** Cor de texto legível sobre o fundo suave. */
  texto: string;
  /** Cor de texto legível sobre a cor forte (gráficos). */
  textoForte: string;
  nome: string;
};

const POR_SAUDE: Record<number, CorEscala> = {
  10: { fundo: "#e6f2ea", forte: "#1e7a46", texto: "#14532d", textoForte: "#ffffff", nome: "verde" },
  8: { fundo: "#e7eef7", forte: "#2f5d8a", texto: "#1e3a5c", textoForte: "#ffffff", nome: "azul" },
  5: { fundo: "#faf3d7", forte: "#b98a00", texto: "#5f4700", textoForte: "#ffffff", nome: "amarelo" },
  2: { fundo: "#faece2", forte: "#b95c1e", texto: "#6e3510", textoForte: "#ffffff", nome: "laranja" },
  0: { fundo: "#f9e8e7", forte: "#b3261e", texto: "#7a1a15", textoForte: "#ffffff", nome: "vermelho" },
};

export function corDaResposta(valor: number, negativo: boolean): CorEscala {
  const saude = negativo ? 10 - valor : valor;
  return POR_SAUDE[saude] ?? POR_SAUDE[5];
}

// Apoio em linguagem simples + nível das barras de frequência (1 a 5).
export const APOIO_ESCALA: Record<number, { nivel: number; apoio: string }> = {
  0: { nivel: 1, apoio: "não acontece" },
  2: { nivel: 2, apoio: "acontece pouco" },
  5: { nivel: 3, apoio: "acontece às vezes" },
  8: { nivel: 4, apoio: "acontece muito" },
  10: { nivel: 5, apoio: "acontece sempre" },
};

// Cores das faixas de classificação x/5 (dashboard): escala divergente
// contida, verde = situação favorável, vermelho = crítica. Sempre
// acompanhadas de nota, número da faixa e rótulo.
export const COR_FAIXA: Record<number, { fundo: string; texto: string; forte: string }> = {
  1: { fundo: "#e6f2ea", texto: "#14532d", forte: "#1e7a46" },
  2: { fundo: "#e7eef7", texto: "#1e3a5c", forte: "#2f5d8a" },
  3: { fundo: "#faf3d7", texto: "#5f4700", forte: "#b98a00" },
  4: { fundo: "#faece2", texto: "#6e3510", forte: "#b95c1e" },
  5: { fundo: "#f9e8e7", texto: "#7a1a15", forte: "#b3261e" },
};
