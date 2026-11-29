import SubNav from '@/components/SubNav';
import { subConceitos } from '@/lib/subnav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sublayout">
      <SubNav titulo="Conceitos" icone="💡" inicio="/conceitos" grupos={subConceitos()} marcaVisto />
      <div className="subbody">{children}</div>
    </div>
  );
}
