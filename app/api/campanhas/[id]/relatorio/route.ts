import { NextResponse } from "next/server";
import { garantirBanco, sql } from "@/lib/db";
import { usuarioDaSessao } from "@/lib/auth";
import { acessoACampanha } from "@/lib/acesso";
import { registrarEvento } from "@/lib/auditoria";
import { escoreSaude, desfavoravel, classificar, media } from "@/lib/scoring";
import { criteriosDaVersao } from "@/lib/criterios";
import { gerarIntervencoes, intervencaoParaTexto } from "@/lib/intervencoes";
import { gerarDocx, type BlocoDocumento } from "@/lib/docx";
import { nota, dataEmissao, periodoCampanha, rotuloCriterios } from "@/lib/formatacao";

export const dynamic = "force-dynamic";

// Relatório editável em Word (.docx), com o mesmo conteúdo essencial do
// PDF: identificação, adesão, notas por tópico, itens, setores,
// intervenções, sugestões e nota metodológica. Protegido pela trava de
// módulo; cálculo com a versão de critérios guardada na campanha.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const uid = await usuarioDaSessao();
  if (!uid) return NextResponse.json({ erro: "não autenticado" }, { status: 401 });
  await garantirBanco();
  const { id } = await params;
  const acesso = await acessoACampanha(uid, id, "avaliacao");
  if (!acesso) return NextResponse.json({ erro: "sem acesso" }, { status: 403 });

  const q = sql();
  const [campanha] = await q`
    select c.titulo, c.meta_respondentes, c.inicio, c.fim, c.criterios_versao,
           e.nome as empresa
    from campanhas c join empresas e on e.id = c.empresa_id where c.id = ${id}`;
  if (!campanha) return NextResponse.json({ erro: "campanha não encontrada" }, { status: 404 });
  const criterios = criteriosDaVersao(campanha.criterios_versao);

  const itens = await q`
    select r.setor_id, s.nome as setor, b.nome as bloco, b.ordem as bloco_ordem,
           p.id as pergunta_id, p.texto, p.negativo, p.ordem as pergunta_ordem, ri.valor
    from respostas r
    join resposta_itens ri on ri.resposta_id = r.id
    join perguntas p on p.id = ri.pergunta_id
    join blocos b on b.id = p.bloco_id
    left join setores s on s.id = r.setor_id
    where r.campanha_id = ${id}
    order by b.ordem, p.ordem`;
  const [contagem] = await q`select count(*)::int as n from respostas where campanha_id = ${id}`;
  const total: number = contagem.n;
  const meta: number = campanha.meta_respondentes;
  const sugestoes = await q`select sugestao from respostas where campanha_id = ${id} and sugestao is not null and sugestao <> '' order by criado_em`;
  const editadas = await q`select bloco, texto from intervencoes_editadas where campanha_id = ${id}`;
  const textoEditado = new Map<string, string>(editadas.map((e: any) => [e.bloco, e.texto]));
  const respSetor = await q`
    select r.id, r.setor_id, s.nome as setor from respostas r
    left join setores s on s.id = r.setor_id where r.campanha_id = ${id}`;

  const topicoMap = new Map<string, { ordem: number; escores: number[] }>();
  const perguntaMap = new Map<string, { texto: string; bloco: string; ordem: number; total: number; desfavoraveis: number }>();
  const setorMap = new Map<string, { nome: string; respondentes: Set<string>; porTopico: Map<string, number[]> }>();
  for (const r of respSetor as any[]) {
    if (!r.setor_id) continue;
    if (!setorMap.has(r.setor_id)) setorMap.set(r.setor_id, { nome: r.setor || "Setor", respondentes: new Set(), porTopico: new Map() });
    setorMap.get(r.setor_id)!.respondentes.add(r.id);
  }
  for (const it of itens as any[]) {
    const saude = escoreSaude(it.valor, it.negativo);
    if (!topicoMap.has(it.bloco)) topicoMap.set(it.bloco, { ordem: it.bloco_ordem, escores: [] });
    topicoMap.get(it.bloco)!.escores.push(saude);
    if (!perguntaMap.has(it.pergunta_id))
      perguntaMap.set(it.pergunta_id, { texto: it.texto, bloco: it.bloco, ordem: it.pergunta_ordem, total: 0, desfavoraveis: 0 });
    const pg = perguntaMap.get(it.pergunta_id)!;
    pg.total++;
    if (desfavoravel(it.valor, it.negativo, criterios)) pg.desfavoraveis++;
    const setor = it.setor_id ? setorMap.get(it.setor_id) : undefined;
    if (setor) {
      if (!setor.porTopico.has(it.bloco)) setor.porTopico.set(it.bloco, []);
      setor.porTopico.get(it.bloco)!.push(saude);
    }
  }

  const topicos = [...topicoMap.entries()]
    .sort((a, b) => a[1].ordem - b[1].ordem)
    .map(([nome, t]) => {
      const escore = media(t.escores) ?? 0;
      const c = classificar(escore, criterios);
      return { nome, escore, nivel: c.nivel, rotulo: c.rotulo };
    });
  const perguntas = [...perguntaMap.values()];
  const intervencoes = gerarIntervencoes(topicos.map((t) => ({
    ...t,
    perguntas: perguntas.filter((p) => p.bloco === t.nome)
      .map((p) => ({ texto: p.texto, pctDesfavoravel: p.total ? (p.desfavoraveis / p.total) * 100 : 0 })),
  })));

  const blocos: BlocoDocumento[] = [
    { tipo: "titulo", texto: "Avaliação de Riscos Psicossociais — Relatório de resultados" },
    { tipo: "paragrafo", texto: campanha.titulo },
    {
      tipo: "tabela",
      linhas: [
        ["Empresa", campanha.empresa],
        ["Período da campanha", periodoCampanha(campanha.inicio, campanha.fim)],
        ["Data de emissão", dataEmissao()],
        ["Respostas", `${total}${meta > 0 ? ` de ${meta} esperadas (adesão de ${Math.min(100, Math.round((total / meta) * 100))}%)` : ""}`],
        ["Critérios de cálculo", rotuloCriterios(criterios.versao)],
      ],
    },
  ];

  if (total === 0) {
    blocos.push({ tipo: "paragrafo", texto: "Campanha sem respostas até a emissão deste relatório." });
  } else {
    blocos.push({ tipo: "subtitulo", texto: "Nota por tópico" });
    blocos.push({
      tipo: "tabela",
      linhas: [
        ["Tópico", "Nota (0–10)", "Classificação"],
        ...topicos.map((t) => [t.nome, nota(t.escore), `${t.nivel}/5 — ${t.rotulo}`]),
      ],
    });

    blocos.push({ tipo: "subtitulo", texto: "Propostas de intervenção" });
    blocos.push({
      tipo: "paragrafo",
      texto: "Propostas geradas a partir da classificação de cada tópico. Devem ser validadas pelo responsável técnico antes de entrar no plano de ação da empresa.",
    });
    for (const i of intervencoes) {
      blocos.push({
        tipo: "paragrafo",
        texto: `${i.topico} — nota ${nota(i.escore)} (${i.nivel}/5 — ${i.rotulo}) · Prioridade: ${i.prioridade}`,
      });
      blocos.push({
        tipo: "paragrafo",
        texto: `Fatores relacionados segundo o guia do Ministério do Trabalho e Emprego (2025): ${i.fatoresOficiais.join("; ")}.`,
      });
      const texto = textoEditado.get(i.topico) ?? intervencaoParaTexto(i);
      for (const linha of texto.split("\n").filter(Boolean)) {
        blocos.push({ tipo: "item", texto: linha.replace(/^•\s*/, "") });
      }
    }

    blocos.push({ tipo: "subtitulo", texto: "Respostas desfavoráveis por item" });
    blocos.push({
      tipo: "tabela",
      linhas: [
        ["Tópico", "Item", "Desfavoráveis"],
        ...topicos.flatMap((t) =>
          perguntas
            .filter((p) => p.bloco === t.nome)
            .sort((a, b) => a.ordem - b.ordem)
            .map((p) => [
              t.nome,
              p.texto,
              `${p.total ? Math.round((p.desfavoraveis / p.total) * 100) : 0}% (${p.desfavoraveis}/${p.total})`,
            ]),
        ),
      ],
    });

    const setoresVisiveis = [...setorMap.values()]
      .filter((s) => s.respondentes.size >= criterios.minimoSetor)
      .sort((a, b) => b.respondentes.size - a.respondentes.size);
    blocos.push({ tipo: "subtitulo", texto: "Nota por setor e tópico" });
    if (setoresVisiveis.length === 0) {
      blocos.push({
        tipo: "paragrafo",
        texto: `Nenhum setor atingiu ${criterios.minimoSetor} respondentes; cortes por setor ocultados para preservar o anonimato.`,
      });
    } else {
      blocos.push({
        tipo: "tabela",
        linhas: [
          ["Setor", "Respondentes", ...topicos.map((t) => t.nome)],
          ...setoresVisiveis.map((s) => [
            s.nome,
            String(s.respondentes.size),
            ...topicos.map((t) => {
              const m = media(s.porTopico.get(t.nome) || []);
              return nota(m);
            }),
          ]),
        ],
      });
    }

    blocos.push({ tipo: "subtitulo", texto: `Sugestões dos colaboradores (${sugestoes.length})` });
    if (sugestoes.length === 0) {
      blocos.push({ tipo: "paragrafo", texto: "Nenhuma sugestão registrada." });
    } else {
      for (const s of sugestoes as any[]) blocos.push({ tipo: "item", texto: s.sugestao });
    }
  }

  blocos.push({ tipo: "subtitulo", texto: "Nota metodológica" });
  blocos.push({
    tipo: "paragrafo",
    texto:
      `Questionário anônimo com 21 itens em cinco tópicos, escala de frequência de cinco pontos ` +
      `(${criterios.escala.map((e) => `${e.rotulo} = ${e.valor}`).join(", ")}). ` +
      `A nota de cada tópico é a média dos escores de saúde dos itens (itens negativos invertidos), ` +
      `de 0 (pior situação) a 10 (melhor situação), classificada em faixas de 1/5 (muito favorável) ` +
      `a 5/5 (crítica), conforme a ${rotuloCriterios(criterios.versao).charAt(0).toLowerCase() + rotuloCriterios(criterios.versao).slice(1)}. Cortes por setor são ` +
      `exibidos apenas com ${criterios.minimoSetor} ou mais respondentes, para preservar o anonimato. ` +
      `As propostas de intervenção são sugestões parametrizadas, sujeitas à validação do responsável ` +
      `técnico antes de entrar no plano de ação da empresa, no âmbito da Norma ` +
      `Regulamentadora nº 1 (NR-1), capítulo 1.5 — Gerenciamento de Riscos ` +
      `Ocupacionais, e da Norma Regulamentadora nº 17 (NR-17) — Ergonomia. ` +
      `Este relatório não atesta, por si só, conformidade com essas normas.`,
  });
  blocos.push({ tipo: "paragrafo", texto: "Responsável técnico (nome e registro): ________________________________" });
  blocos.push({ tipo: "paragrafo", texto: "Assinatura e data: ________________________________" });

  await registrarEvento(q, {
    usuarioId: uid, empresaId: acesso.empresaId, acao: "exportar",
    entidade: "relatorio", entidadeId: id, detalhes: { formato: "docx" },
  });

  const nomeArquivo =
    `relatorio-riscos-psicossociais-${campanha.empresa}-${campanha.titulo}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "") + ".docx";

  return new NextResponse(Buffer.from(gerarDocx(blocos)), {
    headers: {
      "content-type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "content-disposition": `attachment; filename="${nomeArquivo}"`,
    },
  });
}
