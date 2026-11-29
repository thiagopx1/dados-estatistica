'use client';
import Link from 'next/link';
import { useProgresso, CaixaLogin } from './Progresso';

export function VistoTag({ h }: { h: string }) {
  const { st } = useProgresso();
  return st.vistos[h] ? <span className="vis" title="Você já abriu esta página">✓</span> : null;
}
export function ContaVistos({ hs }: { hs: string[] }) {
  const { st } = useProgresso();
  return <>{hs.filter((h) => st.vistos[h]).length}/{hs.length} vistos</>;
}
export function Continuar() {
  const { st, pronto } = useProgresso();
  if (!pronto || !st.ultimo) return null;
  return (
    <Link href={st.ultimo.h} className="hc" style={{ ['--a' as any]: 'var(--g)', borderColor: '#2f5a2f' }}>
      <span className="e">↩️</span><h3>Continuar de onde parei</h3><p>{st.ultimo.t}</p>
    </Link>
  );
}
export { CaixaLogin };
