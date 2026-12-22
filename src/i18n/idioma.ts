import { createContext, useContext } from 'react';
import type { Idioma } from '../armazenamento';
import { EASTER_EGGS, ING, METODO } from '../dados';
import type { MetodoId } from '../dados';
import { extrasEN, ingredientesEN, metodosEN } from './en-US';

const pt = {
  capa: 'misture ingredientes e descubra os métodos de ideação do Design Thinking',
  rodape: 'um minijogo sobre a etapa de ideação',
  comecar: 'começar', continuar: 'continuar', idioma: 'idioma', claro: 'modo claro',
  mudarTema: (claro: boolean): string => claro ? 'mudar para o modo escuro' : 'mudar para o modo claro',
  silenciar: 'silenciar sons', ligar: 'ligar os sons', telas: 'telas',
  mistura: 'mistura', catalogo: 'catálogo', tutorial: 'ver tutorial', reiniciar: 'reiniciar catálogo',
  ingredientes: ING, extras: EASTER_EGGS, metodo: (id: MetodoId) => METODO[id],
  tituloIngredientes: 'ingredientes', dica: 'dica: tente arrastar um ingrediente até o frasco',
  doses: (n: number, nome: string) => `${n} ${n === 1 ? 'dose' : 'doses'} de ${nome}`,
  arrastar: (nome: string) => `arraste até o frasco para adicionar ${nome}`,
  remover: (nome: string) => `remover uma dose de ${nome}`,
  adicionarDose: (nome: string) => `adicionar uma dose de ${nome}`,
  adicionar: 'adicionar', frasco: 'frasco de mistura', monte: 'monte seu método de ideação',
  vazio: 'o frasco está vazio. adicione ingredientes primeiro.',
  erro: 'essa mistura não forma nenhum método. confira as receitas.',
  instrucao: 'adicione ingredientes ao frasco e misture', cheio: 'frasco cheio',
  esvaziar: 'esvaziar', esvaziarFrasco: 'esvaziar o frasco', misturar: 'misturar', pocao: 'poção!',
  receitas: 'receitas', contagem: (n: number, total: number) => `receitas das poções (${n}/${total} descobertas)`,
  pocaoOculta: (n: number) => `Poção ${String(n).padStart(2, '0')}`,
  revelar: (visivel: boolean, nome: string) => `${visivel ? 'esconder' : 'mostrar'} receita de ${nome}`,
  preparar: 'preparar', lista: 'catálogo de poções', ver: 'ver', bloqueada: 'poção ainda não descoberta',
  nova: 'nova poção descoberta!', como: 'como usar', verCatalogo: 'ver no catálogo',
  seguir: 'continuar misturando', fechar: 'fechar', confirmar: 'reiniciar', cancelar: 'cancelar',
  avisoReset: (n: number) => `Isso apaga ${n === 1 ? 'a poção descoberta' : 'as ' + n + ' poções descobertas'} neste navegador. Suas preferências serão mantidas.`,
  conquista: 'ver conquista', mestre: 'Mestre da Ideação', completo: 'catálogo completo',
  parabens: 'Você descobriu todos os métodos de ideação! Escolha um deles para experimentar com sua equipe.',
  explorar: 'explorar catálogo', jogar: 'jogar novamente',
  legenda: '8 métodos para descobrir', oculta: 'receita escondida', ajuda: 'tutorial', fecharAjuda: 'fechar tutorial',
  anterior: 'anterior', proximo: 'próximo',
};

const en: typeof pt = {
  capa: 'mix ingredients and discover ideation methods in Design Thinking',
  rodape: 'a mini-game about the ideation stage',
  comecar: 'start', continuar: 'continue', idioma: 'language', claro: 'light mode',
  mudarTema: claro => claro ? 'switch to dark mode' : 'switch to light mode',
  silenciar: 'mute sounds', ligar: 'unmute sounds', telas: 'screens',
  mistura: 'mix', catalogo: 'collection', tutorial: 'view tutorial', reiniciar: 'reset collection',
  ingredientes: Object.fromEntries(Object.values(ING).map(i => [i.id, { ...i, ...ingredientesEN[i.id] }])) as typeof ING,
  extras: extrasEN, metodo: id => ({ ...METODO[id], ...metodosEN[id] }),
  tituloIngredientes: 'ingredients', dica: 'tip: try dragging an ingredient to the flask',
  doses: (n, nome) => `${n} ${n === 1 ? 'dose' : 'doses'} of ${nome}`,
  arrastar: nome => `drag to the flask to add ${nome}`,
  remover: nome => `remove one dose of ${nome}`, adicionarDose: nome => `add one dose of ${nome}`,
  adicionar: 'add', frasco: 'mixing flask', monte: 'create your ideation method',
  vazio: 'the flask is empty. add some ingredients first.',
  erro: 'this mix doesn’t match a method. check the recipes.',
  instrucao: 'add ingredients to the flask and mix', cheio: 'flask full',
  esvaziar: 'empty', esvaziarFrasco: 'empty the flask', misturar: 'mix', pocao: 'potion!',
  receitas: 'recipes', contagem: (n, total) => `potion recipes (${n}/${total} discovered)`,
  pocaoOculta: n => `Potion ${String(n).padStart(2, '0')}`,
  revelar: (visivel, nome) => `${visivel ? 'hide' : 'show'} recipe for ${nome}`,
  preparar: 'prepare', lista: 'potion collection', ver: 'view', bloqueada: 'undiscovered potion',
  nova: 'new potion discovered!', como: 'how to use it', verCatalogo: 'view collection',
  seguir: 'keep mixing', fechar: 'close', confirmar: 'reset', cancelar: 'cancel',
  avisoReset: n => `This will erase ${n === 1 ? 'the potion' : 'all ' + n + ' potions'} you discovered in this browser. Your preferences will stay the same.`,
  conquista: 'view achievement', mestre: 'Master of Ideation', completo: 'collection complete',
  parabens: 'You discovered every ideation method! Pick one to try with your team.',
  explorar: 'explore collection', jogar: 'play again',
  legenda: '8 methods to discover', oculta: 'hidden recipe', ajuda: 'tutorial', fecharAjuda: 'close tutorial',
  anterior: 'previous', proximo: 'next',
};

export const ContextoIdioma = createContext<Idioma>('pt-BR');
export function useTextos() {
  return useContext(ContextoIdioma) === 'en-US' ? en : pt;
}
