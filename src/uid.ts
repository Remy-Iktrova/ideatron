/*
 * Id único por componente, seguro para usar em ids de SVG (filtros, máscaras).
 */
import { useId } from 'react';

export function useUid() {
  return 'mi' + useId().replace(/[^a-zA-Z0-9]/g, '');
}
