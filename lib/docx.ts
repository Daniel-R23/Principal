// Geração de .docx editável sem dependência externa: um DOCX é um ZIP com
// XML do WordprocessingML. Aqui o ZIP é montado sem compressão (stored),
// suficiente para o relatório e simples de auditar. Testado em
// tests/docx.test.mjs.

export type BlocoDocumento =
  | { tipo: "titulo"; texto: string }
  | { tipo: "subtitulo"; texto: string }
  | { tipo: "paragrafo"; texto: string }
  | { tipo: "item"; texto: string }
  | { tipo: "tabela"; linhas: string[][] };

function escaparXml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function paragrafoXml(texto: string, estilo?: string, negrito = false): string {
  const pPr = estilo ? `<w:pPr><w:pStyle w:val="${estilo}"/></w:pPr>` : "";
  const rPr = negrito ? "<w:rPr><w:b/></w:rPr>" : "";
  return `<w:p>${pPr}<w:r>${rPr}<w:t xml:space="preserve">${escaparXml(texto)}</w:t></w:r></w:p>`;
}

function tabelaXml(linhas: string[][]): string {
  const bordas =
    '<w:tblPr><w:tblBorders>' +
    ["top", "left", "bottom", "right", "insideH", "insideV"]
      .map((lado) => `<w:${lado} w:val="single" w:sz="4" w:color="B9C4CE"/>`)
      .join("") +
    "</w:tblBorders></w:tblPr>";
  const corpo = linhas
    .map(
      (linha, i) =>
        "<w:tr>" +
        linha
          .map((celula) => `<w:tc>${paragrafoXml(celula, undefined, i === 0)}</w:tc>`)
          .join("") +
        "</w:tr>",
    )
    .join("");
  return `<w:tbl>${bordas}${corpo}</w:tbl>${paragrafoXml("")}`;
}

export function documentoXml(blocos: BlocoDocumento[]): string {
  const corpo = blocos
    .map((b) => {
      switch (b.tipo) {
        case "titulo":
          return paragrafoXml(b.texto, "Title");
        case "subtitulo":
          return paragrafoXml(b.texto, "Heading1");
        case "item":
          return paragrafoXml(`• ${b.texto}`);
        case "tabela":
          return tabelaXml(b.linhas);
        default:
          return paragrafoXml(b.texto);
      }
    })
    .join("");
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    `<w:body>${corpo}` +
    '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
    '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr>' +
    "</w:body></w:document>"
  );
}

const CONTENT_TYPES =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
  '<Default Extension="xml" ContentType="application/xml"/>' +
  '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
  '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
  "</Types>";

const RELS =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
  "</Relationships>";

const ESTILOS =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
  '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/>' +
  '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:style>' +
  '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/>' +
  '<w:pPr><w:spacing w:after="240"/></w:pPr>' +
  '<w:rPr><w:b/><w:sz w:val="36"/><w:color w:val="16424F"/></w:rPr></w:style>' +
  '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/>' +
  '<w:pPr><w:spacing w:before="360" w:after="120"/><w:keepNext/></w:pPr>' +
  '<w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="16424F"/></w:rPr></w:style>' +
  "</w:styles>";

// CRC-32 (IEEE) para as entradas do ZIP.
const TABELA_CRC = (() => {
  const tabela = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    tabela[n] = c >>> 0;
  }
  return tabela;
})();

export function crc32(dados: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of dados) crc = TABELA_CRC[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function zipSemCompressao(arquivos: { nome: string; conteudo: Uint8Array }[]): Uint8Array {
  const codificador = new TextEncoder();
  const partes: Uint8Array[] = [];
  const diretorio: Uint8Array[] = [];
  let deslocamento = 0;

  for (const arquivo of arquivos) {
    const nome = codificador.encode(arquivo.nome);
    const crc = crc32(arquivo.conteudo);
    const tamanho = arquivo.conteudo.length;

    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // nomes em UTF-8
    local.setUint16(8, 0, true); // método stored
    local.setUint32(14, crc, true);
    local.setUint32(18, tamanho, true);
    local.setUint32(22, tamanho, true);
    local.setUint16(26, nome.length, true);
    partes.push(new Uint8Array(local.buffer), nome, arquivo.conteudo);

    const central = new DataView(new ArrayBuffer(46));
    central.setUint32(0, 0x02014b50, true);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(8, 0x0800, true);
    central.setUint32(16, crc, true);
    central.setUint32(20, tamanho, true);
    central.setUint32(24, tamanho, true);
    central.setUint16(28, nome.length, true);
    central.setUint32(42, deslocamento, true);
    diretorio.push(new Uint8Array(central.buffer), nome);

    deslocamento += 30 + nome.length + tamanho;
  }

  const tamanhoDiretorio = diretorio.reduce((soma, p) => soma + p.length, 0);
  const fim = new DataView(new ArrayBuffer(22));
  fim.setUint32(0, 0x06054b50, true);
  fim.setUint16(8, arquivos.length, true);
  fim.setUint16(10, arquivos.length, true);
  fim.setUint32(12, tamanhoDiretorio, true);
  fim.setUint32(16, deslocamento, true);

  const total = deslocamento + tamanhoDiretorio + 22;
  const saida = new Uint8Array(total);
  let posicao = 0;
  for (const parte of [...partes, ...diretorio, new Uint8Array(fim.buffer)]) {
    saida.set(parte, posicao);
    posicao += parte.length;
  }
  return saida;
}

export function gerarDocx(blocos: BlocoDocumento[]): Uint8Array {
  const codificador = new TextEncoder();
  return zipSemCompressao([
    { nome: "[Content_Types].xml", conteudo: codificador.encode(CONTENT_TYPES) },
    { nome: "_rels/.rels", conteudo: codificador.encode(RELS) },
    { nome: "word/document.xml", conteudo: codificador.encode(documentoXml(blocos)) },
    { nome: "word/styles.xml", conteudo: codificador.encode(ESTILOS) },
  ]);
}
