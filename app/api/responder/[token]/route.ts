import { NextResponse } from "next/server";
import { garantirBanco, sql } from "@/lib/db";

const VALORES = new Set([0, 2, 5, 8, 10]);

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await garantirBanco();
  const q = sql();
  const [campanha] = await q`select id, empresa_id, questionario_id, ativa, inicio, fim from campanhas where token = ${token}`;
  if (!campanha) return NextResponse.json({ erro: "Campanha não encontrada" }, { status: 404 });
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  if (!campanha.ativa || (campanha.inicio && hoje < new Date(campanha.inicio)) || (campanha.fim && hoje > new Date(campanha.fim)))
    return NextResponse.json({ erro: "Campanha encerrada" }, { status: 410 });

  const corpo = await req.json().catch(() => null);
  if (!corpo) return NextResponse.json({ erro: "Dados inválidos" }, { status: 400 });
  const { setorId, respostas, sugestao } = corpo;

  const [setor] = await q`select id from setores where id = ${setorId} and empresa_id = ${campanha.empresa_id}`;
  if (!setor) return NextResponse.json({ erro: "Setor inválido" }, { status: 400 });

  const perguntas = await q`
    select p.id from perguntas p join blocos b on b.id = p.bloco_id
    where b.questionario_id = ${campanha.questionario_id}`;
  const ids = new Set(perguntas.map((p: any) => p.id));
  const entradas = Object.entries(respostas || {});
  if (entradas.length !== ids.size || entradas.some(([id, v]) => !ids.has(id) || !VALORES.has(Number(v))))
    return NextResponse.json({ erro: "Responda todas as perguntas" }, { status: 400 });

  const [resposta] = await q`insert into respostas (campanha_id, setor_id, sugestao)
    values (${campanha.id}, ${setorId}, ${String(sugestao || "").slice(0, 2000) || null}) returning id`;
  for (const [perguntaId, valor] of entradas) {
    await q`insert into resposta_itens (resposta_id, pergunta_id, valor) values (${resposta.id}, ${perguntaId}, ${Number(valor)})`;
  }
  return NextResponse.json({ ok: true });
}
