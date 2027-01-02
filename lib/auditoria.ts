// Registro de auditoria: quem fez o quê, em qual empresa, quando.
// Nunca registra respostas individuais nem qualquer dado do respondente —
// o anonimato da coleta permanece intacto.
type Consulta = (strings: TemplateStringsArray, ...valores: unknown[]) => Promise<unknown>;

export type EventoAuditoria = {
  usuarioId: string | null;
  empresaId?: string | null;
  acao: string;
  entidade: string;
  entidadeId?: string | null;
  detalhes?: Record<string, unknown> | null;
};

export async function registrarEvento(q: Consulta, evento: EventoAuditoria): Promise<void> {
  try {
    await q`insert into auditoria (usuario_id, empresa_id, acao, entidade, entidade_id, detalhes)
      values (${evento.usuarioId}, ${evento.empresaId ?? null}, ${evento.acao},
              ${evento.entidade}, ${evento.entidadeId ?? null},
              ${evento.detalhes ? JSON.stringify(evento.detalhes) : null}::jsonb)`;
  } catch {
    // Auditoria não pode derrubar a operação principal.
  }
}
