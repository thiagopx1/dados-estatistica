import SubNav from '@/components/SubNav';
import { subGlossario } from '@/lib/subnav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sublayout">
      <SubNav titulo="Glossário" icone="📖" inicio="/glossario" grupos={subGlossario()} ancoras />
      <div className="subbody">{children}</div>
    </div>
  );
}
