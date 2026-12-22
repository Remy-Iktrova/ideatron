/*
 * Garrafinhas de ingrediente e o frasco principal, que reage a cada dose.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { CAPACIDADE, ING } from './dados';
import type { ControleFrasco, Dose, Ingrediente } from './dados';
import { IconeIng } from './icones';
import { CURVA, MOV, SVGNS, deslocY, efeito, reanimar, semMovimento } from './movimento';
import { useUid } from './uid';
import { tocar } from './som';

/* ------------------------------------------------- frascos de ingrediente */

/** onda periódica (comprimento p) começando em x0, linha média y, amplitude a, preenchida até embaixo */
function ondaPreenchida(x0: number, y: number, a: number, p: number) {
  const h = p / 2;
  let d = `M${x0} ${y} q${h / 2} ${-2 * a} ${h} 0`;
  for (let i = 1; i < 10; i++) d += ` t${h} 0`;
  return `${d} V180 H${x0}Z`;
}
// garrafinhas: crista da frente perto de x=12 e vale em x≈57 (como na arte); a de trás, crista perto de x=62
const ONDA_FRENTE = ondaPreenchida(-192.75, 53, 5, 91);
const ONDA_TRAS = ondaPreenchida(-142.75, 48, 4.5, 91);

export function FrascoIngrediente({ ing, marola = 0 }: { ing: Ingrediente; marola?: number }) {
  // geometria medida na arte de referência (91 x 119)
  const p = ing.frasco;
  const uid = useUid();
  return (
    <svg viewBox="0 0 91 119" width={70} height={91.5} aria-hidden>
      <defs>
        <clipPath id={uid}>
          <circle cx="45.5" cy="73" r="40.5" />
        </clipPath>
      </defs>
      <rect x="28" y="18" width="35" height="18" fill={p.gargalo} />
      <circle cx="45.5" cy="73" r="46" fill={p.vidro} />
      <g clipPath={`url(#${uid})`}>
        {/*
          --liq: o líquido fica de pé quando a garrafinha inclina no arraste.
          --agita: as ondas crescem quando ela é sacudida.
          Duas ondas correm em sentidos opostos, na forma e na altura das ondas da arte.
        */}
        <g className="mi-liq-nivel">
          <g className="mi-liq-agita">
            <path className="mi-liq-tras" style={{ animationDelay: `${-marola}s` }} d={ONDA_TRAS} fill={p.onda} />
            <path className="mi-liq-frente" style={{ animationDelay: `${-marola * 0.7}s` }} d={ONDA_FRENTE} fill={p.liquido} />
          </g>
        </g>
      </g>
      <rect x="27.5" y="14" width="36" height="7" fill={p.faixa} />
      <rect x="20" y="0" width="51" height="15" rx="7" fill={p.aro} />
      <rect x="25" y="3.5" width="15" height="4.5" rx="2.25" fill={p.brilho} opacity={0.75} />
      <rect x="31" y="22" width="4" height="11" rx="2" fill={p.brilho} opacity={0.75} />
      <path d="M21 45C14 51 10 59 9 69" fill="none" stroke={p.brilho} strokeOpacity={0.8} strokeWidth="4" strokeLinecap="round" />
      <g transform="translate(26.5 61)">
        <IconeIng ing={ing.id} c="#fff" s={38} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------- frasco central */
/* Desenhado a partir das medidas das referências (frasco vazio e cheio). */


const CORPO = { cx: 108.5, cy: 174, r: 108.5 };
const RECUO = 11; // espaço entre o líquido e a parede do vidro
const FUNDO_LIQ = CORPO.cy + CORPO.r - RECUO;
const DOSE = 16; // 12 doses enchem o corpo até perto do gargalo
const VIDRO = '#76D7FB';
const VIDRO_ESCURO = '#60B5E8';
const BRILHO = '#CDEAF5';

/** superfície viva: uma senoide (amplitude 2, comprimento 60) que desliza em loop */
const MAROLA = { a: 2, p: 60 };
function curvaSuperficie(y: number) {
  const h = MAROLA.p / 2;
  let d = `M-120 ${y} q${h / 2} ${-2 * MAROLA.a} ${h} 0`;
  for (let x = -120 + h; x < 340; x += h) d += ` t${h} 0`;
  return d;
}

/** linha ondulada que passa pela superfície do líquido quando cai uma dose */
function caminhoOnda(y: number) {
  let d = `M-60 ${y} Q-52.5 ${y - 3} -45 ${y}`;
  for (let x = -30; x <= 290; x += 15) d += ` T${x} ${y}`;
  return d;
}

export function FrascoPrincipal({
  doses,
  cor,
  agitando = false,
  borbulhando = false,
  altura = 333,
  reativo = false,
  leve = false,
  semSombra = false,
  controleRef,
}: {
  doses: Dose[];
  cor?: string | null;
  agitando?: boolean;
  borbulhando?: boolean;
  altura?: number;
  /** reage a cada dose (só o frasco da mesa de mistura) */
  reativo?: boolean;
  /** reação mais leve, para o "preparar", que enche o frasco sozinho */
  leve?: boolean;
  /** sem a sombra no chão (a cópia branca da transformação) */
  semSombra?: boolean;
  controleRef?: RefObject<ControleFrasco | null>;
}) {
  const uid = useUid();
  const topo = FUNDO_LIQ - doses.length * DOSE;
  const corTopo = cor ?? (doses.length ? ING[doses[doses.length - 1].ing].cor : null);
  const curva = curvaSuperficie(topo);

  const corpo = useRef<SVGGElement>(null);
  const liquido = useRef<SVGGElement>(null);
  const fantasmas = useRef<SVGGElement>(null);
  const superficie = useRef<SVGGElement>(null);
  const onda = useRef<SVGPathElement>(null);
  const efeitos = useRef<SVGGElement>(null);
  const antes = useRef({ doses, cor: cor ?? null, topo });

  // "não": o frasco balança de lado e solta uma fumacinha pelo gargalo
  useEffect(() => {
    if (!controleRef) return;
    controleRef.current = {
      nao() {
        tocar('erro');
        if (semMovimento()) return;
        reanimar(
          corpo.current,
          [
            { transform: 'translateX(-6px)', offset: 0.16 },
            { transform: 'translateX(6px)', offset: 0.33 },
            { transform: 'translateX(-5px)', offset: 0.5 },
            { transform: 'translateX(5px)', offset: 0.67 },
            { transform: 'translateX(-2px)', offset: 0.84 },
            { transform: 'none' },
          ],
          { duration: 320, easing: 'ease-in-out' },
        );
        const fx = efeitos.current;
        if (!fx) return;
        [
          [-14, 10],
          [12, 12],
          [-2, 14],
        ].forEach(([dx, r], k) =>
          efeito(
            fx,
            'circle',
            { cx: 108.5 + dx * 0.4, cy: 8, r, fill: '#B9BFCA', 'fill-opacity': 0.75 },
            [
              { transform: 'translate(0,0) scale(.5)', opacity: 0 },
              { transform: `translate(${dx * 0.5}px,-14px) scale(1)`, opacity: 0.9, offset: 0.25 },
              { transform: `translate(${dx}px,-34px) scale(1.5)`, opacity: 0 },
            ],
            { duration: MOV.historia, delay: 120 + k * 90, easing: CURVA.saida },
          ),
        );
      },
    };
    return () => {
      controleRef.current = null;
    };
  }, [controleRef]);

  useLayoutEffect(() => {
    const prev = antes.current;
    antes.current = { doses, cor: cor ?? null, topo };
    if (!reativo || cor || prev.cor) return;
    // sons das doses (tocam também com movimento reduzido)
    {
      const ids = new Set(prev.doses.map((d) => d.id));
      const entrou = doses.some((d) => !ids.has(d.id));
      const saiuN = prev.doses.length - doses.filter((d) => ids.has(d.id)).length;
      const atraso = leve || semMovimento() ? 0 : 120;
      if (entrou) {
        window.setTimeout(() => tocar('gota', { vol: leve ? 0.6 : 1, minimo: 45 }), atraso);
        if (doses.length >= CAPACIDADE) window.setTimeout(() => tocar('cheio'), atraso + 80);
      } else if (saiuN === 1) tocar('tirar', { minimo: 40 });
      else if (saiuN > 1) tocar('esvaziar');
    }
    if (semMovimento()) return;

    const idsAgora = new Set(doses.map((d) => d.id));
    const idsAntes = new Set(prev.doses.map((d) => d.id));
    const novos = doses.filter((d) => !idsAntes.has(d.id));
    const saiu = prev.doses.map((d, k) => ({ d, k })).filter(({ d }) => !idsAgora.has(d.id));
    const camada = (id: number) => liquido.current?.querySelector(`[data-dose="${id}"]`) ?? null;

    // a superfície (brilho + onda) desliza do nível antigo para o novo, partindo de onde está agora
    const moverSuperficie = (duracao: number, atraso: number) => {
      const g = superficie.current;
      if (!g) return;
      const desloc = prev.topo + deslocY(g) - topo;
      g.getAnimations().forEach((a) => a.cancel());
      g.animate([{ transform: `translateY(${desloc}px)` }, { transform: 'none' }], { duration: duracao, delay: atraso, easing: CURVA.saida, fill: 'backwards' });
    };

    if (novos.length) {
      // dose entrou: a gota cai pelo gargalo, a camada sobe, respinga, a superfície ondula e o frasco amassa
      const impacto = leve ? 0 : 120;
      const fx = efeitos.current;
      novos.forEach((d) => {
        const corIng = ING[d.ing].cor;
        camada(d.id)?.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], {
          duration: 220,
          delay: impacto,
          easing: CURVA.saida,
          fill: 'backwards',
        });
        if (leve || !fx) return;
        efeito(fx, 'ellipse', { cx: 108.5, cy: 44, rx: 5.5, ry: 7.5, fill: corIng }, [{ transform: 'translateY(0)', opacity: 1 }, { opacity: 1, offset: 0.85 }, { transform: `translateY(${topo - 50}px)`, opacity: 0 }], {
          duration: impacto,
          easing: CURVA.queda,
        });
        [
          [-1, 18, 28, 4.6],
          [1, 20, 24, 4.2],
          [-1, 34, 15, 3.4],
          [1, 32, 17, 3.6],
        ].forEach(([lado, dx, dy, r]) =>
          efeito(
            fx,
            'circle',
            { cx: 108.5 + lado * 4, cy: topo - 2, r, fill: corIng },
            [
              { transform: 'translate(0,0) scale(1)', opacity: 0 },
              { transform: 'translate(0,0) scale(1)', opacity: 1, offset: 0.04 },
              { transform: `translate(${lado * dx * 0.7}px,${-dy}px) scale(1)`, opacity: 1, offset: 0.45 },
              { transform: `translate(${lado * dx}px,${-dy * 0.3}px) scale(.4)`, opacity: 0 },
            ],
            { duration: 340, delay: impacto, easing: CURVA.saida },
          ),
        );
      });
      moverSuperficie(220, impacto);
      onda.current?.animate(
        [
          { transform: 'translateX(-22px) scaleY(1.6)', opacity: 0 },
          { opacity: 0.8, offset: 0.04 },
          { opacity: 0.55, offset: 0.5 },
          { transform: 'translateX(0) scaleY(.3)', opacity: 0 },
        ],
        { duration: 460, delay: impacto, easing: CURVA.saida, fill: 'backwards' },
      );
      const encheu = doses.length >= CAPACIDADE;
      if (!leve || encheu) {
        reanimar(
          corpo.current,
          encheu
            ? [
                // amassa e, como encheu, dá um tremidinho
                { transform: 'scale(1.04,.955)', offset: 0.14 },
                { transform: 'scale(.99,1.01)', offset: 0.28 },
                { transform: 'rotate(-1.8deg)', offset: 0.44 },
                { transform: 'rotate(1.8deg)', offset: 0.6 },
                { transform: 'rotate(-1.2deg)', offset: 0.75 },
                { transform: 'rotate(.6deg)', offset: 0.88 },
                { transform: 'none' },
              ]
            : [{ transform: 'scale(1.04,.955)', offset: 0.35 }, { transform: 'scale(.99,1.01)', offset: 0.7 }, { transform: 'none' }],
          { duration: encheu ? 560 : 220, delay: impacto, easing: 'ease-out', fill: 'backwards' },
        );
      }
    } else if (saiu.length === 1) {
      // dose saiu: a camada encolhe e as de cima descem para fechar o vão
      const { d, k } = saiu[0];
      const g = fantasmas.current;
      if (g)
        efeito(
          g,
          'rect',
          { x: 0, y: FUNDO_LIQ - (k + 1) * DOSE, width: 218, height: DOSE + 0.6, fill: ING[d.ing].cor },
          [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }],
          { duration: 200, easing: CURVA.saida },
        ).style.transformOrigin = '50% 100%';
      doses.slice(k).forEach((dd) =>
        camada(dd.id)?.animate([{ transform: `translateY(${-DOSE}px)` }, { transform: 'none' }], { duration: 200, easing: CURVA.saida }),
      );
      moverSuperficie(200, 0);
    } else if (saiu.length > 1 && prev.doses.length) {
      // esvaziou: o líquido todo baixa e some
      const g = fantasmas.current;
      if (!g) return;
      const grupo = document.createElementNS(SVGNS, 'g');
      prev.doses.forEach((dd, kk) => {
        const r = document.createElementNS(SVGNS, 'rect');
        r.setAttribute('x', '0');
        r.setAttribute('y', String(FUNDO_LIQ - (kk + 1) * DOSE));
        r.setAttribute('width', '218');
        r.setAttribute('height', String(DOSE + 0.6));
        r.setAttribute('fill', ING[dd.ing].cor);
        grupo.appendChild(r);
      });
      grupo.style.transformBox = 'fill-box';
      grupo.style.transformOrigin = '50% 100%';
      g.appendChild(grupo);
      const a = grupo.animate(
        [
          { transform: 'scaleY(1)', opacity: 1 },
          { transform: 'scaleY(0)', opacity: 0.4 },
        ],
        { duration: MOV.base, easing: CURVA.saida, fill: 'both' },
      );
      a.onfinish = a.oncancel = () => grupo.remove();
    }
  }, [doses, cor, topo, reativo, leve]);

  return (
    <svg
      viewBox="0 0 218 352"
      width={(altura * 218) / 352}
      height={altura}
      className={agitando ? 'mi-agitar' : undefined}
      style={{ overflow: 'visible' }}
      aria-hidden
    >
      <defs>
        <clipPath id={uid}>
          <circle cx={CORPO.cx} cy={CORPO.cy} r={CORPO.r - RECUO} />
        </clipPath>
      </defs>
      {/* sombra, haste e pé */}
      {!semSombra && <ellipse cx="108.5" cy="339" rx="100" ry="12" style={{ fill: 'var(--sombra-frasco)' }} />}
      <g ref={corpo} className="mi-frasco-corpo">
      <path d="M76 272C80 282 81 288 81 294C81 300 78 306 72 312H145C139 306 136 300 136 294C136 288 137 282 141 272Z" fill={VIDRO_ESCURO} />
      <rect x="39" y="309" width="138" height="30" rx="12" fill={VIDRO} />
      <rect x="53" y="318" width="58" height="9" rx="4.5" fill={BRILHO} />
      {/* corpo e gargalo */}
      <path d="M72 38V62C72 70 64 74 58 78A108.5 108.5 0 1 0 159 78C153 74 145 70 145 62V38Z" fill={VIDRO} />
      <rect x="72" y="27" width="73" height="13" fill={VIDRO_ESCURO} />
      <rect x="59" y="0" width="99" height="29" rx="10" fill={VIDRO} />
      <rect x="71" y="6" width="33" height="8" rx="4" fill={BRILHO} />
      {/* líquido */}
      <g clipPath={`url(#${uid})`}>
        <g ref={fantasmas} />
        <g ref={liquido}>
          {cor ? (
            <rect className="mi-fundir" x="0" y={topo} width="218" height={FUNDO_LIQ - topo + 2} fill={cor} />
          ) : (
            doses.map((d, k) => (
              <rect key={d.id} data-dose={d.id} className="mi-camada" x="0" y={FUNDO_LIQ - (k + 1) * DOSE} width="218" height={DOSE + 0.6} fill={ING[d.ing].cor} />
            ))
          )}
        </g>
        {doses.length > 0 && (
          <g ref={superficie} className="mi-superficie">
            {/* superfície viva: crista na cor da camada de cima, vale "apagado" com a cor do vidro, brilho na crista */}
            <g className="mi-ondas">
              <path d={`${curva} L340 ${topo + 6} L-120 ${topo + 6}Z`} fill={corTopo ?? 'none'} />
              <path d={`${curva} L340 ${topo - 6} L-120 ${topo - 6}Z`} fill={VIDRO} />
              <path d={curva} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth="2.5" />
            </g>
            <path ref={onda} className="mi-onda" d={caminhoOnda(topo + 1)} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity={0} />
          </g>
        )}
        {borbulhando && (
          <g fill="#fff" fillOpacity={0.75}>
            {[60, 84, 108, 132, 156, 96, 120].map((x, k) => (
              <circle key={k} className="mi-bolha" style={{ animationDelay: `${k * 0.11}s` }} cx={x} cy={FUNDO_LIQ - 10} r={3 + (k % 3)} />
            ))}
          </g>
        )}
      </g>
      {/* brilhos por cima do líquido */}
      <path d="M98 56V78C98 92 82 100 66 107C49 115 38 128 35 148" fill="none" stroke={BRILHO} strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="29" cy="170" rx="5" ry="7" fill={BRILHO} />
      <path d="M183 199C181 222 166 238 141 247" fill="none" stroke={VIDRO_ESCURO} strokeWidth="10" strokeLinecap="round" />
      </g>
      {/* gota, respingos e fumaça: criados e apagados pelas animações */}
      <g ref={efeitos} />
    </svg>
  );
}
