/*
 * Poções dos métodos (arte vetorizada com líquido vivo) e o cenário do fundo.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useUid } from './uid';
import * as A from './arte';
import type { Arte } from './arte';
import { COR_FUNDO, COR_FUNDO_CLARO, paraClaro } from './dados';
import type { MetodoId } from './dados';
import { semMovimento } from './movimento';

/* ------------------------------------------------------------ poções */
/* As poções e o fundo foram vetorizados das artes da equipe (ver src/arte.ts). */

const ARTE: Record<MetodoId, Arte> = {
  crazy8: A.CRAZY8,
  mapas: A.MAPAS,
  seis35: A.SEIS35,
  brainstorming: A.BRAINSTORMING,
  scamper: A.SCAMPER,
  role: A.ROLE,
  fiction: A.FICTION,
  pior: A.PIOR,
};

/*
 * Líquido das poções: só o líquido ondula. Para cada superfície, o script de
 * arte gera uma imagem "limpa" da faixa (só líquido e o vidro logo acima dele;
 * reflexos, contornos e bolhas apagados) e uma máscara de onde a onda pode
 * aparecer (arte.ts, campo onda). Aqui a imagem limpa é deslocada na vertical
 * por uma onda que corre de lado e recortada pela máscara; os reflexos, os
 * contornos do vidro e as bolhas da arte original ficam de fora, parados.
 */
const ONDA_POCAO = { p: 180, escala: 22, dur: 3, acima: 35, abaixo: 55 };
const mapasOnda: Partial<Record<MetodoId, string>> = {};

/** força da onda numa altura y: 1 na faixa da superfície, caindo a 0 um pouco acima e abaixo */
function forcaOnda(id: MetodoId, y: number) {
  let k = 0;
  for (const { sup } of ARTE[id].onda ?? []) {
    const [y0, y1, curta] = sup;
    const a = curta === undefined ? y0 - 10 : y0;
    const b = y1 + 15;
    const v = y < a ? 1 - (a - y) / (curta ?? ONDA_POCAO.acima) : y > b ? 1 - (y - b) / ONDA_POCAO.abaixo : 1;
    k = Math.max(k, v);
  }
  return Math.max(0, k);
}

/** mapa de deslocamento: canal verde = onda senoidal com a força de cada altura */
function mapaOnda(id: MetodoId, w: number, h: number) {
  if (mapasOnda[id]) return mapasOnda[id]!;
  const W = Math.ceil(w + ONDA_POCAO.p);
  const H = Math.ceil(h);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const onda = Array.from({ length: W }, (_, x) => Math.sin((2 * Math.PI * x) / ONDA_POCAO.p));
  for (let y = 0; y < H; y++) {
    const k = forcaOnda(id, y);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      img.data[i] = 128;
      img.data[i + 1] = 128 + 127 * k * onda[x];
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return (mapasOnda[id] = c.toDataURL());
}

/** svg da poção com as faixas de líquido vivo por cima (marcação pronta para o innerHTML) */
function svgPocaoViva(id: MetodoId, uid: string) {
  const a = ARTE[id];
  const O = ONDA_POCAO;
  const mapa = mapaOnda(id, a.w, a.h);
  let defs = '';
  let faixas = '';
  (a.onda ?? []).forEach((f, k) => {
    defs += `<filter id="${uid}-${k}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="${f.y}" width="${a.w}" height="${f.h}" color-interpolation-filters="sRGB">
      <feImage href="${f.img}" x="0" y="${f.y}" width="${a.w}" height="${f.h}" preserveAspectRatio="none" result="limpa" />
      <feImage href="${mapa}" x="${-O.p}" y="0" width="${a.w + O.p}" height="${a.h}" preserveAspectRatio="none" result="mapa" />
      <feDisplacementMap in="limpa" in2="mapa" scale="${O.escala}" xChannelSelector="R" yChannelSelector="G" result="onda" />
      <feImage href="${f.mascara}" x="0" y="${f.y}" width="${a.w}" height="${f.h}" preserveAspectRatio="none" result="mascara" />
      <feColorMatrix in="mascara" type="luminanceToAlpha" result="zona" />
      <feComposite in="onda" in2="zona" operator="in" />
    </filter>`;
    faixas += `<rect x="0" y="${f.y}" width="${a.w}" height="${f.h}" fill="#000" fill-opacity="0" filter="url(#${uid}-${k})" />`;
  });
  return `<defs>${defs}</defs>${a.svg}${faixas}`;
}

/*
 * As bolhas que a arte já tem sobem: cada caminho que bate com uma bolha
 * detectada pelo script (arte.ts, campo bolhas) vai para cima das faixas de
 * onda e sobe até onde o líquido deixa, some e reaparece no lugar.
 */
function soltarBolhas(svg: SVGSVGElement, id: MetodoId) {
  const bolhas = ARTE[id].bolhas ?? [];
  if (!bolhas.length) return;
  const caminhos = [...svg.querySelectorAll('path')];
  bolhas.forEach(([cx, cy, r, sobe], k) => {
    const el = caminhos.find((c) => {
      const b = c.getBBox();
      return Math.abs(b.x + b.width / 2 - cx) < Math.max(6, r * 0.3) && Math.abs(b.y + b.height / 2 - cy) < Math.max(6, r * 0.3) && Math.abs(b.width / 2 - r) < r * 0.5;
    });
    if (!el) return;
    const dur = 2.2 + sobe / 70;
    el.classList.add('mi-bolha-arte');
    el.style.setProperty('--sobe', `${-sobe}px`);
    el.style.setProperty('--balanco', `${k % 2 ? 4 : -4}px`);
    el.style.animationDuration = `${dur.toFixed(2)}s`;
    el.style.animationDelay = `${(-((k * 0.9) % dur)).toFixed(2)}s`;
    svg.appendChild(el); // por cima das faixas de onda
  });
}

export function Pocao({ id, w, h, viva = false }: { id: MetodoId; w: number; h: number; viva?: boolean }) {
  const a = ARTE[id];
  const ref = useRef<SVGSVGElement>(null);
  const uid = useUid();
  const [animar] = useState(() => viva && !semMovimento());
  const html = useMemo(() => (animar ? svgPocaoViva(id, uid) : a.svg), [animar, id, uid, a.svg]);
  useEffect(() => {
    if (!animar || !ref.current) return;
    soltarBolhas(ref.current, id);
    const imagens = [...ref.current.querySelectorAll('feImage[result="mapa"]')];
    imagens.forEach((im) => relogioLiquido.add(im));
    ligarRelogio();
    return () => imagens.forEach((im) => relogioLiquido.delete(im));
  }, [animar, html, id]);
  return <svg ref={ref} viewBox={`0 0 ${a.w} ${a.h}`} width={w} height={h} aria-hidden dangerouslySetInnerHTML={{ __html: html }} />;
}

/*
 * Um relógio só, a ~30 quadros por segundo, move a onda de todas as poções.
 * Recalcular os filtros a cada quadro do monitor (até 165 Hz) pesava no
 * catálogo; para um líquido lento, 30 por segundo já fica liso.
 */
const relogioLiquido = new Set<Element>();
let relogioId = 0;
function ligarRelogio() {
  if (relogioId) return;
  let ult = 0;
  const passo = (t: number) => {
    if (!relogioLiquido.size) {
      relogioId = 0;
      return;
    }
    if (t - ult >= 33) {
      ult = t;
      const x = -ONDA_POCAO.p + ((t / 1000 / ONDA_POCAO.dur) % 1) * ONDA_POCAO.p;
      relogioLiquido.forEach((im) => im.setAttribute('x', x.toFixed(1)));
    }
    relogioId = requestAnimationFrame(passo);
  };
  relogioId = requestAnimationFrame(passo);
}


/** a própria arte da poção como máscara: o que fica por cima (brilho, bolhas) nunca sai do desenho */
const mascaras: Partial<Record<MetodoId, string>> = {};
function mascaraPocao(id: MetodoId) {
  if (!mascaras[id]) {
    const a = ARTE[id];
    mascaras[id] = `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}">${a.svg}</svg>`)}")`;
  }
  return mascaras[id]!;
}

/** poção da janela de detalhe: respira, o líquido ondula, as bolhas da arte sobem e um brilho passa de vez em quando */
export function PocaoViva({ id, w, h }: { id: MetodoId; w: number; h: number }) {
  const m = mascaraPocao(id);
  return (
    <div className="mi-pocao-viva" style={{ width: w, height: h }}>
      <Pocao id={id} w={w} h={h} viva />
      <div className="mi-pocao-luz" style={{ maskImage: m, WebkitMaskImage: m }}>
        <span className="mi-luz-faixa" />
      </div>
    </div>
  );
}

function hexPlano(cx: number, cy: number, r: number) {
  const h = (r * Math.sqrt(3)) / 2;
  return `M${cx - r} ${cy}L${cx - r / 2} ${cy - h}H${cx + r / 2}L${cx + r} ${cy}L${cx + r / 2} ${cy + h}H${cx - r / 2}Z`;
}

/** Quadro do fundo, desenhado com as medidas da referência (coordenadas da tela 1344x756). */
function QuadroNegro({ c }: { c: (hex: string) => string }) {
  const linha = c('#4A4F5B');
  return (
    <g>
      <path d="M1124 40L1062 67M1124 40L1186 67" stroke={c('#444A57')} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="1124" cy="39" r="5" fill={c('#444A57')} />
      <path fillRule="evenodd" fill={c('#444A57')} d="M1004 67H1244A11 11 0 0 1 1255 78V204A11 11 0 0 1 1244 215H1004A11 11 0 0 1 993 204V78A11 11 0 0 1 1004 67ZM1007 79H1241A2 2 0 0 1 1243 81V201A2 2 0 0 1 1241 203H1007A2 2 0 0 1 1005 201V81A2 2 0 0 1 1007 79Z" />
      <rect x="1005" y="79" width="238" height="124" rx="2" fill={c('#262C35')} />
      <g fill="none" stroke={linha} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        {/* erlenmeyer */}
        <path d="M1047.5 107V132L1025.5 168Q1022.5 176.5 1031 176.5H1081Q1089.5 176.5 1086.5 168L1065 132V107" />
        <path d="M1043.5 105.5H1069" strokeWidth="4" />
        {/* riscos */}
        <path d="M1090 114L1077.5 127.5M1099.5 112H1133M1099.5 120.5H1124" />
        {/* molécula */}
        <path d={hexPlano(1192, 129.5, 20)} />
        <path d={hexPlano(1162.5, 146.8, 20)} />
        <path d={hexPlano(1192, 164.1, 20)} />
        <path d="M1175 99.5L1182 112.2M1168 136.5L1174 146.5M1155.5 159H1169.5M1185.5 176.5H1199" />
      </g>
      <path d="M1040.5 150C1046 145.5 1053 145.5 1058.5 149C1063.5 151.5 1068 150.5 1072 150.5L1081 167.5Q1083 172 1078 172H1034Q1029 172 1031 167.5Z" fill={linha} />
      <circle cx="1054.5" cy="132.5" r="2.6" fill={linha} />
      <circle cx="1061" cy="142" r="2.6" fill={linha} />
    </g>
  );
}

/*
 * O cenário do topo saiu de trás dos botões (pedido do usuário: o topo estava
 * cheio). A prateleira com frascos foi para o vão entre os botões de tema/som
 * e as abas, um pouco mais para baixo; o quadro-negro, para o vão entre as abas
 * e o "ver tutorial". Deslocamentos em px do palco.
 */
const DESLOCA_PRATELEIRA = { x: 120, y: 18 };
const DESLOCA_QUADRO = { x: -129, y: 0 };
const FUNDO_SVG = A.FUNDO.svg.replace(
  'translate(476 136)',
  `translate(${476 + DESLOCA_PRATELEIRA.x * 4} ${136 + DESLOCA_PRATELEIRA.y * 4})`,
);
const FUNDO_CLARO_SVG = FUNDO_SVG.replace(/fill="(#[0-9A-Fa-f]{6})"/g, (_m, cor: string) => `fill="${paraClaro(cor)}"`);
const mesmaCor = (hex: string) => hex;

export function Fundo({ claro }: { claro: boolean }) {
  const f = A.FUNDO;
  const k = f.w / 1344;
  return (
    <svg className="mi-fundo" viewBox={`0 0 ${f.w} ${f.h}`} width={1344} height={756} aria-hidden>
      <rect width={f.w} height={f.h} fill={claro ? COR_FUNDO_CLARO : COR_FUNDO} />
      <g key={claro ? 'claro' : 'escuro'} dangerouslySetInnerHTML={{ __html: claro ? FUNDO_CLARO_SVG : FUNDO_SVG }} />
      <g transform={`translate(${DESLOCA_QUADRO.x * k} ${DESLOCA_QUADRO.y * k}) scale(${k})`}>
        <QuadroNegro c={claro ? paraClaro : mesmaCor} />
      </g>
    </svg>
  );
}
