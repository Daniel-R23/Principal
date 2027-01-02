// Formatação de exibição em PT-BR. Não altera valores nem cálculos:
// apenas apresenta notas, datas e quantidades no padrão brasileiro.

export const FUSO_RELATORIO = "America/Fortaleza";

// Nota com uma casa decimal e vírgula: 5,0 (não 5.0).
export function nota(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || Number.isNaN(valor)) return "—";
  return valor.toFixed(1).replace(".", ",");
}

// Pluralização correta: plural(1, "setor", "setores") -> "1 setor".
export function plural(n: number, singular: string, pluralForma: string): string {
  return `${n} ${n === 1 ? singular : pluralForma}`;
}

// Data de emissão sempre no fuso de Fortaleza, mesmo com o servidor em UTC:
// gerar o relatório às 23h30 de 01/01 em Fortaleza emite 01/01, não 02/01.
export function dataEmissao(agora: Date = new Date()): string {
  return agora.toLocaleDateString("pt-BR", { timeZone: FUSO_RELATORIO });
}

// Data de calendário (início/fim da campanha). Aceita "AAAA-MM-DD" sem
// deslocar o dia por fuso, e Date/objeto do banco.
export function dataCalendario(valor: unknown): string | null {
  if (!valor) return null;
  if (typeof valor === "string") {
    const m = valor.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    const d = new Date(valor);
    return Number.isNaN(d.getTime()) ? null : dataEmissao(d);
  }
  if (valor instanceof Date) {
    // Datas puras vindas do banco chegam à meia-noite UTC; usar os
    // componentes UTC evita voltar um dia no fuso local.
    if (valor.getUTCHours() === 0 && valor.getUTCMinutes() === 0 && valor.getUTCSeconds() === 0) {
      const dd = String(valor.getUTCDate()).padStart(2, "0");
      const mm = String(valor.getUTCMonth() + 1).padStart(2, "0");
      return `${dd}/${mm}/${valor.getUTCFullYear()}`;
    }
    return dataEmissao(valor);
  }
  return null;
}

// Período legível em qualquer combinação de datas ausentes.
export function periodoCampanha(inicio: unknown, fim: unknown): string {
  const i = dataCalendario(inicio);
  const f = dataCalendario(fim);
  if (i && f) return `${i} a ${f}`;
  if (i) return `a partir de ${i}`;
  if (f) return `até ${f}`;
  return "Período não informado";
}

// Rótulo compreensível da versão de critérios guardada na campanha.
export function rotuloCriterios(versao: string): string {
  const m = versao.match(/v(\d+)$/);
  return m
    ? `Versão ${m[1]} dos critérios de cálculo (${versao})`
    : `Critérios de cálculo (${versao})`;
}
