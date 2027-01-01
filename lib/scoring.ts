// Regra de pontuação — PROPOSTA a validar com Montenegro.
// Escala: Nunca=0, Raramente=2, Às vezes=5, Frequentemente=8, Sempre=10.
// Escore de saúde do item: positivo = valor; negativo = 10 - valor (10 = mais saudável).
export const ESCALA = [
  { rotulo: "Nunca", valor: 0 },
  { rotulo: "Raramente", valor: 2 },
  { rotulo: "Às vezes", valor: 5 },
  { rotulo: "Frequentemente", valor: 8 },
  { rotulo: "Sempre", valor: 10 },
] as const;

export function escoreSaude(valor: number, negativo: boolean): number {
  return negativo ? 10 - valor : valor;
}

// Resposta desfavorável: escore de saúde <= 2
// (Nunca/Raramente em item positivo; Frequentemente/Sempre em item negativo).
export function desfavoravel(valor: number, negativo: boolean): boolean {
  return escoreSaude(valor, negativo) <= 2;
}

export type Classificacao = { nivel: number; rotulo: string };

export function classificar(escore: number): Classificacao {
  if (escore >= 8) return { nivel: 1, rotulo: "Muito Favorável" };
  if (escore >= 6) return { nivel: 2, rotulo: "Satisfatória" };
  if (escore >= 4) return { nivel: 3, rotulo: "Atenção Moderada" };
  if (escore >= 2) return { nivel: 4, rotulo: "Atenção Alta" };
  return { nivel: 5, rotulo: "Crítica" };
}

export function media(valores: number[]): number | null {
  if (valores.length === 0) return null;
  return valores.reduce((a, b) => a + b, 0) / valores.length;
}

export const MINIMO_SETOR = 5;
