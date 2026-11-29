import { GLOSSARIO } from '@/lib/conteudo';
import GlossarioLista from '@/components/GlossarioLista';

export const metadata = { title: 'Glossário' };

export default function Glossario() {
  return (
    <div className="content">
      <div className="ph"><h1>📖 Glossário</h1><p>O significado das palavras técnicas que aparecem nas aulas (vetor, argumento, NA, chave primária…). Se alguma palavra parecer “grego”, procure aqui. Para letras gregas de verdade, veja <a href="/simbolos">Letras e símbolos</a>.</p></div>
      <GlossarioLista grupos={GLOSSARIO} />
    </div>
  );
}
