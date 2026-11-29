'use client';
import { useEffect, useRef, useState } from 'react';
import { hl, esc } from '@/lib/util';
import { onEngine, runR, pkgsIn, type SaidaR, type Tabela } from '@/lib/motor';

export function Copiar({ texto }: { texto: string }) {
  const [ok, setOk] = useState('');
  return (
    <button className="bt sm" onClick={() => {
      (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject()).then(() => setOk('✔ Copiado'), () => setOk('Não deu: selecione e Ctrl+C'));
      setTimeout(() => setOk(''), 1800);
    }}>{ok || '📋 Copiar'}</button>
  );
}

export function Motor() {
  const [s, setS] = useState<[string, string]>(['R: em espera', '']);
  useEffect(() => onEngine((t, c) => setS([t, c])), []);
  return <span className={'eng ' + s[1]} title="O R roda direto no navegador (webR). Carrega na primeira vez que você clica em Rodar.">{s[0]}</span>;
}

export function TabelaHTML({ t }: { t: Tabela }) {
  if (!t) return <pre className="hint">(o comando rodou e não devolveu linhas)</pre>;
  const cap = 200, rows = t.v.slice(0, cap);
  return (
    <>
      <table className="res"><thead><tr>{t.c.map((x, i) => <th key={i}>{x}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((x, j) => x === null ? <td key={j} className="null">NULL</td> : <td key={j}>{typeof x === 'number' && !Number.isInteger(x) ? +x.toFixed(6) : String(x)}</td>)}</tr>)}</tbody>
      </table>
      <div className="hint">{t.v.length} linha(s){t.v.length > cap ? ' · mostrando as primeiras ' + cap : ''}</div>
    </>
  );
}

export function SaidaRView({ res }: { res: SaidaR }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current; if (!el) return;
    el.innerHTML = '';
    res.images.forEach((im: any) => { const cv = document.createElement('canvas'); cv.className = 'plot'; cv.width = im.width; cv.height = im.height; cv.getContext('2d')!.drawImage(im, 0, 0); el.appendChild(cv); });
  }, [res]);
  const lines = res.out.map((o) => { const isErr = o.t === 'stderr' && /^Error/i.test(o.d), isW = o.t === 'stderr' && !isErr; return `<span class="${isErr ? 'err' : isW ? 'warn' : ''}">${esc(o.d)}</span>`; });
  return (
    <>
      {lines.length ? <pre dangerouslySetInnerHTML={{ __html: lines.join('\n') }} /> : !res.images.length && <pre className="hint">(o código rodou e não mostrou nada na tela: para ver um valor, escreva o nome dele numa linha ou use print())</pre>}
      <div ref={box} />
    </>
  );
}

/** bloco de código com Copiar e (no R) Rodar aqui */
export function CodeBlock({ code, sql = false, run = false, titulo, saidaEsperada }: { code: string; sql?: boolean; run?: boolean; titulo?: string; saidaEsperada?: string }) {
  const [st, setSt] = useState<string>('');
  const [res, setRes] = useState<SaidaR | null>(null);
  const [erro, setErro] = useState('');
  const rodar = async () => {
    setErro(''); setRes(null);
    try { const r = await runR(code, { fresh: true, pk: pkgsIn(code), status: setSt }); setRes(r); setSt(''); }
    catch (e: any) { setSt(''); setErro('Não consegui rodar o R aqui (' + (e?.message || e) + '). Sem internet ou navegador antigo? Copie para o RStudio.'); }
  };
  return (
    <div>
      {titulo !== undefined && <div className="lb">{titulo}<span className="r">{run && <button className="bt sm run" onClick={rodar}>▶ Rodar aqui</button>}<Copiar texto={code} /></span></div>}
      <pre dangerouslySetInnerHTML={{ __html: hl(code, sql) }} />
      {st && <div className="verdict info">{st}</div>}
      {erro && <div className="verdict bad">{erro}</div>}
      {res && (
        <div className="outp">
          <div className="lb" style={{ marginTop: 10 }}>Saída de verdade (rodou agora no seu navegador)</div>
          <SaidaRView res={res} />
          {saidaEsperada && <p className="hint">Alguns exemplos usam arquivos, internet ou o teclado e só funcionam por completo no RStudio. Compare com o resultado esperado abaixo.</p>}
        </div>
      )}
    </div>
  );
}
