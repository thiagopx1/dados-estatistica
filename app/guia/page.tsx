import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';

export const metadata = { title: 'Guia rápido' };

export default function Guia() {
  let html = fs.readFileSync(path.join(process.cwd(), 'content', 'guia.html'), 'utf-8');
  return (
    <div className="content">
      <div className="ph"><h1>🧭 Guia rápido</h1><p>Como usar a plataforma, o RStudio em 1 minuto, a anatomia de um comando, as mensagens de erro mais comuns e um roteiro para qualquer base nova.</p></div>
      <div className="card">
        <h3 style={{ color: 'var(--y)' }}>As seções da plataforma</h3>
        <ul style={{ paddingLeft: 22, margin: 0 }}>
          <li><Link href="/conceitos">💡 Conceitos</Link>: a teoria explicada com analogias, um exemplo do dia a dia, figuras em que você pode mexer, a fórmula peça por peça e um exemplo resolvido.</li>
          <li><Link href="/formulas">Σ Fórmulas</Link>: todas as fórmulas do curso num só lugar, com cada letra explicada (passe o mouse sobre uma parte para destacá-la).</li>
          <li><Link href="/simbolos">α Letras e símbolos</Link>: o que significa μ, σ, α, β, Δ, Σ, x̄, p̂… e como se lê cada um.</li>
          <li><Link href="/comandos">📘 Comandos</Link>: o dicionário de R e SQL. Cada comando tem o molde, peça por peça, exemplo (que você pode rodar aqui) e os exercícios dele.</li>
          <li><Link href="/problemas">🧩 Como fazer…</Link>: os exercícios das listas e gabaritos, resolvidos e explicados linha a linha.</li>
          <li><Link href="/exercicios">🏋️ Exercícios</Link> e <Link href="/desafios">🏆 Desafios</Link>: pratique com R e SQL rodando no navegador, com correção automática.</li>
          <li>A <b>busca</b> (<span className="kbd">Ctrl</span> + <span className="kbd">K</span> ou a tecla <span className="kbd">/</span>) procura em tudo e ignora acentos: experimente “media”, “juntar”, “sigma”, “NA”.</li>
        </ul>
      </div>
      <div className="st" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
