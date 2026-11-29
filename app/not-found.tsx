import Link from 'next/link';
export default function NaoAchou() {
  return <div className="content"><div className="ph"><h1>Página não encontrada</h1><p>Esse endereço não existe (ou mudou). Use a busca no topo ou volte para o <Link href="/">início</Link>.</p></div></div>;
}
