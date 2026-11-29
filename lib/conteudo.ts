import type { CenaT, Quadro } from '@/components/Cena';
// Acesso ao conteúdo (gerado por scripts/gerar_conteudo.py a partir de scripts/fontes).
import conceitosJson from '@/content/conceitos.json';
import comandosJson from '@/content/comandos.json';
import problemasJson from '@/content/problemas.json';
import glossarioJson from '@/content/glossario.json';
import exerciciosJson from '@/content/exercicios.json';
import simbolosJson from '@/content/simbolos.json';

export type Link = { t: string; h: string; k?: string };
export type Parte = { k: number; sym: string; ler: string; sig: string; ex: string };
export type Formula = { t: string; tex: string; parts: Parte[]; nota: string; pic?: Quadro[] };
export type Conceito = {
  name: string; slug: string; f?: string; o?: string; q?: string; w?: string; i?: string; s?: string; x?: string; e?: string; r?: string;
  p: [string, string][]; a: string[]; alinks: Link[]; v: Link[]; cot?: string; fx?: Formula[]; cena?: CenaT;
};
export type GrupoC = { title: string; slug: string; color: string; intro: string; items: Conceito[] };
export type Comando = {
  name: string; slug: string; lang: 'r' | 'sql'; k?: string; f?: string; o?: string; q?: string; s?: string; e?: string; r?: string;
  p: [string, string][]; a: string[]; v: Link[]; nex: number;
};
export type GrupoCmd = { title: string; slug: string; color: string; intro: string; lang: 'r' | 'sql'; items: Comando[] };
export type Problema = Omit<Comando, 'nex' | 'c'> & { c: Link[] };
export type GrupoP = { title: string; slug: string; color: string; intro: string; lang: 'r' | 'sql'; items: Problema[] };
export type Termo = { name: string; slug: string; o: string; v: Link[] };
export type GrupoG = { title: string; color: string; intro: string; items: Termo[] };
export type Exercicio = { x: string; d?: string; s: string; t?: string; out?: string; err?: string; m?: string; pk?: string[]; sql?: { c: string[]; v: any[][] } };
export type CmdEx = { name: string; o: string; s?: string; slug: string; ref?: string; ex: Exercicio[] };
export type GrupoEx = { lang: 'r' | 'sql'; title: string; color: string; cmds: CmdEx[] };
export type Etapa = { stage: string; x: string; dd?: string; s: string; z?: string; a: string; out?: string; m?: string; pk?: string[]; sql?: { c: string[]; v: any[][] } };
export type Desafio = { id: string; emoji: string; title: string; level: string; lang: string; u: string[]; f: string[]; p: string; i: string; c: string; steps: Etapa[] };
export type Simbolo = { tex: string; nome: string; ler: string; s: string; x: string; c: Link[]; r: string; pic: Quadro[] };
export type GrupoS = { title: string; intro: string; items: Simbolo[] };

export const CONCEITOS = conceitosJson as unknown as GrupoC[];
export const COMANDOS = comandosJson as unknown as GrupoCmd[];
export const PROBLEMAS = problemasJson as unknown as GrupoP[];
export const GLOSSARIO = glossarioJson as unknown as GrupoG[];
export const EXERCICIOS = exerciciosJson as unknown as { groups: GrupoEx[]; des: Desafio[]; schema: string };
export const SIMBOLOS = simbolosJson as unknown as GrupoS[];

export const todosConceitos = () => CONCEITOS.flatMap((g) => g.items.map((e) => ({ g, e })));
export const todosComandos = (lang?: 'r' | 'sql') => COMANDOS.filter((g) => !lang || g.lang === lang).flatMap((g) => g.items.map((e) => ({ g, e })));
export const todosProblemas = () => PROBLEMAS.flatMap((g) => g.items.map((e) => ({ g, e })));
export const todosCmdEx = (lang?: 'r' | 'sql') => EXERCICIOS.groups.filter((g) => !lang || g.lang === lang).flatMap((g) => g.cmds.map((c) => ({ g, c })));

export const exId = (lang: string, nomeCmd: string, k: number) => (lang === 'r' ? 'R' : 'Q') + '|' + nomeCmd + '|' + k;
export const etapaId = (d: string, k: number) => 'D|' + d + '|' + k;

export function pkgLabel(p?: string) {
  if (!p || p === 'base') return 'R base · já vem pronto';
  if (p === 'SQL') return 'Linguagem SQL · roda dentro do dbGetQuery()/dbExecute()';
  if (p === 'RStudio') return 'Recurso do RStudio';
  if (p === 'Markdown') return 'R Markdown (.Rmd)';
  return 'Pacote ' + p + ' · precisa de library(' + p + ')';
}
export function wrapSQL(sql: string) {
  const t = sql.trim();
  if (!t) return '';
  const fn = /^\s*(SELECT|PRAGMA table_info)/i.test(t.replace(/^--.*\n/gm, '')) ? 'dbGetQuery' : 'dbExecute';
  return `${fn}(con, "\n${t.replace(/"/g, "'")}\n")`;
}
export const LEVEL = ['Aquecimento', 'Prática', 'Desafio do comando'];
export const totalExercicios = () => EXERCICIOS.groups.reduce((s, g) => s + g.cmds.reduce((a, c) => a + c.ex.length, 0), 0);
