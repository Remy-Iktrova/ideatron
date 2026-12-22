/*
 * Diagnóstico de som (só no modo de desenvolvimento): abra o jogo com ?som no endereço.
 */
import { useEffect, useRef, useState } from 'react';
import { audio, ligarAudio, musica, registrar, registroAudio, saidaAcordada } from './som';
import type { NomeSom } from './som';

/*
 * Diagnóstico de som: abra o jogo com ?som no endereço. Mostra o estado do
 * áudio, um medidor do que sai da página e botões que tocam o mesmo tipo de
 * som por caminhos diferentes (WAV, OGG, tom gerado, elemento <audio>), para
 * descobrir em qual ambiente o som não chega ao fone.
 */
function tomWav(freq = 440, dur = 0.8) {
  const taxa = 44100;
  const n = Math.floor(taxa * dur);
  const dados = new DataView(new ArrayBuffer(44 + n * 2));
  const txt = (o: number, t: string) => [...t].forEach((c, i) => dados.setUint8(o + i, c.charCodeAt(0)));
  txt(0, 'RIFF');
  dados.setUint32(4, 36 + n * 2, true);
  txt(8, 'WAVEfmt ');
  dados.setUint32(16, 16, true);
  dados.setUint16(20, 1, true);
  dados.setUint16(22, 1, true);
  dados.setUint32(24, taxa, true);
  dados.setUint32(28, taxa * 2, true);
  dados.setUint16(32, 2, true);
  dados.setUint16(34, 16, true);
  txt(36, 'data');
  dados.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const env = Math.min(1, i / 2000, (n - i) / 4000);
    dados.setInt16(44 + i * 2, Math.sin((2 * Math.PI * freq * i) / taxa) * 0.3 * env * 32767, true);
  }
  return URL.createObjectURL(new Blob([dados.buffer], { type: 'audio/wav' }));
}

export function DiagnosticoSom() {
  const [, setT] = useState(0);
  const [pico, setPico] = useState(0);
  const medidor = useRef<AnalyserNode | null>(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      const { ctx, saida } = audio;
      if (ctx && saida && !medidor.current) {
        const an = ctx.createAnalyser();
        an.fftSize = 2048;
        saida.connect(an);
        medidor.current = an;
      }
      if (medidor.current) {
        const b = new Float32Array(2048);
        medidor.current.getFloatTimeDomainData(b);
        let m = 0;
        for (const v of b) m = Math.max(m, Math.abs(v));
        setPico((p) => Math.max(m, p * 0.85));
      }
      setT((t) => t + 1);
    }, 100);
    return () => window.clearInterval(id);
  }, []);
  const variacao = (nome: NomeSom, i: number) => {
    ligarAudio();
    const { ctx, saida } = audio;
    const a = audio.buffers[nome]?.[i];
    if (!ctx || !saida || !a) return registrar(`sem buffer: ${nome}[${i}]`);
    const src = ctx.createBufferSource();
    src.buffer = a.buf;
    const g = ctx.createGain();
    g.gain.value = a.ganho * 0.8;
    src.connect(g).connect(saida);
    src.start();
    registrar(`tocou ${nome}[${i}] ${a.buf.duration.toFixed(2)}s`);
  };
  const tomWebAudio = () => {
    ligarAudio();
    const { ctx, saida } = audio;
    if (!ctx || !saida) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 523;
    g.gain.setValueAtTime(0, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.03);
    g.gain.setValueAtTime(0.3, ctx.currentTime + 0.75);
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
    o.connect(g).connect(saida);
    o.start();
    o.stop(ctx.currentTime + 0.85);
    registrar('tocou tom (Web Audio)');
  };
  const tomElemento = () => {
    const el = new Audio(tomWav(392));
    el.play().then(() => registrar('tocou tom (<audio>)')).catch((e) => registrar(`<audio> falhou: ${e.name}`));
  };
  const { ctx } = audio;
  const db = pico > 0 ? `${(20 * Math.log10(pico)).toFixed(0)} dB` : 'zero';
  return (
    <div className="mi-diag" onPointerDown={(e) => e.stopPropagation()}>
      <b>diagnóstico de som</b>
      <div>áudio: {ctx ? `${ctx.state}, ${ctx.sampleRate} Hz` : 'ainda não criado (clique em algo)'}</div>
      <div>sons carregados: {Object.keys(audio.buffers).length}/19 · silenciado: {audio.mudo ? 'sim' : 'não'} · saída acordada: {saidaAcordada ? 'sim' : 'não'}</div>
      <div>música: {musica.el ? (musica.el.paused ? 'pausada' : `tocando, volume ${musica.el.volume.toFixed(2)}`) : 'ainda não começou'}</div>
      <div>
        saída agora: <span className="mi-diag-barra" style={{ width: `${Math.max(0, 100 + 20 * Math.log10(pico || 1e-6)) }px` }} /> {db}
      </div>
      <div className="mi-diag-botoes">
        <button onClick={tomWebAudio}>1. tom (Web Audio)</button>
        <button onClick={tomElemento}>2. tom (&lt;audio&gt;)</button>
        <button onClick={() => variacao('gota', 1)}>3. gota .wav</button>
        <button onClick={() => variacao('gota', 0)}>4. gota .ogg</button>
        <button onClick={() => variacao('aba', 0)}>5. aba .ogg (0,6 s)</button>
        <button onClick={() => variacao('clique', 0)}>6. clique .ogg (0,04 s)</button>
      </div>
      <div className="mi-diag-log">{registroAudio.slice().reverse().map((l, i) => <div key={i}>{l}</div>)}</div>
    </div>
  );
}
