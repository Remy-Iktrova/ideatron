# Ideatron

Minijogo sobre a etapa de **ideação do Design Thinking**, feito como trabalho em grupo da pós DIPAD/CESAR.

O jogador mistura quatro ingredientes (**rapidez**, **qualidade**, **quantidade** e **interação**) num frasco, seguindo receitas. Cada mistura certa vira uma poção, e cada poção é um **método de ideação**: Crazy 8s, Mapas Mentais, 6-3-5, Brainstorming, SCAMPER, Role Storming, Design Fiction e Pior Ideia Possível. As poções descobertas vão para um catálogo com a explicação de cada método.

**Jogar:** https://ideatron-dipad.vercel.app

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 22.18 ou mais novo.

```
npm install
npm run dev
```

Abre em http://localhost:5173. No modo de desenvolvimento, `http://localhost:5173/?som` mostra um painel de diagnóstico do áudio.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm test` | Testes de receitas, progresso e traduções (executor nativo do Node) |
| `npm run lint` | Lint (oxlint) |
| `npm run build` | Confere os tipos (TypeScript) e gera o site em `dist/` |
| `npm run preview` | Serve o `dist/` com os mesmos cabeçalhos de segurança do site publicado |
| `npm run sons` | Copia os sons de `sons/` para `public/sons/` e gera `src/sons.ts` (precisa de Python 3) |

## Estrutura

```
src/
  Ideatron.tsx      componente principal (estado do jogo, abas, arrastar, mistura)
  dados.ts          ingredientes, métodos, receitas e a lógica que reconhece a mistura
  frascos.tsx       garrafinhas de ingrediente e o frasco principal
  pocoes.tsx        poções (com o líquido animado) e o cenário
  janelas.tsx       transformação na poção, janela do método, easter eggs
  tutorial.tsx      tutorial paginado
  capa.tsx          tela de início
  som.ts            efeitos sonoros (Web Audio) e trilha
  movimento.ts      tokens e utilitários de animação
  armazenamento.ts  progresso e preferências (localStorage, com fallback de sessão)
  i18n/             textos em português do Brasil e inglês dos EUA
  conclusao.tsx     celebração das oito descobertas
  estilo.ts         CSS do jogo
  arte.ts           artes vetorizadas (gerado por ferramentas/gerar_arte.py)
  sons.ts           lista dos sons (gerado por ferramentas/gerar_sons.py)
tests/              testes (npm test)
ferramentas/        scripts Python que geram a arte e a lista de sons
referencias/        imagens originais da equipe (só no computador da equipe, fora do repositório)
public/             sons, trilha e fonte servidos pelo site
```

As decisões de design e de implementação estão registradas em [DECISOES.md](DECISOES.md).

## Idioma e progresso

O seletor com o globo troca o idioma sem perder a mistura. O jogo começa em inglês se o navegador estiver em inglês e em português nos demais casos. A escolha manual, o catálogo, o tema, o som e a visita ao tutorial ficam neste navegador, por endereço do site. Limpar os dados do site remove o progresso. Se o armazenamento estiver bloqueado, ainda é possível jogar.

Ao descobrir o oitavo método, feche a explicação para ver a conquista. O troféu no catálogo abre a celebração novamente. Reiniciar o catálogo pede confirmação e preserva as preferências.

## Publicar

O site fica na Vercel (projeto `ideatron`). Para publicar uma nova versão:

```
npx vercel deploy --prod
```

A Vercel instala as dependências e roda `npm run build`. Os cabeçalhos de segurança (CSP etc.) ficam em `vercel.json`.

Se a Vercel recusar com "The commit author doesn't have access to this team", o autor do commit (a conta do GitHub) não está ligado à conta da Vercel: conecte o GitHub em *Vercel → Account Settings → Authentication*.

## Créditos

- **Arte das poções, frascos e cenário:** equipe do projeto, vetorizada a partir das imagens originais (que não vão no repositório).
- **Efeitos sonoros:** Kenney (Interface Sounds e Impact Sounds), rubberduck e BMacZero (Brian MacIntosh), todos CC0. Detalhes em [sons/CREDITOS.md](sons/CREDITOS.md).
- **Trilha:** "Magic Puzzle In-Game 1", de MintoDog, CC0.
- **Fonte:** [Comfortaa](https://github.com/alexeiva/comfortaa), SIL Open Font License 1.1 (ver `public/fontes/OFL.txt`).

Feito com React, TypeScript e Vite, sem outras bibliotecas.
