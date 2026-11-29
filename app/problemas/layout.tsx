import SubNav from '@/components/SubNav';
import { subProblemas } from '@/lib/subnav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sublayout">
      <SubNav titulo="Como fazer…" icone="🧩" inicio="/problemas" grupos={subProblemas()} marcaVisto />
      <div className="subbody">{children}</div>
    </div>
  );
}
