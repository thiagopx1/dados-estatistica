import SubNav from '@/components/SubNav';
import { subSimbolos } from '@/lib/subnav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sublayout">
      <SubNav titulo="Letras e símbolos" icone="α" inicio="/simbolos" grupos={subSimbolos()} ancoras />
      <div className="subbody">{children}</div>
    </div>
  );
}
