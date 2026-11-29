import Link from 'next/link';
import { notFound } from 'next/navigation';
import { COMANDOS, EXERCICIOS, pkgLabel, wrapSQL } from '@/lib/conteudo';
import { CodeBlock } from '@/components/Codigo';
import { ListaEx, Motor } from '@/components/Exercicios';
import { Visita } from '@/components/Progresso';

const achar = (lang: string, slug: string) => {
  const gs = COMANDOS.filter((g) => g.lang === lang);
  const all = gs.flatMap((g) => g.items.map((e) => ({ g, e })));
  const i = all.findIndex(({ e }) => e.slug === slug);
  return { all, i };
};
export function generateStaticParams() {
  return COMANDOS.flatMap((g) => g.items.map((e) => ({ lang: e.lang, slug: e.slug })));
}
export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const { all, i } = achar(lang, slug);
  return { title: all[i]?.e.name || 'Comando', description: all[i]?.e.o };
}

export default async function Comando({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const { all, i } = achar(lang, slug);
  if (i < 0) notFound();
  const { g, e } = all[i];
  const prev = all[i - 1], next = all[i + 1];
  const sql = e.lang === 'sql';
  const ex = EXERCICIOS.groups.flatMap((x) => x.cmds).find((c) => c.ref === `${lang}/${slug}`);
  let n = 0;
  return (
    <div className="content" style={{ ['--a' as any]: g.color }}>
      <Visita h={`/comandos/${lang}/${slug}`} t={'Comando: ' + e.name} />
      <div className="crumbs"><Link href={'/comandos?lang=' + lang}>Comandos {sql ? 'SQL' : 'R'}</Link> › <Link href={`/comandos?lang=${lang}#${g.slug}`}>{g.title}</Link></div>
      <div className="ph">
        <h1 className="mono">{e.name}</h1>
        <div className="tags"><span className="tag ac">{g.title}</span><span className="tag pkg">{pkgLabel(e.k)}</span>{e.f && <span className="tag">📚 {e.f}</span>}{ex && <a className="tag" style={{ color: 'var(--g)', borderColor: '#2f5a2f' }} href="#pratique">🏋️ {ex.ex.length} exercícios</a>}</div>
      </div>
      <div className="what">{e.o}</div>
      {e.q && <div className="think">💡 {e.q}</div>}
      {e.s && <div className="blk"><CodeBlock titulo={`${++n} · Como se escreve (o "molde")`} code={e.s} sql={sql} /></div>}
      {e.p.length > 0 && (
        <div className="blk"><div className="lb"><span className="n">{++n}</span> Peça por peça</div>
          <table className="pp"><tbody>{e.p.map(([a, b], k) => <tr key={k}><td><code>{a}</code></td><td>{b}</td></tr>)}</tbody></table>
        </div>
      )}
      {e.e && <div className="blk"><CodeBlock titulo={`${++n} · Exemplo para copiar e testar`} code={e.e} sql={sql} run={!sql && e.k !== 'RStudio' && e.k !== 'Markdown'} saidaEsperada={e.r} /></div>}
      {e.e && e.k === 'SQL' && !/dbGetQuery|dbExecute/.test(e.e) && <div className="blk"><CodeBlock titulo="Como rodar esse SQL dentro do R" code={wrapSQL(e.e)} /></div>}
      {e.r && <div className="blk"><div className="lb"><span className="n">{++n}</span> O que aparece no Console</div><pre className="out">{e.r}</pre></div>}
      {e.a.length > 0 && <div className="blk"><div className="lb">⚠️ Atenção, erros comuns e dicas</div><ul className="warn">{e.a.map((x, k) => <li key={k}>{x}</li>)}</ul></div>}
      {e.v.length > 0 && (
        <div className="blk"><div className="lb">🔗 Veja também</div>
          <div className="see">{e.v.map((l, k) => l.h ? <Link key={k} href={l.h} className={l.k === 'c' ? 'cl' : ''}>{l.k === 'c' ? '💡 ' : ''}{l.t}</Link> : <span key={k} className="off">{l.t}</span>)}</div>
        </div>
      )}
      {ex && (
        <div className="blk" id="pratique" style={{ scrollMarginTop: 80 }}>
          <div className="lb" style={{ color: 'var(--g)' }}>🏋️ Pratique este comando <span className="r"><Motor /><Link className="bt sm" href={`/exercicios/${lang}/${slug}`}>Abrir no modo exercícios →</Link></span></div>
          <ListaEx exs={ex.ex} nome={ex.name} lang={e.lang} schema={sql ? EXERCICIOS.schema : ''} intro />
        </div>
      )}
      <div className="navpn">
        {prev ? <Link href={`/comandos/${lang}/${prev.e.slug}`}><small>← Anterior</small><code>{prev.e.name}</code></Link> : <span />}
        {next ? <Link className="nx" href={`/comandos/${lang}/${next.e.slug}`}><small>Próximo →</small><code>{next.e.name}</code></Link> : <span />}
      </div>
    </div>
  );
}
