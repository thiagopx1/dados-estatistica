import SubNav from '@/components/SubNav';
import { subDesafios } from '@/lib/subnav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sublayout">
      <SubNav titulo="Desafios" icone="🏆" inicio="/desafios" grupos={subDesafios()}  />
      <div className="subbody">{children}</div>
    </div>
  );
}
