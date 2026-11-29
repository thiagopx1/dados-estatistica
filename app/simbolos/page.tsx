import Link from 'next/link';
import { SIMBOLOS } from '@/lib/conteudo';
import { Tex } from '@/components/Formula';
import { Historinha } from '@/components/Cena';
import { norm } from '@/lib/util';

export const metadata = { title: 'Letras e símbolos', description: 'O que significa cada letra grega e símbolo da estatística: μ, σ, α, β, Δ, Σ, x̄, p̂ e outros.' };
const ancora = (s: string) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function Simbolos() {
  return (
    <div className="content wide">
      <div className="ph"><h1>α Letras e símbolos</h1><p>A estatística usa letras gregas e sinais como abreviações. Aqui está cada um: como se lê, o que representa, um exemplo do dia a dia e onde ele aparece no curso.</p></div>
      <div className="intro">🧠 <b>Regra de ouro:</b> letra <b>grega</b> (μ, σ, π…) costuma ser um número da <b>população</b>, que quase nunca conhecemos. Letra <b>latina</b> (x̄, s, p̂…) é o número calculado na <b>amostra</b>, que usamos para estimar a grega. O “chapéu” (^) quer dizer “estimativa de”.</div>
      <div className="chips">{SIMBOLOS.map((g) => <a key={g.title} href={'#' + ancora(g.title)}>{g.title}</a>)}</div>
      {SIMBOLOS.map((g) => (
        <section key={g.title} id={ancora(g.title)} className="grp" style={{ ['--a' as any]: 'var(--y)' }}>
          <h2>{g.title}</h2>
          {g.intro && <p className="gi">{g.intro}</p>}
          <div className="sgrid">
            {g.items.map((s) => (
              <div key={s.nome} className="sc" id={ancora(s.nome)}>
                <div className="top"><span className="big"><Tex t={s.tex} /></span><div><h3>{s.nome}</h3>{s.ler && <span className="ler">lê-se “{s.ler}”</span>}</div></div>
                <p>{s.s}</p>
                {s.pic.length > 0 && <Historinha q={s.pic} />}
                {s.x && <div className="ex">🏠 <b>Exemplo:</b> {s.x}</div>}
                {s.r && <div className="rr">💻 No R: {s.r.split(/\s+·\s+/).map((it, k) => { const m = it.match(/^(.+?\))\s+((?:calcula|dá|=)\s.+)$/); return <span key={k}>{k > 0 && ' · '}{m ? <><code>{m[1]}</code> {m[2]}</> : <code>{it}</code>}</span>; })}</div>}
                {s.c.length > 0 && <div className="see" style={{ marginTop: 8 }}>{s.c.map((l) => <Link key={l.h} className="cl" href={l.h}>💡 {l.t}</Link>)}</div>}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
