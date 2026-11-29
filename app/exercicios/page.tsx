import Link from 'next/link';
import ExIndice from '@/components/ExIndice';
import { indiceEx } from '@/lib/exindice';
import { totalExercicios } from '@/lib/conteudo';

export const metadata = { title: 'Exercícios' };

export default function Exercicios() {
  return (
    <div className="content wide">
      <div className="ph"><h1>🏋️ Exercícios</h1><p>{totalExercicios()} exercícios de R e SQL, três por comando (aquecimento, prática e desafio). Tudo roda aqui no navegador, com correção automática: escreva, clique em ▶ Rodar e veja se a saída bate com a da solução.</p></div>
      <div className="intro">💡 Os mesmos exercícios também aparecem no fim da página de cada <Link href="/comandos">comando</Link>, logo depois da explicação. Quer algo com dados reais? Veja os <Link href="/desafios">🏆 Desafios</Link>.</div>
      <ExIndice grupos={indiceEx()} />
    </div>
  );
}
