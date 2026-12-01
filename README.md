# dados-estatistica

Conceitos, comandos e exercícios das aulas de Análise de Dados e Estatística da Pós da UFG.

Plataforma de estudo com:

- **💡 Conceitos** (55): ideia em uma frase, analogia, animação do dia a dia, figura interativa, fórmula peça por peça, exemplo resolvido, código R que roda no navegador, interpretação e cuidados.
- **Σ Fórmulas** (78): cada fórmula em LaTeX com uma historinha em desenhos e as partes coloridas e explicadas (como se lê, o que significa, valor no exemplo).
- **α Letras e símbolos** (53): μ, σ, α, β, Δ, Σ, x̄, p̂… com leitura, significado, historinha em desenhos, exemplo e onde aparecem.
- **Menu secundário** em cada seção, com todos os itens agrupados e um filtro.
- **📘 Comandos** R e SQL (259), **🧩 Como fazer…** (117 problemas resolvidos) e **📖 Glossário** (61 termos).
- **🏋️ Exercícios** (777) e **🏆 Desafios** (8) com R ([webR](https://docs.r-wasm.org/webr/)) e SQL ([sql.js](https://sql.js.org)) rodando no navegador, com correção automática.
- **📈 Progresso** salvo no navegador e, com login Google opcional, no banco Neon.

Feito com [Next.js](https://nextjs.org) e publicado na [Vercel](https://vercel.com).

## Onde fica cada coisa

| Pasta | O quê |
|---|---|
| `scripts/fontes/` | **O conteúdo** em arquivos de texto (é aqui que se edita). |
| `scripts/gerar_conteudo.py` | Converte `scripts/fontes` nos JSON de `content/` e no índice de busca `public/busca.json`. |
| `content/` | Conteúdo pronto em JSON (gerado: não edite à mão). |
| `app/` | As páginas do site. |
| `components/` | Peças da interface (menu, busca, fórmulas, exercícios…). |
| `lib/widgets.js` | As figuras interativas dos conceitos (SVG + JavaScript). |
| `lib/motor.ts` | Os motores que rodam R e SQL no navegador. |

### Formato dos arquivos de conteúdo

```
@G Nome do grupo | #cor | introdução
@@ Nome do item
::o o que é, em uma frase
::q analogia / quando usar
::s
fórmula ou molde (várias linhas)
::p peça | explicação
::e
código de exemplo
::r
saída esperada
::a cuidado ou erro comum
::v veja também | C:Nome de um conceito
```

Fórmulas, exemplos do dia a dia e as historinhas ilustradas das fórmulas (`::pic`) ficam em `scripts/fontes/extras_conceitos.txt`; os símbolos em `scripts/fontes/simbolos.txt`; as animações "No dia a dia" de cada conceito em `scripts/fontes/cenas.txt` (o formato está explicado no topo de cada arquivo).

Arquivos por disciplina (o gerador junta todos, na ordem em que aparecem no menu):

| Disciplina | Conceitos | Comandos | Problemas | Glossário | Extras / cenas |
|---|---|---|---|---|---|
| Programação, Linguagem R, Banco de Dados, Estatística Descritiva | `conc.txt` | `rcmd.txt`, `qcmd.txt` | `rprob.txt`, `qprob.txt` | `glos.txt` | `extras_conceitos.txt`, `cenas.txt` |
| Análise Estatística para Data Science | `conc_mod2.out.txt` | `rcmd_mod2.out.txt` | `rprob_mod2.out.txt` | `glos_mod2.txt` | idem |
| Várias populações, Tópicos de Amostragem, Fundamentos de Big Data, Big Data Analytics | `conc_mod3.txt`, `conc_amostragem.txt`, `conc_bigdata.txt` | `rcmd_mod3.txt`, `qcmd_mod3.txt` | `rprob_mod3.txt` | `glos_mod3.txt` | `extras_mod3.txt`, `cenas_mod3.txt` |

As figuras interativas ("Mexa e veja") ficam em `lib/widgets.js`; cada conceito aponta para uma delas com `::w nome`.

Depois de editar, rode:

```bash
python3 scripts/gerar_conteudo.py   # ou: npm run conteudo
```

## Rodar no computador

```bash
npm install
npm run dev     # abre em http://localhost:3000
```

## Banco de dados e login (opcional)

O site funciona sem nada configurado. Para ativar o login com Google e salvar o progresso no banco:

1. No painel do Neon (ou em Vercel → Storage → seu banco → Open in Neon), ative o **Auth** e permita o login com **Google**.
2. Na Vercel, em **Settings → Environment Variables**, confira/adicione:
   - `DATABASE_URL`: já criada pela integração Neon.
   - `NEON_AUTH_BASE_URL`: a "Auth URL" mostrada no Neon (Auth → Configuration).
   - `NEON_AUTH_COOKIE_SECRET`: um texto aleatório com pelo menos 32 caracteres.
3. Faça um novo deploy. A tabela `progresso` é criada sozinha no primeiro login.

## Licença

GPL-3.0. Conteúdo escrito para estudo a partir das aulas da Pós em Análise de Dados (UFG).
