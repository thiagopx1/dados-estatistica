'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createAuthClient } from '@neon/auth/next';

export type Estado = {
  done: Record<string, 1>;
  code: Record<string, string>;
  vistos: Record<string, number>;
  ultimo?: { h: string; t: string; em: number };
  seenIntro?: 1;
};
type Usuario = { id: string; name?: string; email?: string; image?: string | null } | null;
type Ctx = {
  st: Estado;
  pronto: boolean;
  marca: (id: string, on?: boolean) => void;
  setCode: (id: string, code: string) => void;
  visto: (h: string, t: string) => void;
  set: (fn: (s: Estado) => Estado) => void;
  user: Usuario;
  authOn: boolean;
  entrar: () => void;
  sair: () => void;
  sync: 'off' | 'ok' | 'salvando' | 'erro';
};
const KEY = 'dados-estatistica.v1';
const vazio = (): Estado => ({ done: {}, code: {}, vistos: {} });
const C = createContext<Ctx | null>(null);
export const useProgresso = () => useContext(C)!;

function mescla(a: Estado, b: Estado): Estado {
  const vistos = { ...a.vistos };
  for (const [k, v] of Object.entries(b.vistos || {})) vistos[k] = Math.max(vistos[k] || 0, v);
  const ultimo = !a.ultimo ? b.ultimo : !b.ultimo ? a.ultimo : a.ultimo.em >= b.ultimo.em ? a.ultimo : b.ultimo;
  return { done: { ...(b.done || {}), ...(a.done || {}) }, code: { ...(b.code || {}), ...(a.code || {}) }, vistos, ultimo, seenIntro: a.seenIntro || b.seenIntro };
}

let authClient: ReturnType<typeof createAuthClient> | null = null;
function getAuth() {
  if (!authClient) authClient = createAuthClient();
  return authClient;
}

function AuthPonte({ onUser }: { onUser: (u: Usuario) => void }) {
  const { data } = getAuth().useSession();
  const u = (data as any)?.user || null;
  useEffect(() => { onUser(u ? { id: u.id, name: u.name, email: u.email, image: u.image } : null); }, [u?.id]);
  return null;
}

export function ProgressoProvider({ children, authOn }: { children: React.ReactNode; authOn: boolean }) {
  const [st, setSt] = useState<Estado>(vazio);
  const [pronto, setPronto] = useState(false);
  const [user, setUser] = useState<Usuario>(null);
  const [sync, setSync] = useState<Ctx['sync']>('off');
  const carregado = useRef(false);
  const timer = useRef<any>(null);

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setSt({ ...vazio(), ...JSON.parse(s) }); } catch (e) { /* sem armazenamento */ }
    setPronto(true);
  }, []);

  // ao entrar: busca o progresso do banco e junta com o do navegador
  useEffect(() => {
    if (!user || !pronto) { carregado.current = false; if (!user) setSync('off'); return; }
    let vivo = true;
    (async () => {
      try {
        const r = await fetch('/api/progresso', { cache: 'no-store' });
        if (!r.ok) throw new Error(String(r.status));
        const j = await r.json();
        if (!vivo) return;
        setSt((s) => mescla(s, { ...vazio(), ...(j.dados || {}) }));
        carregado.current = true;
        setSync('ok');
      } catch (e) { setSync('erro'); }
    })();
    return () => { vivo = false; };
  }, [user?.id, pronto]);

  // salva no navegador sempre; no banco (se logado) com um pequeno atraso
  useEffect(() => {
    if (!pronto) return;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* ok */ }
    if (!user || !carregado.current) return;
    clearTimeout(timer.current);
    setSync('salvando');
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch('/api/progresso', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ dados: st }) });
        setSync(r.ok ? 'ok' : 'erro');
      } catch (e) { setSync('erro'); }
    }, 1500);
  }, [st, pronto, user?.id]);

  const marca = useCallback((id: string, on?: boolean) => setSt((s) => {
    const v = on === undefined ? !s.done[id] : on;
    if (!!s.done[id] === v) return s;
    const done = { ...s.done };
    if (v) done[id] = 1; else delete done[id];
    return { ...s, done };
  }), []);
  const setCode = useCallback((id: string, code: string) => setSt((s) => ({ ...s, code: { ...s.code, [id]: code } })), []);
  const visto = useCallback((h: string, t: string) => setSt((s) => ({ ...s, vistos: { ...s.vistos, [h]: Date.now() }, ultimo: { h, t, em: Date.now() } })), []);
  const entrar = useCallback(() => { getAuth().signIn.social({ provider: 'google', callbackURL: window.location.href }); }, []);
  const sair = useCallback(async () => { await (getAuth() as any).signOut(); setUser(null); }, []);

  return (
    <C.Provider value={{ st, pronto, marca, setCode, visto, set: setSt, user, authOn, entrar, sair, sync }}>
      {authOn && <AuthPonte onUser={setUser} />}
      {children}
    </C.Provider>
  );
}

/** registra a visita a uma página (para “continuar de onde parei” e marcar conceitos vistos) */
export function Visita({ h, t }: { h: string; t: string }) {
  const { visto, pronto } = useProgresso();
  useEffect(() => { if (pronto) visto(h, t); }, [h, pronto]);
  return null;
}

export function CaixaLogin({ compacta = false }: { compacta?: boolean }) {
  const { user, authOn, entrar, sair, sync } = useProgresso();
  if (!authOn) return compacta ? <p className="hint" style={{ margin: 0, fontSize: 12.5 }}>💾 Seu progresso fica salvo neste navegador.</p> : <p className="hint">O login ainda não foi ativado neste site. Seu progresso fica salvo neste navegador.</p>;
  if (!user) return (
    <div>
      <button className="gbtn" onClick={entrar}><span style={{ fontWeight: 900, color: '#4285f4' }}>G</span> Entrar com Google</button>
      <p className="hint" style={{ margin: '6px 0 0', fontSize: 12.5 }}>Opcional: salva seu progresso em qualquer aparelho.</p>
    </div>
  );
  const ini = (user.name || user.email || '?').trim()[0]?.toUpperCase();
  return (
    <div className="user">
      {user.image ? <img src={user.image} alt="" referrerPolicy="no-referrer" /> : <span className="av">{ini}</span>}
      <div className="nm"><b>{user.name || user.email}</b><small>{sync === 'salvando' ? 'salvando…' : sync === 'erro' ? '⚠️ não sincronizou' : '☁️ progresso sincronizado'}</small></div>
      <button className="bt sm" style={{ marginLeft: 'auto' }} onClick={sair} title="Sair">Sair</button>
    </div>
  );
}
