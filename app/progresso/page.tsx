import ProgressoView from '@/components/ProgressoView';
import { EXERCICIOS, exId, etapaId, todosConceitos } from '@/lib/conteudo';

export const metadata = { title: 'Meu progresso' };

export default function Progresso() {
  const ex = { r: [] as string[], sql: [] as string[] };
  EXERCICIOS.groups.forEach((g) => g.cmds.forEach((c) => c.ex.forEach((_, k) => ex[g.lang].push(exId(g.lang, c.name, k)))));
  const des = EXERCICIOS.des.map((d) => ({ id: d.id, title: d.title, emoji: d.emoji, ids: d.steps.map((_, k) => etapaId(d.id, k)) }));
  const conceitos = todosConceitos().map(({ e }) => ({ h: '/conceitos/' + e.slug, t: e.name }));
  return (
    <div className="content">
      <div className="ph"><h1>📈 Meu progresso</h1><p>O que você já estudou e praticou.</p></div>
      <ProgressoView ex={ex} des={des} conceitos={conceitos} />
    </div>
  );
}
