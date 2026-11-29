'use client';
// Animações didáticas: "Cena" (objetos que se movem, passo a passo) e "Historinha" (quadros que aparecem em sequência).
import { useEffect, useRef, useState } from 'react';

export type ObjCena = { id: string; k: 'g' | 'txt' | 'bar' | 'box'; g?: string; sz?: number; c?: string; w?: number; h?: number };
export type Estado = { x: number; y: number; s?: number; o?: number; l?: string; h?: number; w?: number; c?: string; r?: number; a?: string };
export type CenaT = { t?: string; objs: ObjCena[]; frames: { cap: string; st: Record<string, Estado> }[] };
export type Quadro = { e: string; t: string };

function useVisivel(ref: React.RefObject<HTMLElement | null>) {
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVis(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return vis;
}
const calmo = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function Cena({ cena }: { cena: CenaT }) {
  const box = useRef<HTMLDivElement>(null);
  const vis = useVisivel(box);
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(true);
  const n = cena.frames.length;
  useEffect(() => { if (calmo()) setPlay(false); }, []);
  useEffect(() => {
    if (!play || !vis) return;
    const cap = cena.frames[k].cap || '';
    const ms = k === n - 1 ? 4200 + cap.length * 30 : Math.max(2600, 1600 + cap.length * 38);
    const t = setTimeout(() => setK((x) => (x + 1) % n), ms);
    return () => clearTimeout(t);
  }, [k, play, vis, n]);
  const fr = cena.frames[k];
  const ir = (x: number) => { setPlay(false); setK((x + n) % n); };
  return (
    <div className="cena" ref={box}>
      {cena.t && <div className="cena-t">🎬 {cena.t}</div>}
      <div className="palco" aria-hidden="true">
        {cena.objs.map((o) => {
          const s = fr.st[o.id];
          if (!s) return <div key={o.id} className={'ob ob-' + o.k} style={{ opacity: 0 }} />;
          const op = s.o ?? 1;
          if (o.k === 'bar') {
            return (
              <div key={o.id} className="ob ob-bar" style={{ left: s.x + '%', bottom: 100 - s.y + '%', width: (s.w ?? o.w ?? 6) + '%', height: (s.h ?? 0) + '%', background: s.c ?? o.c, opacity: op }}>
                {s.l && <span className="lbl top">{s.l}</span>}
              </div>
            );
          }
          if (o.k === 'box') {
            return (
              <div key={o.id} className="ob ob-box" style={{ left: s.x + '%', top: s.y + '%', width: (s.w ?? o.w ?? 20) + '%', height: (s.h ?? o.h ?? 20) + '%', borderColor: s.c ?? o.c, background: (s.c ?? o.c) + '22', opacity: op, transform: `translate(-50%,-50%) rotate(${s.r ?? 0}deg)` }}>
                {s.l && <span className="lbl in">{s.l}</span>}
              </div>
            );
          }
          return (
            <div key={o.id} className={'ob ob-' + o.k} style={{ left: s.x + '%', top: s.y + '%', opacity: op, transform: `translate(-50%,-50%) scale(${s.s ?? 1}) rotate(${s.r ?? 0}deg)`, color: s.c ?? o.c, ['--sz' as any]: o.sz ?? (o.k === 'txt' ? 3.2 : 6) }}>
              <span className={'gl' + (s.a ? ' an-' + s.a : '')}>{o.g}</span>
              {s.l && <span className="lbl">{s.l}</span>}
            </div>
          );
        })}
      </div>
      <div className="cena-cap">
        <span className="cena-n">{k + 1}/{n}</span>
        <span className="cena-txt" key={k}>{fr.cap}</span>
      </div>
      <div className="cena-ctl">
        <button onClick={() => ir(0)} title="Recomeçar">⏮</button>
        <button onClick={() => ir(k - 1)} title="Passo anterior">◀</button>
        <button className="pp" onClick={() => setPlay(!play)} title={play ? 'Pausar' : 'Tocar'}>{play ? '⏸ Pausar' : '▶ Tocar'}</button>
        <button onClick={() => ir(k + 1)} title="Próximo passo">▶</button>
        <span className="cena-dots">{cena.frames.map((_, i) => <i key={i} className={i === k ? 'on' : i < k ? 'ok' : ''} onClick={() => ir(i)} />)}</span>
      </div>
    </div>
  );
}

export function Historinha({ q, titulo }: { q: Quadro[]; titulo?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const vis = useVisivel(box);
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(true);
  useEffect(() => { if (calmo()) { setPlay(false); setK(q.length); } }, []);
  useEffect(() => {
    if (!play || !vis) return;
    const t = setTimeout(() => setK((x) => (x >= q.length ? 0 : x + 1)), k >= q.length ? 4200 : k === 0 ? 700 : 1700);
    return () => clearTimeout(t);
  }, [k, play, vis, q.length]);
  return (
    <div className="hist" ref={box}>
      {titulo && <div className="hist-t">{titulo}</div>}
      <div className="hist-q">
        {q.map((f, i) => (
          <div key={i} className={'qd' + (i < k ? ' on' : '')}>
            {i > 0 && <span className="seta">➜</span>}
            <div className="qb"><div className="qe">{f.e}</div>{f.t && <div className="qt">{f.t}</div>}</div>
          </div>
        ))}
      </div>
      <button className="hist-pp" onClick={() => { if (!play) { setPlay(true); setK(0); } else setPlay(false); }} title={play ? 'Pausar' : 'Ver de novo'}>{play ? '⏸' : '↻'}</button>
    </div>
  );
}
