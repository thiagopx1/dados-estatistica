import Link from 'next/link';
import { CONCEITOS, COMANDOS, PROBLEMAS, GLOSSARIO, EXERCICIOS, SIMBOLOS, totalExercicios } from '@/lib/conteudo';
import { Continuar } from '@/components/Marcas';
import BotaoBusca from '@/components/BotaoBusca';

export default function Inicio() {
  const nC = CONCEITOS.reduce((s, g) => s + g.items.length, 0);
  const nF = CONCEITOS.reduce((s, g) => s + g.items.reduce((a, e) => a + (e.fx?.length || 0), 0), 0);
  const nS = SIMBOLOS.reduce((s, g) => s + g.items.length, 0);
  const nR = COMANDOS.filter((g) => g.lang === 'r').reduce((s, g) => s + g.items.length, 0);
  const nQ = COMANDOS.filter((g) => g.lang === 'sql').reduce((s, g) => s + g.items.length, 0);
  const nP = PROBLEMAS.reduce((s, g) => s + g.items.length, 0);
  const nG = GLOSSARIO.reduce((s, g) => s + g.items.length, 0);
  const cards = [
    { h: '/conceitos', e: '💡', t: 'Conceitos', p: 'Cada conceito com analogia, exemplo do dia a dia, figura interativa e exemplo resolvido.', s: `${nC} conceitos` },
    { h: '/formulas', e: 'Σ', tx: true, t: 'Fórmulas', p: 'Todas as fórmulas com cada letra colorida e explicada: o que é, como se lê e quanto vale no exemplo.', s: `${nF} fórmulas` },
    { h: '/simbolos', e: 'α', tx: true, t: 'Letras e símbolos', p: 'μ, σ, α, β, Δ, Σ, x̄, p̂… o que cada um quer dizer, com exemplos simples.', s: `${nS} símbolos` },
    { h: '/comandos', e: '📘', t: 'Comandos R e SQL', p: 'O dicionário organizado por assunto, com molde, peça por peça e exemplos que rodam aqui.', s: `${nR} de R · ${nQ} de SQL` },
    { h: '/problemas', e: '🧩', t: 'Como fazer…', p: 'Exercícios das listas e gabaritos resolvidos e explicados linha a linha.', s: `${nP} soluções` },
    { h: '/exercicios', e: '🏋️', t: 'Exercícios', p: 'Pratique cada comando com correção automática, sem instalar nada.', s: `${totalExercicios()} exercícios` },
    { h: '/desafios', e: '🏆', t: 'Desafios', p: 'Projetos com bases reais: importar, limpar, analisar e fazer gráficos.', s: `${EXERCICIOS.des.length} desafios` },
    { h: '/glossario', e: '📖', t: 'Glossário', p: 'As palavras técnicas das aulas explicadas em português claro.', s: `${nG} termos` },
    { h: '/guia', e: '🧭', t: 'Guia rápido', p: 'RStudio em 1 minuto, anatomia de um comando, erros comuns e roteiro para qualquer base.', s: 'comece por aqui' },
  ];
  return (
    <div className="content wide">
      <div className="hero">
        <h1>Estatística e análise de dados, peça por peça 📊</h1>
        <p>Os conceitos, fórmulas e comandos da Pós em Análise de Dados da UFG explicados do jeito mais visual possível, com figuras para mexer e exercícios de R e SQL que rodam aqui mesmo, no navegador.</p>
        <BotaoBusca />
        <div className="stats">
          <span className="stat"><b>{nC}</b>conceitos</span><span className="stat"><b>{nF}</b>fórmulas explicadas</span><span className="stat"><b>{nR + nQ}</b>comandos</span><span className="stat"><b>{totalExercicios()}</b>exercícios</span>
        </div>
      </div>
      <div className="hgrid">
        <Continuar />
        {cards.map((c) => (
          <Link key={c.h} href={c.h} className="hc"><span className={'e' + (c.tx ? ' tx' : '')}>{c.e}</span><h3>{c.t}</h3><p>{c.p}</p><small>{c.s}</small></Link>
        ))}
      </div>
      <section className="grp" style={{ marginTop: 30, ['--a' as any]: 'var(--y)' }}>
        <h2>As matérias do curso</h2>
        <div className="grid">
          {CONCEITOS.map((g) => (
            <Link key={g.slug} href={'/conceitos#' + g.slug} className="cc" style={{ ['--a' as any]: g.color }}>
              <h3>{g.title.split(' (')[0]}</h3><p>{g.intro}</p><div className="ft"><span className="mini">{g.items.length} conceitos</span></div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
