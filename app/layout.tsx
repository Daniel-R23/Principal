import "./globals.css";
import type { ReactNode } from "react";
import { IconeMarca } from "./components/icones";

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
          <IconeMarca />
          <span>
            <span className="marca">Avaliação de Riscos Psicossociais</span>
            <br />
            <span className="sub">Saúde e segurança do trabalho</span>
          </span>
          <span className="espaco" />
          <span className="selo-topo">NR-1 · GRO</span>
        </header>
        <main>{children}</main>
        <footer className="rodape">
          Avaliação de riscos psicossociais no trabalho. As respostas dos
          colaboradores são anônimas e apresentadas somente de forma agregada.
          A análise e as medidas do plano de ação são de responsabilidade do
          profissional técnico designado.
        </footer>
      </body>
    </html>
  );
}
