import SubNav from '@/components/SubNav';
import { subExercicios } from '@/lib/subnav';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sublayout">
      <SubNav titulo="Exercícios" icone="🏋️" inicio="/exercicios" grupos={subExercicios()} mono />
      <div className="subbody">{children}</div>
    </div>
  );
}
