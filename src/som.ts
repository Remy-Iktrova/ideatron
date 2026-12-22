/*
 * Efeitos sonoros (Web Audio) e a trilha. O diagnóstico (?som) fica em diagnostico.tsx.
 */

/* ------------------------------------------------------------------- som */
/*
 * Efeitos sonoros, todos CC0 (Kenney, rubberduck, BMacZero; ver
 * sons/CREDITOS.md), embutidos em src/sons.ts. Web Audio: o mesmo som pode
 * tocar várias vezes ao mesmo tempo (cliques rápidos não se cortam) e cada
 * vez sai uma variação sorteada, com a altura levemente diferente, para a
 * repetição não cansar. Os sons carregam na abertura; o navegador só deixa
 * tocar depois da primeira interação, então a saída liga aí. O botão ao lado
 * do tema silencia tudo.
 */

export type NomeSom =
  | 'clique' | 'aba' | 'tema' | 'abrir' | 'fechar' | 'pagina' | 'erro' | 'descoberta' | 'easter'
  | 'pegar' | 'devolver' | 'cheio' | 'tilintar' | 'brilho'
  | 'gota' | 'tirar' | 'esvaziar' | 'despejo' | 'borbulhar';

/**
 * Volume de cada som, já depois de normalizar: cada arquivo é ajustado ao
 * carregar para o mesmo nível percebido (ver normalizar), então aqui é só o
 * peso de cada som. A primeira versão deixou tudo baixo demais e as variações
 * da gota com volumes muito diferentes (o usuário só ouvia algumas gotas).
 */
const VOLUME: Record<NomeSom, number> = {
  clique: 0.7, aba: 0.7, tema: 0.7, abrir: 0.55, fechar: 0.5, pagina: 0.8, erro: 0.7, descoberta: 0.75, easter: 0.75,
  pegar: 0.7, devolver: 0.65, cheio: 0.95, tilintar: 0.35, brilho: 0.45,
  gota: 0.55, tirar: 0.6, esvaziar: 0.55, despejo: 0.4, borbulhar: 0.5,
};
const VOLUME_GERAL = 0.85;
/** nível alvo da normalização (RMS da parte audível de cada arquivo, ~ −12 dB) */
const NIVEL_ALVO = 0.25;

type Amostra = { buf: AudioBuffer; ganho: number };

/** ganho que leva a parte audível do arquivo ao nível alvo, sem passar do pico */
function normalizar(buf: AudioBuffer): number {
  let pico = 0;
  let soma = 0;
  let n = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) {
      const a = Math.abs(d[i]);
      if (a > pico) pico = a;
      if (a > 0.01) {
        soma += d[i] * d[i];
        n++;
      }
    }
  }
  if (!pico || !n) return 1;
  return Math.min(NIVEL_ALVO / Math.sqrt(soma / n), 0.98 / pico);
}

export const audio = {
  ctx: null as AudioContext | null,
  saida: null as GainNode | null,
  buffers: {} as Partial<Record<NomeSom, Amostra[]>>,
  mudo: false,
  /** já houve um clique ou tecla (gesto): a partir daí o navegador deixa tocar */
  ligado: false,
  ultimo: {} as Partial<Record<NomeSom, number>>,
  quando: {} as Partial<Record<NomeSom, number>>,
};

/*
 * Saída acordada. Medido no navegador do app: a página entregava cada som,
 * mas entre um som e outro a saída ficava em silêncio absoluto, e o driver ou
 * o fone (Bluetooth e várias placas no Windows) desliga a saída no silêncio e
 * leva alguns décimos de segundo para religar, engolindo sons curtos como a
 * gota e os cliques. O usuário só ouvia algo enquanto o loop de água tocava.
 * Por isso, enquanto o som está ligado e a aba visível, toca em loop um ruído
 * grave em torno de −64 dB, baixo demais para ouvir, só para a saída não
 * dormir.
 */
export let saidaAcordada: AudioBufferSourceNode | null = null;
/** últimos eventos do áudio, mostrados no diagnóstico (?som) */
export const registroAudio: string[] = [];
export function registrar(msg: string) {
  registroAudio.push(`${(performance.now() / 1000).toFixed(1)}s ${msg}`);
  if (registroAudio.length > 8) registroAudio.shift();
}
function acordarSaida() {
  const ctx = audio.ctx;
  if (!ctx || saidaAcordada || audio.mudo || document.hidden) return;
  const n = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let v = 0;
  let pico = 0;
  for (let i = 0; i < n; i++) {
    v = v * 0.985 + (Math.random() * 2 - 1) * 0.015; // ruído "marrom": só graves
    d[i] = v;
    pico = Math.max(pico, Math.abs(v));
  }
  for (let i = 0; i < n; i++) d[i] *= 0.0006 / (pico || 1); // pico ~ −64 dB
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.connect(ctx.destination);
  src.start();
  saidaAcordada = src;
}
function deixarSaidaDormir() {
  saidaAcordada?.stop();
  saidaAcordada = null;
}

/*
 * Trilha: "Magic Puzzle In-Game 1", de MintoDog (OpenGameArt), CC0 e feita
 * para loop (ver sons/CREDITOS.md). Fica em public/musica/ e toca por
 * streaming num <audio> (4,9 MB é demais para embutir). Volume medido: a faixa
 * tem média de −13,8 dB; a 0,19 ela fica em ~−28 dB, uns 10 dB abaixo dos
 * efeitos. Entra com fade na primeira interação, para com o botão de
 * silenciar e quando a aba fica escondida.
 */
const MUSICA_URL = `${import.meta.env.BASE_URL}musica/magic_puzzle_in-game_1_bpm110.mp3`;
const VOLUME_MUSICA = 0.19;
export const musica = { el: null as HTMLAudioElement | null, fade: 0 };

function fadeMusica(alvo: number, ms: number, fim?: () => void) {
  const el = musica.el;
  if (!el) return;
  window.clearInterval(musica.fade);
  const de = el.volume;
  const t0 = performance.now();
  musica.fade = window.setInterval(() => {
    const p = Math.min(1, (performance.now() - t0) / ms);
    el.volume = de + (alvo - de) * p;
    if (p >= 1) {
      window.clearInterval(musica.fade);
      fim?.();
    }
  }, 40);
}

function tocarMusica() {
  if (audio.mudo || document.hidden) return;
  if (!musica.el) {
    const el = new Audio(MUSICA_URL);
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0;
    musica.el = el;
  }
  const el = musica.el;
  if (!el.paused) return fadeMusica(VOLUME_MUSICA, 800);
  el.play()
    .then(() => {
      registrar('música tocando');
      fadeMusica(VOLUME_MUSICA, 1800);
    })
    .catch((e) => registrar(`música não tocou: ${e.name}`));
}

function pausarMusica() {
  const el = musica.el;
  if (!el || el.paused) return;
  fadeMusica(0, 350, () => el.pause());
}

/**
 * Cria o contexto de áudio já na abertura do jogo, para os sons da capa (o
 * tilintar das poções) tocarem antes do primeiro clique quando o navegador
 * deixa. Quando não deixa, o contexto nasce suspenso e só liga no primeiro
 * clique ou tecla (ligarAudio): hover não conta como gesto para o navegador.
 */
export function criarAudio() {
  if (audio.ctx) return;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  const saida = ctx.createGain();
  saida.gain.value = audio.mudo ? 0 : VOLUME_GERAL;
  saida.connect(ctx.destination);
  audio.ctx = ctx;
  audio.saida = saida;
  registrar(`áudio criado: ${ctx.state}, ${ctx.sampleRate} Hz`);
  ctx.addEventListener('statechange', () => registrar(`áudio: ${ctx.state}`));
  acordarSaida();
  // aba escondida: o áudio pausa (e a saída pode dormir); ao voltar, religa
  document.addEventListener('visibilitychange', () => {
    registrar(document.hidden ? 'aba escondida' : 'aba visível');
    if (document.hidden) {
      deixarSaidaDormir();
      pausarMusica();
      ctx.suspend();
    } else {
      ctx.resume();
      acordarSaida();
      if (audio.ligado) tocarMusica();
    }
  });
  carregarSons();
}

/** liga o áudio na primeira interação (clique ou tecla) e começa a trilha */
export function ligarAudio() {
  audio.ligado = true;
  tocarMusica();
  criarAudio();
  const ctx = audio.ctx;
  if (!ctx) return;
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
  acordarSaida();
}

/**
 * Carrega e decodifica os sons já na abertura do jogo (decodificar não precisa
 * de clique; só tocar precisa). Antes eles só carregavam no primeiro clique e
 * o primeiro som, o de fechar o tutorial, sempre se perdia. Os buffers não
 * ficam presos ao contexto que decodificou, então servem para o de tocar.
 */
let sonsCarregando = false;
function carregarSons() {
  if (sonsCarregando || typeof OfflineAudioContext === 'undefined') return;
  sonsCarregando = true;
  const dec = new OfflineAudioContext(1, 1, 48000);
  import('./sons').then(({ SONS }) => {
    for (const [nome, urls] of Object.entries(SONS)) {
      // cada variação carrega sozinha: se uma não decodificar, as outras ainda tocam
      Promise.allSettled(urls.map((u) => fetch(u).then((r) => r.arrayBuffer()).then((b) => dec.decodeAudioData(b)))).then((res) => {
        const bufs = res.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
        if (bufs.length) audio.buffers[nome as NomeSom] = bufs.map((buf) => ({ buf, ganho: normalizar(buf) }));
      });
    }
  });
}

/** toca um som; minimo = intervalo mínimo (ms) entre duas vezes do mesmo som */
export function tocar(nome: NomeSom, opcoes: { vol?: number; minimo?: number } = {}) {
  const { ctx, saida } = audio;
  const bufs = audio.buffers[nome];
  if (!ctx || !saida || !bufs?.length || audio.mudo) return;
  if (!audio.ligado && ctx.state !== 'running') return; // senão o som ficaria guardado e sairia atrasado
  const agora = performance.now();
  if (opcoes.minimo && agora - (audio.quando[nome] ?? -1e9) < opcoes.minimo) return;
  audio.quando[nome] = agora;
  let i = Math.floor(Math.random() * bufs.length);
  if (bufs.length > 1 && i === audio.ultimo[nome]) i = (i + 1) % bufs.length;
  audio.ultimo[nome] = i;
  const src = ctx.createBufferSource();
  src.buffer = bufs[i].buf;
  src.playbackRate.value = 0.96 + Math.random() * 0.08;
  const g = ctx.createGain();
  g.gain.value = bufs[i].ganho * VOLUME[nome] * (opcoes.vol ?? 1);
  src.connect(g).connect(saida);
  src.start();
}

/** toca um som em loop, entrando e saindo suave; devolve a função que para */
export function tocarLoop(nome: NomeSom, vol = 1): (fade?: number) => void {
  const { ctx, saida } = audio;
  const bufs = audio.buffers[nome];
  if (!ctx || !saida || !bufs?.length || audio.mudo) return () => {};
  if (!audio.ligado && ctx.state !== 'running') return () => {};
  const src = ctx.createBufferSource();
  src.buffer = bufs[0].buf;
  src.loop = true;
  const g = ctx.createGain();
  const t = ctx.currentTime;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(bufs[0].ganho * VOLUME[nome] * vol, t + 0.15);
  src.connect(g).connect(saida);
  src.start(t, Math.random() * Math.max(0, bufs[0].buf.duration - 1));
  let parado = false;
  return (fade = 0.25) => {
    if (parado) return;
    parado = true;
    const agora = ctx.currentTime;
    g.gain.cancelScheduledValues(agora);
    g.gain.setValueAtTime(g.gain.value, agora);
    g.gain.linearRampToValueAtTime(0, agora + fade);
    src.stop(agora + fade + 0.05);
  };
}

export function silenciarAudio(mudo: boolean) {
  audio.mudo = mudo;
  if (mudo) {
    deixarSaidaDormir();
    pausarMusica();
  } else {
    acordarSaida();
    if (audio.ligado) tocarMusica(); // a trilha só começa depois do primeiro clique
  }
  if (audio.ctx && audio.saida) audio.saida.gain.setTargetAtTime(mudo ? 0 : VOLUME_GERAL, audio.ctx.currentTime, 0.03);
}
