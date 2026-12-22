/*
 * Ícones da interface, desenhados em SVG.
 */
import type { Ing } from './dados';

/* ------------------------------------------------------------- ícones */

type IconProps = { c?: string; s?: number };

export function IconeIng({ ing, c, s = 14 }: { ing: Ing; c: string; s?: number }) {
  if (ing === 'rapidez')
    return (
      <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="13.5" r="7.6" />
        <path d="M12 13.5V9.6M9.6 2.6h4.8M12 2.6v3.2M18.6 6.4l1.4-1.4" />
      </svg>
    );
  if (ing === 'qualidade')
    return (
      <svg viewBox="0 0 24 24" width={s} height={s} aria-hidden>
        <path fill={c} strokeLinejoin="round" stroke={c} strokeWidth="1.4" d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" />
      </svg>
    );
  if (ing === 'quantidade')
    return (
      <svg viewBox="0 0 24 24" width={s} height={s} aria-hidden>
        <path fill={c} d="M12 2.6 2.4 7.6 12 12.6l9.6-5z" />
        <path fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" d="M2.6 12 12 16.9l9.4-4.9M2.6 16.4 12 21.3l9.4-4.9" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" width={s} height={s} aria-hidden>
      <circle cx="8.2" cy="8" r="3.4" fill={c} />
      <circle cx="16.6" cy="9" r="2.8" fill={c} />
      <path fill={c} d="M1.8 19.6c0-3.6 2.9-6.1 6.4-6.1s6.4 2.5 6.4 6.1z" />
      <path fill={c} d="M15.6 19.6c0-1.9-.5-3.5-1.5-4.8.7-.4 1.6-.7 2.5-.7 3 0 5.2 2.2 5.2 5.1v.4z" />
    </svg>
  );
}

export const IconeFrasco = ({ c = 'currentColor', s = 22 }: IconProps) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M9 2.5h6M10 2.5v6.2L4.6 18.4A2 2 0 0 0 6.4 21.5h11.2a2 2 0 0 0 1.8-3.1L14 8.7V2.5" />
    <path d="M7.2 15h9.6" />
  </svg>
);

export const IconeLivro = ({ c = 'currentColor', s = 22 }: IconProps) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke={c} strokeWidth="2.2" strokeLinejoin="round" aria-hidden>
    <rect x="4" y="2.8" width="16" height="18.4" rx="2.4" />
    <path d="M8 2.8v18.4M11 8h6M11 11.5h6" strokeLinecap="round" />
  </svg>
);

export const IconeGarrafinha = ({ c = 'currentColor', s = 18 }: IconProps) => (
  <svg viewBox="0 0 24 24" width={s} height={s} aria-hidden>
    <rect x="9" y="2" width="6" height="3.2" rx="1" fill={c} />
    <path fill={c} d="M9.6 5.8h4.8v3l2.4 2.6a3 3 0 0 1 .8 2V19a3 3 0 0 1-3 3H9.4a3 3 0 0 1-3-3v-5.6a3 3 0 0 1 .8-2l2.4-2.6z" />
  </svg>
);

export const IconePergaminho = ({ c = 'currentColor', s = 20 }: IconProps) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M6 4h11a2 2 0 0 1 2 2v12.5a2.5 2.5 0 0 1-2.5 2.5H7.5" />
    <path d="M6 4a2 2 0 0 0-2 2v1.5h4V6a2 2 0 0 0-2-2zM8 7.5V18.5A2.5 2.5 0 0 0 10.5 21H7.5A2.5 2.5 0 0 1 5 18.5V18M11 9h5M11 12.5h5M11 16h3" />
  </svg>
);

export const IconeOlho = ({ fechado }: { fechado: boolean }) => (
  <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" />
    <circle cx="12" cy="12" r="2.8" fill={fechado ? 'none' : 'currentColor'} />
    {fechado && <path d="M4 3.5l16 17" />}
  </svg>
);

export const IconeMais = () => (
  <svg viewBox="0 0 24 24" width={15} height={15} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
    <path d="M12 4.5v15M4.5 12h15" />
  </svg>
);

export const IconeMenos = () => (
  <svg viewBox="0 0 24 24" width={15} height={15} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
    <path d="M4.5 12h15" />
  </svg>
);

export const IconeAjuda = () => (
  <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.4 9.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.4-2.6 4" />
    <circle cx="12" cy="17.3" r=".6" fill="currentColor" />
  </svg>
);

export const IconeSol = () => (
  <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </svg>
);

export const IconeLua = () => (
  <svg viewBox="0 0 24 24" width={16} height={16} fill="currentColor" aria-hidden>
    <path d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z" />
  </svg>
);

export const IconeBrilho = () => (
  <svg viewBox="0 0 24 24" width={22} height={22} fill="currentColor" aria-hidden>
    <path d="M10 2.5l1.7 5.1 5.1 1.7-5.1 1.7L10 16.1l-1.7-5.1-5.1-1.7 5.1-1.7z" />
    <path d="M18 13l.9 2.6 2.6.9-2.6.9L18 20l-.9-2.6-2.6-.9 2.6-.9z" />
  </svg>
);

export const IconeVoltar = () => (
  <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 12a8 8 0 1 0 2.4-5.7M4 3.5v4.5h4.5" />
  </svg>
);

export const IconeSom = ({ mudo }: { mudo: boolean }) => (
  <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" />
    {mudo ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.6a7.6 7.6 0 0 1 0 10.8" />}
  </svg>
);

export const IconeFechar = () => (
  <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/** cursor das cenas do tutorial */
export const IconeCursor = () => (
  <svg viewBox="0 0 24 24" width={26} height={26} aria-hidden>
    <path d="M5 3l13 7.5-5.6 1.4 3.4 6.2-2.6 1.4-3.4-6.2L5.5 17.6z" fill="#fff" stroke="#1F232B" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
