import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EXERCICIOS } from '@/lib/conteudo';
import { DesafioView, Motor } from '@/components/Exercicios';
import { Visita } from '@/components/Progresso';

const LVC: Record<string, string> = { 'Fácil': 'f', 'Médio': 'm', 'Difícil': 'd' };
export function generateStaticParams() { return EXERCICIOS.des.map((d) => ({ id: d.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: EXERCICIOS.des.find((d) => d.id === id)?.title || 'Desafio' };
}

export default async function Desafio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = EXERCICIOS.des.find((x) => x.id === id);
  if (!d) notFound();
  return (
    <div className="content">
      <Visita h={'/desafios/' + d.id} t={'Desafio: ' + d.title} />
      <div className="crumbs"><Link href="/desafios">← Todos os desafios</Link><span style={{ marginLeft: 'auto' }}>{d.lang !== 'sql' && <Motor />}</span></div>
      <div className="dhead">
        <div style={{ fontSize: 34 }}>{d.emoji}</div><h1>{d.title}</h1>
        <p><span className={'lv ' + (LVC[d.level] || 'm')}>● {d.level}</span> · {d.lang === 'sql' ? 'SQL' : 'R'} · {d.steps.length} objetivos</p>
        <p>{d.i}</p>
        {d.u.length ? (
          <>
            <p>🔗 Fonte: <a href={d.p} target="_blank" rel="noopener">{d.p}</a></p>
            <p>{d.u.map((u, k) => <a key={u} className="bt" style={{ margin: '2px 6px 2px 0' }} href={u} target="_blank" rel="noopener" download>⬇ Baixar {d.f[k]}</a>)}</p>
            <p className="hint">O botão abre o arquivo no navegador: use Ctrl + S para salvar. Ou baixe direto pelo R: <code>{`download.file("${d.u[0]}", "${d.f[0]}"${d.lang === 'sql' ? ', mode = "wb"' : ''})`}</code></p>
          </>
        ) : <p className="hint">🧪 Este desafio não usa arquivo: os dados são criados por sorteio no próprio R.</p>}
        <details><summary>Colunas / tabelas da base</summary><ul className="cols">{d.c.split('\n').map((x, k) => <li key={k}>{x}</li>)}</ul></details>
        {d.lang === 'sql'
          ? <p className="hint" style={{ marginTop: 8 }}>Aqui no navegador, cada consulta roda direto no banco (que é baixado sozinho na primeira vez).</p>
          : <p className="hint" style={{ marginTop: 8 }}>Aqui no navegador, os objetos que você cria ficam guardados entre as etapas. Abriu o desafio agora e quer pular para uma etapa? Use <b>⏩ Rodar as soluções anteriores</b>.</p>}
      </div>
      <DesafioView d={d} />
    </div>
  );
}
