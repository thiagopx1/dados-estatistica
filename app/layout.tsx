import type { Metadata, Viewport } from 'next';
import 'katex/dist/katex.min.css';
import './globals.css';
import Shell from '@/components/Shell';
import { ProgressoProvider } from '@/components/Progresso';
import { authOn } from '@/lib/auth';
import { CONCEITOS, COMANDOS, PROBLEMAS, GLOSSARIO, EXERCICIOS, SIMBOLOS, totalExercicios } from '@/lib/conteudo';

export const metadata: Metadata = {
  title: { default: 'Dados & Estatística · Pós UFG', template: '%s · Dados & Estatística' },
  description: 'Conceitos de estatística com figuras interativas, fórmulas explicadas item por item, letras gregas, dicionário de comandos R e SQL e exercícios que rodam no navegador.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0f1117' };

const ct = {
  conceitos: CONCEITOS.reduce((s, g) => s + g.items.length, 0),
  formulas: CONCEITOS.reduce((s, g) => s + g.items.reduce((a, e) => a + (e.fx?.length || 0), 0), 0),
  simbolos: SIMBOLOS.reduce((s, g) => s + g.items.length, 0),
  comandos: COMANDOS.reduce((s, g) => s + g.items.length, 0),
  problemas: PROBLEMAS.reduce((s, g) => s + g.items.length, 0),
  glossario: GLOSSARIO.reduce((s, g) => s + g.items.length, 0),
  exercicios: totalExercicios(),
  desafios: EXERCICIOS.des.length,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <ProgressoProvider authOn={authOn}>
          <Shell ct={ct}>{children}</Shell>
        </ProgressoProvider>
      </body>
    </html>
  );
}
