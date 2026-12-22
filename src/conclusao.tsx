import type { CSSProperties } from 'react';
import { METODOS } from './dados';
import { useTextos } from './i18n/idioma';
import { Pocao } from './pocoes';

export function Trofeu() {
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden>
      <path d="M26 21H9q0 29 25 29m36-29h17q0 29-25 29" fill="none" stroke="#FFAF39" strokeWidth="7" strokeLinejoin="round" />
      <path d="M42 54h12v14q0 9 12 11H30q12-2 12-11Z" fill="#F59522" />
      <path d="M22 15v16c0 41 52 41 52 0V15Z" fill="#FFCB48" />
      <path d="M64 17v14q0 23-20 30c18 3 30-11 30-30V17Z" fill="#FFAC28" />
      <rect x="17" y="8" width="62" height="11" rx="5" fill="#FFE181" />
      <path d="M24 12h19m-15 13v8" stroke="#FFF5C5" strokeWidth="4" strokeLinecap="round" />
      <path d="m48 23 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z" fill="#FFF9D5" />
      <rect x="26" y="75" width="44" height="13" rx="5" fill="#F7A630" />
      <rect x="26" y="75" width="44" height="7" rx="3" fill="#FFE181" />
    </svg>
  );
}

export function Conclusao({ explorar, jogar }: { explorar: () => void; jogar: () => void }) {
  const t = useTextos();
  return (
    <div className="mi-modal mi-final" role="dialog" aria-modal="true" tabIndex={-1}
      aria-labelledby="mi-final-titulo" onClick={e => e.stopPropagation()}>
      <div className="mi-faiscas" aria-hidden>
        {Array.from({ length: 32 }, (_, i) => (
          <i key={i} style={{
            '--x': `${(i % 2 ? 1 : -1) * (50 + i * 71 % 225)}px`,
            '--y': `${30 + (i * 83) % 240}px`,
            '--giro': `${i * 137.5 % 360 + 180}deg`,
            animationDelay: `${(i % 8) * 55}ms`,
            background: METODOS[i % METODOS.length].cor,
          } as CSSProperties} />
        ))}
      </div>
      <div className="mi-copa"><Trofeu /></div>
      <div className="mi-placar">{METODOS.length}/{METODOS.length} · {t.completo}</div>
      <h2 id="mi-final-titulo">{t.mestre}</h2>
      <p>{t.parabens}</p>
      <div className="mi-colecao" aria-hidden>
        {METODOS.map((m, i) => (
          <div key={m.id} style={{ animationDelay: `${150 + i * 75}ms` }}>
            <div className="mi-capa-flutua" style={{ animationDelay: `${-i * .6}s` }}>
              <Pocao id={m.id} w={72} h={96} />
            </div>
          </div>
        ))}
      </div>
      <div className="mi-acoes">
        <button className="mi-btn primario" onClick={explorar}>{t.explorar}</button>
        <button className="mi-btn" onClick={jogar}>{t.jogar}</button>
      </div>
    </div>
  );
}
