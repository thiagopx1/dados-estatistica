// Dados do menu secundário de cada seção.
import { CONCEITOS, COMANDOS, PROBLEMAS, GLOSSARIO, EXERCICIOS, SIMBOLOS, exId, etapaId } from './conteudo';
import type { SubGrupo } from '@/components/SubNav';
import { norm } from './util';

const ancora = (s: string) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const ancoraSimbolo = ancora;

export const subConceitos = (): SubGrupo[] => CONCEITOS.map((g) => ({ title: g.title, color: g.color, items: g.items.map((e) => ({ t: e.name, h: '/conceitos/' + e.slug })) }));
export const subFormulas = (): SubGrupo[] => CONCEITOS.map((g) => ({ title: g.title, color: g.color, items: g.items.filter((e) => e.fx?.length).map((e) => ({ t: e.name, h: '/formulas#' + e.slug })) })).filter((g) => g.items.length);
export const subSimbolos = (): SubGrupo[] => SIMBOLOS.map((g) => ({ title: g.title, color: '#ffd166', items: g.items.map((s) => ({ t: s.nome, h: '/simbolos#' + ancora(s.nome) })) }));
export const subComandos = (): SubGrupo[] => COMANDOS.map((g) => ({ title: g.title, color: g.color, lang: g.lang, items: g.items.map((e) => ({ t: e.name, h: `/comandos/${e.lang}/${e.slug}` })) }));
export const subProblemas = (): SubGrupo[] => PROBLEMAS.map((g) => ({ title: g.title, color: g.color, lang: g.lang, items: g.items.map((e) => ({ t: e.name, h: '/problemas/' + e.slug })) }));
export const subGlossario = (): SubGrupo[] => GLOSSARIO.map((g) => ({ title: g.title, color: g.color, items: g.items.map((e) => ({ t: e.name, h: '/glossario#' + e.slug })) }));
export const subExercicios = (): SubGrupo[] => EXERCICIOS.groups.map((g) => ({ title: g.title, color: g.color, lang: g.lang, items: g.cmds.map((c) => ({ t: c.name, h: `/exercicios/${g.lang}/${c.slug}`, ids: c.ex.map((_, k) => exId(g.lang, c.name, k)) })) }));
export const subDesafios = (): SubGrupo[] => [
  { title: 'Desafios com R', color: '#4aa3ff', items: EXERCICIOS.des.filter((d) => d.lang !== 'sql').map((d) => ({ t: d.emoji + ' ' + d.title, h: '/desafios/' + d.id, ids: d.steps.map((_, k) => etapaId(d.id, k)) })) },
  { title: 'Desafios com SQL', color: '#ff9f43', items: EXERCICIOS.des.filter((d) => d.lang === 'sql').map((d) => ({ t: d.emoji + ' ' + d.title, h: '/desafios/' + d.id, ids: d.steps.map((_, k) => etapaId(d.id, k)) })) },
].filter((g) => g.items.length);
