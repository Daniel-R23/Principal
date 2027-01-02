// Ícones vetoriais discretos, estilo outline com traço consistente.
// Usados apenas onde ajudam a compreender; nunca substituem o rótulo.
// Sem emojis em nenhuma tela (correção de Daniel, 01/01/2027).

type Props = { tamanho?: number };

function base(tamanho: number) {
  return {
    width: tamanho,
    height: tamanho,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: false,
  };
}

export function IconeMarca({ tamanho = 34 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <path d="M12 3l7 3v5c0 4.6-3 8.1-7 10-4-1.9-7-5.4-7-10V6l7-3z" />
      <path d="M8.5 12h2l1.2-2.4 1.6 4 1.2-1.6h1" />
    </svg>
  );
}

export function IconeCadeado({ tamanho = 24 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="1.5" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      <circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconePessoas({ tamanho = 24 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3.5 19.5c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5" />
      <circle cx="17" cy="9.5" r="2.6" />
      <path d="M16.4 15.2c2.2.3 3.7 1.7 4.1 4.3" />
    </svg>
  );
}

export function IconeLista({ tamanho = 24 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4 6h.01M4 12h.01M4 18h.01" strokeWidth={2.6} />
    </svg>
  );
}

export function IconeInformacao({ tamanho = 24 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 7.8h.01" strokeWidth={2.6} />
    </svg>
  );
}

export function IconeVoluntario({ tamanho = 24 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5.5 20c.8-3.6 3.4-5.4 6.5-5.4s5.7 1.8 6.5 5.4" />
    </svg>
  );
}

export function IconeConfere({ tamanho = 22 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <path d="M4.5 12.5l5 5L19.5 7" />
    </svg>
  );
}

export function IconeAlerta({ tamanho = 22 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <path d="M12 4L2.8 20h18.4L12 4z" />
      <path d="M12 10v4.4" />
      <path d="M12 17.2h.01" strokeWidth={2.6} />
    </svg>
  );
}

export function IconeSetaDireita({ tamanho = 20 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <path d="M4 12h15M13.5 6L19.5 12l-6 6" />
    </svg>
  );
}

export function IconeSetaEsquerda({ tamanho = 20 }: Props) {
  return (
    <svg {...base(tamanho)}>
      <path d="M20 12H5M10.5 6L4.5 12l6 6" />
    </svg>
  );
}

// Barras de frequência da escala: quantas barras acesas = frequência.
// Reforça o rótulo sem depender de cor nem de emoji.
export function BarrasFrequencia({ nivel }: { nivel: number }) {
  const alturas = [7, 12, 17, 22, 26];
  return (
    <span className="barras-frequencia" aria-hidden>
      {alturas.map((h, i) => (
        <span key={i} className={i < nivel ? "acesa" : ""} style={{ height: h }} />
      ))}
    </span>
  );
}
