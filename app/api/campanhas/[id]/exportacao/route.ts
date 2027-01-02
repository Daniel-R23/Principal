import { NextResponse } from "next/server";
import { garantirBanco, sql } from "@/lib/db";
import { usuarioDaSessao } from "@/lib/auth";
import { acessoACampanha } from "@/lib/acesso";
import { registrarEvento } from "@/lib/auditoria";

export const dynamic = "force-dynamic";

// Registra a exportação do relatório (PDF) na auditoria. Protegida pela
// mesma trava de módulo da campanha.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const uid = await usuarioDaSessao();
  if (!uid) return NextResponse.json({ erro: "não autenticado" }, { status: 401 });
  await garantirBanco();
  const { id } = await params;
  const acesso = await acessoACampanha(uid, id, "avaliacao");
  if (!acesso) return NextResponse.json({ erro: "sem acesso" }, { status: 403 });
  let formato = "pdf";
  try {
    const corpo = await req.json();
    if (typeof corpo?.formato === "string") formato = corpo.formato;
  } catch {
    // corpo opcional
  }
  await registrarEvento(sql(), {
    usuarioId: uid, empresaId: acesso.empresaId, acao: "exportar",
    entidade: "relatorio", entidadeId: id, detalhes: { formato },
  });
  return NextResponse.json({ ok: true });
}
