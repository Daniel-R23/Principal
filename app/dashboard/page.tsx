import { redirect } from "next/navigation";
import Link from "next/link";
import { garantirBanco, sql } from "@/lib/db";
import { usuarioDaSessao, encerrarSessao, hashSenha, verificarSenha } from "@/lib/auth";
import { PLANOS, planoValido, perfilAoCriarEmpresa } from "@/lib/permissoes";
import { registrarEvento } from "@/lib/auditoria";
import { plural } from "@/lib/formatacao";

export const dynamic = "force-dynamic";

async function novaEmpresa(form: FormData) {
  "use server";
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const nome = String(form.get("nome") || "").trim();
  const cnpj = String(form.get("cnpj") || "").trim() || null;
  const planoBruto = String(form.get("plano") || "avaliacao");
  const plano = planoValido(planoBruto) ? planoBruto : "avaliacao";
  if (!nome) redirect("/dashboard");
  const q = sql();
  const [u] = await q`select papel from usuarios where id = ${uid}`;
  const [e] = await q`insert into empresas (nome, cnpj, criado_por, plano) values (${nome}, ${cnpj}, ${uid}, ${plano}) returning id`;
  await q`insert into usuario_empresas (usuario_id, empresa_id, perfil)
    values (${uid}, ${e.id}, ${perfilAoCriarEmpresa(u?.papel ?? "")})
    on conflict do nothing`;
  await registrarEvento(q, {
    usuarioId: uid, empresaId: e.id, acao: "criar", entidade: "empresa",
    entidadeId: e.id, detalhes: { nome, plano },
  });
  redirect(`/empresas/${e.id}`);
}

async function trocarSenha(form: FormData) {
  "use server";
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const atual = String(form.get("atual") || "");
  const nova = String(form.get("nova") || "");
  const q = sql();
  const [u] = await q`select senha_hash from usuarios where id = ${uid}`;
  if (!u || !verificarSenha(atual, u.senha_hash) || nova.length < 8) redirect("/dashboard?senha=erro");
  await q`update usuarios set senha_hash = ${hashSenha(nova)} where id = ${uid}`;
  redirect("/dashboard?senha=ok");
}

async function sair() { "use server"; await encerrarSessao(); redirect("/login"); }

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ senha?: string }> }) {
  const uid = await usuarioDaSessao(); if (!uid) redirect("/login");
  await garantirBanco();
  const { senha } = await searchParams;
  const q = sql();
  const [usuario] = await q`select papel from usuarios where id = ${uid}`;
  const ehAdmin = usuario?.papel === "admin";
  // Isolamento: admin vê todas; os demais, apenas empresas com vínculo.
  const empresas = ehAdmin
    ? await q`
      select e.id, e.nome, e.cnpj, e.plano, e.demonstracao,
        (select count(*)::int from setores s where s.empresa_id = e.id) as setores,
        (select count(*)::int from campanhas c where c.empresa_id = e.id) as campanhas,
        (select count(*)::int from respostas r join campanhas c on c.id = r.campanha_id where c.empresa_id = e.id) as respostas
      from empresas e order by e.criado_em desc`
    : await q`
      select e.id, e.nome, e.cnpj, e.plano, e.demonstracao,
        (select count(*)::int from setores s where s.empresa_id = e.id) as setores,
        (select count(*)::int from campanhas c where c.empresa_id = e.id) as campanhas,
        (select count(*)::int from respostas r join campanhas c on c.id = r.campanha_id where c.empresa_id = e.id) as respostas
      from empresas e
      join usuario_empresas ue on ue.empresa_id = e.id and ue.usuario_id = ${uid}
      order by e.criado_em desc`;
  return (
    <>
      <div className="cabecalho-pagina" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1>Empresas</h1>
          <p className="contexto">Campanhas de avaliação e resultados por empresa.</p>
        </div>
        <form action={sair}><button className="secundario">Sair</button></form>
      </div>
      {senha === "ok" && <p className="ok">Senha alterada com sucesso.</p>}
      {senha === "erro" && <p className="erro">Não foi possível trocar a senha: confira a senha atual e use ao menos 8 caracteres na nova.</p>}
      {empresas.length === 0
        ? <div className="card vazio"><h2>Nenhuma empresa cadastrada</h2><p className="suave">Cadastre uma empresa para criar setores e campanhas.</p></div>
        : (
          <div className="grade duas">
            {empresas.map((e: any) => (
              <Link key={e.id} href={`/empresas/${e.id}`} className="card empresa-card">
                <h2 style={{ marginBottom: 2 }}>{e.nome}</h2>
                {e.cnpj && <p className="suave" style={{ margin: 0 }}>CNPJ {e.cnpj}</p>}
                <p className="suave" style={{ margin: 0 }}>
                  Plano: {planoValido(e.plano) ? PLANOS[e.plano as keyof typeof PLANOS].nome : e.plano}
                </p>
                <p className="metricas">
                  {plural(e.setores, "setor", "setores")} · {plural(e.campanhas, "campanha", "campanhas")} · <strong>{e.respostas}</strong> {e.respostas === 1 ? "resposta recebida" : "respostas recebidas"}
                </p>
                <p className="abrir">Abrir empresa</p>
              </Link>
            ))}
          </div>
        )}
      <div className="grade duas">
        <div className="card">
          <h2>Nova empresa</h2>
          <form action={novaEmpresa}>
            <label>Nome da empresa<input name="nome" required placeholder="Ex.: Transportes Exemplo LTDA" /></label>
            <label>CNPJ (opcional)<input name="cnpj" placeholder="00.000.000/0001-00" /></label>
            <label>Plano
              <select name="plano" defaultValue="avaliacao">
                <option value="avaliacao">Avaliação</option>
                <option value="completo">Completo (avaliação + GRO-P)</option>
                <option value="consultor">Consultor (multi-empresa)</option>
              </select>
            </label>
            <button type="submit">Cadastrar empresa</button>
          </form>
        </div>
        <div className="card">
          <h2>Alterar senha</h2>
          <form action={trocarSenha}>
            <label>Senha atual<input name="atual" type="password" required autoComplete="current-password" /></label>
            <label>Nova senha (mínimo de 8 caracteres)<input name="nova" type="password" required autoComplete="new-password" /></label>
            <button type="submit" className="secundario">Alterar senha</button>
          </form>
        </div>
      </div>
    </>
  );
}
