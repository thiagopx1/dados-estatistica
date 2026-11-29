import { COMANDOS } from '@/lib/conteudo';
import ListaFiltro, { type GrupoL } from '@/components/ListaFiltro';
import { norm } from '@/lib/util';

export const metadata = { title: 'Comandos R e SQL' };

export default function Comandos() {
  const grupos: GrupoL[] = COMANDOS.map((g) => ({
    title: g.title, slug: g.slug, color: g.color, intro: g.intro, lang: g.lang,
    items: g.items.map((e) => ({ n: e.name, o: e.o || '', s: e.s, h: `/comandos/${e.lang}/${e.slug}`, k: e.k, nex: e.nex, busca: norm([e.name, e.o, e.q, e.s, e.e].filter(Boolean).join(' ')) })),
  }));
  return (
    <div className="content wide">
      <div className="ph"><h1>📘 Comandos</h1><p>O dicionário de todos os comandos de R e SQL do curso, separados por assunto. Cada comando tem o molde, a explicação peça por peça, um exemplo que você pode rodar aqui e os exercícios dele (🏋️).</p></div>
      <ListaFiltro grupos={grupos} tipo="cmd" />
    </div>
  );
}
