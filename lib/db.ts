// Banco Neon (Postgres). A tabela é criada automaticamente na primeira vez.
import { neon } from '@neondatabase/serverless';

let pronto: Promise<void> | null = null;
export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL não configurada');
  return neon(url);
}
export function garanteTabela() {
  if (!pronto) {
    const q = sql();
    pronto = q`CREATE TABLE IF NOT EXISTS progresso (
      user_id text PRIMARY KEY,
      email text,
      dados jsonb NOT NULL DEFAULT '{}'::jsonb,
      atualizado timestamptz NOT NULL DEFAULT now()
    )`.then(() => undefined).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}
