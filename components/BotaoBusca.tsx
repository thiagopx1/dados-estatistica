'use client';
export default function BotaoBusca() {
  return <button className="sbtn" onClick={() => window.dispatchEvent(new Event('abrir-busca'))}>🔍 <span>O que você quer entender hoje? (ex.: desvio padrão, valor-p, mi)</span><span className="kbd">Ctrl K</span></button>;
}
