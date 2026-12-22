/*
 * Progresso e preferências no sessionStorage.
 */
import { METODO } from './dados';
import type { MetodoId } from './dados';

/* ----------------------------------------------------------------- save */
/* Guarda o catálogo no sessionStorage: vale enquanto a aba estiver aberta. */

const CHAVE_SAVE = 'maquina-de-ideias:descobertos';
const CHAVE_TEMA = 'maquina-de-ideias:tema';
const CHAVE_DICA = 'maquina-de-ideias:ja-arrastou';
const CHAVE_MUDO = 'maquina-de-ideias:mudo';

export function lerMudo(): boolean {
  try {
    return window.sessionStorage.getItem(CHAVE_MUDO) === '1';
  } catch {
    return false;
  }
}

export function gravarMudo(mudo: boolean) {
  try {
    window.sessionStorage.setItem(CHAVE_MUDO, mudo ? '1' : '0');
  } catch {
    /* sem storage: o som só não fica salvo */
  }
}

/** a dica de arrastar some depois do primeiro arraste até o frasco, e não volta ao recarregar */
export function lerJaArrastou(): boolean {
  try {
    return window.sessionStorage.getItem(CHAVE_DICA) === '1';
  } catch {
    return false;
  }
}

export function gravarJaArrastou() {
  try {
    window.sessionStorage.setItem(CHAVE_DICA, '1');
  } catch {
    /* sem storage: a dica só volta ao recarregar */
  }
}

export function lerTema(): boolean {
  try {
    return window.sessionStorage.getItem(CHAVE_TEMA) === 'claro';
  } catch {
    return false;
  }
}

export function gravarTema(claro: boolean) {
  try {
    window.sessionStorage.setItem(CHAVE_TEMA, claro ? 'claro' : 'escuro');
  } catch {
    /* sem storage: o tema só não fica salvo */
  }
}

export function lerSave(): MetodoId[] {
  try {
    const v = JSON.parse(window.sessionStorage.getItem(CHAVE_SAVE) || '[]');
    return Array.isArray(v) ? v.filter((x): x is MetodoId => typeof x === 'string' && x in METODO) : [];
  } catch {
    return [];
  }
}

export function gravarSave(ids: MetodoId[]) {
  try {
    window.sessionStorage.setItem(CHAVE_SAVE, JSON.stringify(ids));
  } catch {
    /* sem acesso ao storage (ex.: ambiente bloqueado): segue sem salvar */
  }
}
