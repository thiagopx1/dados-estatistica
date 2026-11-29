import Link from 'next/link';
import { CONCEITOS } from '@/lib/conteudo';
import Formula from '@/components/Formula';

export const metadata = { title: 'Fórmulas', description: 'Todas as fórmulas do curso, com cada letra e símbolo explicado.' };

export default function Formulas() {
  const grupos = CONCEITOS.map((g) => ({ g, itens: g.items.filter((e) => e.fx && e.fx.length) })).filter((x) => x.itens.length);
  return (
    <div className="content">
      <div className="ph"><h1>Σ Fórmulas</h1><p>Todas as fórmulas do curso num só lugar. Cada parte tem uma cor: passe o mouse (ou toque) numa parte da fórmula ou da lista para ver as duas se acenderem juntas. Embaixo de cada letra está como se lê, o que significa e o valor dela no exemplo da aula.</p></div>
      <div className="intro">🔤 Não lembra o que é uma letra grega? Veja <Link href="/simbolos">Letras e símbolos</Link>. Quer entender a ideia antes da conta? Clique no nome do conceito acima de cada fórmula.</div>
      <div className="chips">{grupos.map(({ g }) => <a key={g.slug} href={'#' + g.slug} style={{ borderColor: g.color + '66' }}>{g.title.split(' (')[0]}</a>)}</div>
      {grupos.map(({ g, itens }) => (
        <section key={g.slug} id={g.slug} className="grp" style={{ ['--a' as any]: g.color }}>
          <h2>{g.title.split(' (')[0]}</h2>
          {itens.map((e) => (
            <div key={e.slug} id={e.slug} style={{ marginBottom: 22, scrollMarginTop: 80 }}>
              <h3 style={{ margin: '14px 0 8px', fontSize: 17 }}><Link href={'/conceitos/' + e.slug} style={{ color: 'var(--a)' }}>{e.name} →</Link></h3>
              {e.fx!.map((f, k) => <Formula key={k} f={f} />)}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
