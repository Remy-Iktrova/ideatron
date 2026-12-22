/*
 * Tela de início (capa).
 */
import { INGREDIENTES } from './dados';
import type { Dose, MetodoId } from './dados';
import { FrascoPrincipal } from './frascos';
import { IconeBrilho } from './icones';
import { balancarPocao } from './movimento';
import { Pocao } from './pocoes';

/* -------------------------------------------------------------------- capa */
/*
 * Tela de início: o título, o frasco grande com as quatro cores borbulhando
 * no centro e as 8 poções flutuando em volta (o líquido delas ondula e elas
 * balançam quando o mouse passa). O clique em "começar" já liga o som e a
 * trilha (o navegador pede um clique antes de tocar) e abre o tutorial.
 */
const CAPA_POCOES: [MetodoId, number, number][] = [
  // [poção, x do centro, y do centro] no palco de 1344 × 756
  ['crazy8', 250, 320],
  ['mapas', 405, 455],
  ['seis35', 205, 575],
  ['brainstorming', 395, 640],
  ['scamper', 1094, 320],
  ['role', 939, 455],
  ['fiction', 1139, 575],
  ['pior', 949, 640],
];
// em pé (palco de 430 × 880): quatro poções dos lados do frasco e quatro numa fileira embaixo do botão
const CAPA_POCOES_RETRATO: [MetodoId, number, number][] = [
  ['crazy8', 60, 300],
  ['scamper', 370, 300],
  ['mapas', 60, 448],
  ['role', 370, 448],
  ['seis35', 62, 742],
  ['brainstorming', 164, 742],
  ['fiction', 266, 742],
  ['pior', 368, 742],
];
const POCAO_CAPA = { w: 104, h: 140 };
const POCAO_CAPA_RETRATO = { w: 84, h: 113 };

// duas doses de cada ingrediente, em faixas (como uma receita sendo montada)
const CAPA_DOSES: Dose[] = Array.from({ length: 8 }, (_, k) => ({ id: k, ing: INGREDIENTES[Math.floor(k / 2)].id }));

export function Capa({ saindo, comecar, retrato = false }: { saindo: boolean; comecar: () => void; retrato?: boolean }) {
  const pocoes = retrato ? CAPA_POCOES_RETRATO : CAPA_POCOES;
  const t = retrato ? POCAO_CAPA_RETRATO : POCAO_CAPA;
  return (
    <div className={`mi-capa${saindo ? ' saindo' : ''}`} role="dialog" aria-label="Ideatron">
      <div className="mi-capa-brilho" />
      <h1 className="mi-capa-titulo">Ideatron</h1>
      <p className="mi-capa-sub">misture ingredientes e descubra os métodos de ideação do Design Thinking</p>
      {pocoes.map(([id, x, y], k) => (
        <div key={id} className="mi-capa-pocao" style={{ left: x - t.w / 2, top: y - t.h / 2, width: t.w, height: t.h, animationDelay: `${0.25 + k * 0.06}s` }}>
          <div className="mi-capa-flutua" style={{ animationDelay: `${-k * 0.55}s` }} onMouseEnter={balancarPocao}>
            <Pocao id={id} w={t.w} h={t.h} viva />
          </div>
        </div>
      ))}
      <div className="mi-capa-frasco">
        <FrascoPrincipal doses={CAPA_DOSES} altura={retrato ? 290 : 300} borbulhando />
      </div>
      <button className="mi-capa-comecar" onClick={comecar} autoFocus>
        <IconeBrilho /> começar
      </button>
      <p className="mi-capa-rodape">um minijogo sobre a etapa de ideação</p>
    </div>
  );
}
