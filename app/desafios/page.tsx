import Link from 'next/link';
import { EXERCICIOS, etapaId } from '@/lib/conteudo';
import { BarraFeitos, ContaFeitos } from '@/components/Exercicios';

export const metadata = { title: 'Desafios' };
const LVC: Record<string, string> = { 'Fácil': 'f', 'Médio': 'm', 'Difícil': 'd' };

export default function Desafios() {
  return (
    <div className="content wide">
      <div className="ph"><h1>🏆 Desafios</h1><p>Projetos completos com bases de dados reais e públicas.</p></div>
      <div className="intro">🏆 <b>Desafios</b> usam bases de dados reais e públicas. Cada desafio tem uma sequência de objetivos: <b>importar → conhecer → limpar → manipular → responder → gráficos</b>. As etapas usam os objetos criados nas anteriores (como num script). Dá para fazer tudo aqui ou no RStudio, baixando o arquivo.</div>
      <div className="dgrid">
        {EXERCICIOS.des.map((d) => {
          const ids = d.steps.map((_, k) => etapaId(d.id, k));
          return (
            <Link key={d.id} href={'/desafios/' + d.id} className="dc">
              <div className="em">{d.emoji}</div><h3>{d.title}</h3><p>{d.i.split('. ')[0]}.</p>
              <p><span className={'lv ' + (LVC[d.level] || 'm')}>● {d.level}</span> · {d.lang === 'sql' ? 'SQL' : 'R'} · {d.steps.length} objetivos</p>
              <div style={{ marginTop: 'auto' }}><BarraFeitos ids={ids} /></div>
              <p><ContaFeitos ids={ids} /> feitos</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
