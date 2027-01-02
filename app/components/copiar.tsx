"use client";
import { useState } from "react";
import { IconeConfere } from "./icones";

export default function CopiarLink({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      className="secundario"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 2500);
        } catch {
          setCopiado(false);
        }
      }}
    >
      {copiado ? <><IconeConfere tamanho={18} /> Link copiado</> : "Copiar link"}
    </button>
  );
}
