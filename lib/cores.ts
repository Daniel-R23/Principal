// Esquema de cores do protótipo de Daniel, restaurado a pedido dele
// (01/01/2027): na coleta, o botão colorido ajuda quem tem pouco estudo a
// responder de forma intuitiva. Verde sempre = resposta mais saudável,
// vermelho = menos saudável, amarelo no meio. A cor segue o escore de
// saúde do item (positivo: valor; negativo: 10 - valor), como no
// script.js do protótipo: saúde 10 verde, 8 azul, 5 amarelo, 2 laranja,
// 0 vermelho. Cor nunca vai sozinha: sempre com rótulo e ícone.

export type CorEscala = { fundo: string; texto: string; borda: string; nome: string };

const POR_SAUDE: Record<number, CorEscala> = {
  10: { fundo: "#15803d", texto: "#ffffff", borda: "#14532d", nome: "verde" },
  8: { fundo: "#2563eb", texto: "#ffffff", borda: "#1e3a8a", nome: "azul" },
  5: { fundo: "#facc15", texto: "#422006", borda: "#a16207", nome: "amarelo" },
  2: { fundo: "#ea580c", texto: "#ffffff", borda: "#7c2d12", nome: "laranja" },
  0: { fundo: "#dc2626", texto: "#ffffff", borda: "#7f1d1d", nome: "vermelho" },
};

export function corDaResposta(valor: number, negativo: boolean): CorEscala {
  const saude = negativo ? 10 - valor : valor;
  return POR_SAUDE[saude] ?? POR_SAUDE[5];
}

// Ícone de frequência (barrinhas crescentes) + palavra simples de apoio.
export const APOIO_ESCALA: Record<number, { barras: string; apoio: string }> = {
  0: { barras: "▁", apoio: "não acontece" },
  2: { barras: "▂▃", apoio: "acontece pouco" },
  5: { barras: "▂▄▆", apoio: "acontece às vezes" },
  8: { barras: "▂▄▆█", apoio: "acontece muito" },
  10: { barras: "█████", apoio: "acontece sempre" },
};

// Cores das faixas de classificação x/5 (dashboard): verde = situação boa,
// vermelho = situação crítica. Sempre acompanhadas de número e rótulo.
export const COR_FAIXA: Record<number, { fundo: string; texto: string; forte: string }> = {
  1: { fundo: "#dcfce7", texto: "#14532d", forte: "#16a34a" },
  2: { fundo: "#dbeafe", texto: "#1e3a8a", forte: "#2563eb" },
  3: { fundo: "#fef9c3", texto: "#713f12", forte: "#ca8a04" },
  4: { fundo: "#ffedd5", texto: "#7c2d12", forte: "#ea580c" },
  5: { fundo: "#fee2e2", texto: "#7f1d1d", forte: "#dc2626" },
};

export const ICONE_TOPICO: Record<string, string> = {
  "Carga de Trabalho": "🏋️",
  "Autonomia": "🧭",
  "Apoio da Chefia": "🤝",
  "Apoio dos Colegas": "👥",
  "Ambiente e Clareza": "💬",
};
