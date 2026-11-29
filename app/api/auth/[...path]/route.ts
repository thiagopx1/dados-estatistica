import { getAuth } from '@/lib/auth';

type Ctx = { params: Promise<{ path: string[] }> };
const semLogin = () => Response.json({ error: 'Login não configurado' }, { status: 404 });

async function h(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', req: Request, ctx: Ctx) {
  const a = getAuth();
  if (!a) return semLogin();
  const handlers = a.handler() as any;
  return handlers[method](req, ctx);
}
export const GET = (req: Request, ctx: Ctx) => h('GET', req, ctx);
export const POST = (req: Request, ctx: Ctx) => h('POST', req, ctx);
export const PUT = (req: Request, ctx: Ctx) => h('PUT', req, ctx);
export const PATCH = (req: Request, ctx: Ctx) => h('PATCH', req, ctx);
export const DELETE = (req: Request, ctx: Ctx) => h('DELETE', req, ctx);
