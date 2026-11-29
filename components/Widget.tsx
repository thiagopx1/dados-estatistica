'use client';
import { useEffect, useRef } from 'react';

export default function Widget({ nome }: { nome: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let vivo = true;
    import('@/lib/widgets').then((m: any) => {
      const el = ref.current;
      if (!vivo || !el) return;
      try { m.W[nome](el); } catch (e: any) { el.innerHTML = '<p class="empty">Não foi possível carregar a figura.</p>'; console.error(e); }
    });
    return () => { vivo = false; };
  }, [nome]);
  return <div className="viz" ref={ref}><p className="hint" style={{ margin: 0 }}>Carregando a figura interativa…</p></div>;
}
