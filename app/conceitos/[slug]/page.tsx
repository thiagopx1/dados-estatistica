import Link from 'next/link';
import { notFound } from 'next/navigation';
import { todosConceitos } from '@/lib/conteudo';
import Formula from '@/components/Formula';
import Widget from '@/components/Widget';
import { CodeBlock } from '@/components/Codigo';
import { Visita } from '@/components/Progresso';
import { esc } from '@/lib/util';
import { Cena } from '@/components/Cena';

export function generateStaticParams() {
  return todosConceitos().map(({ e }) => ({ slug: e.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const x = todosConceitos().find(({ e }) => e.slug === slug);
  return { title: x?.e.name || 'Conceito', description: x?.e.o };
}

export default async function Conceito({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = todosConceitos();
  const i = all.findIndex(({ e }) => e.slug === slug);
  if (i < 0) notFound();
  const { g, e } = all[i];
  const prev = all[i - 1], next = all[i + 1];
  let n = 0;
  const N = () => <span className="n">{++n}</span>;
  return (
    <div className="content" style={{ ['--a' as any]: g.color }}>
      <Visita h={'/conceitos/' + e.slug} t={'Conceito: ' + e.name} />
      <div className="crumbs"><Link href="/conceitos">Conceitos</Link> › <Link href={'/conceitos#' + g.slug}>{g.title.split(' (')[0]}</Link></div>
      <div className="ph">
        <h1 style={{ color: 'var(--a)' }}>{e.name}</h1>
        <div className="tags"><span className="tag ac">{g.title.split(' (')[0]}</span>{e.f && <span className="tag">📚 {e.f}</span>}</div>
      </div>
      <div className="what">{e.o}</div>
      {e.q && <div className="think">💡 <b>Pense assim:</b> {e.q}</div>}

      {e.cot && (
        <div className="blk"><div className="lb">{N()} No dia a dia</div>{e.cena && <Cena cena={e.cena} />}<div className={'cot' + (e.cena ? ' cot-txt' : '')} dangerouslySetInnerHTML={{ __html: '🏠 ' + esc(e.cot).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') }} /></div>
      )}
      {e.w && (
        <div className="blk"><div className="lb">{N()} Mexa e veja</div><Widget nome={e.w} /></div>
      )}
      {e.fx && e.fx.length > 0 && (
        <div className="blk">
          <div className="lb">{N()} {e.fx.length > 1 ? 'As fórmulas' : 'A fórmula'}, peça por peça <span className="r mut" style={{ fontWeight: 600, fontSize: 12 }}>passe o mouse (ou toque) numa parte para destacá-la</span></div>
          {e.fx.map((f, k) => <Formula key={k} f={f} />)}
        </div>
      )}
      {e.p.length > 0 && (
        <div className="blk"><div className="lb">{N()} As peças</div>
          <table className="pp"><tbody>{e.p.map(([a, b], k) => <tr key={k}><td><code>{a}</code></td><td>{b}</td></tr>)}</tbody></table>
        </div>
      )}
      {e.s && <div className="blk"><div className="lb">{N()} Como calcular, passo a passo</div><pre className="passos">{e.s}</pre></div>}
      {e.x && <div className="blk"><div className="lb">{N()} Exemplo resolvido</div><div className="fxt">{e.x}</div></div>}
      {e.e && <div className="blk"><CodeBlock titulo={`${++n} · No R`} code={e.e} run /></div>}
      {e.r && <div className="blk"><div className="lb">O que aparece no Console</div><pre className="out">{e.r}</pre></div>}
      {e.i && <div className="blk"><div className="lb">{N()} Como interpretar</div><div className="ia">{e.i}</div></div>}
      {e.a.length > 0 && (
        <div className="blk"><div className="lb">⚠️ Cuidados e erros comuns</div><ul className="warn">{e.a.map((x, k) => <li key={k}>{x}</li>)}</ul>
          {e.alinks.length > 0 && <div className="see" style={{ marginTop: 8 }}>{e.alinks.map((l, k) => l.h ? <Link key={k} className="cl" href={l.h}>💡 {l.t}</Link> : null)}</div>}
        </div>
      )}
      {e.v.length > 0 && (
        <div className="blk"><div className="lb">🔗 Veja também</div>
          <div className="see">{e.v.map((l, k) => l.h ? <Link key={k} href={l.h} className={l.k === 'c' ? 'cl' : ''}>{l.k === 'c' ? '💡 ' : ''}{l.t}</Link> : <span key={k} className="off">{l.t}</span>)}</div>
        </div>
      )}
      <div className="navpn">
        {prev ? <Link href={'/conceitos/' + prev.e.slug}><small>← Anterior</small>{prev.e.name}</Link> : <span />}
        {next ? <Link className="nx" href={'/conceitos/' + next.e.slug}><small>Próximo →</small>{next.e.name}</Link> : <span />}
      </div>
    </div>
  );
}
