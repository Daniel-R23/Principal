"use client";

// Exportação do relatório da campanha em PDF pela impressão do navegador,
// com folha de estilos de impressão (globals.css). O título do documento
// define o nome sugerido do arquivo. A exportação é registrada na
// auditoria antes da impressão.
export default function ExportarPdf({
  nomeArquivo,
  campanhaId,
}: {
  nomeArquivo: string;
  campanhaId?: string;
}) {
  return (
    <button
      type="button"
      onClick={async () => {
        if (campanhaId) {
          try {
            await fetch(`/api/campanhas/${campanhaId}/exportacao`, {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ formato: "pdf" }),
            });
          } catch {
            // Registro de auditoria não bloqueia a exportação.
          }
        }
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
