import Link from 'next/link';
import { notFound } from 'next/navigation';
import { todosProblemas, wrapSQL } from '@/lib/conteudo';
import { CodeBlock } from '@/components/Codigo';
import { Visita } from '@/components/Progresso';

export function generateStaticParams() {
  return todosProblemas().map(({ e }) => ({ slug: e.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const x = todosProblemas().find(({ e }) => e.slug === slug);
  return { title: x?.e.name || 'Problema' };
}

export default async function Problema({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const all = todosProblemas();
  const i = all.findIndex(({ e }) => e.slug === slug);
  if (i < 0) notFound();
  const { g, e } = all[i];
  const mesmo = all.filter((x) => x.e.lang === e.lang);
  const j = mesmo.findIndex((x) => x.e.slug === slug);
  const prev = mesmo[j - 1], next = mesmo[j + 1];
  const sql = e.lang === 'sql';
  return (
    <div className="content" style={{ ['--a' as any]: g.color }}>
      <Visita h={'/problemas/' + e.slug} t={'Como fazer: ' + e.name} />
      <div className="crumbs"><Link href={'/problemas?lang=' + e.lang}>Como fazer… ({sql ? 'SQL' : 'R'})</Link> › <Link href={`/problemas?lang=${e.lang}#${g.slug}`}>{g.title}</Link></div>
      <div className="ph"><h1 style={{ fontSize: 24 }}>{e.name}</h1><div className="tags"><span className="tag ac">{g.title}</span>{e.f && <span className="tag">📚 {e.f}</span>}</div></div>
      {e.o && <div className="think">🎯 <b>Raciocínio:</b> {e.o}</div>}
      {e.c.length > 0 && <div className="blk"><div className="lb">Comandos usados (clique para ver no dicionário)</div><div className="see">{e.c.map((l, k) => l.h ? <Link key={k} href={l.h}>{l.t}</Link> : <span key={k} className="off">{l.t}</span>)}</div></div>}
      <div className="blk"><CodeBlock titulo="Solução completa" code={e.e || ''} sql={sql} run={!sql} saidaEsperada={e.r} /></div>
      {sql && e.e && !/dbGetQuery|dbExecute/.test(e.e) && <div className="blk"><CodeBlock titulo="Como rodar no R" code={wrapSQL(e.e)} /></div>}
      {e.r && <div className="blk"><div className="lb">Resultado esperado</div><pre className="out">{e.r}</pre></div>}
      {e.p.length > 0 && <div className="blk"><div className="lb">Como funciona, linha a linha</div><table className="pp"><tbody>{e.p.map(([a, b], k) => <tr key={k}><td><code>{a}</code></td><td>{b}</td></tr>)}</tbody></table></div>}
      {e.a.length > 0 && <div className="blk"><div className="lb">Dica</div>{e.a.map((x, k) => <div key={k} className="think" style={{ margin: '6px 0', borderColor: 'var(--y)', background: '#2a2113', color: '#ffe9b8' }}>{x}</div>)}</div>}
      <div className="navpn">
        {prev ? <Link href={'/problemas/' + prev.e.slug}><small>← Anterior</small>{prev.e.name}</Link> : <span />}
        {next ? <Link className="nx" href={'/problemas/' + next.e.slug}><small>Próximo →</small>{next.e.name}</Link> : <span />}
      </div>
    </div>
  );
}
