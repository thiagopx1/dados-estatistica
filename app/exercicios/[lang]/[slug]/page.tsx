import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EXERCICIOS, todosCmdEx } from '@/lib/conteudo';
import { ExSide } from '@/components/ExIndice';
import { indiceEx } from '@/lib/exindice';
import { ListaEx, Motor } from '@/components/Exercicios';
import { Visita } from '@/components/Progresso';

export function generateStaticParams() {
  return todosCmdEx().map(({ g, c }) => ({ lang: g.lang, slug: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const x = todosCmdEx(lang as any).find(({ c }) => c.slug === slug);
  return { title: x ? 'Exercícios: ' + x.c.name : 'Exercícios' };
}

export default async function Pratica({ params }: { params: Promise<{ lang: 'r' | 'sql'; slug: string }> }) {
  const { lang, slug } = await params;
  const list = todosCmdEx(lang);
  const i = list.findIndex(({ c }) => c.slug === slug);
  if (i < 0) notFound();
  const { g, c } = list[i];
  const prev = list[i - 1], next = list[i + 1];
  const h = `/exercicios/${lang}/${slug}`;
  return (
    <div className="content wide">
      <Visita h={h} t={'Exercícios: ' + c.name} />
      <div className="crumbs"><Link href={'/exercicios?lang=' + lang}>Exercícios {lang === 'r' ? 'R' : 'SQL'}</Link> › <span>{g.title}</span><span style={{ marginLeft: 'auto' }}><Motor /></span></div>
      <div className="ex-layout">
        <ExSide grupos={indiceEx().filter((x) => x.lang === lang)} atual={h} />
        <section>
          <div className="cmdh" style={{ ['--a' as any]: g.color }}>
            <div className="grp">{g.title} · {lang === 'r' ? 'R' : 'SQL'}</div>
            <h2>{c.name}</h2>
            <p>{c.o}</p>
            {c.s && <code style={{ display: 'inline-block', marginTop: 4 }}>{c.s}</code>}
            <p className="hint" style={{ marginTop: 8 }}>{c.ref ? <>Explicação completa: <Link href={'/comandos/' + c.ref}>ver o comando no dicionário</Link>. </> : null}Atalho: <span className="kbd">Ctrl</span> + <span className="kbd">Enter</span> roda o código do exercício.</p>
          </div>
          <ListaEx exs={c.ex} nome={c.name} lang={lang} schema={lang === 'sql' ? EXERCICIOS.schema : ''} intro={i === 0} />
          <div className="navpn">
            {prev ? <Link href={`/exercicios/${lang}/${prev.c.slug}`}><small>← Anterior</small><code>{prev.c.name}</code></Link> : <span />}
            {next ? <Link className="nx" href={`/exercicios/${lang}/${next.c.slug}`}><small>Próximo →</small><code>{next.c.name}</code></Link> : <span />}
          </div>
        </section>
      </div>
    </div>
  );
}
