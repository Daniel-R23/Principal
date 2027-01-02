import { test } from "node:test";
import assert from "node:assert/strict";
import { gerarDocx, documentoXml, crc32 } from "../lib/docx.ts";

const blocos = [
  { tipo: "titulo", texto: "Relatório de resultados" },
  { tipo: "subtitulo", texto: "Nota por tópico" },
  {
    tipo: "tabela",
    linhas: [
      ["Tópico", "Nota (0–10)", "Classificação"],
      ["Carga de Trabalho", "3.2", "4/5 — Atenção Alta"],
    ],
  },
  { tipo: "item", texto: "Revisar metas e prazos." },
  { tipo: "paragrafo", texto: "Texto com <símbolos> & acentuação." },
];

test("docx é um ZIP válido com as partes obrigatórias", () => {
  const docx = gerarDocx(blocos);
  // Assinatura local do ZIP.
  assert.deepEqual([...docx.slice(0, 4)], [0x50, 0x4b, 0x03, 0x04]);
  const texto = new TextDecoder().decode(docx);
  assert.ok(texto.includes("[Content_Types].xml"));
  assert.ok(texto.includes("word/document.xml"));
  assert.ok(texto.includes("word/styles.xml"));
  // Assinatura do diretório central e do fim do ZIP.
  assert.ok(texto.includes("PK\u0001\u0002"));
  assert.ok(texto.includes("PK\u0005\u0006"));
});

test("xml do documento contém o conteúdo e escapa símbolos", () => {
  const xml = documentoXml(blocos);
  assert.ok(xml.includes("Relatório de resultados"));
  assert.ok(xml.includes("Carga de Trabalho"));
  assert.ok(xml.includes("4/5 — Atenção Alta"));
  assert.ok(xml.includes("&lt;símbolos&gt; &amp; acentuação"));
  assert.ok(!xml.includes("<símbolos>"));
});

test("crc32 confere com valor conhecido", () => {
  // CRC-32 de "123456789" é 0xCBF43926.
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
});
