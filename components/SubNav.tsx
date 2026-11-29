'use client';
// Menu secundário: desdobra ao lado do menu principal e lista os itens da seção atual.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useProgresso } from './Progresso';
import { norm } from '@/lib/util';

export type SubItem = { t: string; h: string; ids?: string[] };
export type SubGrupo = { title: string; color: string; lang?: 'r' | 'sql'; items: SubItem[] };
type Props = { titulo: string; icone: string; inicio: string; grupos: SubGrupo[]; mono?: boolean; marcaVisto?: boolean; ancoras?: boolean };

export default function SubNav({ titulo, icone, inicio, grupos, mono, marcaVisto, ancoras }: Props) {
  const path = usePathname();
  const { st } = useProgresso();
  const [hash, setHash] = useState('');
  const [q, setQ] = useState('');
  const [aberto, setAberto] = useState(false);
  const temLang = grupos.some((g) => g.lang);
  const atual = useMemo(() => grupos.flatMap((g) => g.items.map((i) => ({ g, i }))).find(({ i }) => i.h === path || (ancoras && i.h === path + hash)), [grupos, path, hash, ancoras]);
  const [lang, setLang] = useState<'r' | 'sql'>('r');
  const [fechados, setFechados] = useState<Record<string, boolean>>({});
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = () => setHash(window.location.hash);
    h();
    window.addEventListener('hashchange', h);
    const l = (e: Event) => setLang((e as CustomEvent).detail);
    window.addEventListener('troca-lang', l);
    return () => { window.removeEventListener('hashchange', h); window.removeEventListener('troca-lang', l); };
  }, []);
  useEffect(() => {
    setAberto(false);
    if (atual?.g.lang) setLang(atual.g.lang);
    else if (temLang) { const p = new URLSearchParams(window.location.search).get('lang'); if (p === 'r' || p === 'sql') setLang(p); }
  }, [path, atual?.g.lang]);
  // rola o menu até o item atual (sem mexer na página)
  useEffect(() => {
    const c = caixa.current; if (!c) return;
    const el = c.querySelector('a.on') as HTMLElement | null;
    if (el) c.scrollTop = Math.max(0, el.offsetTop - c.clientHeight / 2);
  }, [path, hash, lang]);

  const v = norm(q.trim());
  const gs = grupos.filter((g) => !temLang || g.lang === lang)
    .map((g) => ({ ...g, items: v ? g.items.filter((i) => norm(i.t).includes(v)) : g.items }))
    .filter((g) => g.items.length);
  const total = gs.reduce((s, g) => s + g.items.length, 0);

  return (
    <>
      <button className="subbtn" onClick={() => setAberto(true)} aria-label={'Itens de ' + titulo}>📑 <span>{titulo}</span></button>
      <div className={'subveil' + (aberto ? ' open' : '')} onClick={() => setAberto(false)} />
      <aside className={'subnav' + (aberto ? ' open' : '')}>
        <div className="subhd">
          <Link href={inicio} className={'subtit' + (path === inicio ? ' on' : '')}>{icone} {titulo}</Link>
          <button className="subx" onClick={() => setAberto(false)} aria-label="Fechar">×</button>
        </div>
        {temLang && (
          <div className="seg subseg">
            <button className={lang === 'r' ? 'on' : ''} onClick={() => setLang('r')}>R</button>
            <button className={'sql' + (lang === 'sql' ? ' on' : '')} onClick={() => setLang('sql')}>SQL</button>
          </div>
        )}
        <input className="subq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar nesta seção…" />
        <div className="sublist" ref={caixa}>
          {!total && <p className="hint" style={{ padding: '8px 10px' }}>Nada encontrado.</p>}
          {gs.map((g) => {
            const temAtual = g.items.some((i) => i === atual?.i);
            const fechado = !v && (fechados[g.title] ?? (total > 70 && !temAtual));
            const feitos = g.items.flatMap((i) => i.ids || []);
            return (
              <div key={g.title} className="subg" style={{ ['--a' as any]: g.color }}>
                <button className="subgt" onClick={() => setFechados((f) => ({ ...f, [g.title]: !fechado }))}>
                  <span className="car">{fechado ? '▸' : '▾'}</span><span className="gt">{g.title.split(' (')[0]}</span>
                  <span className="gc">{feitos.length ? `${feitos.filter((i) => st.done[i]).length}/${feitos.length}` : g.items.length}</span>
                </button>
                {!fechado && (
                  <ul>
                    {g.items.map((i) => {
                      const on = i === atual?.i;
                      const visto = marcaVisto && st.vistos[i.h];
                      return (
                        <li key={i.h}>
                          <Link href={i.h} className={(on ? 'on ' : '') + (mono ? 'mono' : '')} onClick={() => { if (ancoras) setHash('#' + i.h.split('#')[1]); setAberto(false); }}>
                            <span className="it">{i.t}</span>
                            {i.ids ? <span className="dots">{i.ids.map((x) => <i key={x} className={st.done[x] ? 'd' : ''}>{st.done[x] ? '●' : '○'}</i>)}</span>
                              : visto ? <span className="vs">✓</span> : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
}
