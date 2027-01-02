// Regra de pontuação — PROPOSTA a validar com Montenegro.
// Os valores (escala, faixas, limites) vivem em lib/criterios.ts,
// versionados; a campanha calcula com a versão guardada nela.
import { criteriosDaVersao, type Criterios } from "./criterios.ts";

export const ESCALA = criteriosDaVersao(null).escala;

export function escoreSaude(valor: number, negativo: boolean): number {
  return negativo ? 10 - valor : valor;
}

// Resposta desfavorável: escore de saúde <= limite da versão de critérios
// (v1: <= 2 — Nunca/Raramente em item positivo; Frequentemente/Sempre em
// item negativo).
export function desfavoravel(
  valor: number,
  negativo: boolean,
  criterios: Criterios = criteriosDaVersao(null),
): boolean {
  return escoreSaude(valor, negativo) <= criterios.desfavoravelMaximo;
}

export type Classificacao = { nivel: number; rotulo: string };

export function classificar(
  escore: number,
  criterios: Criterios = criteriosDaVersao(null),
): Classificacao {
  for (const corte of criterios.cortesFaixa) {
    if (escore >= corte.minimo) return { nivel: corte.nivel, rotulo: corte.rotulo };
  }
  return { nivel: 5, rotulo: criterios.rotuloNivel5 };
}

export function media(valores: number[]): number | null {
  if (valores.length === 0) return null;
  return valores.reduce((a, b) => a + b, 0) / valores.length;
}

export const MINIMO_SETOR = criteriosDaVersao(null).minimoSetor;
