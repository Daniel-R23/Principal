import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Avaliação de Riscos Psicossociais",
  description: "Questionário anônimo de avaliação de riscos psicossociais no trabalho.",
};
export const viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="topo">
          <span style={{ fontSize: "2rem" }} aria-hidden>🧠</span>
          <span>
            <span className="marca">Riscos Psicossociais</span>
            <br />
            <span className="sub">Avaliação do ambiente de trabalho</span>
          </span>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
