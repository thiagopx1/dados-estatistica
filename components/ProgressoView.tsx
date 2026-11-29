'use client';
import Link from 'next/link';
import { useProgresso, CaixaLogin } from './Progresso';

export default function ProgressoView({ ex, des, conceitos }: { ex: { r: string[]; sql: string[] }; des: { id: string; title: string; emoji: string; ids: string[] }[]; conceitos: { h: string; t: string }[] }) {
  const { st, set, user, authOn } = useProgresso();
  const c = (ids: string[]) => ids.filter((i) => st.done[i]).length;
  const vistos = conceitos.filter((x) => st.vistos[x.h]).length;
  const desIds = des.flatMap((d) => d.ids);
  const K = ({ n, t, l, cor }: { n: number; t: number; l: string; cor?: string }) => (
    <div className="kpi"><b style={{ color: cor }}>{n}<span className="mut" style={{ fontSize: 15 }}>/{t}</span></b><span>{l}</span><div className="pbar"><i style={{ width: (t ? (n / t) * 100 : 0) + '%', background: cor }} /></div></div>
  );
  return (
    <>
      <div className="kpis">
        <K n={vistos} t={conceitos.length} l="conceitos estudados" cor="#ffd166" />
        <K n={c(ex.r)} t={ex.r.length} l="exercícios de R feitos" cor="#4aa3ff" />
        <K n={c(ex.sql)} t={ex.sql.length} l="exercícios de SQL feitos" cor="#ff9f43" />
        <K n={c(desIds)} t={desIds.length} l="etapas de desafios feitas" cor="#7ee07e" />
      </div>
      <div className="card">
        <h3>☁️ Salvar em qualquer aparelho</h3>
        {authOn && !user && <p className="mut" style={{ marginTop: 0 }}>Entre com sua conta Google para guardar o progresso no banco de dados. O que você já fez neste navegador é juntado automaticamente.</p>}
        <div style={{ maxWidth: 340 }}><CaixaLogin /></div>
      </div>
      <div className="card">
        <h3>🏆 Desafios</h3>
        {des.map((d) => (
          <Link key={d.id} href={'/desafios/' + d.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0', color: 'var(--t)' }}>
            <span>{d.emoji}</span><span style={{ flex: 1 }}>{d.title}</span><span className="mut">{c(d.ids)}/{d.ids.length}</span>
          </Link>
        ))}
      </div>
      <div className="card">
        <h3>💡 Conceitos que faltam</h3>
        <div className="see">{conceitos.filter((x) => !st.vistos[x.h]).map((x) => <Link key={x.h} className="cl" href={x.h}>{x.t}</Link>)}</div>
        {vistos === conceitos.length && <p>🎉 Você já abriu todos os conceitos!</p>}
      </div>
      <p className="hint">Apagar tudo e começar de novo (neste navegador{user ? ' e na sua conta' : ''}): <button className="bt sm" onClick={() => { if (window.confirm('Apagar todo o seu progresso? Isso não pode ser desfeito.')) set(() => ({ done: {}, code: {}, vistos: {} })); }}>Zerar progresso</button></p>
    </>
  );
}
