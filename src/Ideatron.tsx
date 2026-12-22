/*
 * Ideatron: minijogo da etapa de ideação do Design Thinking. Componente principal.
 */
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as EventoPonteiro, ReactNode } from 'react';
import { Conclusao, Trofeu } from './conclusao';
import { ContextoIdioma, useTextos } from './i18n/idioma';
import type { Idioma } from './armazenamento';
import extrasCSS from './extras.css?inline';
import { gravarTutorial, lerTutorial, gravarJaArrastou, gravarMudo, gravarSave, gravarTema, lerJaArrastou, lerMudo, lerSave, lerTema } from './armazenamento';
import { Capa } from './capa';
import { CAPACIDADE, COR_FUNDO, COR_FUNDO_CLARO, ING, INGREDIENTES, METODOS, contar, encontrarMetodo } from './dados';
import type { ControleFrasco, Dose, Ing, Metodo, MetodoId } from './dados';
import { CSS } from './estilo';
import compactoCSS from './compacto.css?inline';
import { FrascoIngrediente, FrascoPrincipal } from './frascos';
import { IconeAjuda, IconeBrilho, IconeFrasco, IconeGarrafinha, IconeIng, IconeLivro, IconeLua, IconeMais, IconeMenos, IconeOlho, IconePergaminho, IconeSol, IconeSom, IconeVoltar } from './icones';
import { JanelaEaster, JanelaMetodo, Transformacao } from './janelas';
import type { Ret } from './janelas';
import { CURVA, balancarPocao, semMovimento } from './movimento';
import { Fundo, Pocao } from './pocoes';
import { criarAudio, ligarAudio, silenciarAudio, tocar, tocarLoop } from './som';
import { DiagnosticoSom } from './diagnostico';
import { JanelaTutorial } from './tutorial';

/** painel de diagnóstico de som (?som no endereço): só no modo de desenvolvimento, fica fora do site publicado */
const DIAGNOSTICO = import.meta.env.DEV && typeof location !== 'undefined' && new URLSearchParams(location.search).has('som');

/* ------------------------------------------------------------ componente */

type Fase = 'livre' | 'preparando' | 'misturando' | 'sucesso';
type Janela =
  | { tipo: 'metodo'; id: MetodoId; novo: boolean; chegando?: boolean }
  | { tipo: 'easter'; ing: Ing }
  | { tipo: 'tutorial' }
  | { tipo: 'conclusao' }
  | { tipo: 'reiniciar'; voltar?: boolean };

export default function Ideatron({ mudarIdioma }: { mudarIdioma: (idioma: Idioma) => void }) {
  const idioma = useContext(ContextoIdioma);
  const t = useTextos();
  const [destaque, setDestaque] = useState<MetodoId | null>(null);

  const raiz = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(1);
  // Quando reduzir o palco prejudicaria a leitura, os painéis passam a ocupar o fluxo da página.
  const compacto = escala < 0.82;
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height) setEscala(Math.min(r.width / 1344, r.height / 756));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [aba, setAba] = useState<'mistura' | 'catalogo'>('mistura');
  const [doses, setDoses] = useState<Dose[]>([]);
  const proximaDose = useRef(1);
  const novaDose = (ing: Ing): Dose => ({ id: proximaDose.current++, ing });
  const controleFrasco = useRef<ControleFrasco | null>(null);
  const [visiveis, setVisiveis] = useState<Partial<Record<MetodoId, boolean>>>({});
  const [descobertos, setDescobertos] = useState<MetodoId[]>(lerSave);
  const [claro, setClaro] = useState(lerTema);
  useEffect(() => {
    gravarTema(claro);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', claro ? COR_FUNDO_CLARO : COR_FUNDO);
  }, [claro]);
  const [mudo, setMudo] = useState(lerMudo);
  useEffect(criarAudio, []);
  useEffect(() => {
    silenciarAudio(mudo);
    gravarMudo(mudo);
  }, [mudo]);
  const [fase, setFase] = useState<Fase>('livre');
  const [aviso, setAviso] = useState<'vazio' | 'erro' | null>(null);
  const [corFinal, setCorFinal] = useState<string | null>(null);
  const [janela, setJanela] = useState<Janela | null>(null);
  const [capa, setCapa] = useState<'aberta' | 'saindo' | 'fechada'>('aberta');
  const comecar = () => {
    if (capa !== 'aberta') return;
    ligarAudio();
    tocar('clique'); // e o som de abrir toca quando o tutorial abrir
    setCapa('saindo');
    window.setTimeout(
      () => {
        setCapa('fechada');
        if (!lerTutorial()) setJanela({ tipo: 'tutorial' });
      },
      semMovimento() ? 0 : 420,
    );
  };
  const [trans, setTrans] = useState<{ m: Metodo; novo: boolean; ret: Ret; svg: SVGSVGElement } | null>(null);

  useEffect(() => gravarSave(descobertos), [descobertos]);

  // sons de abrir e fechar pop-ups (a poção nova e o easter egg têm som próprio)
  const janelaAntes = useRef<Janela | null>(janela);
  useEffect(() => {
    const antes = janelaAntes.current;
    janelaAntes.current = janela;
    if (janela?.tipo === 'conclusao' && antes?.tipo !== 'reiniciar') tocar('brilho');
    else if (!antes && janela) {
      if (janela.tipo === 'metodo' && janela.novo) tocar('descoberta');
      else if (janela.tipo === 'easter') tocar('easter');
      else tocar('abrir');
    } else if (antes && !janela) tocar('fechar');
  }, [janela]);

  const timers = useRef<number[]>([]);
  const limparTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const depois = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => limparTimers, []);

  const contagem = useMemo(() => contar(doses.map((d) => d.ing)), [doses]);
  const cheio = doses.length >= CAPACIDADE;
  const ocupado = fase !== 'livre';

  // easter egg: 12 doses de um ingrediente só
  useEffect(() => {
    if (fase !== 'livre' || doses.length !== CAPACIDADE) return;
    if (doses.every((d) => d.ing === doses[0].ing)) {
      const t = window.setTimeout(() => setJanela({ tipo: 'easter', ing: doses[0].ing }), 650);
      return () => window.clearTimeout(t);
    }
  }, [doses, fase]);

  function adicionar(ing: Ing) {
    if (ocupado || cheio) return;
    setAviso(null);
    setDoses((d) => [...d, novaDose(ing)]);
  }

  /* ---------------------------------------------- arrastar a garrafinha */
  /*
   * O arraste só começa depois de 4 px de movimento (antes disso é só um
   * clique). Uma cópia da garrafinha segue o cursor inclinando conforme a
   * velocidade. Enquanto ela fica segura sobre o frasco, vira em cima do
   * gargalo e despeja dose após dose; tirar de cima para de despejar.
   * Ao soltar, volta para o lugar com uma mola. O botão "+ adicionar"
   * continua funcionando o tempo todo.
   */
  const palco = useRef<HTMLDivElement>(null);
  const frascoEl = useRef<HTMLDivElement>(null);
  const fantasma = useRef<HTMLDivElement>(null);
  const filete = useRef<HTMLDivElement>(null);
  const [arrasto, setArrasto] = useState<Ing | null>(null);
  const [sobreFrasco, setSobreFrasco] = useState(false);
  const [jaArrastou] = useState(lerJaArrastou);
  const [dicaSumindo, setDicaSumindo] = useState(false);
  const pode = useRef({ adicionar, ocupado, cheio });
  useLayoutEffect(() => {
    pode.current = { adicionar, ocupado, cheio };
  });

  /** primeira dose ao virar a garrafinha sobre o frasco, depois uma a cada intervalo */
  const RITMO = { primeira: 260, intervalo: 380 };

  type Pose = { x: number; y: number; r: number };
  type Arrasto = {
    ing: Ing;
    ponteiro: number;
    inicio: { x: number; y: number };
    apertado: boolean;
    ativo: boolean;
    pega: { x: number; y: number };
    casa: Pose;
    pose: Pose;
    cursor: { x: number; y: number };
    vx: number;
    liq: number;
    liqV: number;
    agita: number;
    ultimo: { x: number; t: number };
    sobre: boolean;
    modo: 'seguindo' | 'despejando';
    alvoDespejo: Pose | null;
    reaproximando: boolean;
    doses: number;
    timers: number[];
    parar: () => void;
    pararSom: () => void;
  };
  const arr = useRef<Arrasto | null>(null);

  /** A posição do palco já inclui a rolagem. No modo compacto não há escala. */
  const noPalco = (cx: number, cy: number) => {
    const r = palco.current!.getBoundingClientRect();
    const s = compacto ? 1 : r.width / 1344;
    return { x: (cx - r.left) / s, y: (cy - r.top) / s, s };
  };
  const retPalco = (el: Element) => {
    const r = el.getBoundingClientRect();
    const p = noPalco(r.left, r.top);
    return { x: p.x, y: p.y, w: r.width / p.s, h: r.height / p.s };
  };
  const aplicarPose = () => {
    const a = arr.current;
    const el = fantasma.current;
    if (!a || !el) return;
    el.style.transform = `translate(${a.pose.x}px,${a.pose.y}px) rotate(${a.pose.r}deg)`;
    // o líquido tenta ficar de pé (gira ao contrário da garrafinha) preso a uma mola leve: passa do ponto e volta
    if (semMovimento()) a.liq = a.liqV = a.agita = 0;
    else {
      // mola mais solta que a da garrafinha: o líquido chega atrasado e vai e volta mais vezes
      a.liqV = (a.liqV + (-0.85 * a.pose.r - a.liq) * 0.08) * 0.9;
      a.liq += a.liqV;
      // segurada, a onda já fica maior (1,7x); sacudir faz crescer até 3x, e ela acalma quando a garrafinha para
      const alvo = Math.min(2.0, 0.7 + Math.abs(a.vx) * 1.1 + Math.abs(a.liqV) * 0.15);
      a.agita += (alvo - a.agita) * (alvo > a.agita ? 0.35 : 0.05);
    }
    el.style.setProperty('--liq', `${a.liq.toFixed(2)}deg`);
    el.style.setProperty('--agita', a.agita.toFixed(3));
  };
  useLayoutEffect(aplicarPose, [arrasto]);

  /** onde a garrafinha fica para despejar: virada 115°, com a boca logo acima do gargalo */
  const geometriaDespejo = () => {
    const svg = frascoEl.current?.querySelector('svg');
    if (!svg) return null;
    const f = retPalco(svg);
    const esc = f.w / 218;
    const boca = { x: f.x + 108.5 * esc, y: f.y - 8 };
    const ang = 115;
    const rad = (ang * Math.PI) / 180;
    const meia = { w: 35, h: 45.75 }; // metade da garrafinha (70 × 91,5)
    return { esc, boca, alvo: { x: boca.x - meia.h * Math.sin(rad) - meia.w, y: boca.y + meia.h * Math.cos(rad) - meia.h, r: ang } };
  };

  /** o filete abre de cima para baixo e, ao fechar, a ponta cai dentro do frasco */
  const abrirFilete = (ing: Ing) => {
    const g = geometriaDespejo();
    const fl = filete.current;
    if (!g || !fl || semMovimento()) return;
    fl.style.left = `${g.boca.x - 3}px`;
    fl.style.top = `${g.boca.y}px`;
    fl.style.height = `${8 + 46 * g.esc}px`;
    fl.style.background = ING[ing].cor;
    fl.getAnimations().forEach((x) => x.cancel());
    fl.animate(
      [
        { transform: 'scaleY(0)', transformOrigin: '50% 0' },
        { transform: 'scaleY(1)', transformOrigin: '50% 0' },
      ],
      { duration: 110, easing: CURVA.saida, fill: 'forwards' },
    );
  };
  const fecharFilete = () => {
    const fl = filete.current;
    if (!fl || !fl.getAnimations().length) return;
    const atual = getComputedStyle(fl).transform;
    fl.getAnimations().forEach((x) => x.cancel());
    if (!atual || atual === 'none' || new DOMMatrix(atual).d < 0.05) return;
    fl.animate(
      [
        { transform: atual, transformOrigin: '50% 100%' },
        { transform: 'scaleY(0)', transformOrigin: '50% 100%' },
      ],
      { duration: 140, easing: CURVA.saida },
    );
  };

  /** mola (rigidez 320, amortecimento 26: passa um pouquinho do ponto e assenta) até a pose de destino */
  const mola = (para: Pose, fim: () => void) => {
    const v = { x: 0, y: 0, r: 0 };
    let ult = performance.now();
    let id = requestAnimationFrame(function passo(t) {
      const a = arr.current;
      if (!a) return;
      const dt = Math.min(0.032, (t - ult) / 1000);
      ult = t;
      let parado = true;
      for (const k of ['x', 'y', 'r'] as const) {
        const f = -320 * (a.pose[k] - para[k]) - 26 * v[k];
        v[k] += f * dt;
        a.pose[k] += v[k] * dt;
        if (Math.abs(a.pose[k] - para[k]) > 1 || Math.abs(v[k]) > 25) parado = false;
      }
      aplicarPose();
      if (parado) {
        a.pose = { ...para };
        aplicarPose();
        fim();
      } else id = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(id);
  };

  const marcarArrastou = () => {
    setDicaSumindo(true);
    gravarJaArrastou();
  };

  const limparTimersArrasto = (a: Arrasto) => {
    a.timers.forEach((t) => window.clearTimeout(t));
    a.timers = [];
  };

  /** a garrafinha entrou sobre o frasco: vira e começa a pingar doses */
  const iniciarDespejo = (a: Arrasto) => {
    const g = geometriaDespejo();
    if (!g) return;
    a.modo = 'despejando';
    a.alvoDespejo = g.alvo;
    a.pararSom();
    a.pararSom = tocarLoop('despejo');
    a.timers.push(window.setTimeout(() => abrirFilete(a.ing), 170));
    const pingar = () => {
      if (arr.current !== a || a.modo !== 'despejando') return;
      if (pode.current.cheio || pode.current.ocupado) {
        pararDespejo(a); // encheu: para de despejar e a garrafinha volta a seguir o cursor
        return;
      }
      pode.current.adicionar(a.ing);
      a.doses += 1;
      marcarArrastou();
      a.timers.push(window.setTimeout(pingar, RITMO.intervalo));
    };
    a.timers.push(window.setTimeout(pingar, RITMO.primeira));
  };

  const pararDespejo = (a: Arrasto) => {
    if (a.modo !== 'despejando') return;
    a.modo = 'seguindo';
    a.reaproximando = true;
    a.pararSom();
    limparTimersArrasto(a);
    fecharFilete();
    if (a.sobre) {
      a.sobre = false;
      setSobreFrasco(false);
    }
  };

  const encerrarArrasto = () => {
    const a = arr.current;
    if (a) {
      setSobreFrasco(false);
      pararDespejo(a);
      limparTimersArrasto(a);
      a.parar();
      fecharFilete();
    }
    arr.current = null;
    setArrasto(null);
  };

  function aoApertar(e: EventoPonteiro<HTMLDivElement>, ing: Ing) {
    if (!e.isPrimary || e.button !== 0 || pode.current.ocupado) return;
    if (arr.current) encerrarArrasto(); // uma garrafinha ainda voltando: termina na hora
    e.currentTarget.setPointerCapture(e.pointerId);
    arr.current = {
      ing,
      ponteiro: e.pointerId,
      inicio: { x: e.clientX, y: e.clientY },
      apertado: true,
      ativo: false,
      pega: { x: 0, y: 0 },
      casa: { x: 0, y: 0, r: 0 },
      pose: { x: 0, y: 0, r: 0 },
      cursor: { x: 0, y: 0 },
      vx: 0,
      liq: 0,
      liqV: 0,
      agita: 0,
      ultimo: { x: 0, t: 0 },
      sobre: false,
      modo: 'seguindo',
      alvoDespejo: null,
      reaproximando: false,
      doses: 0,
      timers: [],
      parar: () => {},
      pararSom: () => {},
    };
  }

  function aoMover(e: EventoPonteiro<HTMLDivElement>) {
    const a = arr.current;
    if (!a || !a.apertado || a.ponteiro !== e.pointerId) return;
    const p = noPalco(e.clientX, e.clientY);
    if (!a.ativo) {
      if (Math.hypot(e.clientX - a.inicio.x, e.clientY - a.inicio.y) < 4) return;
      const r = retPalco(e.currentTarget);
      a.ativo = true;
      a.casa = { x: r.x, y: r.y, r: 0 };
      const inicio = noPalco(a.inicio.x, a.inicio.y);
      a.pega = { x: (inicio.x - r.x) * 70 / r.w, y: (inicio.y - r.y) * 91.5 / r.h };
      a.pose = { ...a.casa };
      a.ultimo = { x: p.x, t: performance.now() };
      setArrasto(a.ing);
      tocar('pegar');
      // um laço por quadro: segue o cursor inclinando com a velocidade, ou se ajeita na pose de despejo
      const calmo = semMovimento();
      let id = requestAnimationFrame(function quadro() {
        if (arr.current !== a || !a.ativo) return;
        a.vx *= 0.82;
        if (a.modo === 'despejando' && a.alvoDespejo && !calmo) {
          const t = a.alvoDespejo;
          a.pose.x += (t.x - a.pose.x) * 0.3;
          a.pose.y += (t.y - a.pose.y) * 0.3;
          a.pose.r += (t.r - a.pose.r) * 0.3;
        } else {
          const tx = a.cursor.x - a.pega.x;
          const ty = a.cursor.y - a.pega.y;
          const k = a.reaproximando && !calmo ? 0.35 : 1;
          a.pose.x += (tx - a.pose.x) * k;
          a.pose.y += (ty - a.pose.y) * k;
          if (Math.hypot(tx - a.pose.x, ty - a.pose.y) < 1) a.reaproximando = false;
          const alvoR = calmo ? 0 : Math.max(-15, Math.min(15, a.vx * 14));
          a.pose.r += (alvoR - a.pose.r) * (calmo ? 1 : 0.25);
        }
        aplicarPose();
        id = requestAnimationFrame(quadro);
      });
      a.parar = () => cancelAnimationFrame(id);
    }
    const agora = performance.now();
    const dt = Math.max(1, agora - a.ultimo.t);
    a.vx = a.vx * 0.5 + ((p.x - a.ultimo.x) / dt) * 0.5;
    a.ultimo = { x: p.x, t: agora };
    a.cursor = p;
    // sobre o frasco (com folga para sair, para não piscar na borda) e ainda cabendo dose: despeja
    const f = frascoEl.current && retPalco(frascoEl.current);
    const folga = a.sobre ? 24 : 0;
    const dentro =
      !!f &&
      p.x > f.x - folga &&
      p.x < f.x + f.w + folga &&
      p.y > f.y - 30 - folga &&
      p.y < f.y + f.h + folga &&
      !pode.current.cheio &&
      !pode.current.ocupado;
    if (dentro !== a.sobre) {
      a.sobre = dentro;
      setSobreFrasco(dentro);
      if (dentro) iniciarDespejo(a);
      else pararDespejo(a);
    }
  }

  function aoSoltar(e: EventoPonteiro<HTMLDivElement>, cancelado = false) {
    const a = arr.current;
    if (!a || !a.apertado || a.ponteiro !== e.pointerId) return;
    a.apertado = false;
    if (!a.ativo) {
      arr.current = null; // foi só um clique
      return;
    }
    a.ativo = false;
    a.parar();
    // soltou em cima do frasco antes da primeira dose: essa dose ainda entra
    const umaDose = a.modo === 'despejando' && a.doses === 0 && !cancelado && !pode.current.cheio && !pode.current.ocupado;
    pararDespejo(a);
    if (umaDose) {
      pode.current.adicionar(a.ing);
      marcarArrastou();
    }
    if (semMovimento()) {
      tocar('devolver');
      encerrarArrasto();
      return;
    }
    const voltar = () => {
      a.parar = mola(a.casa, () => {
        tocar('devolver');
        if (arr.current === a) encerrarArrasto();
      });
    };
    if (umaDose && a.alvoDespejo) {
      // termina de virar, despeja essa dose e só então volta
      abrirFilete(a.ing);
      a.parar = mola(a.alvoDespejo, () => {});
      a.timers.push(
        window.setTimeout(() => {
          fecharFilete();
          if (arr.current !== a) return;
          a.parar();
          voltar();
        }, 260),
      );
      return;
    }
    voltar();
  }

  function remover(ing: Ing) {
    if (ocupado) return;
    setAviso(null);
    setDoses((d) => {
      const k = d.map((x) => x.ing).lastIndexOf(ing);
      return k < 0 ? d : [...d.slice(0, k), ...d.slice(k + 1)];
    });
  }

  function esvaziar() {
    if (ocupado) return;
    limparTimers();
    setAviso(null);
    setDoses([]);
  }

  function preparar(m: Metodo) {
    if (ocupado) return;
    if (compacto) raiz.current?.scrollTo({ top: 0, behavior: semMovimento() ? 'instant' : 'smooth' });
    limparTimers();
    setAviso(null);
    setDoses([]);
    setFase('preparando');
    const seq = m.receita.flatMap(([i, n]) => Array.from({ length: n }, () => i));
    seq.forEach((ing, k) => depois(() => setDoses((d) => [...d, novaDose(ing)]), 200 * (k + 1)));
    depois(() => setFase('livre'), 200 * seq.length + 300);
  }

  function misturar() {
    if (ocupado) return;
    encerrarArrasto();
    if (!doses.length) {
      setAviso('vazio');
      return;
    }
    const m = encontrarMetodo(contagem);
    if (!m) {
      // erro curto e calmo: o frasco faz "não" na hora, sem fazer a pessoa esperar
      setAviso('erro');
      controleFrasco.current?.nao();
      return;
    }
    setAviso(null);
    const novo = !descobertos.includes(m.id);
    const svg = frascoEl.current?.querySelector('svg');
    if (semMovimento() || !svg || !palco.current) {
      // sem animação: a mistura vira a cor da poção e a janela abre logo
      setFase('sucesso');
      setCorFinal(m.cor);
      depois(() => abrirMetodo(m, novo, false), 250);
      return;
    }
    setFase('misturando');
    setTrans({ m, novo, ret: retPalco(svg), svg });
  }

  function abrirMetodo(m: Metodo, novo: boolean, chegando: boolean) {
    setJanela({ tipo: 'metodo', id: m.id, novo, chegando });
    if (novo) {
      setDescobertos((d) => (d.includes(m.id) ? d : [...d, m.id]));
      setDestaque(m.id);
    }
  }

  const completo = descobertos.length === METODOS.length;
  const concluiu = completo && janela?.tipo === 'metodo' && janela.novo;

  function fecharJanela(irCatalogo = false) {
    const j = janela;
    if (j?.tipo === 'tutorial') gravarTutorial();
    const mostrarPremio = concluiu || (j?.tipo === 'reiniciar' && j.voltar);
    setJanela(mostrarPremio ? { tipo: 'conclusao' } : null);
    if (j?.tipo === 'metodo' && fase === 'sucesso') {
      setDoses([]);
      setCorFinal(null);
      setFase('livre');
    }
    if (j?.tipo === 'easter') setDoses([]);
    if (irCatalogo) setAba('catalogo');
  }

  function reiniciarCatalogo() {
    setDescobertos([]);
    setDestaque(null);
    setVisiveis({});
    if (janela?.tipo === 'reiniciar' && janela.voltar) setAba('mistura');
    setJanela(null);
  }

  useLayoutEffect(() => {
    raiz.current?.scrollTo(0, 0);
  }, [aba, compacto]);

  useLayoutEffect(() => {
    if (aba !== 'catalogo' || !destaque || janela) return;
    if (compacto) palco.current?.querySelector('.mi-nova')?.scrollIntoView({ block: 'nearest' });
    const id = window.setTimeout(() => setDestaque(null), 1500);
    return () => window.clearTimeout(id);
  }, [aba, destaque, compacto, janela]);

  const bloqueado = !!janela || !!trans;
  useLayoutEffect(() => {
    if (janela && janela.tipo !== 'tutorial' && janela.tipo !== 'reiniciar') {
      palco.current?.querySelector<HTMLElement>('.mi-modal')?.focus({ preventScroll: true });
    }
  }, [janela]);

  useEffect(() => {
    if (!janela) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !trans && fecharJanela();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  let subtitulo: ReactNode;
  if (aviso) subtitulo = t[aviso];
  else if (doses.length === 0) subtitulo = t.instrucao;
  else
    subtitulo = (
      <>
        {INGREDIENTES.filter((i) => contagem[i.id] > 0).map((i) => (
          <span className="mi-chip" key={i.id} role="img" aria-label={`${t.ingredientes[i.id].nome}: ${contagem[i.id]}`}>
            <IconeIng ing={i.id} c={i.cor} s={14} /> {contagem[i.id]}
          </span>
        ))}
        {cheio && <span className="mi-chip">· {t.cheio}</span>}
      </>
    );

  return (
    <div className={`mi-root${claro ? ' claro' : ''}${bloqueado ? ' bloqueado' : ''}`} ref={raiz} onPointerDownCapture={ligarAudio} onKeyDownCapture={ligarAudio}>
      <style>{CSS}</style>
      {compacto && <style>{compactoCSS}</style>}
      <style>{extrasCSS}</style>
      {DIAGNOSTICO && <DiagnosticoSom />}
      <div className={compacto ? 'mi-stage mi-compacto' : 'mi-stage'} ref={palco} style={{ transform: compacto ? undefined : `translate(-50%, -50%) scale(${escala})` }}>
        {!compacto && <Fundo claro={claro} />}

        <button
          className="mi-tema"
          inert={bloqueado}
          role="switch"
          aria-checked={claro}
          aria-label={t.claro}
          title={t.mudarTema(claro)}
          onClick={() => {
            tocar('tema');
            setClaro((c) => !c);
          }}
        >
          <span className="mi-tema-ico lua">
            <IconeLua />
          </span>
          <span className="mi-tema-ico sol">
            <IconeSol />
          </span>
          <span className="mi-tema-bola">{claro ? <IconeSol /> : <IconeLua />}</span>
        </button>

        <button
          className="mi-som"
          inert={bloqueado}
          aria-pressed={mudo}
          aria-label={t.silenciar}
          title={mudo ? t.ligar : t.silenciar}
          onClick={() => {
            ligarAudio();
            if (mudo) {
              setMudo(false);
              window.setTimeout(() => tocar('tema'), 30);
            } else {
              tocar('tema');
              setMudo(true);
            }
          }}
        >
          <IconeSom mudo={mudo} />
        </button>

        <label className="mi-idioma" inert={bloqueado}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <circle cx="12" cy="12" r="10" /><ellipse cx="12" cy="12" rx="4.5" ry="10" /><path d="M2 12h20" />
          </svg>
          {idioma === 'en-US' ? 'EN' : 'PT'}
          <select aria-label={t.idioma} value={idioma} onChange={e => mudarIdioma(e.target.value as Idioma)}>
            <option lang="pt-BR" value="pt-BR">Português (Brasil)</option>
            <option lang="en-US" value="en-US">English (US)</option>
          </select>
        </label>

        <div className="mi-jogo" inert={bloqueado || capa !== 'fechada'}>
          <div className="mi-abas" role="tablist" aria-label={t.telas}>
            <button className="mi-aba" role="tab" aria-selected={aba === 'mistura'} onClick={() => {
                if (aba !== 'mistura') tocar('aba');
                setAba('mistura');
              }}>
              <IconeFrasco /> {t.mistura}
            </button>
            <button className="mi-aba" role="tab" aria-selected={aba === 'catalogo'} onClick={() => {
                if (aba !== 'catalogo') tocar('aba');
                encerrarArrasto();
                setAba('catalogo');
              }}>
              <IconeLivro /> {t.catalogo}
            </button>
          </div>

          {aba === 'mistura' ? (
            <button className="mi-topo-btn" aria-label={t.tutorial} onClick={() => setJanela({ tipo: 'tutorial' })}>
              <IconeAjuda /> <span>{t.tutorial}</span>
            </button>
          ) : (
            <>
              {completo && (
                <button className="mi-topo-btn mi-trofeu" aria-label={t.conquista} title={t.conquista} onClick={() => setJanela({ tipo: 'conclusao' })}>
                  <Trofeu />
                </button>
              )}
              <button className="mi-topo-btn" aria-label={t.reiniciar} title={t.reiniciar} onClick={() => setJanela({ tipo: 'reiniciar' })} disabled={!descobertos.length}>
                <IconeVoltar /> <span>{t.reiniciar}</span>
              </button>
            </>
          )}

          {aba === 'mistura' ? (
            <>
              {/* ingredientes */}
              <section className="mi-painel mi-ingredientes" aria-label={t.tituloIngredientes}>
                <div className="mi-titulo">
                  <IconeGarrafinha /> {t.tituloIngredientes}
                </div>
                {!jaArrastou && (
                  <div className={`mi-dica${dicaSumindo ? ' sumida' : ''}`} aria-hidden={dicaSumindo}>
                    {t.dica}
                  </div>
                )}
                <div className="mi-grade-ing">
                  {INGREDIENTES.map((ing) => {
                    const texto = t.ingredientes[ing.id];
                    const n = contagem[ing.id];
                    return (
                      <div className="mi-ing" key={ing.id}>
                        {n > 0 && (
                          <span className="mi-qtd" style={compacto ? { borderColor: ing.cor } : { background: ing.cor }} aria-label={t.doses(n, texto.nome)}>
                            ×{n}
                          </span>
                        )}
                        <div
                          className={`mi-garrafa${arrasto === ing.id ? ' erguida' : ''}${ocupado ? ' parada' : ''}`}
                          onPointerDown={(e) => aoApertar(e, ing.id)}
                          onPointerMove={aoMover}
                          onPointerUp={(e) => aoSoltar(e)}
                          onPointerCancel={(e) => aoSoltar(e, true)}
                          onLostPointerCapture={(e) => aoSoltar(e, true)}
                          onMouseEnter={arrasto ? undefined : balancarPocao}
                          title={t.arrastar(texto.nome)}
                        >
                          <FrascoIngrediente ing={ing} marola={INGREDIENTES.indexOf(ing) * 0.85} />
                        </div>
                        <div className="mi-ing-nome">{texto.nome}</div>
                        <div className="mi-ing-sub">{texto.sub}</div>
                        <div className={`mi-botoes${n > 0 ? ' com-rem' : ''}`}>
                          {n > 0 && (
                            <button className="mi-rem" onClick={() => remover(ing.id)} disabled={ocupado} aria-label={t.remover(texto.nome)}>
                              <IconeMenos />
                            </button>
                          )}
                          <button className="mi-add" aria-label={t.adicionarDose(texto.nome)} onClick={() => adicionar(ing.id)} disabled={ocupado || cheio}>
                            <IconeMais /> {t.adicionar}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* frasco */}
              <section className="mi-painel mi-mistura" aria-label={t.frasco}>
                <div className="mi-centro-h">{t.monte}</div>
                <div className={`mi-centro-sub${aviso ? ' erro' : ''}`} aria-live="polite">
                  {subtitulo}
                </div>
                {doses.length > 0 && fase === 'livre' && (
                  <button className="mi-esvaziar" onClick={esvaziar} aria-label={t.esvaziarFrasco} title={t.esvaziarFrasco}>
                    <IconeVoltar /> <span>{t.esvaziar}</span>
                  </button>
                )}
                <div className="mi-frasco" ref={frascoEl}>
                  <div
                    className={`mi-frasco-brilho${sobreFrasco ? ' aceso' : ''}`}
                    style={{ background: `radial-gradient(closest-side, ${arrasto ? ING[arrasto].cor : '#fff'} 0%, transparent 100%)` }}
                  />
                  <FrascoPrincipal
                    doses={doses}
                    cor={corFinal}
                    borbulhando={fase === 'misturando' || fase === 'sucesso'}
                    reativo
                    leve={fase === 'preparando'}
                    controleRef={controleFrasco}
                  />
                </div>
                <button
                  className="mi-misturar"
                  onClick={() => {
                    tocar('clique');
                    misturar();
                  }}
                  disabled={ocupado}
                >
                  <IconeBrilho /> {t.misturar} <span>{t.pocao}</span>
                </button>
              </section>

              {/* receitas */}
              <section className="mi-painel mi-receitas" aria-label={t.receitas}>
                <div className="mi-titulo">
                  <IconePergaminho /> {t.contagem(descobertos.length, METODOS.length)}
                </div>
                <ul className="mi-lista">
                  {METODOS.map((mt, indice) => {
                    const descoberta = descobertos.includes(mt.id);
                    const nome = descoberta ? t.metodo(mt.id).nome : t.pocaoOculta(indice + 1);
                    const visivel = !!visiveis[mt.id];
                    return (
                      <li className="mi-item" key={mt.id}>
                        <span className={`mi-item-ico${descoberta ? '' : ' oculto'}`}>
                          <Pocao id={mt.id} w={30} h={36} />
                        </span>
                        <div className="mi-item-txt">
                          <span className="mi-item-nome">{nome}</span>
                          {visivel && (
                            <span className="mi-receita">
                              {mt.receita.map(([i, n]) => (
                                <span key={i} role="img" aria-label={`${t.ingredientes[i].nome}: ${n}`}>
                                  <IconeIng ing={i} c={ING[i].cor} s={12} />
                                  {n}
                                </span>
                              ))}
                            </span>
                          )}
                        </div>
                        <button
                          className="mi-olho"
                          onClick={() => {
                            tocar('clique');
                            setVisiveis((o) => ({ ...o, [mt.id]: !visivel }));
                          }}
                          aria-label={t.revelar(visivel, nome)}
                          aria-pressed={visivel}
                        >
                          <IconeOlho fechado={!visivel} />
                        </button>
                        {visivel && (
                          <button
                            className="mi-preparar"
                            aria-label={`${t.preparar} ${nome}`}
                            onClick={() => {
                              tocar('clique');
                              preparar(mt);
                            }}
                            disabled={ocupado}
                          >
                            {t.preparar}
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            </>
          ) : (
            <div className="mi-catalogo" role="group" aria-label={t.lista}>
              {METODOS.map((mt) => {
                const ok = descobertos.includes(mt.id);
                return (
                  <button
                    key={mt.id}
                    className={`mi-carta${ok ? '' : ' bloqueada'}${mt.id === destaque ? ' mi-nova' : ''}`}
                    disabled={!ok}
                    onClick={() => setJanela({ tipo: 'metodo', id: mt.id, novo: false })}
                    onMouseEnter={ok ? balancarPocao : undefined}
                    aria-label={ok ? `${t.ver} ${t.metodo(mt.id).nome}` : t.bloqueada}
                  >
                    <Pocao id={mt.id} w={200} h={196} viva={ok} />
                    {!ok && <span className="mi-interroga">?</span>}
                    <span className="mi-carta-nome">{ok ? t.metodo(mt.id).nome : '???'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* cópia da garrafinha que segue o cursor e o filete que ela despeja */}
        <div className="mi-filete" ref={filete} />
        {arrasto && (
          <div className="mi-fantasma" ref={fantasma}>
            <FrascoIngrediente ing={ING[arrasto]} marola={INGREDIENTES.indexOf(ING[arrasto]) * 0.85} />
          </div>
        )}

        {capa !== 'fechada' && <Capa progresso={descobertos.length} saindo={capa === 'saindo'} comecar={comecar} />}

        {janela && (
          <div className="mi-modal-fundo" onClick={() => fecharJanela()}>
            {janela.tipo === 'metodo' && (
              <JanelaMetodo
                m={t.metodo(janela.id)}
                concluiu={concluiu}
                novo={janela.novo}
                naMistura={aba === 'mistura'}
                fechar={fecharJanela}
                chegando={janela.chegando}
                escondePocao={!!trans}
              />
            )}
            {janela.tipo === 'easter' && <JanelaEaster ing={janela.ing} fechar={() => fecharJanela()} />}
            {janela.tipo === 'tutorial' && <JanelaTutorial fechar={() => fecharJanela()} />}
            {janela.tipo === 'conclusao' && (
              <Conclusao explorar={() => fecharJanela(true)} jogar={() => setJanela({ tipo: 'reiniciar', voltar: true })} />
            )}
            {janela.tipo === 'reiniciar' && (
              <div className="mi-modal pequeno" role="dialog" aria-modal="true" aria-label={t.reiniciar} onClick={(e) => e.stopPropagation()}>
                <div className="mi-modal-corpo">
                  <h2>{t.reiniciar}?</h2>
                  <p style={{ marginTop: 12 }}>
                    {t.avisoReset(descobertos.length)}
                  </p>
                  <div className="mi-acoes">
                    <button className="mi-btn primario" onClick={reiniciarCatalogo}>
                      {t.confirmar}
                    </button>
                    <button className="mi-btn" onClick={() => fecharJanela()} autoFocus>
                      {t.cancelar}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {trans && (
          <Transformacao
            m={trans.m}
            novo={trans.novo}
            ret={trans.ret}
            svg={trans.svg}
            medir={retPalco}
            aoCor={() => setCorFinal(trans.m.cor)}
            aoAbrir={(chegando) => {
              setFase('sucesso');
              abrirMetodo(trans.m, trans.novo, chegando);
              setDoses([]);
              setCorFinal(null);
            }}
            aoFim={() => setTrans(null)}
          />
        )}
      </div>
    </div>
  );
}
