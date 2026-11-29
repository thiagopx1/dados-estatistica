// Fórmula em LaTeX com as partes coloridas e explicadas uma a uma (renderizada no servidor).
import katex from 'katex';
import type { Formula as F } from '@/lib/conteudo';
import { Historinha } from './Cena';

const opts = (display: boolean) => ({ displayMode: display, throwOnError: false, strict: false as const, output: 'html' as const, trust: (c: any) => c.command === '\\htmlClass' });
export function tex(t: string, display = false) {
  return katex.renderToString(t, opts(display));
}
export function marcar(t: string) {
  return t.replace(/\[\[(\d+)\|/g, (_, k) => `\\htmlClass{fp p${k}}{`).replace(/\]\]/g, '}');
}
export function Tex({ t, display = false }: { t: string; display?: boolean }) {
  return <span dangerouslySetInnerHTML={{ __html: tex(t, display) }} />;
}

export default function Formula({ f, id }: { f: F; id?: string }) {
  return (
    <div className="fbox" id={id}>
      {f.t && <h4>{f.t}</h4>}
      <div className="ftex" dangerouslySetInnerHTML={{ __html: tex(marcar(f.tex), true) }} />
      {f.pic && f.pic.length > 0 && <Historinha q={f.pic} titulo="🎨 A fórmula em desenhos" />}
      {f.parts.length > 0 && (
        <div className="fparts">
          {f.parts.map((p) => (
            <div key={p.k} className={'fpart fp p' + p.k}>
              <span className="sy" dangerouslySetInnerHTML={{ __html: tex(p.sym) }} />
              <span className="tx">
                {p.ler && <span className="ler">lê-se “{p.ler}”</span>}
                <span className="sig">{p.sig}</span>
                {p.ex && <span className="ex">No exemplo: {p.ex}</span>}
              </span>
            </div>
          ))}
        </div>
      )}
      {f.nota && <p className="nota">💬 {f.nota}</p>}
    </div>
  );
}
