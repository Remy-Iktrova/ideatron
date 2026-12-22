# Sons do jogo: origem e licença

Todos os sons são **CC0** (domínio público): uso comercial liberado, sem obrigação de dar crédito. Mesmo assim, aqui fica o registro de onde cada um veio.

| Arquivos | Pacote | Autor | Licença | Página |
|---|---|---|---|---|
| `select_002`, `switch_002`, `toggle_001`, `maximize_006`, `minimize_006`, `pluck_001`, `pluck_002`, `error_006`, `confirmation_001`, `confirmation_002`, `glass_002` a `glass_006`, `drop_002` | Interface Sounds (1.0) | Kenney | CC0 (ver `LICENCA-kenney-interface-sounds.txt`) | https://kenney.nl/assets/interface-sounds |
| `impactGlass_light_000/002/004`, `impactGlass_medium_001/003` | Impact Sounds (1.0) | Kenney | CC0 (ver `LICENCA-kenney-impact-sounds.txt`) | https://kenney.nl/assets/impact-sounds |
| `bubble_02`, `splash_03`, `loop_water_01`, `loop_bubbles_1` | 40 CC0 water / splash / slime SFX | rubberduck | CC0 | https://opengameart.org/content/40-cc0-water-splash-slime-sfx |
| `bubbles-single1.wav`, `bubbles-single2.wav` | Bubble Sound Effects | BMacZero (Brian MacIntosh) | CC0 ("Optionally credit Brian MacIntosh") | https://opengameart.org/content/bubble-sound-effects |

## Trilha

| Arquivo | Faixa | Autor | Licença | Página |
|---|---|---|---|---|
| `public/musica/magic_puzzle_in-game_1_bpm110.mp3` | Magic Puzzle In-Game 1 (110 bpm, feita para loop) | MintoDog | CC0 (a página não pede crédito) | https://opengameart.org/content/magic-puzzle-in-game-1 |

A trilha (4,9 MB) fica em `public/musica/` e toca por streaming num elemento `<audio>`.

Para trocar um som: substitua o arquivo aqui, ajuste a lista em `ferramentas/gerar_sons.py` se o nome mudar e rode `npm run sons`. O script copia os sons usados para `public/sons/` (junto com este arquivo e as licenças) e gera a lista em `src/sons.ts`.
