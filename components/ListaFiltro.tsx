'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { norm } from '@/lib/util';

export type ItemL = { n: string; o: string; s?: string; h: string; k?: string; nex?: number; busca: string };
export type GrupoL = { title: string; slug: string; color: string; intro: string; lang: 'r' | 'sql'; items: ItemL[] };

export default function ListaFiltro({ grupos, tipo }: { grupos: GrupoL[]; tipo: 'cmd' | 'prob' }) {
  const [lang, setLang] = useState<'r' | 'sql'>('r');
  const [q, setQ] = useState('');
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('lang');
    if (p === 'sql' || p === 'r') setLang(p);
  }, []);
  const troca = (l: 'r' | 'sql') => { setLang(l); const u = new URL(window.location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u); window.dispatchEvent(new CustomEvent('troca-lang', { detail: l })); };
  const v = norm(q.trim());
  const gs = useMemo(() => grupos.filter((g) => g.lang === lang).map((g) => ({ ...g, items: g.items.filter((e) => !v || v.split(/\s+/).every((w) => e.busca.includes(w))) })).filter((g) => g.items.length), [grupos, lang, v]);
  return (
    <>
      <div className="filt">
        <div className="seg"><button className={lang === 'r' ? 'on' : ''} onClick={() => troca('r')}>R</button><button className={'sql' + (lang === 'sql' ? ' on' : '')} onClick={() => troca('sql')}>SQL</button></div>
        <input className="fin" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tipo === 'cmd' ? 'Filtrar comandos (ex.: media, juntar, texto)' : 'Filtrar problemas'} />
        <span className="hint">{gs.reduce((s, g) => s + g.items.length, 0)} itens</span>
      </div>
      {!v && <div className="chips">{gs.map((g) => <a key={g.slug} href={'#' + g.slug} style={{ borderColor: g.color + '66' }}>{g.title}</a>)}</div>}
      {!gs.length && <p className="empty">Nada encontrado. Tente outra palavra.</p>}
      {gs.map((g) => (
        <section key={g.slug} id={g.slug} className="grp" style={{ ['--a' as any]: g.color }}>
          <h2>{g.title}<small>{g.items.length}</small></h2>
          {g.intro && !v && <p className="gi">{g.intro}</p>}
          {g.items.map((e) => tipo === 'cmd' ? (
            <Link key={e.h} href={e.h} className="row">
              <span className="nm">{e.n}</span>
              <span className="ds">{e.o}</span>
              <span>{e.s ? <code>{e.s.split('\n')[0]}</code> : null}</span>
              <span className="ft" style={{ display: 'flex', gap: 6 }}>{e.k && e.k !== 'base' && e.k !== 'SQL' && <span className="mini y">📦 {e.k}</span>}{e.nex ? <span className="mini g">🏋️ {e.nex}</span> : null}</span>
            </Link>
          ) : (
            <Link key={e.h} href={e.h} className="row pr">
              <span style={{ fontWeight: 700 }}>{e.n}</span>
              <span className="ds">{e.o}</span>
              <span className="mut" style={{ fontSize: 13 }}>Ver solução →</span>
            </Link>
          ))}
        </section>
      ))}
    </>
  );
}
