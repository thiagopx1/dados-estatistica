'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useProgresso } from './Progresso';
import { SaidaRView, TabelaHTML, Motor } from './Codigo';
import { fmtTxt } from '@/lib/util';
import { runR, runSQL, stdoutOf, hasErr, normOut, pkgsIn, sameTable, sameValues, type SaidaR, type Tabela } from '@/lib/motor';
import type { Exercicio, Etapa, Desafio } from '@/lib/conteudo';

const LEVEL = ['Aquecimento', 'Prática', 'Desafio do comando'];
type Saida = { status?: string; r?: SaidaR; tab?: Tabela; showTab?: boolean; err?: string; v?: { c: string; h: string }; exp?: string };
const expCache: Record<string, string> = {};

function Editor({ value, onChange, onRun, placeholder }: { value: string; onChange: (s: string) => void; onRun: () => void; placeholder: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const ed = ref.current; if (ed) { ed.style.height = 'auto'; ed.style.height = Math.max(96, Math.min(ed.scrollHeight + 4, 520)) + 'px'; } }, [value]);
  return (
    <textarea ref={ref} className="ed" spellCheck={false} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
      onKeyDown={(ev) => {
        if (ev.key === 'Tab' && !ev.shiftKey) { ev.preventDefault(); const ed = ev.currentTarget; const s = ed.selectionStart; ed.setRangeText('  ', s, ed.selectionEnd, 'end'); onChange(ed.value); }
        if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); onRun(); }
      }} />
  );
}

function SaidaView({ s }: { s: Saida }) {
  return (
    <div className="outp">
      {s.status && <div className="verdict info">{s.status}</div>}
      {s.err && <pre><span className="err">Erro: {s.err}</span></pre>}
      {s.r && <SaidaRView res={s.r} />}
      {s.showTab && <TabelaHTML t={s.tab || null} />}
      {s.v && <div className={'verdict ' + s.v.c} dangerouslySetInnerHTML={{ __html: s.v.h }} />}
      {s.exp !== undefined && <pre style={{ marginTop: 6 }}>{s.exp || '(a solução não mostra nada)'}</pre>}
    </div>
  );
}

const flags = (e: { m?: string }) => (e.m || '').split(/\s+/);

export function ExCard({ e, id, k, lang, schema }: { e: Exercicio; id: string; k: number; lang: 'r' | 'sql'; schema: string }) {
  const { st, marca, setCode, pronto } = useProgresso();
  const f = flags(e), norun = f.includes('norun');
  const [code, setC] = useState<string>(e.t ?? '');
  const [tip, setTip] = useState(false), [sol, setSol] = useState(false);
  const [out, setOut] = useState<Saida | null>(null);
  const done = !!st.done[id];
  useEffect(() => { if (pronto && st.code[id] != null) setC(st.code[id]); }, [pronto]);
  const muda = (v: string) => { setC(v); setCode(id, v); };
  const status = (t: string) => setOut({ status: t });

  async function rodar() {
    if (!code.trim()) { setOut({ v: { c: 'info', h: 'Escreva algum código antes de rodar 🙂' } }); return; }
    if (lang === 'sql' && f.includes('sql')) {
      status('⏳ Rodando a consulta…');
      let r;
      try { r = await runSQL(code, { schema }); } catch (x: any) { setOut({ v: { c: 'bad', h: 'Não consegui carregar o SQL no navegador (' + x.message + '). Verifique a internet.' } }); return; }
      if (r.error) {
        const good = f.includes('erro');
        setOut({ err: r.error, v: { c: good ? 'good' : 'bad', h: good ? '✅ Deu erro, como esperado! A regra do banco barrou o comando. Leia a mensagem: ela diz qual regra foi violada.' : '❌ O SQL acusou um erro. Leia a mensagem acima, confira vírgulas, aspas simples e nomes de tabelas/colunas.' } });
        if (good) marca(id, true);
        return;
      }
      let v: Saida['v'];
      if (f.includes('erro')) v = { c: 'diff', h: '🤔 Rodou sem erro, mas aqui o objetivo era ver o banco recusar o comando. Confira a solução.' };
      else if (e.sql) {
        if (sameTable(r.res!, e.sql)) { v = { c: 'good', h: '✅ Resultado igual ao da solução!' }; marca(id, true); }
        else if (sameValues(r.res!, e.sql)) { v = { c: 'good', h: '✅ Mesmos valores da solução (só os nomes das colunas mudaram).' }; marca(id, true); }
        else v = { c: 'diff', h: '🤔 O resultado está diferente do da solução. Compare com o "Resultado da solução" (botão 👀).' };
      } else { v = { c: 'good', h: '✅ Rodou sem erro!' }; marca(id, true); }
      setOut({ tab: r.res || null, showTab: true, v });
      return;
    }
    try {
      const res = await runR(code, { fresh: true, pk: [...new Set([...(e.pk || []), ...pkgsIn(code)])], status });
      let v: Saida['v'], exp: string | undefined;
      if (hasErr(res)) v = { c: 'bad', h: '❌ O R mostrou um erro. Leia a mensagem em vermelho: ela costuma dizer o problema (nome errado, parêntese faltando, objeto que não existe).' };
      else if (f.includes('plot')) v = res.images.length ? { c: 'good', h: '📊 Gráfico desenhado! Compare com o que o exercício pediu (título, cores, eixos).' } : { c: 'diff', h: 'Nenhum gráfico apareceu. Confira se você chamou plot(), hist(), barplot()...' };
      else if (f.includes('nocheck')) v = { c: 'info', h: 'Este resultado muda conforme o dia ou a internet, então não dá para comparar. Confira se faz sentido.' };
      else {
        let ex = e.out;
        if (ex == null) {
          if (expCache[id] == null) { setOut({ r: res, status: '⏳ Rodando a solução para comparar…' }); const r2 = await runR(e.s, { fresh: true, pk: e.pk, status: () => {} }); expCache[id] = stdoutOf(r2); }
          ex = expCache[id];
        }
        if (normOut(ex) === stdoutOf(res)) { v = { c: 'good', h: '✅ Saída igual à da solução!' }; marca(id, true); }
        else { v = { c: 'diff', h: '🤔 A saída é diferente da solução. Às vezes é só o jeito de mostrar; compare:' }; exp = ex; }
      }
      setOut({ r: res, v, exp });
    } catch (x: any) {
      setOut({ v: { c: 'bad', h: 'Não consegui rodar o R aqui (' + (x?.message || x) + '). Sem internet ou navegador antigo? Copie o código para o RStudio e compare com a solução (👀).' } });
      console.error(x);
    }
  }

  return (
    <div className={'exc' + (done ? ' done' : '')}>
      <div className="ch2">
        <span className="num">Exercício {k + 1}</span><span className="badge">{LEVEL[k] || 'Extra'}</span>
        {e.pk && e.pk.length > 0 && <span className="badge pk" title="O pacote é instalado automaticamente aqui no navegador. No RStudio, instale com install.packages() antes.">📦 {e.pk.join(', ')}</span>}
        {norun && <span className="badge nr" title="Precisa do RStudio (teclado, janelas, internet ou arquivos do seu computador). Escreva aqui e confira com a solução.">🖥️ testar no RStudio</span>}
        {f.includes('plot') && <span className="badge st">📊 gráfico</span>}
        {f.includes('erro') && <span className="badge st">💥 o erro é esperado</span>}
        <span className="ok-tag">{done ? '✔ feito' : ''}</span>
      </div>
      <div className="enun" dangerouslySetInnerHTML={{ __html: fmtTxt(e.x) }} />
      <Editor value={code} onChange={muda} onRun={() => !norun && rodar()} placeholder={lang === 'sql' ? '-- escreva sua consulta SQL aqui' : '# escreva seu código R aqui'} />
      <div className="bar">
        <button className="bt run" onClick={rodar} disabled={norun} title={norun ? 'Este exercício precisa do RStudio' : 'Ctrl + Enter'}>▶ Rodar</button>
        <button className="bt" onClick={() => setTip(!tip)}>💡 Dica</button>
        <button className="bt" onClick={() => setSol(!sol)}>👀 Solução</button>
        <button className={'bt' + (done ? ' on' : '')} onClick={() => marca(id)}>{done ? '✔ Feito' : 'Marcar como feito'}</button>
      </div>
      {tip && <div className="box tip"><h4>Dica</h4><div dangerouslySetInnerHTML={{ __html: fmtTxt(e.d || 'Releia o molde do comando no topo da página.') }} /></div>}
      {sol && (
        <div className="box sol"><h4>Solução</h4><pre>{e.s}</pre>
          <div className="bar"><button className="bt" onClick={() => muda(e.s)}>Copiar para a caixa</button></div>
          {e.sql ? <><h4 style={{ marginTop: 10 }}>Resultado da solução</h4><TabelaHTML t={e.sql} /></>
            : e.err ? <><h4 style={{ marginTop: 10 }}>O que acontece</h4><pre className="outp"><span className="err">{e.err}</span></pre></>
            : e.out != null && !f.includes('plot') ? <><h4 style={{ marginTop: 10 }}>Saída da solução</h4><pre style={{ color: '#cfd5e3' }}>{e.out || '(nada aparece)'}</pre></> : null}
        </div>
      )}
      {out && <SaidaView s={out} />}
    </div>
  );
}

export function ListaEx({ exs, nome, lang, schema, intro }: { exs: Exercicio[]; nome: string; lang: 'r' | 'sql'; schema: string; intro?: boolean }) {
  const { st, set } = useProgresso();
  const pre = (lang === 'r' ? 'R' : 'Q') + '|' + nome + '|';
  return (
    <div>
      {intro && !st.seenIntro && (
        <div className="intro">👋 <b>Como funciona:</b> escreva o código na caixa e clique em <b>▶ Rodar</b> (ou <span className="kbd">Ctrl</span> + <span className="kbd">Enter</span>). O {lang === 'r' ? 'R' : 'SQL'} roda aqui mesmo, no navegador (na primeira vez demora uns segundos para carregar). A plataforma compara com a saída da solução e marca como feito quando bate. Travou? Use <b>💡 Dica</b> e, por último, <b>👀 Solução</b>. <a href="#" onClick={(e) => { e.preventDefault(); set((s) => ({ ...s, seenIntro: 1 })); }}>Entendi</a></div>
      )}
      {exs.map((e, k) => <ExCard key={pre + k} e={e} id={pre + k} k={k} lang={lang} schema={schema} />)}
    </div>
  );
}

export function Pontos({ ids }: { ids: string[] }) {
  const { st } = useProgresso();
  return <span className="dots">{ids.map((id) => <i key={id} className={st.done[id] ? 'd' : ''}>{st.done[id] ? '●' : '○'}</i>)}</span>;
}
export function ContaFeitos({ ids, total }: { ids: string[]; total?: number }) {
  const { st } = useProgresso();
  return <>{ids.filter((i) => st.done[i]).length}/{total ?? ids.length}</>;
}
export function BarraFeitos({ ids }: { ids: string[] }) {
  const { st } = useProgresso();
  const n = ids.filter((i) => st.done[i]).length;
  return <div className="pbar"><i style={{ width: (ids.length ? (n / ids.length) * 100 : 0) + '%' }} /></div>;
}
export { Motor };

/* ================= DESAFIOS ================= */
function EtapaCard({ d, s, k }: { d: Desafio; s: Etapa; k: number }) {
  const id = 'D|' + d.id + '|' + k;
  const { st, marca, setCode, pronto } = useProgresso();
  const [code, setC] = useState('');
  const [tip, setTip] = useState(false), [sol, setSol] = useState(false), [ans, setAns] = useState(false);
  const [out, setOut] = useState<Saida | null>(null);
  const done = !!st.done[id];
  useEffect(() => { if (pronto && st.code[id] != null) setC(st.code[id]); }, [pronto]);
  const muda = (v: string) => { setC(v); setCode(id, v); };
  const status = (t: string) => setOut({ status: t });
  const pk = s.pk || [];

  async function prep() {
    try {
      const prev = d.steps.slice(0, k);
      await runR(prev.map((x) => x.s).join('\n'), { fresh: false, pk: [...new Set(prev.flatMap((x) => x.pk || []))], status });
      setOut({ v: { c: 'good', h: `⏩ Pronto: as soluções das etapas 1 a ${k} foram rodadas. Os objetos já existem; agora faça esta etapa.` } });
    } catch (x: any) { setOut({ v: { c: 'bad', h: 'Não consegui rodar (' + (x?.message || x) + ').' } }); }
  }
  async function rodar() {
    if (!code.trim()) { setOut({ v: { c: 'info', h: 'Escreva algum código antes de rodar 🙂' } }); return; }
    if (d.lang === 'sql') {
      status('⏳ Rodando a consulta (na 1ª vez o banco é baixado)…');
      let r;
      try { r = await runSQL(code, { url: d.u[0] }); } catch (x: any) { setOut({ v: { c: 'bad', h: 'Não consegui carregar o banco (' + x.message + ').' } }); return; }
      if (r.error) { setOut({ err: r.error, v: { c: 'bad', h: '❌ O SQL acusou um erro. Confira nomes de tabelas e colunas (eles diferenciam o que está escrito na lista de colunas acima).' } }); return; }
      let v: Saida['v'];
      if (s.sql) { if (sameValues(r.res!, s.sql)) { v = { c: 'good', h: '✅ Resultado igual ao esperado!' }; marca(id, true); } else v = { c: 'diff', h: '🤔 Diferente do esperado. Compare com 🎯 Resposta.' }; }
      setOut({ tab: r.res || null, showTab: true, v });
      return;
    }
    try {
      const res = await runR(code, { fresh: false, pk: pkgsIn(code), status });
      let v: Saida['v'];
      const miss = res.out.find((o) => o.t === 'stderr' && /object '.*' not found|objeto '.*' não encontrado/.test(o.d));
      if (miss && k > 0) v = { c: 'bad', h: '❌ Um objeto não existe ainda. Rode as etapas anteriores primeiro (ou clique em ⏩ Rodar as soluções anteriores).' };
      else if (hasErr(res)) v = { c: 'bad', h: '❌ O R mostrou um erro. Leia a mensagem em vermelho.' };
      else if ((s.m || '').includes('plot')) v = res.images.length ? { c: 'good', h: '📊 Gráfico desenhado! Compare com a 🎯 Resposta.' } : { c: 'diff', h: 'Nenhum gráfico apareceu.' };
      else if (s.out != null && normOut(s.out) === stdoutOf(res)) { v = { c: 'good', h: '✅ Saída igual à esperada!' }; marca(id, true); }
      else v = { c: 'info', h: 'Rodou! Compare o resultado com a 🎯 Resposta esperada e marque como feito quando estiver certo.' };
      setOut({ r: res, v });
    } catch (x: any) { setOut({ v: { c: 'bad', h: 'Não consegui rodar o R aqui (' + (x?.message || x) + '). Baixe a base e faça no RStudio.' } }); console.error(x); }
  }
  return (
    <div className={'exc' + (done ? ' done' : '')}>
      <div className="ch2"><span className="num">{k + 1}.</span><span className="stage">{s.stage}</span>
        {pk.length > 0 && <span className="badge pk">📦 {pk.join(', ')}</span>}
        {(s.m || '').includes('plot') && <span className="badge st">📊 gráfico</span>}
        <span className="ok-tag">{done ? '✔ feito' : ''}</span></div>
      <div className="enun" dangerouslySetInnerHTML={{ __html: fmtTxt(s.x) }} />
      <Editor value={code} onChange={muda} onRun={rodar} placeholder={d.lang === 'sql' ? '-- escreva sua consulta SQL aqui' : '# escreva seu código R aqui'} />
      <div className="bar">
        <button className="bt run" onClick={rodar}>▶ Rodar</button>
        {d.lang !== 'sql' && k > 0 && <button className="bt" onClick={prep} title={`Roda as soluções das etapas 1 a ${k}, para os objetos existirem`}>⏩ Rodar as soluções anteriores</button>}
        <button className="bt" onClick={() => setTip(!tip)}>💡 Dica</button>
        <button className="bt" onClick={() => setSol(!sol)}>👀 Solução</button>
        <button className="bt" onClick={() => setAns(!ans)}>🎯 Resposta</button>
        <button className={'bt' + (done ? ' on' : '')} onClick={() => marca(id)}>{done ? '✔ Feito' : 'Marcar como feito'}</button>
      </div>
      {tip && <div className="box tip"><h4>Dica</h4><div dangerouslySetInnerHTML={{ __html: fmtTxt(s.dd || 'Releia o enunciado e as colunas da base.') }} /></div>}
      {sol && <div className="box sol"><h4>Solução{s.z ? ' (R base)' : ''}</h4><pre>{s.s}</pre>{s.z && <><h4 style={{ marginTop: 10 }}>Alternativa com dplyr / tidyverse</h4><pre>{s.z}</pre></>}<div className="bar"><button className="bt" onClick={() => muda(s.s)}>Copiar para a caixa</button></div></div>}
      {ans && <div className="box ans"><h4>Resposta esperada</h4><p style={{ margin: '0 0 6px' }} dangerouslySetInnerHTML={{ __html: fmtTxt(s.a) }} />{s.sql ? <TabelaHTML t={s.sql} /> : s.out ? <pre style={{ color: '#cfd5e3' }}>{s.out}</pre> : null}</div>}
      {out && <SaidaView s={out} />}
    </div>
  );
}

export function DesafioView({ d }: { d: Desafio }) {
  return <>{d.steps.map((s, k) => <EtapaCard key={k} d={d} s={s} k={k} />)}</>;
}
export function LinkVoltar({ h, t }: { h: string; t: string }) { return <Link className="bt" href={h}>← {t}</Link>; }
