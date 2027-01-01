import { garantirBanco, sql } from "@/lib/db";
import Responder from "./responder";

export const dynamic = "force-dynamic";

export default async function PaginaResponder({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await garantirBanco();
  const q = sql();
  const [campanha] = await q`
    select c.id, c.titulo, c.ativa, c.inicio, c.fim, c.questionario_id, e.nome as empresa
    from campanhas c join empresas e on e.id = c.empresa_id where c.token = ${token}`;
  if (!campanha) return (
    <div className="card" style={{ maxWidth: 620, margin: "24px auto", textAlign: "center" }}>
      <p style={{ fontSize: "3rem", margin: 0 }} aria-hidden>🔍</p>
      <h1>Link não encontrado</h1>
      <p style={{ fontSize: "1.15rem" }}>Confira o link que você recebeu ou fale com o responsável pela avaliação.</p>
    </div>
  );
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const foraDoPeriodo = (campanha.inicio && hoje < new Date(campanha.inicio)) || (campanha.fim && hoje > new Date(campanha.fim));
  if (!campanha.ativa || foraDoPeriodo) return (
    <div className="card" style={{ maxWidth: 620, margin: "24px auto", textAlign: "center" }}>
      <p style={{ fontSize: "3rem", margin: 0 }} aria-hidden>🗓️</p>
      <h1>Avaliação encerrada</h1>
      <p style={{ fontSize: "1.15rem" }}>Esta avaliação não está recebendo respostas no momento. Obrigado pelo interesse!</p>
    </div>
  );
  const setores = await q`select id, nome from setores where empresa_id = (select empresa_id from campanhas where id = ${campanha.id}) order by nome`;
  // Perguntas exatamente como no protótipo, organizadas por tópico
  // (bloco) e na ordem original dentro de cada tópico.
  const perguntas = await q`
    select p.id, p.texto, p.negativo, b.nome as bloco
    from perguntas p join blocos b on b.id = p.bloco_id
    where b.questionario_id = ${campanha.questionario_id}
    order by b.ordem, p.ordem`;
  return <Responder token={token} empresa={campanha.empresa} titulo={campanha.titulo}
    setores={setores as any} perguntas={perguntas as any} />;
}
