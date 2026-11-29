import { getAuth } from '@/lib/auth';
import { garanteTabela, sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function usuario() {
  const a = getAuth();
  if (!a) return null;
  const { data } = await a.getSession();
  return (data as any)?.user || null;
}

export async function GET() {
  const u = await usuario();
  if (!u) return Response.json({ error: 'não logado' }, { status: 401 });
  try {
    await garanteTabela();
    const rows = await sql()`SELECT dados FROM progresso WHERE user_id = ${u.id}`;
    return Response.json({ dados: rows[0]?.dados || {} });
  } catch (e: any) {
    console.error('progresso GET', e);
    return Response.json({ error: 'banco indisponível' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const u = await usuario();
  if (!u) return Response.json({ error: 'não logado' }, { status: 401 });
  let body: any;
  try { body = await req.json(); } catch { return Response.json({ error: 'json inválido' }, { status: 400 }); }
  const dados = body?.dados;
  if (!dados || typeof dados !== 'object') return Response.json({ error: 'sem dados' }, { status: 400 });
  const txt = JSON.stringify(dados);
  if (txt.length > 2_000_000) return Response.json({ error: 'progresso grande demais' }, { status: 413 });
  try {
    await garanteTabela();
    await sql()`INSERT INTO progresso (user_id, email, dados, atualizado) VALUES (${u.id}, ${u.email || null}, ${txt}::jsonb, now())
      ON CONFLICT (user_id) DO UPDATE SET dados = EXCLUDED.dados, email = EXCLUDED.email, atualizado = now()`;
    return Response.json({ ok: true });
  } catch (e: any) {
    console.error('progresso PUT', e);
    return Response.json({ error: 'banco indisponível' }, { status: 500 });
  }
}
