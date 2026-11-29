import SubNav from '@/components/SubNav';
import { subFormulas } from '@/lib/subnav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sublayout">
      <SubNav titulo="Fórmulas" icone="Σ" inicio="/formulas" grupos={subFormulas()} ancoras />
      <div className="subbody">{children}</div>
    </div>
  );
}
