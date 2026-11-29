'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CaixaLogin } from './Progresso';
import { norm } from '@/lib/util';

type Item = { h: string; ic: string; t: string; tx?: boolean; ct?: number };
export type Contagens = Record<string, number>;

function menu(ct: Contagens): { sec: string; itens: Item[] }[] {
  return [
    { sec: '', itens: [{ h: '/', ic: '🏠', t: 'Início' }, { h: '/guia', ic: '🧭', t: 'Guia rápido' }] },
    { sec: 'Estatística', itens: [
      { h: '/conceitos', ic: '💡', t: 'Conceitos', ct: ct.conceitos },
      { h: '/formulas', ic: 'Σ', t: 'Fórmulas', tx: true, ct: ct.formulas },
      { h: '/simbolos', ic: 'α', t: 'Letras e símbolos', tx: true, ct: ct.simbolos },
    ] },
    { sec: 'R e SQL', itens: [
      { h: '/comandos', ic: '📘', t: 'Comandos', ct: ct.comandos },
      { h: '/problemas', ic: '🧩', t: 'Como fazer…', ct: ct.problemas },
      { h: '/glossario', ic: '📖', t: 'Glossário', ct: ct.glossario },
    ] },
    { sec: 'Praticar', itens: [
      { h: '/exercicios', ic: '🏋️', t: 'Exercícios', ct: ct.exercicios },
      { h: '/desafios', ic: '🏆', t: 'Desafios', ct: ct.desafios },
      { h: '/progresso', ic: '📈', t: 'Meu progresso' },
    ] },
  ];
}

type Res = { t: string; d: string; h: string; k: string; c: string; s: string };
let INDICE: Res[] | null = null;

function Busca({ aberto, fechar }: { aberto: boolean; fechar: () => void }) {
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState<Res[] | null>(INDICE);
  const [sel, setSel] = useState(0);
  const inp = useRef<HTMLInputElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (!aberto) return;
    setTimeout(() => inp.current?.focus(), 20);
    if (!INDICE) fetch('/busca.json').then((r) => r.json()).then((j) => { INDICE = j; setIdx(j); }).catch(() => setIdx([]));
  }, [aberto]);
  const res = useMemo(() => {
    const v = norm(q.trim());
    if (!idx || !v) return [];
    const ws = v.split(/\s+/);
    const out: [number, Res][] = [];
    for (const r of idx) {
      const t = norm(r.t);
      if (!ws.every((w) => t.includes(w) || r.s.includes(w))) continue;
      let sc = 0;
      if (t === v) sc += 100; else if (t.startsWith(v)) sc += 60; else if (ws.every((w) => t.includes(w))) sc += 30;
      if (r.k === 'Conceito') sc += 6; else if (r.k === 'Símbolo') sc += 5; else if (r.k.startsWith('Comando')) sc += 4;
      out.push([sc, r]);
    }
    return out.sort((a, b) => b[0] - a[0]).slice(0, 40).map((x) => x[1]);
  }, [q, idx]);
  useEffect(() => setSel(0), [q]);
  if (!aberto) return null;
  const ir = (r: Res) => { fechar(); setQ(''); router.push(r.h); };
  return (
    <div className="sm-veil" onMouseDown={(e) => { if (e.target === e.currentTarget) fechar(); }}>
      <div className="sm" role="dialog" aria-label="Buscar">
        <input ref={inp} autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar conceitos, fórmulas, símbolos, comandos…  (ex.: desvio, sigma, juntar tabelas)"
          onKeyDown={(e) => {
            if (e.key === 'Escape') fechar();
            else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, res.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
            else if (e.key === 'Enter' && res[sel]) ir(res[sel]);
          }} />
        <div className="res">
          {!q.trim() && <p className="hint" style={{ padding: '10px 12px', margin: 0 }}>A busca ignora acentos e procura em nomes, explicações e exemplos. Experimente: <i>media</i>, <i>mi</i>, <i>valor-p</i>, <i>na.rm</i>, <i>join</i>.</p>}
          {q.trim() && idx && !res.length && <p className="empty">Nada encontrado para “{q}”.</p>}
          {!idx && q.trim() && <p className="hint" style={{ padding: 12 }}>Carregando…</p>}
          {res.map((r, i) => (
            <a key={r.h + i} href={r.h} className={'it' + (i === sel ? ' on' : '')} style={{ ['--ic' as any]: r.c }} onMouseEnter={() => setSel(i)} onClick={(e) => { e.preventDefault(); ir(r); }}>
              <span className="k">{r.k}</span>
              <span><b>{r.t}</b><span className="d">{r.d}</span></span>
            </a>
          ))}
        </div>
        <div className="foot"><span className="kbd">↑</span> <span className="kbd">↓</span> navegar · <span className="kbd">Enter</span> abrir · <span className="kbd">Esc</span> fechar</div>
      </div>
    </div>
  );
}

export default function Shell({ children, ct }: { children: React.ReactNode; ct: Contagens }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [busca, setBusca] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setBusca(true); }
      else if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') { e.preventDefault(); setBusca(true); }
    };
    window.addEventListener('keydown', f);
    const g = () => setBusca(true);
    window.addEventListener('abrir-busca', g);
    return () => { window.removeEventListener('keydown', f); window.removeEventListener('abrir-busca', g); };
  }, []);
  const ativo = (h: string) => (h === '/' ? path === '/' : path === h || path.startsWith(h + '/'));
  return (
    <div className="app">
      <aside className={'side' + (open ? ' open' : '')}>
        <Link href="/" className="brand"><span className="lg">📊</span><span><b>Dados &amp; Estatística</b><small>Pós em Análise de Dados · UFG</small></span></Link>
        <nav className="nav">
          {menu(ct).map((s, i) => (
            <div key={i}>
              {s.sec && <div className="sec">{s.sec}</div>}
              {s.itens.map((it) => (
                <Link key={it.h} href={it.h} className={ativo(it.h) ? 'on' : ''}>
                  <span className={'ic' + (it.tx ? ' tx' : '')}>{it.ic}</span>{it.t}{it.ct ? <span className="ct">{it.ct}</span> : null}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidefoot"><CaixaLogin compacta /></div>
      </aside>
      <div className={'veil' + (open ? ' open' : '')} onClick={() => setOpen(false)} />
      <div className="main">
        <div className="topbar">
          <button className="menu-bt" onClick={() => setOpen(true)} aria-label="Abrir menu">☰</button>
          <button className="sbtn" onClick={() => setBusca(true)}>🔍 <span>Buscar em tudo…</span><span className="kbd">Ctrl K</span></button>
        </div>
        {children}
      </div>
      <Busca aberto={busca} fechar={() => setBusca(false)} />
    </div>
  );
}
