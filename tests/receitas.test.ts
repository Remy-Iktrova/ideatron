/*
 * Testes da lógica principal do jogo: reconhecer qual método (poção) a
 * mistura do frasco forma. Rodam com o executor de testes nativo do Node
 * (node --test), sem bibliotecas novas: `npm test`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAPACIDADE, EASTER_EGGS, ING, INGREDIENTES, METODOS, contar, encontrarMetodo, paraClaro } from '../src/dados.ts';
import type { Ing } from '../src/dados.ts';

/** transforma a receita de um método na lista de doses que o jogador colocaria */
function doses(receita: [Ing, number][]): Ing[] {
  return receita.flatMap(([ing, n]) => Array<Ing>(n).fill(ing));
}

test('são 8 métodos, com ids únicos', () => {
  assert.equal(METODOS.length, 8);
  assert.equal(new Set(METODOS.map((m) => m.id)).size, 8);
});

test('cada receita usa de 1 a 3 doses de cada ingrediente e cabe no frasco', () => {
  for (const m of METODOS) {
    const usados = m.receita.map(([ing]) => ing);
    assert.equal(new Set(usados).size, usados.length, `${m.nome}: ingrediente repetido na receita`);
    for (const [ing, n] of m.receita) {
      assert.ok(ing in ING, `${m.nome}: ingrediente desconhecido ${ing}`);
      assert.ok(n >= 1 && n <= 3, `${m.nome}: ${n} doses de ${ing}`);
    }
    assert.ok(doses(m.receita).length <= CAPACIDADE, `${m.nome} não cabe no frasco`);
  }
});

test('nenhuma receita é igual a outra', () => {
  const chaves = METODOS.map((m) => JSON.stringify(contar(doses(m.receita))));
  assert.equal(new Set(chaves).size, METODOS.length);
});

test('a receita de cada método forma aquele método', () => {
  for (const m of METODOS) {
    assert.equal(encontrarMetodo(contar(doses(m.receita)))?.id, m.id);
  }
});

test('a ordem das doses não importa', () => {
  for (const m of METODOS) {
    const invertida = doses(m.receita).reverse();
    assert.equal(encontrarMetodo(contar(invertida))?.id, m.id);
  }
});

test('uma dose a mais ou a menos não forma o método', () => {
  for (const m of METODOS) {
    const base = doses(m.receita);
    for (const ing of INGREDIENTES.map((i) => i.id)) {
      const mais = encontrarMetodo(contar([...base, ing]));
      assert.notEqual(mais?.id, m.id, `${m.nome} + ${ing}`);
    }
    const menos = encontrarMetodo(contar(base.slice(1)));
    assert.notEqual(menos?.id, m.id, `${m.nome} com uma dose a menos`);
  }
});

test('frasco vazio ou com um ingrediente só não forma nada', () => {
  assert.equal(encontrarMetodo(contar([])), undefined);
  for (const i of INGREDIENTES) {
    assert.equal(encontrarMetodo(contar([i.id, i.id, i.id])), undefined);
  }
});

test('contar soma as doses por ingrediente', () => {
  assert.deepEqual(contar(['rapidez', 'interacao', 'rapidez']), { rapidez: 2, qualidade: 0, quantidade: 0, interacao: 1 });
});

test('todo ingrediente tem um easter egg', () => {
  for (const i of INGREDIENTES) assert.ok(EASTER_EGGS[i.id]?.titulo, i.id);
});

test('paraClaro devolve uma cor hexadecimal válida', () => {
  for (const cor of ['#1C2028', '#000000', '#FFFFFF', '#0E7470']) {
    assert.match(paraClaro(cor), /^#[0-9A-Fa-f]{6}$/);
  }
});
