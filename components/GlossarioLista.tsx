'use client';
import Link from 'next/link';
import { useState } from 'react';
import { norm } from '@/lib/util';
import type { GrupoG } from '@/lib/conteudo';

export default function GlossarioLista({ grupos }: { grupos: GrupoG[] }) {
  const [q, setQ] = useState('');
  const v = norm(q.trim());
  const gs = grupos.map((g) => ({ ...g, items: g.items.filter((e) => !v || v.split(/\s+/).every((w) => norm(e.name + ' ' + e.o).includes(w))) })).filter((g) => g.items.length);
  return (
    <>
      <div className="filt"><input className="fin" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar palavras (ex.: vetor, chave, NA)" /></div>
      {!gs.length && <p className="empty">Nada encontrado.</p>}
      {gs.map((g) => (
        <section key={g.title} className="grp" style={{ ['--a' as any]: g.color }}>
          <h2>{g.title}<small>{g.items.length}</small></h2>
          {g.intro && <p className="gi">{g.intro}</p>}
          {g.items.map((e) => (
            <div key={e.slug} id={e.slug} className="card" style={{ padding: '12px 16px', marginBottom: 10, scrollMarginTop: 80 }}>
              <h3 style={{ margin: '0 0 4px', color: 'var(--a)', fontSize: 16 }}>{e.name}</h3>
              <div style={{ color: '#d5dae6' }}>{e.o}</div>
              {e.v.length > 0 && <div className="see" style={{ marginTop: 8 }}>{e.v.map((l, k) => l.h ? <Link key={k} href={l.h} className={l.k === 'c' ? 'cl' : ''}>{l.k === 'c' ? '💡 ' : ''}{l.t}</Link> : <span key={k} className="off">{l.t}</span>)}</div>}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
