import Link from 'next/link';
import { CONCEITOS } from '@/lib/conteudo';
import { VistoTag, ContaVistos } from '@/components/Marcas';

export const metadata = { title: 'Conceitos' };

export default function Conceitos() {
  let n = 0;
  return (
    <div className="content wide">
      <div className="ph"><h1>💡 Conceitos</h1><p>Toda a teoria do curso, do jeito mais visual possível: a ideia em uma frase, uma analogia, um exemplo do dia a dia, uma figura para você mexer, a fórmula explicada peça por peça e um exemplo resolvido.</p></div>
      <div className="chips">{CONCEITOS.map((g) => <a key={g.slug} href={'#' + g.slug} style={{ borderColor: g.color + '66' }}>{g.title.split(' (')[0]}</a>)}</div>
      {CONCEITOS.map((g) => (
        <section key={g.slug} id={g.slug} className="grp" style={{ ['--a' as any]: g.color }}>
          <h2>{g.title}<small><ContaVistos hs={g.items.map((e) => '/conceitos/' + e.slug)} /></small></h2>
          {g.intro && <p className="gi">{g.intro}</p>}
          <div className="grid">
            {g.items.map((e) => { n++; return (
              <Link key={e.slug} href={'/conceitos/' + e.slug} className="cc">
                <VistoTag h={'/conceitos/' + e.slug} />
                <h3><span className="mut" style={{ fontSize: 13, marginRight: 6 }}>{n}.</span>{e.name}</h3>
                <p>{e.o}</p>
                <div className="ft">
                  {e.w && <span className="mini y">🎮 figura interativa</span>}
                  {e.fx && e.fx.length > 0 && <span className="mini p">Σ {e.fx.length} fórmula{e.fx.length > 1 ? 's' : ''}</span>}
                  {e.cot && <span className="mini g">🏠 no dia a dia</span>}
                </div>
              </Link>
            ); })}
          </div>
        </section>
      ))}
    </div>
  );
}
