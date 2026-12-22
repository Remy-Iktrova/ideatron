import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gravarIdioma, gravarSave, gravarTutorial, lerIdioma, lerSave, lerTutorial } from '../src/armazenamento.ts';
import { METODOS, INGREDIENTES } from '../src/dados.ts';
import { extrasEN, ingredientesEN, metodosEN } from '../src/i18n/en-US.ts';

function instalarStorage() {
  for (const nome of ['localStorage', 'sessionStorage']) {
    const dados = new Map<string, string>();
    Object.defineProperty(globalThis, nome, { configurable: true, value: {
      getItem: (chave: string) => dados.get(chave) ?? null,
      setItem: (chave: string, valor: string) => dados.set(chave, valor),
    } });
  }
}

test('recupera a sessão antiga e respeita o reinício do catálogo', () => {
  instalarStorage();
  sessionStorage.setItem('maquina-de-ideias:descobertos', '["mapas","role"]');
  assert.deepEqual(lerSave(), ['mapas', 'role']);
  gravarSave(lerSave());
  gravarIdioma('en-US');
  gravarTutorial();
  gravarSave([]);
  assert.deepEqual(lerSave(), []);
  assert.equal(lerIdioma(), 'en-US');
  assert.equal(lerTutorial(), true);
});

test('descobertas duplicadas ou inválidas não completam o catálogo', () => {
  instalarStorage();
  localStorage.setItem('maquina-de-ideias:descobertos', '["mapas","mapas","constructor","inexistente",0]');
  assert.deepEqual(lerSave(), ['mapas']);
  localStorage.setItem('maquina-de-ideias:descobertos', '{');
  assert.deepEqual(lerSave(), []);
  gravarSave(METODOS.map(m => m.id));
  assert.equal(lerSave().length, 8);
});

test('a partida funciona mesmo se o navegador bloquear o armazenamento', () => {
  instalarStorage();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('bloqueado'); } });
  gravarSave(['pior']);
  assert.deepEqual(lerSave(), ['pior']);
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, get() { throw new Error('bloqueado'); } });
  gravarSave(['role']);
  assert.deepEqual(lerSave(), []);
});

test('todos os métodos, ingredientes e extras têm conteúdo em inglês', () => {
  for (const m of METODOS) {
    const en = metodosEN[m.id];
    assert.ok(en.nome && en.descricao && en.frase);
    assert.equal(en.passos.length, m.passos.length);
    assert.ok(en.passos.every(passo => passo.trim()));
  }
  for (const i of INGREDIENTES) {
    assert.ok(ingredientesEN[i.id].nome && ingredientesEN[i.id].sub);
    assert.ok(extrasEN[i.id].titulo && extrasEN[i.id].texto);
  }
});
