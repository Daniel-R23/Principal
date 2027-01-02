"use client";

// Exportação do relatório da campanha em PDF pela impressão do navegador,
// com folha de estilos de impressão (globals.css). O título do documento
// define o nome sugerido do arquivo.
export default function ExportarPdf({ nomeArquivo }: { nomeArquivo: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        const anterior = document.title;
        document.title = nomeArquivo;
        window.print();
        setTimeout(() => { document.title = anterior; }, 500);
      }}
    >
      Exportar relatório (PDF)
    </button>
  );
}
