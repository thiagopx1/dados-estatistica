import SubNav from '@/components/SubNav';
import { subComandos } from '@/lib/subnav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sublayout">
      <SubNav titulo="Comandos" icone="📘" inicio="/comandos" grupos={subComandos()} mono marcaVisto />
      <div className="subbody">{children}</div>
    </div>
  );
}
