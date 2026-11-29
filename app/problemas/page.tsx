import { PROBLEMAS } from '@/lib/conteudo';
import ListaFiltro, { type GrupoL } from '@/components/ListaFiltro';
import { norm } from '@/lib/util';

export const metadata = { title: 'Como fazer…' };

export default function Problemas() {
  const grupos: GrupoL[] = PROBLEMAS.map((g) => ({
    title: g.title, slug: g.slug, color: g.color, intro: g.intro, lang: g.lang,
    items: g.items.map((e) => ({ n: e.name, o: e.o || '', h: `/problemas/${e.slug}`, busca: norm([e.name, e.o, e.e].filter(Boolean).join(' ')) })),
  }));
  return (
    <div className="content wide">
      <div className="ph"><h1>🧩 Como fazer…</h1><p>Os exercícios das listas e gabaritos do curso, resolvidos e explicados linha a linha: o raciocínio, os comandos usados, a solução completa e o resultado esperado.</p></div>
      <ListaFiltro grupos={grupos} tipo="prob" />
    </div>
  );
}
