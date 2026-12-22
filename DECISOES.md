# Ideatron: decisões do projeto

Registro das decisões tomadas até 22/12/2026, para a equipe e para quem continuar o trabalho.

## O que é

Minijogo do trabalho em grupo da pós que apresenta a etapa de **ideação do Design Thinking**. O jogador mistura ingredientes seguindo receitas, e cada poção que sai é um **método de ideação**. As poções criadas vão para um **catálogo**, que começa vazio.

A ideia anterior (quatro fases: escolher método, aprofundar, mesclar, cortar) foi trocada por esse modelo de receita mais catálogo.

## Onde está cada coisa

| Caminho | O que é |
|---|---|
| `src/Ideatron.tsx` | Componente principal: estado do jogo, abas, arrastar, mistura |
| `src/dados.ts` | Ingredientes, métodos (receitas), easter eggs, cores base e a lógica que reconhece a receita |
| `src/frascos.tsx` | Garrafinhas de ingrediente e o frasco principal |
| `src/pocoes.tsx` | Poções dos métodos (líquido vivo) e o cenário do fundo |
| `src/janelas.tsx` | Transformação na poção, janela do método e easter eggs |
| `src/tutorial.tsx` | Tutorial paginado e as cenas de cada página |
| `src/capa.tsx` | Tela de início |
| `src/som.ts` | Efeitos sonoros (Web Audio) e trilha |
| `src/diagnostico.tsx` | Painel `?som`, só no modo de desenvolvimento |
| `src/movimento.ts` | Tokens e utilitários de animação |
| `src/armazenamento.ts` | Progresso e preferências no `sessionStorage` |
| `src/estilo.ts` | Todo o CSS, incluindo a fonte Comfortaa local |
| `src/icones.tsx`, `src/uid.ts` | Ícones e id único para os SVGs |
| `src/arte.ts` | Artes vetorizadas (poções e fundo). **Gerado, não editar à mão** |
| `src/sons.ts` | Lista dos sons. **Gerado, não editar à mão** |
| `tests/receitas.test.ts` | Testes da lógica das receitas (`npm test`, executor nativo do Node) |
| `ferramentas/gerar_arte.py` | Script que gera o `arte.ts` a partir de `referencias/` |
| `ferramentas/gerar_sons.py` | Copia os sons para `public/sons/` e gera o `src/sons.ts` (`npm run sons`) |
| `referencias/` | Imagens originais da equipe (poções, frascos, fundo, telas) |
| `ferramentas/saida/` | Arquivos de inspeção do script (pode apagar) |
| `sons/` | Os sons originais (todos CC0) e `CREDITOS.md`, com origem e licença de cada um |
| `public/sons/`, `public/musica/`, `public/fontes/` | Sons, trilha e a fonte Comfortaa servidos pelo site |
| `vercel.json` | Cabeçalhos de segurança (CSP etc.) do site publicado |

Para rodar:

```
npm install
npm run dev
```

Abre em http://localhost:5173. Para testar: `npm test`. Para conferir tipos e lint: `npm run build` e `npm run lint`.

Para regerar a arte depois de trocar uma imagem em `referencias/`:

```
python -I ferramentas/gerar_arte.py
```

O script precisa de `vtracer`, `pillow`, `numpy` e `scipy`.

## Mecânica

- **4 ingredientes:** rapidez (do método), qualidade (das ideias), quantidade (de ideias), interação (entre pessoas).
- **Frasco principal:** cabe 12 doses. **Não há limite por ingrediente.** Cada card mostra um selo "×n" com quantas doses daquele ingrediente estão no frasco. O botão "−" aparece ao lado do "+ adicionar" depois da primeira dose e tira a última dose daquele ingrediente.
- **Easter egg:** 12 doses de um ingrediente só abrem um pop-up.
  - rapidez: Poção da Pressa
  - qualidade: Elixir do Perfeccionismo
  - quantidade: Poção dos Mil Post-its
  - interação: Poção da Reunião Infinita
- **Misturar:** a receita precisa bater exatamente. Se bater, a poção é descoberta e abre a janela de detalhe (descrição e "como usar"). Se não bater, aparece um aviso e as doses ficam no frasco.
- **Lista de receitas:** começa com **todas as receitas escondidas**. O olho mostra a receita e o botão "preparar", que enche o frasco sozinho. O ícone de um método ainda não descoberto fica a 28% de opacidade e acende quando a pessoa faz a poção.
- **Catálogo:** 8 cartas. As que faltam descobrir aparecem como silhueta com "?". O botão do canto superior direito vira "reiniciar catálogo" (com confirmação).
- **Capa (tela de início, 22/12/2026):** aparece toda vez que o jogo abre (componente `Capa`).
  - **Conteúdo:** o título "Ideatron", o subtítulo "misture ingredientes e descubra os métodos de ideação do Design Thinking", e o frasco grande no centro, com duas doses de cada ingrediente em faixas, borbulhando e com brilho verde-azulado atrás.
  - **Poções:** as 8 ficam flutuando em volta, com o líquido ondulando, e balançam quando o mouse passa.
  - **Começar:** o botão "começar", em verde-azulado, é o primeiro clique do jogo, então já liga o som e a trilha. Depois a capa esmaece e o tutorial abre.
  - **Botões do topo:** tema e silenciar ficam por cima da capa.
- **Tutorial (onboarding):** abre **sempre** que o jogo começa, depois da capa, a pedido do usuário, e o botão "ver tutorial" abre de novo, na página 1. É um pop-up paginado, no estilo das telas de personagem do Genshin que o usuário mandou como referência, mas no tamanho dos outros pop-ups (840 × 520).
  - **Layout:** à esquerda, uma cena em loop com uma barra de progresso embaixo, como um vídeo curto. À direita, o título, uma linha e o texto. Embaixo, "anterior", "n/5" e "próximo" (na última página, "começar!"). Para fechar: X, Esc ou clique fora. As setas ← → também navegam.
  - **Cenas:** decisão minha, em vez de print ou vídeo gravado. São montadas com as peças do próprio jogo (garrafinhas, frasco, poções, item da lista de receitas) e animadas só com CSS. Ficam nítidas em qualquer tamanho e funcionam no claro e no escuro. Com movimento reduzido, ficam paradas numa imagem que já explica o passo, porque o estilo padrão de cada peça é o quadro final.
  - **Páginas:**
    1. **bem-vindo ao Ideatron:** as poções aparecem uma a uma.
    2. **os ingredientes:** o que cada um significa, de 1 a 3 doses.
    3. **monte a mistura:** + adicionar, arrastar e segurar, −, 12 doses; na cena, uma garrafinha é arrastada e despeja.
    4. **as receitas:** o olho, preparar e o ícone apagado; na cena, um cursor clica no olho e em preparar.
    5. **misture e colecione:** o frasco vira a poção, que vai para uma carta do catálogo; no fim, uma dica do easter egg.
- **Dica de arrastar:** embaixo do título "ingredientes" aparece "dica: tente arrastar um ingrediente até o frasco", no mesmo estilo do subtítulo do frasco. Some no primeiro arraste que termina no frasco, e isso fica salvo no `sessionStorage`. Para caber a dica, a grade de ingredientes desceu 10 px.
- **Botão principal:** o texto passou de "MISTURAR POÇÃO" para "misturar poção!", porque era a única coisa toda em maiúscula.
- **Sons (21/12/2026):** todos são CC0, ou seja, domínio público, com uso comercial liberado e sem obrigação de crédito. Vêm do Kenney (Interface Sounds e Impact Sounds) e do OpenGameArt (rubberduck e BMacZero). Ver `sons/CREDITOS.md`.
  - **Como tocam:** pela Web Audio API. O mesmo som pode tocar várias vezes ao mesmo tempo, e cada vez sai uma variação sorteada com a altura um pouco diferente, para a repetição não cansar. O volume fica baixo. O áudio só liga na primeira interação, porque o navegador não deixa tocar antes.
  - **Vidro:** um tilintar ao agarrar a garrafinha, vidro batendo quando ela volta, um chacoalhar quando o frasco enche e um tilintar bem baixinho ao passar o mouse nas poções do catálogo e nas garrafinhas.
  - **Líquido:** uma bolha a cada dose, uma gota ao tirar, um respingo ao esvaziar e água corrente em loop enquanto a garrafinha está segura sobre o frasco. Na transformação, um borbulhar até o flash e um brilho de vidro no flash.
  - **Interface:** clique (olho, preparar, misturar), abas, tema, abrir e fechar pop-up, páginas do tutorial, erro na mistura errada, confirmação na poção nova e no easter egg.
  - **Volume (corrigido em 21/12/2026):** o usuário só ouvia as gotas, e nem todas. Na medição, tudo tocava entre −22 e −36 dB, e as três variações da gota diferiam em até 11 dB. Agora cada arquivo é normalizado ao carregar (`normalizar`): a parte audível vai a cerca de −12 dB, sem passar do pico. Os pesos em `VOLUME` foram reequilibrados, e os sons ficam entre −13 e −22 dB. Testado: 8 doses rápidas deram 8 gotas, e 5 doses segurando sobre o frasco deram 5 gotas. Cada variação carrega sozinha, então se uma não decodificar as outras tocam.
  - **Sons que não saíam (corrigido em 21/12/2026):** mesmo depois de subir o volume, o usuário só ouvia a gota, e só às vezes ao clicar em "+ adicionar"; segurando a garrafinha ela sempre saía. Para entender, medi o sinal na saída da página com cliques reais.
    - **A página estava certa:** cada clique tocava o som, com o áudio rodando.
    - **A causa:** entre os sons, a saída ficava em silêncio absoluto (zero). O driver do Windows ou o fone (Bluetooth e várias placas fazem isso) desliga a saída no silêncio e leva alguns décimos de segundo para religar, engolindo os sons curtos. Segurando a garrafinha, o loop de água mantinha a saída ligada.
    - **A correção:** enquanto o som está ligado e a aba visível, toca em loop um ruído grave entre −64 e −70 dB, baixo demais para ouvir (`acordarSaida`). A saída nunca chega a zero. Esse ruído para ao silenciar e quando a aba fica escondida, e aí o áudio pausa.
    - **Segundo problema encontrado:** os sons só carregavam no primeiro clique, então o primeiro som (fechar o tutorial) sempre se perdia. Agora carregam na abertura (`carregarSons`), porque decodificar não precisa de clique.
    - **Volumes refeitos pela medição:** a gota e a água somadas estouravam a 0 dB ao segurar. Agora os picos ficam entre −5 e −9 dB, e o volume geral é 0,85.
    - **Medido depois da correção, com cliques reais:** fechar o tutorial, + adicionar (3 de 3), olho, abas, tema, silenciar (saída zerada e nada toca) e religar funcionaram. Segurar, esvaziar, preparar e misturar também.
  - **Ainda sem som para o usuário (21/12/2026):** depois da correção acima, o usuário passou a não ouvir nada, nem as gotas. A pesquisa confirma problemas de saída que corta o começo dos sons (Bluetooth no Windows), de áudio suspenso pela política de autoplay e de navegador embutido sem som. Na medição dentro da página, todos os caminhos entregam sinal: WAV, OGG, tom gerado pela Web Audio e tom tocado por `<audio>`. Então o problema está entre a página e o dispositivo do usuário. Para separar as causas no ambiente dele, existe o **diagnóstico de som**: abrir o jogo com `?som` no endereço mostra o estado do áudio, a música, um medidor e 6 botões que tocam o mesmo tipo de som por caminhos diferentes. Resultado: o usuário ouviu os 6 botões, já com a trilha tocando. Então o ambiente dele toca todos os formatos, e a causa era mesmo a saída que dorme no silêncio. O ruído de −64 dB não bastava para o dispositivo dele, mas a trilha contínua mantém a saída acordada. Skills sugeridas ao usuário: SoundWeaver (sons de interface prontos) e Audiorective (Web Audio); nenhuma estava instalada.
  - **Trilha:** "Magic Puzzle In-Game 1", de MintoDog (CC0, feita para loop), em `public/musica/`. Toca por streaming num `<audio>`, com volume 0,19: a faixa tem média de −13,8 dB, então fica em cerca de −28 dB, uns 10 dB abaixo dos efeitos. Entra com fade na primeira interação. O botão de silenciar e a aba escondida pausam a trilha.
  - **Silenciar:** botão à direita do botão de tema, no mesmo estilo (40 × 40, raio 11), a pedido do usuário. O estado fica no `sessionStorage`.
  - **Movimento reduzido:** os sons tocam do mesmo jeito.
- **Save:** catálogo e tema ficam no `sessionStorage`. Duram enquanto a aba estiver aberta. Se o storage estiver bloqueado (por exemplo no Figma), o jogo funciona, só não salva.

### Receitas (escala de 1 a 3 doses)

| Método | Rapidez | Qualidade | Quantidade | Interação |
|---|---|---|---|---|
| Crazy 8s | 3 | 1 | 2 | 1 |
| Mapas Mentais | 2 | 2 | 3 | 1 |
| 6-3-5 | 1 | 2 | 3 | 2 |
| Brainstorming | 2 | 1 | 3 | 3 |
| SCAMPER | 1 | 3 | 2 | 1 |
| Role Storming | 2 | 3 | 2 | 3 |
| Design Fiction | 1 | 3 | 1 | 2 |
| Pior Ideia Possível | 3 | 1 | 3 | 2 |

As receitas das telas antigas da equipe tinham só 2 ingredientes. O usuário pediu para usar estas, de 4 ingredientes.

## Visual

- **Palco fixo de 1344 × 756**, escalado para caber na tela.
- **Fonte:** Comfortaa.
- **Cor de destaque:** teal `#0E7470`, com sombra `#09504D`. É usada no toggle de abas, no "misturar poção" e nos botões principais. O texto branco tem contraste de cerca de 5,6:1.
- **Botões secundários:** cantos com raio em torno de um quarto da altura, como o botão do olho. O toggle de tema segue esse padrão (raio 11), não é pílula.
- **Janela de detalhe:** 840 × 520, a proporção que um integrante sugeriu.
- **Sem divisão visível do palco (corrigido em 21/12/2026):** em telas com outra proporção, sobra uma faixa fora do palco de 1344 × 756.
  - O fundo escuro dos pop-ups ficava só dentro do palco, e a borda aparecia. Agora ele se estende muito além do palco (`inset: -10000px`) e cobre a tela inteira.
  - Na troca de tema, o fundo da página mudava com uma transição de 0,3 s e o fundo do palco mudava na hora, então a borda piscava. Agora o fundo da página muda na hora também. Painéis, cartas e botões continuam com a transição.

- **Cenário do topo (21/12/2026):** o usuário achou o topo cheio. A prateleira com frascos foi para o vão entre os botões de tema/som e as abas (x 254–429, y 67–153). O quadro-negro foi para o vão entre as abas e o "ver tutorial" (x 864–1126). Nenhum dos dois fica mais atrás de botão. Os deslocamentos ficam em `DESLOCA_PRATELEIRA` e `DESLOCA_QUADRO`, e a arte não mudou.

### Modo escuro e modo claro

- O toggle fica no canto superior esquerdo.
- As cores são variáveis CSS (`--fundo`, `--painel`, `--contorno` etc.).
- **Escuro:** painéis `#1F232B` com contorno branco grosso.
- **Claro:** painéis brancos com contorno `#6A7180`. O usuário achou o quase preto forte demais.
- **Cenário no modo claro:** usa as cores do escuro com a luminosidade invertida e o matiz mantido (função `paraClaro`).
- **Teal, poções e ingredientes:** iguais nos dois modos.

## Arte: fidelidade total às artes da equipe

O usuário quer que a arte fique **igual** às imagens da equipe, e reclamou de vetores "tremidos" e com "sujeira". Por isso:

- **Poções:** vetorizadas das imagens com limpeza antes do traçado. O script usa só as cores chapadas, amplia 4x, aplica filtro de moda e trata a franja de transição como fundo. Traçar a imagem direto deixava um anel escuro pontilhado no contorno, que era o tremido.
- **Tremido do anel e da rachadura (corrigido em 21/12/2026):** o usuário apontou o meio do Design Fiction e a rachadura do Pior Ideia Possível. Havia duas causas. Tons intermediários de antialias entravam na paleta como se fossem cores e viravam risquinhos e bordas onduladas. E o filtro de moda deixava as bordas com degraus. O script agora tira da paleta as cores que são mistura de duas outras e que só existem como borda fina (`tirar_antialias`). Depois do filtro de moda, ele suaviza a máscara de cada cor com uma gaussiana de 3 px (`alisar=3`). Com 5 px, as pontas das estrelas e os cantos da rachadura começavam a arredondar. Vale para as 8 poções: nas outras, muda só um pouco a lisura das bordas. O fundo não mudou.
- **Formas simples:** desenhadas no código com geometria medida pixel a pixel na referência, em vez de traçadas. Isso vale para o frasco principal, as garrafinhas de ingrediente e o quadro do fundo.
- **Frasco principal:** o líquido **não encosta no vidro**. Há um recuo de 11 unidades, e o usuário disse que isso faz parte da identidade visual. 12 doses enchem o corpo até perto do gargalo.
- **Vãos das poções:** os que deixam ver o fundo (o miolo do 8, entre o anel e o foguete do Design Fiction) são transparentes. Os olhos das máscaras e a rachadura da lâmpada são desenho escuro e continuam opacos, porque no modo claro ficariam brancos.
- **Lâmpadas do fundo:** ficaram de fora, a pedido do usuário.
- **Como conferir:** ampliar o resultado no navegador (4x) e comparar com a referência antes de entregar.

## Brilho da capa no modo claro

- O brilho verde-azulado atrás do frasco da capa usava o teal escuro (`#0E7470`) nos dois modos. Sobre o fundo claro, isso dava um verde acinzentado com cara de sujo (saturação de ~24%). Em 22/12/2026, a pedido do usuário, o modo claro passou a usar um verde-água mais claro e saturado: `rgba(64,222,206,.42)` no centro e `rgba(150,240,230,.3)` no meio, com ~61% de saturação. O modo escuro não mudou.

## Sons na capa

- **Problema:** o áudio só era criado no primeiro clique ou tecla, e na capa o primeiro clique costuma ser o "começar". Por isso o tilintar das poções ao passar o mouse nunca tocava na capa.
- **Agora:** o contexto de áudio nasce na abertura (`criarAudio`). Onde o navegador deixa tocar sem gesto (navegador do app, sites com histórico de mídia), o tilintar já sai na capa. No Chrome, o contexto nasce suspenso: passar o mouse não conta como gesto, então o som libera no primeiro clique em qualquer lugar da página. Isso é regra do navegador e não tem como contornar. Antes do primeiro gesto, `tocar` ignora os sons quando o contexto está suspenso, para eles não saírem todos atrasados depois.
- **Trilha:** continua esperando o primeiro clique (`audio.ligado`).
- **"começar":** ganhou o som de clique.

## Site publicado (Vercel)

- **Código no GitHub:** https://github.com/Remy-Iktrova/ideatron (público desde 22/12/2026, a pedido do usuário; ramo `main`). A pedido do usuário, `referencias/` (arte original da equipe) e `promocional/` (pôsteres) ficam **fora do repositório**, só no computador: estão no `.gitignore` e foram apagadas também do histórico de commits antes de enviar. Para regerar a arte (`gerar_arte.py`) é preciso ter a pasta `referencias/` local. Como o GitHub ainda servia os commits antigos pelo código (hash), o repositório foi apagado e recriado com o mesmo nome e o histórico limpo (conferido: os commits antigos dão 404 e a API diz que não existem). Os commits deste computador usam o e-mail "noreply" do GitHub, para não expor o e-mail pessoal. O `.gitignore` deixa de fora `.env*`, `.vercel/`, `node_modules/`, `dist/` e as saídas de inspeção dos scripts.
- **Endereço:** https://ideatron-dipad.vercel.app (o usuário trocou o domínio; o primeiro era ideatron-gamma.vercel.app), projeto `ideatron` na equipe `iktrovato` da Vercel. Publicado em 22/12/2026. O caminho do code layer no Figma não funcionou: os botões não respondiam.
- **Publicação recusada depois do git (22/12/2026):** com a pasta virando repositório, a Vercel CLI passou a mandar o autor do commit (conta Remy-Iktrova do GitHub), que não está ligado à conta da Vercel, e a publicação foi recusada ("The commit author doesn't have access to this team"). Solução definitiva: conectar o GitHub na conta da Vercel. Paliativo usado: publicar a partir de uma cópia da pasta sem `.git`.
- **Como atualizar:** na pasta do projeto, rodar `npx vercel deploy --prod`. A Vercel instala as dependências e roda `npm run build` sozinha. A pasta já está ligada ao projeto (`.vercel/`).
- **Fica de fora do envio:** `.vercelignore` exclui `ferramentas/`, `promocional/`, `referencias/`, `sons/` (os usados vão copiados em `public/sons/`), `dist/`, `node_modules/`, `.env*` e os `.md`.
- **Conferido no ar:** capa, tutorial ("bem-vindo ao Ideatron"), arquivo da trilha (200, 4,9 MB), sons e adição de doses, sem erros no console.

## Versão em pé (celular e tablet), 22/12/2026

Pedido do usuário: a poção principal no centro, os ingredientes embaixo dela numa versão compacta e a lista de receitas em cima, também compacta.

- **Quando entra:** sempre que a tela é mais alta que larga (largura / altura abaixo de 0,85, constante `RETRATO_ABAIXO` em `Ideatron.tsx`). Celular e tablet em pé usam o palco em pé. Tablet deitado e computador continuam com o palco de 1344 × 756, sem nenhuma mudança.
- **Palco em pé:** 430 × 880 unidades, escalado como o deitado. Em celular ele ocupa quase a tela toda (escala ~0,87 num celular de 375 px), então os textos ficam em tamanho legível.
- **De cima para baixo:**
  - barra: tema, som, abas e um botão "?" para o tutorial (no catálogo, o "?" vira o botão de reiniciar);
  - **receitas compactas:** grade 4 × 2 com as poções (a silhueta até ser descoberta). Tocar numa mostra, na linha de baixo, a receita dela e o botão "preparar";
  - **frasco principal** no centro, um pouco menor (altura 216, `ALTURA_FRASCO_RETRATO`), com "esvaziar" e "misturar poção!";
  - **ingredientes compactos:** os 4 numa linha, com as garrafinhas no tamanho normal, nome e botões + e − (só ícone; o nome acessível continua "adicionar rapidez" etc.). Arrastar até o frasco funciona com o dedo.
- **Catálogo:** 2 colunas × 4 linhas, sem rolagem.
- **Hierarquia das bordas (pedido do usuário depois de ver no celular):** em pé, só o painel do frasco mantém a borda cheia (`--contorno`: branca no escuro, `#6A7180` no claro). Receitas e ingredientes usam `--contorno-2`, uma borda mais apagada (`#8D939E` no escuro, `#B4BBC6` no claro), para a poção principal se destacar. No computador as três bordas continuam iguais.
- **Respiro (ajuste pedido pelo usuário depois de testar no celular):** os botões "preparar" e +/− e as bordas dos painéis estavam apertados. Agora há 12 unidades entre os painéis e embaixo do último, 14 nas laterais, 12 a 14 entre os botões e as bordas, e 8 entre os cards. Para caber sem encolher o resto (num celular comum quem limita é a altura), o frasco foi para 216 de altura e as garrafinhas ficaram 10% menores em pé.
- **Janelas:** em coluna (arte em cima, texto embaixo), largura 404. O tutorial põe o texto em cima e a cena embaixo (a cena encolhe um pouco com `zoom`), com altura mínima fixa para a janela não pular entre as páginas. Com uma janela aberta, os botões de tema e som ficam embaixo do escurecido.
- **Capa:** título, frasco e "começar" no centro; quatro poções dos lados do frasco e quatro numa fileira embaixo do botão.
- **Cenário do fundo:** fica de fora em pé (a arte foi desenhada para a tela deitada); aparece só a cor de fundo.
- **Celular deitado:** mostra "vire o celular em pé para jogar" (tela de toque com altura até 500 px), porque o palco deitado ficaria pequeno demais para ler.
- **Testado** no navegador: celular 375 × 812 (capa, tutorial nas 5 páginas, receita → preparar → misturar → transformação → janela do método → catálogo, arrastar até o frasco), tablet 768 × 1024 no modo claro, e computador 1280 × 800 sem mudanças. O aviso de celular deitado depende de tela de toque e não deu para simular.

## Qualidade e segurança (22/12/2026)

Feito depois de uma revisão de código e de segurança pedida pelo usuário:

- **Código dividido em módulos:** o antigo `MaquinaDeIdeias.tsx` (3.274 linhas) virou 15 arquivos por assunto (ver "Onde está cada coisa"). Cada arquivo exporta só o que os outros usam, e os `.tsx` só exportam componentes (o lint do Fast Refresh fica limpo).
- **Testes:** `tests/receitas.test.ts`, com o executor nativo do Node (`npm test`), sem bibliotecas novas. Cobre: 8 métodos com ids únicos, receitas de 1 a 3 doses que cabem no frasco, nenhuma receita repetida, cada receita forma o seu método em qualquer ordem, uma dose a mais ou a menos não forma, e easter eggs para todos os ingredientes.
- **Sons como arquivos:** saíram do base64 no `sons.ts` (856 KB) para `public/sons/` (626 KB, com cache próprio do navegador).
- **Fonte local:** a Comfortaa (SIL OFL 1.1) é servida de `public/fontes/`, só os subconjuntos latin e latin-ext. O site não chama mais o Google Fonts, que recebia o IP de quem abria o jogo.
- **Diagnóstico de som:** o painel `?som` só existe no `npm run dev`. No site publicado, nem o código dele vai junto.
- **Cabeçalhos de segurança:** `vercel.json` manda CSP (só recursos do próprio site; estilos inline e imagens `data:` liberados, porque a arte usa), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` e `Cross-Origin-Opener-Policy`. **Não** bloqueia o site de ser embutido em outra página (sem `frame-ancestors`), para dar para colocar o jogo num portfólio. O `vite preview` usa os mesmos cabeçalhos, para testar antes de publicar.
- **`.env.local` apagado:** só tinha o token temporário da Vercel CLI, que o jogo não usa. `.gitignore` e `.vercelignore` continuam ignorando `.env*`.
- **README** reescrito em português.
- **Ícone da aba:** `public/favicon.svg` é a poção do **Design Fiction** (escolha do usuário), tirada da arte vetorizada da equipe (`src/arte.ts`, centralizada num quadrado). Antes foi o logo do Vite e, por pouco tempo, o frasco da capa. Conferido em 16, 32, 64 e 128 px, em fundo claro e escuro.
- **Contagem de acessos (22/12/2026):** Vercel Web Analytics, ativado pelo usuário no painel. O `src/main.tsx` carrega `/_vercel/insights/script.js` só em produção (no localhost não). Sem cookies e sem nada visível no site; os números ficam em *Vercel → projeto ideatron → Analytics*. Plano Hobby: até 50.000 eventos por mês; passando disso, a contagem pausa até o mês seguinte. Conta visitas, não ações dentro do jogo (eventos personalizados exigem o plano Pro). Conferido no ar: o envio da visita (`/_vercel/insights/view`) responde 200 e a CSP não bloqueia.
- **Publicação depois do git:** o usuário conectou o GitHub na conta da Vercel, e o `npx vercel deploy --prod` voltou a funcionar direto da pasta do projeto.

## Nome do jogo

- **Ideatron** (trocado em 22/12/2026, a pedido do usuário; antes era "Máquina de Ideias"). Nos textos, o nome é masculino: "bem-vindo ao Ideatron". A troca vale para o título da capa, o título da aba, o tutorial e o rótulo de acessibilidade. O componente principal virou `Ideatron.tsx`. As chaves do `sessionStorage` (`maquina-de-ideias:*`) mantêm o nome antigo, porque são internas e trocar as chaves apagaria o progresso salvo.

## Imagens promocionais (22/12/2026, pasta `promocional/`)

> O usuário preferiu manter a capa do jogo (a do localhost) em vez destes pôsteres. Eles ainda trazem o nome antigo.

- **`poster-alquimia.png`** (2160×2700, 4:5): feito com a skill canvas-design e a filosofia "Alquimia Sistemática" (`filosofia-visual.md`). Usa só a arte real do jogo: o frasco da capa no centro com as quatro camadas, as 8 poções numa órbita com régua circular (tipo astrolábio), arcos nas cores dos ingredientes, rótulos curvos em DM Mono e título em Comfortaa. As poções ficam a 22,5° do eixo, para o frasco e o título respirarem.
- **`poster-hf-qwen.png`** (1104×1472, 3:4): ilustração gerada no Hugging Face (Space `mcp-tools/Qwen-Image`, chamado pela API pública do Gradio, porque o conector está com `gradio=none` e não deixa invocar). A IA escreveu o título errado ("Máqiua", "Coolecofe"), então a arte foi gerada **sem texto** (`hf-base-sem-texto.png`) e a tipografia do jogo (Comfortaa) foi aplicada por cima. As poções da IA só lembram as da equipe: servem para divulgação, não substituem a arte.

## Como o usuário gosta de trabalhar

- Respostas em português, organizadas e com próximos passos claros.
- Testar no navegador e analisar o resultado ampliado antes de dizer que ficou pronto.
- Fidelidade às artes da equipe vem antes de "redesenhar do meu jeito".

## Próximos passos

1. **Animações**, nesta ordem:
   1. ✅ **Reações do frasco a cada dose** (feito em 21/12/2026): uma gota cai pelo gargalo (120 ms), a camada sobe, respinga, a superfície ondula e o frasco "amassa" (220 ms). Remover encolhe a camada e as de cima descem para fechar o vão. Esvaziar baixa o líquido todo. Ao chegar a 12 doses, o frasco dá um tremidinho. A mistura errada faz "não" na hora (balanço lateral de 320 ms e fumacinha), sem os 900 ms de espera de antes. O "preparar" usa uma versão leve, sem gota, respingo nem amassar. Cada dose tem um id próprio, então tirar uma camada do meio anima a camada certa.
   2. ✅ **Arrastar a garrafinha até o frasco** (feito em 21/12/2026), mantendo o botão. O arraste só começa depois de 4 px de movimento: antes disso é um clique, que não faz nada. Enquanto arrasta, uma cópia segue o cursor inclinando até 15° conforme a velocidade, e a garrafinha original fica apagada. **Despejo contínuo (ajuste pedido pelo usuário):** enquanto a pessoa segura a garrafinha sobre o frasco, um brilho na cor do ingrediente acende atrás dele, a garrafinha vai para cima do gargalo e vira 115°, e um filete corre sem parar. A primeira dose entra em 260 ms e depois uma a cada 380 ms, cada uma com a reação da animação 1. Não precisa levar a garrafinha de volta entre uma dose e outra. Tirar de cima do frasco para o despejo: o filete fecha e a garrafinha volta a seguir o cursor. Para sair, há uma folga de 24 px, para o despejo não ligar e desligar na borda. Quando o frasco enche, o despejo para sozinho. Ao soltar, a garrafinha volta para o lugar com uma mola (~0,44 s). Arrastar e soltar rápido no frasco, antes da primeira dose, ainda despeja uma dose. Com movimento reduzido, segurar sobre o frasco também vai adicionando doses, só que sem virar a garrafinha e sem filete.
   3. ✅ **Transformação** (feito em 21/12/2026), no componente `Transformacao`: o frasco treme cada vez mais forte (0–450 ms), as camadas viram a cor da poção (120 ms), o frasco fica branco (380 ms), vem um flash e no lugar surge a silhueta branca da poção do método, que passa um pouco do tamanho e assenta (560 ms), a cor aparece (880 ms), e em 1150 ms a janela de detalhe abre enquanto a poção voa do frasco até o lugar dela na janela (420 ms). Primeira vez: a janela abre em ~1,2 s e a poção chega em ~1,6 s. Poção já descoberta: tudo em 60% do tempo (~0,7 s e ~1,2 s). O branco tem um contorno brilhando na cor da poção, para aparecer também no modo claro, onde o painel é branco. Um clique ou Esc/Enter/espaço pula direto para a janela. O Esc durante o voo não fecha a janela junto. O frasco volta vazio, com fade, quando a janela abre. A mistura errada continua com o "não" da animação 1. Com movimento reduzido, a mistura vira a cor da poção e a janela abre em ~0,25 s, sem transformação.
   4. ✅ **Líquido vivo** (feito em 21/12/2026):
      - **Frasco principal:** a superfície vira uma senoide sutil (amplitude 2, comprimento 60) que desliza em loop de 2,6 s. A crista tem a cor da camada de cima e um brilho branco. Nos vales, a cor do vidro "apaga" a camada. O recuo do líquido em relação ao vidro continua igual.
      - **Garrafinhas:** a primeira versão (uma rotação de ±2,5°) ficou invisível, e o usuário disse que o líquido não mexia. Agora as duas ondas da arte, a de trás mais escura e a da frente, correm em sentidos opostos (3,2 s e 4,6 s). Elas têm a mesma altura e forma das ondas desenhadas, e cada garrafinha começa num tempo diferente.
      - **Arrastando:** o líquido da cópia tenta ficar de pé, girando ao contrário da garrafinha (85%), preso a uma mola leve. Assim ele balança, passa do ponto e assenta. A pedido do usuário, o líquido da garrafinha segura ficou mais evidente: as ondas correm mais rápido (1,4 s e 2 s), ficam 1,7x maiores assim que ela é agarrada e chegam a 3x sacudindo, e acalmam quando ela para. A mola do balanço também ficou mais solta, então o líquido vai e volta mais vezes. Na pose de despejo, o líquido escorre para o lado da boca.
      - **Poções dos métodos:** vale nas cartas descobertas do catálogo e na janela de detalhe.
        - A primeira tentativa deslocava só os caminhos na cor do líquido. Isso não funcionou no Crazy 8s, no Mapas Mentais, no Brainstorming e no SCAMPER: o traçado empilha camadas, o líquido é uma forma grande no fundo e quem desenha a superfície é o vidro por cima.
        - A segunda tentativa deslocava uma cópia da poção inteira numa faixa em volta da superfície. O usuário apontou que isso entortava os reflexos do vidro (SCAMPER), o contorno do vidro (buraco de cima do 8) e o reflexo colorido (tubos do Mapas Mentais). Só o líquido deve mexer.
        - Agora o `gerar_arte.py` gera, para cada superfície (`SUPERFICIES`, medidas na imagem limpa), uma imagem "limpa" da faixa e uma máscara, e grava as duas no `arte.ts`, no campo `onda`.
        - A imagem limpa tem só o líquido (cores em `LIQUIDO`) e o vidro até 34 unidades acima dele. Reflexos, contornos e bolhas são apagados e preenchidos com a cor vizinha.
        - Uma abertura morfológica de raio 9 tira as linhas finas da mesma cor do líquido, como as bordas dos tubos do Mapas Mentais.
        - No jogo, um filtro desloca só a imagem limpa (`feDisplacementMap`) e recorta pela máscara. Os reflexos, contornos e bolhas da arte original ficam fora da máscara, então não mexem. A força da onda some nas bordas da faixa.
        - A inspeção da zona de cada poção fica em `ferramentas/saida/<poção>-liquido.png` (o que aparece cinza escuro fica parado).
        - O Mapas Mentais tem duas superfícies, os bulbos dos braços e o corpo, e as duas ondulam, como o usuário pediu. No Role Storming, a onda começa só abaixo dos olhos das máscaras (y=610), para eles não tremerem.
        - Um relógio único atualiza a onda a ~30 quadros por segundo. Com as 8 cartas abertas, o catálogo roda a 165 fps.
      - **Bolhas:** são as bolhas que a própria arte já tem que sobem, a pedido do usuário. As bolhinhas brancas que eu tinha inventado foram removidas.
        - O `gerar_arte.py` acha as bolhas (`bolhas_da_arte`): manchas pequenas e redondas cercadas de líquido. Estrelas ficam de fora porque ocupam pouco da própria caixa. Reflexos do vidro ficam de fora porque não estão cercados de líquido. Olhos e bocas das máscaras ficam de fora porque são escuros.
        - Bolhas da cor da faixa clara contam, porque o "corpo" do líquido (`CORPO`) é separado da faixa.
        - Para cada bolha, o script calcula quanto ela pode subir sem sair do líquido (até 160 unidades), para nenhuma atravessar parede de vidro.
        - No jogo, os caminhos dessas bolhas vão para cima das faixas de onda. Cada um sobe com um leve balanço, some perto do topo e reaparece no lugar, cada bolha no seu tempo. Vale nas cartas do catálogo e na janela de detalhe.
        - Algumas bolhinhas minúsculas da referência (raio ~7) já eram descartadas pelo traçado e não aparecem na arte, então não animam.
      - **Catálogo e garrafinhas, ao passar o mouse:** a poção (ou a garrafinha de ingrediente) balança de leve, como se tivesse sido esbarrada. Ela inclina para o lado contrário de onde o mouse entrou (até 3,5°) e volta oscilando em 0,9 s (`balancarPocao`). As cartas ainda não descobertas não balançam, e a garrafinha não balança enquanto alguma está sendo arrastada.
      - **Janela de detalhe:** além do líquido e das bolhas, a poção respira (escala até 1,02) e um brilho diagonal passa a cada 5 s. O brilho usa a própria arte da poção como máscara (`mascaraPocao`), então nunca sai do desenho.
      - **Movimento reduzido:** nenhum desses loops roda, e o líquido não balança no arraste.

   Como as animações são feitas: os tokens `MOV` (durações) e `CURVA` (curvas) ficam em `src/movimento.ts`, e toda animação usa só esses valores. As animações em JS usam a Web Animations API (`el.animate`), nativa do navegador. Uma animação nova substitui a anterior partindo de onde ela está, por isso cliques rápidos não travam nem formam fila. Toda animação em JS checa `prefers-reduced-motion` com `semMovimento()`, porque a regra de CSS não alcança o JS.

   Para testar: se "Efeitos de animação" estiver desligado no Windows (Configurações > Acessibilidade > Efeitos visuais), o navegador informa `prefers-reduced-motion: reduce` e o jogo não anima. Neste computador estava desligado e foi ligado em 21/12/2026. Para testar o modo sem movimento, basta desligar de novo.

   Regras para as animações: nada de bibliotecas novas (CSS e JS), só transform e opacidade, animações que se interrompem em vez de entrar em fila, e respeitar `prefers-reduced-motion`. Usar as skills de animação instaladas (UI Motion Kit e audit-suite, com web-animation-design e emil-design-engineering).
2. ✅ **Tutorial** (feito em 21/12/2026, ver "Mecânica").
3. ~~**Teste no Figma (code layers):**~~ descartado em 22/12/2026: os botões não respondiam no Figma, e o jogo foi publicado como site (ver "Site publicado").
