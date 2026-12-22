/*
 * Tokens e utilitários de movimento (Web Animations API).
 */
import { tocar } from './som';

/* ------------------------------------------------------------ movimento */
/*
 * Tokens de movimento: toda animação do jogo usa só estes valores.
 * As animações feitas em JS usam a Web Animations API (el.animate), nativa do
 * navegador: uma animação nova substitui a anterior em vez de esperar na fila,
 * então cliques rápidos nunca travam.
 */

export const MOV = { instante: 90, rapido: 160, base: 240, lento: 380, historia: 700 };
export const CURVA = {
  saida: 'cubic-bezier(0.23, 1, 0.32, 1)', // algo que entra, sai ou responde a um clique
  movimento: 'cubic-bezier(0.645, 0.045, 0.355, 1)', // algo que já está na tela e se move
  queda: 'cubic-bezier(0.55, 0, 1, 0.45)', // gota caindo (gravidade)
};

/** prefers-reduced-motion também vale para as animações em JS, que a regra de CSS não alcança */
export function semMovimento() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** deslocamento vertical que uma animação está aplicando agora no elemento */
export function deslocY(el: Element) {
  const t = getComputedStyle(el).transform;
  return t && t !== 'none' ? new DOMMatrix(t).m42 : 0;
}

/** troca a animação de transform do elemento partindo de onde ele está agora (sem pulo, sem fila) */
export function reanimar(el: Element | null, quadros: Keyframe[], opcoes: KeyframeAnimationOptions) {
  if (!el || semMovimento()) return;
  const atual = getComputedStyle(el).transform;
  el.getAnimations().forEach((a) => a.cancel());
  el.animate([{ transform: atual && atual !== 'none' ? atual : 'none' }, ...quadros], opcoes);
}

export const SVGNS = 'http://www.w3.org/2000/svg';

/** cria um elemento de efeito passageiro (gota, respingo, fumaça) que some quando a animação acaba */
export function efeito(pai: Element, tag: string, attrs: Record<string, string | number>, quadros: Keyframe[], opcoes: KeyframeAnimationOptions) {
  const el = document.createElementNS(SVGNS, tag);
  for (const k in attrs) el.setAttribute(k, String(attrs[k]));
  el.style.transformBox = 'fill-box';
  el.style.transformOrigin = '50% 50%';
  pai.appendChild(el);
  const a = el.animate(quadros, { fill: 'both', ...opcoes });
  a.onfinish = a.oncancel = () => el.remove();
  return el;
}

/**
 * Catálogo e garrafinhas de ingrediente: balançam de leve quando o mouse
 * passa, como se tivessem sido esbarradas, para o lado contrário de onde o
 * mouse entrou (com um tilintar de vidro bem baixinho).
 */
export function balancarPocao(e: React.MouseEvent<HTMLElement>) {
  const svg = e.currentTarget.querySelector('svg');
  if (!svg) return;
  tocar('tilintar', { minimo: 90 });
  const r = e.currentTarget.getBoundingClientRect();
  const lado = e.clientX < r.left + r.width / 2 ? 1 : -1;
  reanimar(
    svg,
    [
      { transform: `rotate(${lado * 3.5}deg)`, offset: 0.2 },
      { transform: `rotate(${-lado * 2}deg)`, offset: 0.48 },
      { transform: `rotate(${lado * 0.8}deg)`, offset: 0.74 },
      { transform: 'none' },
    ],
    { duration: 900, easing: 'ease-out' },
  );
}
