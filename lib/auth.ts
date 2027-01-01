import { scryptSync, randomBytes, timingSafeEqual, createHmac } from "node:crypto";
import { cookies } from "next/headers";

export function hashSenha(senha: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(senha, salt, 64).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

export function verificarSenha(senha: string, armazenado: string): boolean {
  const [alg, salt, hash] = armazenado.split(":");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const calculado = scryptSync(senha, salt, 64);
  const esperado = Buffer.from(hash, "hex");
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}

function segredo(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET não configurada");
  return s;
}

export async function criarSessao(usuarioId: string) {
  const exp = Date.now() + 1000 * 60 * 60 * 12;
  const payload = `${usuarioId}.${exp}`;
  const sig = createHmac("sha256", segredo()).update(payload).digest("hex");
  const jar = await cookies();
  jar.set("sessao", `${payload}.${sig}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: 60 * 60 * 12,
  });
}

export async function usuarioDaSessao(): Promise<string | null> {
  const jar = await cookies();
  const v = jar.get("sessao")?.value;
  if (!v) return null;
  const [id, exp, sig] = v.split(".");
  if (!id || !exp || !sig || Number(exp) < Date.now()) return null;
  const esperado = createHmac("sha256", segredo()).update(`${id}.${exp}`).digest("hex");
  const a = Buffer.from(sig), b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

export async function encerrarSessao() {
  const jar = await cookies();
  jar.delete("sessao");
}
