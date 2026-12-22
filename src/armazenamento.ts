import { METODO } from './dados.ts';
import type { MetodoId } from './dados.ts';

export type Idioma = 'pt-BR' | 'en-US';
const prefixo = 'maquina-de-ideias:';

// Aproveita o progresso das abas abertas antes da atualização. Uma chave local,
// inclusive o catálogo vazio depois de um reset, prevalece sobre a sessão antiga.
function ler(chave: string) {
  try {
    const valor = localStorage.getItem(prefixo + chave);
    if (valor !== null) return valor;
  } catch { /* tenta o armazenamento da aba */ }
  try {
    return sessionStorage.getItem(prefixo + chave);
  } catch { return null; }
}

function gravar(chave: string, valor: string) {
  try {
    localStorage.setItem(prefixo + chave, valor);
  } catch {
    try { sessionStorage.setItem(prefixo + chave, valor); }
    catch { /* sem armazenamento, a partida continua em memória */ }
  }
}

export const lerMudo = () => ler('mudo') === '1';
export const gravarMudo = (mudo: boolean) => gravar('mudo', mudo ? '1' : '0');
export const lerTema = () => ler('tema') === 'claro';
export const gravarTema = (claro: boolean) => gravar('tema', claro ? 'claro' : 'escuro');
export const lerJaArrastou = () => ler('ja-arrastou') === '1';
export const gravarJaArrastou = () => gravar('ja-arrastou', '1');
export const lerTutorial = () => ler('tutorial') === '1';
export const gravarTutorial = () => gravar('tutorial', '1');
export const gravarIdioma = (idioma: Idioma) => gravar('idioma', idioma);

export function lerIdioma(): Idioma {
  const salvo = ler('idioma');
  if (salvo === 'pt-BR' || salvo === 'en-US') return salvo;
  return /^en(-|$)/i.test(navigator.language) ? 'en-US' : 'pt-BR';
}

export function lerSave(): MetodoId[] {
  try {
    const v: unknown = JSON.parse(ler('descobertos') ?? '[]');
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((x): x is MetodoId => typeof x === 'string' && Object.hasOwn(METODO, x)))];
  } catch { return []; }
}

export const gravarSave = (ids: MetodoId[]) => gravar('descobertos', JSON.stringify(ids));
