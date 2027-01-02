import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { garantirBanco } from "@/lib/db";
import { usuarioDaSessao } from "@/lib/auth";
import { acessoAoModulo } from "@/lib/acesso";

export const dynamic = "force-dynamic";

// Módulo GRO-P: estrutura de permissão pronta e rota protegida por plano.
// As telas de caracterização, inventário, matriz e plano de ação entram na
// fase seguinte; quem não tem o módulo no plano não acessa esta rota.
export default async function Grop({ params }: { params: Promise<{ id: string }> }) {
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const { id } = await params;
  const acesso = await acessoAoModulo(uid, id, "grop");
  if (!acesso) notFound();
  return (
    <>
      <p className="trilha">
        <Link href="/dashboard">Empresas</Link> /{" "}
        <Link href={`/empresas/${id}`}>{acesso.empresaNome}</Link> / GRO-P
      </p>
      <div className="cabecalho-pagina">
        <h1>GRO-P — {acesso.empresaNome}</h1>
        <p className="contexto">
          Gerenciamento de riscos psicossociais integrado ao PGR (NR-1/GRO).
        </p>
      </div>
      <div className="card">
        <h2>Módulo em implantação</h2>
        <p className="suave" style={{ margin: 0 }}>
          O plano desta empresa inclui o módulo GRO-P. Caracterização da
          empresa, inventário de riscos, matriz probabilidade × severidade,
          plano de ação rastreável e geração do anexo serão disponibilizados
          nesta área. Os resultados das campanhas de avaliação alimentam o
          inventário.
        </p>
      </div>
    </>
  );
}
