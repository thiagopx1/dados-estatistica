'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useProgresso } from './Progresso';

export type CmdIdx = { name: string; o: string; h: string; ids: string[] };
export type GrpIdx = { title: string; color: string; lang: 'r' | 'sql'; cmds: CmdIdx[] };

export default function ExIndice({ grupos }: { grupos: GrpIdx[] }) {
  const { st } = useProgresso();
  const [lang, setLang] = useState<'r' | 'sql'>('r');
  useEffect(() => { const p = new URLSearchParams(location.search).get('lang'); if (p === 'r' || p === 'sql') setLang(p); }, []);
  const troca = (l: 'r' | 'sql') => { setLang(l); const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u); window.dispatchEvent(new CustomEvent('troca-lang', { detail: l })); };
  const conta = (ids: string[]) => ids.filter((i) => st.done[i]).length;
  const gs = grupos.filter((g) => g.lang === lang);
  const tot = gs.flatMap((g) => g.cmds.flatMap((c) => c.ids));
  return (
    <>
      <div className="filt">
        <div className="seg"><button className={lang === 'r' ? 'on' : ''} onClick={() => troca('r')}>R</button><button className={'sql' + (lang === 'sql' ? ' on' : '')} onClick={() => troca('sql')}>SQL</button></div>
        <span className="hint"><b style={{ color: 'var(--g)' }}>{conta(tot)}</b>/{tot.length} exercícios de {lang === 'r' ? 'R' : 'SQL'} feitos</span>
      </div>
      <div className="chips">{gs.map((g, i) => <a key={i} href={'#g' + i} style={{ borderColor: g.color + '66' }}>{g.title}</a>)}</div>
      {gs.map((g, i) => {
        const ids = g.cmds.flatMap((c) => c.ids);
        return (
          <section key={i} id={'g' + i} className="grp" style={{ ['--a' as any]: g.color }}>
            <h2>{g.title}<small>{conta(ids)}/{ids.length}</small></h2>
            <div className="grid">
              {g.cmds.map((c) => {
                const n = conta(c.ids);
                return (
                  <Link key={c.h} href={c.h} className="cc" style={n === c.ids.length ? { borderColor: '#2f5a2f' } : undefined}>
                    <h3 style={{ fontFamily: 'Consolas,Menlo,monospace', fontSize: 15 }}>{c.name}</h3>
                    <p>{c.o}</p>
                    <div className="ft" style={{ alignItems: 'center' }}>
                      <span className="dots" style={{ marginLeft: 0 }}>{c.ids.map((id) => <i key={id} className={st.done[id] ? 'd' : ''}>{st.done[id] ? '●' : '○'}</i>)}</span>
                      <span className="mini" style={{ marginLeft: 'auto' }}>{n}/{c.ids.length}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}

export function ExSide({ grupos, atual }: { grupos: GrpIdx[]; atual: string }) {
  const { st } = useProgresso();
  return (
    <aside className="exside">
      {grupos.map((g, i) => {
        const ids = g.cmds.flatMap((c) => c.ids);
        const aberto = g.cmds.some((c) => c.h === atual);
        return (
          <details key={i} className="sg" open={aberto} style={{ ['--a' as any]: g.color }}>
            <summary style={{ listStyle: 'none', color: 'var(--a)', fontWeight: 800, fontSize: 12, textTransform: 'uppercase', letterSpacing: '.5px', padding: '7px 4px', display: 'flex', gap: 6 }}>{g.title}<span style={{ marginLeft: 'auto', color: 'var(--m)', fontWeight: 600, textTransform: 'none' }}>{ids.filter((x) => st.done[x]).length}/{ids.length}</span></summary>
            <ul>{g.cmds.map((c) => (
              <li key={c.h}><Link href={c.h} className={c.h === atual ? 'on' : ''}><span>{c.name}</span><span className="dots">{c.ids.map((id) => <i key={id} className={st.done[id] ? 'd' : ''}>{st.done[id] ? '●' : '○'}</i>)}</span></Link></li>
            ))}</ul>
          </details>
        );
      })}
    </aside>
  );
}
