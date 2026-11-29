'use client';
// Motores que rodam R (webR) e SQL (sql.js) direto no navegador.

type Listener = (txt: string, cls: string) => void;
const listeners = new Set<Listener>();
let engState: [string, string] = ['R: em espera', ''];
export function onEngine(fn: Listener) {
  listeners.add(fn);
  fn(engState[0], engState[1]);
  return () => { listeners.delete(fn); };
}
function eng(txt: string, cls = '') {
  engState = [txt, cls];
  listeners.forEach((f) => f(txt, cls));
}

let webR: any = null, webRP: Promise<any> | null = null, shelter: any = null;
const installed = new Set<string>();
const importUrl = (u: string) => (new Function('u', 'return import(u)') as (u: string) => Promise<any>)(u);

export async function getR() {
  if (webR) return webR;
  if (webRP) return webRP;
  webRP = (async () => {
    eng('R: carregando… (só na 1ª vez)', 'wait');
    let mod: any = null, err: any = null;
    for (const u of ['https://webr.r-wasm.org/v0.6.1/webr.mjs', 'https://webr.r-wasm.org/latest/webr.mjs']) {
      try { mod = await importUrl(u); break; } catch (e) { err = e; }
    }
    if (!mod) throw err || new Error('não foi possível baixar o webR');
    const w = new mod.WebR({ channelType: (window as any).crossOriginIsolated ? mod.ChannelType.Automatic : mod.ChannelType.PostMessage, interactive: false });
    await w.init();
    shelter = await new w.Shelter();
    try { await w.evalRVoid('options(width = 80); webr::shim_install()'); } catch (e) { /* ok */ }
    webR = w;
    eng('R: pronto ✓', 'ok');
    return w;
  })().catch((e) => { webRP = null; eng('R: indisponível', 'bad'); throw e; });
  return webRP;
}

async function ensurePkgs(pk: string[], status: (t: string) => void) {
  for (const p of pk || []) {
    if (installed.has(p)) continue;
    status(`📦 Instalando o pacote ${p} no navegador… (só na primeira vez)`);
    await webR.installPackages([p], { quiet: true });
    installed.add(p);
  }
}

export type SaidaR = { out: { t: string; d: string }[]; images: any[] };
export async function runR(code: string, { fresh, pk, status }: { fresh: boolean; pk?: string[]; status: (t: string) => void }): Promise<SaidaR> {
  await getR();
  await ensurePkgs(pk || [], status);
  if (fresh) await webR.evalRVoid('rm(list = ls(envir = globalenv()), envir = globalenv())');
  status('⏳ Rodando…');
  const r = await shelter.captureR(code, { withAutoprint: true, captureStreams: true, captureConditions: false, captureGraphics: { width: 640, height: 440 } });
  const res = { out: r.output.map((o: any) => ({ t: o.type, d: String(o.data) })), images: r.images || [] };
  await shelter.purge();
  return res;
}
export const normOut = (s: string) => String(s).split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l.trim() !== '').join('\n');
export const stdoutOf = (res: SaidaR) => normOut(res.out.filter((o) => o.t === 'stdout').map((o) => o.d).join('\n'));
export const hasErr = (res: SaidaR) => res.out.some((o) => o.t === 'stderr' && /^Error/i.test(o.d));
export function pkgsIn(code: string) {
  const s = new Set<string>();
  const re = /(?:library|require)\(\s*([A-Za-z0-9.]+)\s*\)|\b([A-Za-z][A-Za-z0-9.]*)::/g;
  const base = ['base', 'stats', 'utils', 'datasets', 'graphics', 'grDevices', 'methods', 'tools', 'webr'];
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) { const p = m[1] || m[2]; if (!base.includes(p)) s.add(p); }
  return [...s];
}

/* ---------- SQL ---------- */
let SQLP: Promise<any> | null = null;
const dbCache: Record<string, Uint8Array> = {};
function loadScript(src: string) {
  return new Promise<void>((ok, no) => {
    const s = document.createElement('script');
    s.src = src; s.onload = () => ok(); s.onerror = () => no(new Error('falha ao baixar ' + src));
    document.head.appendChild(s);
  });
}
async function getSQL() {
  if (!SQLP) SQLP = (async () => {
    await loadScript('https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/sql-wasm.js');
    return (window as any).initSqlJs({ locateFile: (f: string) => 'https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/' + f });
  })().catch((e) => { SQLP = null; throw e; });
  return SQLP;
}
export type Tabela = { c: string[]; v: any[][] } | null;
export async function runSQL(code: string, opt: { schema?: string; url?: string }): Promise<{ res?: Tabela; error?: string }> {
  const SQL = await getSQL();
  let db: any;
  if (opt.url) {
    if (!dbCache[opt.url]) {
      const r = await fetch(opt.url);
      if (!r.ok) throw new Error('não consegui baixar o banco (' + r.status + ')');
      dbCache[opt.url] = new Uint8Array(await r.arrayBuffer());
    }
    db = new SQL.Database(dbCache[opt.url]);
  } else {
    db = new SQL.Database();
    db.exec('PRAGMA foreign_keys = ON;');
    if (opt.schema) db.exec(opt.schema);
  }
  try {
    const r = db.exec(code);
    const last = r.length ? r[r.length - 1] : null;
    return { res: last ? { c: last.columns, v: last.values } : null };
  } catch (e: any) {
    return { error: String(e.message || e) };
  } finally { db.close(); }
}
export const sameTable = (a: Tabela, b: Tabela) => !!(a && b) && JSON.stringify(a!.c.map((s) => s.toLowerCase())) === JSON.stringify(b!.c.map((s) => s.toLowerCase())) && JSON.stringify(a!.v) === JSON.stringify(b!.v);
export const sameValues = (a: Tabela, b: Tabela) => !!(a && b) && JSON.stringify(a!.v) === JSON.stringify(b!.v);
