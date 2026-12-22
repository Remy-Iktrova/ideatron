/*
 * Transformação na poção, janela de detalhe do método e easter eggs.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useTextos } from './i18n/idioma';
import { CAPACIDADE, ING } from './dados';
import type { Ing, Metodo } from './dados';
import { FrascoPrincipal } from './frascos';
import { IconeIng } from './icones';
import { CURVA, MOV } from './movimento';
import { Pocao, PocaoViva } from './pocoes';
import { tocar, tocarLoop } from './som';

/* ------------------------------------------------------- transformação */
/*
 * A mistura certa vira a poção do método: o frasco treme, as camadas viram
 * uma cor só, o frasco fica branco, um flash, aparece a silhueta branca da
 * poção, a cor é revelada e a poção voa até a janela de detalhe.
 * Uns 1,15 s na primeira vez (+0,42 s de voo); poções já descobertas
 * fazem tudo em 60% do tempo. Um clique ou Esc pula direto para a janela.
 */

export type Ret = { x: number; y: number; w: number; h: number };

export function Transformacao({
  m,
  novo,
  ret,
  svg,
  medir,
  aoCor,
  aoAbrir,
  aoFim,
}: {
  m: Metodo;
  novo: boolean;
  /** onde está o frasco, nas coordenadas do palco */
  ret: Ret;
  svg: SVGSVGElement;
  medir: (el: Element) => Ret;
  aoCor: () => void;
  aoAbrir: (chegando: boolean) => void;
  aoFim: () => void;
}) {
  const branco = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const pocao = useRef<HTMLDivElement>(null);
  const interno = useRef<HTMLDivElement>(null);
  const cor = useRef<HTMLDivElement>(null);
  const cb = useRef({ aoCor, aoAbrir, aoFim, medir });
  useLayoutEffect(() => {
    cb.current = { aoCor, aoAbrir, aoFim, medir };
  });
  const pular = useRef<() => void>(() => {});

  // a poção aparece no centro do corpo do frasco, a 72% do tamanho que terá na janela (210 × 290)
  const k = Math.min(0.72, ret.h * 0.9 / 290);
  const cx = ret.x + ret.w * (108.5 / 218);
  const cy = ret.y + ret.h * (174 / 352);
  const inicio = `translate(${cx - 105 * k}px,${cy - 145 * k}px) scale(${k})`;
  const brilho = `drop-shadow(0 0 10px ${m.cor})`; // contorno colorido: o branco aparece também no modo claro

  useEffect(() => {
    const D = novo ? 1 : 0.6;
    const timers: number[] = [];
    const anims: Animation[] = [];
    const em = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms * D));
    const an = (el: Element | null, quadros: Keyframe[], opcoes: KeyframeAnimationOptions) => {
      if (!el) return null;
      const a = el.animate(quadros, { fill: 'forwards', ...opcoes });
      anims.push(a);
      return a;
    };
    let abriu = false;
    let acabou = false;
    let ocultaFrasco: Animation | null = null;
    const mostrarFrasco = () => {
      if (!ocultaFrasco) return;
      ocultaFrasco.cancel();
      ocultaFrasco = null;
      svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MOV.base, easing: CURVA.saida });
    };
    const abrir = (chegando: boolean) => {
      if (abriu) return;
      abriu = true;
      cb.current.aoAbrir(chegando);
    };
    const terminar = () => {
      if (acabou) return;
      acabou = true;
      cb.current.aoFim();
    };

    // som: borbulha enquanto treme; um brilho de vidro no flash
    const pararBolhas = tocarLoop('borbulhar');
    em(560, () => {
      pararBolhas(0.2);
      tocar('brilho');
    });
    // 1. o frasco treme cada vez mais forte
    an(
      svg,
      [0, -1.5, 1.5, -2.5, 2.5, -3.5, 3.5, -4, 4, -2, 0].map((g) => ({ transform: `rotate(${g}deg)`, transformOrigin: '50% 90%' })),
      { duration: 450 * D, easing: 'ease-in', fill: 'none' },
    );
    // 2. as camadas viram uma cor só
    em(120, () => cb.current.aoCor());
    // 3. o frasco fica branco
    em(380, () => an(branco.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 180 * D, easing: CURVA.saida }));
    // 4. flash: o frasco branco some e no lugar surge a silhueta branca da poção
    em(560, () => {
      ocultaFrasco = svg.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: 'forwards' });
      an(flash.current, [{ transform: 'scale(.4)', opacity: 0.95 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 420, easing: CURVA.saida });
      an(branco.current, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.12)', opacity: 0 }], { duration: 220, easing: CURVA.saida });
      an(interno.current, [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], {
        duration: 420 * D,
        easing: 'cubic-bezier(.34,1.56,.64,1)', // passa um pouco do ponto: é o momento de sucesso
      });
    });
    // 5. a cor da poção aparece
    em(880, () => an(cor.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 * D, easing: CURVA.saida }));
    // 6. a janela abre e a poção voa até o lugar dela
    em(1150, () => {
      abrir(true);
      mostrarFrasco();
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const alvo = document.querySelector('.mi-modal-pocao svg');
          if (!alvo || !pocao.current) return terminar();
          const r = cb.current.medir(alvo);
          const voo = an(pocao.current, [{ transform: inicio }, { transform: `translate(${r.x}px,${r.y}px) scale(${r.w / 210})` }], {
            duration: MOV.lento + 40,
            easing: CURVA.movimento,
          });
          if (voo) voo.onfinish = terminar;
          else terminar();
        }),
      );
    });

    pular.current = () => {
      if (acabou) return;
      timers.forEach((t) => window.clearTimeout(t));
      if (!abriu) {
        cb.current.aoCor();
        abrir(false);
        mostrarFrasco();
        terminar();
        return;
      }
      anims.forEach((a) => a.finish());
      terminar();
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pular.current();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => {
      pararBolhas(0.15);
      window.removeEventListener('keydown', tecla);
      timers.forEach((t) => window.clearTimeout(t));
      anims.forEach((a) => a.cancel());
      ocultaFrasco?.cancel();
    };
    // a sequência roda uma vez por transformação
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mi-trans" onClick={() => pular.current()} aria-hidden>
      <div ref={branco} style={{ left: ret.x, top: ret.y, opacity: 0, transformOrigin: '50% 55%' }}>
        <div style={{ filter: `brightness(0) invert(1) ${brilho}` }}>
          <FrascoPrincipal doses={[]} altura={ret.h} semSombra />
        </div>
      </div>
      <div
        ref={flash}
        style={{
          left: cx - 160,
          top: cy - 160,
          width: 320,
          height: 320,
          borderRadius: '50%',
          opacity: 0,
          background: `radial-gradient(closest-side, #fff 0%, #fff 35%, ${m.cor}88 60%, transparent 100%)`,
        }}
      />
      <div ref={pocao} className="mi-trans-pocao" style={{ transform: inicio }}>
        <div ref={interno} style={{ opacity: 0 }}>
          <div style={{ filter: `brightness(0) invert(1) ${brilho}` }}>
            <Pocao id={m.id} w={210} h={290} />
          </div>
          <div ref={cor} style={{ opacity: 0 }}>
            <Pocao id={m.id} w={210} h={290} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function JanelaMetodo({
  m,
  novo,
  naMistura,
  concluiu,
  fechar,
  chegando = false,
  escondePocao = false,
}: {
  m: Metodo;
  novo: boolean;
  naMistura: boolean;
  concluiu: boolean;
  fechar: (irCatalogo?: boolean) => void;
  /** a poção está chegando voando da transformação: a janela só aparece, sem o "pop" */
  chegando?: boolean;
  escondePocao?: boolean;
}) {
  const t = useTextos();
  return (
    <div className={`mi-modal${chegando ? ' chegando' : ''}`} role="dialog" tabIndex={-1} aria-modal="true" aria-label={m.nome} onClick={(e) => e.stopPropagation()}>
      <div className="mi-modal-arte">
        <div className="mi-halo" style={{ background: `radial-gradient(circle, ${m.cor}55 0%, transparent 68%)` }}>
          <div className="mi-modal-pocao" style={escondePocao ? { opacity: 0 } : undefined}>
            <PocaoViva id={m.id} w={210} h={290} />
          </div>
        </div>
        <div className="mi-tags">
          {m.receita.map(([i, n]) => (
            <span className="mi-tag" key={i}>
              <IconeIng ing={i} c={ING[i].cor} s={13} /> {t.ingredientes[i].nome} {n}
            </span>
          ))}
        </div>
      </div>
      <div className="mi-modal-corpo">
        {novo && <span className="mi-selo">✦ {t.nova}</span>}
        <h2>{m.nome}</h2>
        <div className="mi-frase">{m.frase}</div>
        <p>{m.descricao}</p>
        <h3>{t.como}</h3>
        <ol>
          {m.passos.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
        <div className="mi-acoes">
          {concluiu ? (
            <button className="mi-btn primario" onClick={() => fechar()}>{t.conquista}</button>
          ) : naMistura ? (
            <>
              <button className="mi-btn primario" onClick={() => fechar(true)}>
                {t.verCatalogo}
              </button>
              <button className="mi-btn" onClick={() => fechar()}>
                {t.seguir}
              </button>
            </>
          ) : (
            <button className="mi-btn primario" onClick={() => fechar()}>
              {t.fechar}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function JanelaEaster({ ing, fechar }: { ing: Ing; fechar: () => void }) {
  const t = useTextos();
  const e = t.extras[ing];
  return (
    <div className="mi-modal" role="dialog" tabIndex={-1} aria-modal="true" aria-label={e.titulo} onClick={(ev) => ev.stopPropagation()}>
      <div className="mi-modal-arte">
        <div className="mi-halo" style={{ background: `radial-gradient(circle, ${ING[ing].cor}55 0%, transparent 68%)` }}>
          <FrascoPrincipal doses={Array.from({ length: CAPACIDADE }, (_, k) => ({ id: k, ing }))} altura={290} borbulhando />
        </div>
      </div>
      <div className="mi-modal-corpo" style={{ alignSelf: 'center' }}>
        <span className="mi-selo">✦ easter egg!</span>
        <h2>{e.titulo}</h2>
        <div className="mi-frase">{t.doses(CAPACIDADE, t.ingredientes[ing].nome)}</div>
        <p>{e.texto}</p>
        <div className="mi-acoes">
          <button className="mi-btn primario" onClick={fechar}>
            {t.esvaziarFrasco}
          </button>
        </div>
      </div>
    </div>
  );
}
