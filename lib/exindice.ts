import { EXERCICIOS, exId } from './conteudo';
import type { GrpIdx } from '@/components/ExIndice';

export function indiceEx(): GrpIdx[] {
  return EXERCICIOS.groups.map((g) => ({
    title: g.title, color: g.color, lang: g.lang,
    cmds: g.cmds.map((c) => ({ name: c.name, o: c.o, h: `/exercicios/${g.lang}/${c.slug}`, ids: c.ex.map((_, k) => exId(g.lang, c.name, k)) })),
  }));
}
