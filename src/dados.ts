/*
 * Dados do jogo: ingredientes, métodos (receitas), easter eggs, cores base e a lógica que reconhece a receita.
 */


/* ------------------------------------------------------------------ dados */

export type Ing = 'rapidez' | 'qualidade' | 'quantidade' | 'interacao';

/** cores medidas na arte da equipe: aro, faixa sob o aro, gargalo, vidro, líquido e onda do fundo do líquido */
type PaletaFrasco = { aro: string; faixa: string; gargalo: string; vidro: string; liquido: string; onda: string; brilho: string };
export type Ingrediente = { id: Ing; nome: string; sub: string; cor: string; frasco: PaletaFrasco };

export const INGREDIENTES: Ingrediente[] = [
  {
    id: 'rapidez', nome: 'rapidez', sub: '(do método)', cor: '#FA7507',
    frasco: { aro: '#FAB369', faixa: '#FC8B32', gargalo: '#FFB565', vidro: '#FBAF65', liquido: '#FA7507', onda: '#EB6203', brilho: '#FFE0BD' },
  },
  {
    id: 'qualidade', nome: 'qualidade', sub: '(das ideias)', cor: '#812DEE',
    frasco: { aro: '#C298FE', faixa: '#9E60F2', gargalo: '#C697FF', vidro: '#B485FA', liquido: '#812DEE', onda: '#611CB4', brilho: '#E6D3FF' },
  },
  {
    id: 'quantidade', nome: 'quantidade', sub: '(de ideias)', cor: '#2BC454',
    frasco: { aro: '#78E49B', faixa: '#4EC670', gargalo: '#72E799', vidro: '#73E39B', liquido: '#2BC454', onda: '#269F4B', brilho: '#CFF9DD' },
  },
  {
    id: 'interacao', nome: 'interação', sub: '(entre pessoas)', cor: '#FA3A6F',
    frasco: { aro: '#FD8DAC', faixa: '#EE5F85', gargalo: '#FC8EAC', vidro: '#F58FAB', liquido: '#FA3A6F', onda: '#D8285F', brilho: '#FFD6E2' },
  },
];

export const ING = Object.fromEntries(INGREDIENTES.map((i) => [i.id, i])) as Record<Ing, Ingrediente>;
export const CAPACIDADE = 12; // 3 doses de cada ingrediente
export const COR_FUNDO = '#1C2028';

/** Versão clara de uma cor escura do cenário: inverte a luminosidade e mantém o matiz. */
export function paraClaro(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, sat = 0;
  if (max !== min) {
    const d = max - min;
    sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  const l2 = Math.min(0.97, Math.max(0, 0.96 - (l - 0.13) * 1.05));
  const s2 = sat * 0.85;
  const q = l2 < 0.5 ? l2 * (1 + s2) : l2 + s2 - l2 * s2;
  const p = 2 * l2 - q;
  const canal = (t: number) => {
    t = (t + 1) % 1;
    const v = t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
    return Math.round(v * 255).toString(16).padStart(2, '0');
  };
  return `#${canal(h + 1 / 3)}${canal(h)}${canal(h - 1 / 3)}`;
}

export const COR_FUNDO_CLARO = paraClaro(COR_FUNDO);

export type MetodoId = 'crazy8' | 'mapas' | 'seis35' | 'brainstorming' | 'scamper' | 'role' | 'fiction' | 'pior';

export type Metodo = {
  id: MetodoId;
  nome: string;
  cor: string;
  receita: [Ing, number][];
  frase: string;
  descricao: string;
  passos: string[];
};

export const METODOS: Metodo[] = [
  {
    id: 'crazy8',
    nome: 'Crazy 8s',
    cor: '#2F5BD6',
    receita: [['rapidez', 3], ['qualidade', 1], ['quantidade', 2], ['interacao', 1]],
    frase: '8 ideias em 8 minutos',
    descricao:
      'Cada pessoa dobra uma folha em 8 partes e desenha uma ideia diferente em cada quadro, com 1 minuto por quadro. O tempo curto não deixa ninguém travar no perfeccionismo e obriga a ir além da primeira ideia.',
    passos: [
      'Dobre uma folha em 8 quadros.',
      'Marque 8 minutos no cronômetro.',
      'Desenhe uma ideia por quadro, um minuto cada.',
      'Cada pessoa apresenta seus esboços e o grupo vota nos melhores.',
    ],
  },
  {
    id: 'mapas',
    nome: 'Mapas Mentais',
    cor: '#8B45F0',
    receita: [['rapidez', 2], ['qualidade', 2], ['quantidade', 3], ['interacao', 1]],
    frase: 'uma ideia puxa a outra',
    descricao:
      'O desafio fica no centro da folha e dele saem galhos com temas relacionados. Cada galho se divide em ideias mais específicas, revelando conexões que uma lista comum não mostraria.',
    passos: [
      'Escreva o desafio no centro.',
      'Puxe galhos com os temas principais.',
      'Divida cada tema em ideias menores.',
      'Procure conexões entre galhos diferentes.',
    ],
  },
  {
    id: 'seis35',
    nome: '6-3-5',
    cor: '#2FBF71',
    receita: [['rapidez', 1], ['qualidade', 2], ['quantidade', 3], ['interacao', 2]],
    frase: '6 pessoas, 3 ideias, 5 minutos',
    descricao:
      'Uma forma de brainwriting. Seis pessoas escrevem três ideias cada em cinco minutos e passam a folha adiante. Quem recebe desenvolve o que o colega escreveu. Em seis rodadas o grupo chega a até 108 ideias, sem que as vozes mais altas dominem.',
    passos: [
      'Monte uma tabela com 3 colunas e 6 linhas.',
      'Cada pessoa escreve 3 ideias na primeira linha em 5 minutos.',
      'Passe a folha para quem está ao lado.',
      'Complete a próxima linha a partir das ideias anteriores, até a folha voltar.',
    ],
  },
  {
    id: 'brainstorming',
    nome: 'Brainstorming',
    cor: '#F9B62C',
    receita: [['rapidez', 2], ['qualidade', 1], ['quantidade', 3], ['interacao', 3]],
    frase: 'quantidade antes da crítica',
    descricao:
      'O grupo fala ideias em voz alta enquanto alguém anota tudo. A regra principal é não julgar nada durante a sessão: ideias estranhas são bem-vindas e servem de ponte para outras.',
    passos: [
      'Defina a pergunta e um tempo (15 a 30 min).',
      'Escolha alguém para anotar.',
      'Falem ideias sem criticar e aproveitem as dos colegas.',
      'Só avalie depois que o tempo acabar.',
    ],
  },
  {
    id: 'scamper',
    nome: 'SCAMPER',
    cor: '#F0602A',
    receita: [['rapidez', 1], ['qualidade', 3], ['quantidade', 2], ['interacao', 1]],
    frase: '7 perguntas para mudar o que já existe',
    descricao:
      'Parte de algo que já existe e o examina com sete perguntas: Substituir, Combinar, Adaptar, Modificar, Propor outro uso, Eliminar e Reorganizar. Cada letra abre um caminho diferente de melhoria.',
    passos: [
      'Escolha o produto ou serviço a melhorar.',
      'Passe pelas 7 letras, uma de cada vez.',
      'Anote pelo menos uma ideia por letra.',
      'Compare as ideias e escolha as mais promissoras.',
    ],
  },
  {
    id: 'role',
    nome: 'Role Storming',
    cor: '#EF5A7A',
    receita: [['rapidez', 2], ['qualidade', 3], ['quantidade', 2], ['interacao', 3]],
    frase: 'pense como outra pessoa',
    descricao:
      'Um brainstorming em que cada participante assume um papel: o usuário, um concorrente, uma criança, um personagem famoso. Falar como outra pessoa tira a timidez e traz pontos de vista que o grupo não teria sozinho.',
    passos: [
      'Escolham personagens ligados ao problema.',
      'Cada pessoa assume um papel.',
      'Gerem ideias como o personagem responderia.',
      'Troquem de papel e repitam.',
    ],
  },
  {
    id: 'fiction',
    nome: 'Design Fiction',
    cor: '#3D3FB0',
    receita: [['rapidez', 1], ['qualidade', 3], ['quantidade', 1], ['interacao', 2]],
    frase: 'um protótipo do futuro',
    descricao:
      'Imagina como o problema seria resolvido daqui a alguns anos e cria um objeto desse futuro: uma notícia, um anúncio, um manual. O objeto torna a ideia concreta e provoca discussões sobre o que queremos (ou não) que aconteça.',
    passos: [
      'Escolha um futuro (por exemplo, 2040).',
      'Imagine as mudanças que levam até ele.',
      'Crie um objeto desse mundo.',
      'Discuta o que ele revela sobre o presente.',
    ],
  },
  {
    id: 'pior',
    nome: 'Pior Ideia Possível',
    cor: '#7DDC3A',
    receita: [['rapidez', 3], ['qualidade', 1], ['quantidade', 3], ['interacao', 2]],
    frase: 'o caminho errado leva ao certo',
    descricao:
      'O grupo propõe as piores soluções que conseguir. Sem a pressão de acertar, todo mundo participa e ri. Depois, cada ideia ruim é invertida ou analisada em busca do que ela tem de útil.',
    passos: [
      'Apresente o desafio.',
      'Peça as ideias mais absurdas e ruins possíveis.',
      'Para cada uma, pergunte: qual é o oposto disso?',
      'Transforme os opostos em ideias reais.',
    ],
  },
];


export const EASTER_EGGS: Record<Ing, { titulo: string; texto: string }> = {
  rapidez: {
    titulo: 'Poção da Pressa',
    texto: 'Tanta rapidez que a ideia ficou pronta antes de alguém pensar nela. Ideação rápida funciona, mas sem nenhuma profundidade as ideias não param de pé.',
  },
  qualidade: {
    titulo: 'Elixir do Perfeccionismo',
    texto: 'Uma única ideia, polida até brilhar... e que nunca fica pronta. Na ideação, gerar opções vem antes de refinar.',
  },
  quantidade: {
    titulo: 'Poção dos Mil Post-its',
    texto: 'A parede está lotada de post-its e nenhum foi desenvolvido. Gerar muito é ótimo, mas depois alguém precisa escolher e aprofundar.',
  },
  interacao: {
    titulo: 'Poção da Reunião Infinita',
    texto: 'Todo mundo falando ao mesmo tempo e ninguém anotando nada. Colaborar ajuda, mas um método precisa de foco e de regras.',
  },
};

export const METODO = Object.fromEntries(METODOS.map((m) => [m.id, m])) as Record<MetodoId, Metodo>;

export function contar(doses: Ing[]): Record<Ing, number> {
  const c: Record<Ing, number> = { rapidez: 0, qualidade: 0, quantidade: 0, interacao: 0 };
  doses.forEach((d) => (c[d] += 1));
  return c;
}

export function encontrarMetodo(c: Record<Ing, number>): Metodo | undefined {
  return METODOS.find((m) => {
    const alvo: Record<Ing, number> = { rapidez: 0, qualidade: 0, quantidade: 0, interacao: 0 };
    m.receita.forEach(([i, n]) => (alvo[i] = n));
    return INGREDIENTES.every((i) => alvo[i.id] === c[i.id]);
  });
}

export type Dose = { id: number; ing: Ing };
export type ControleFrasco = { nao(): void };

export const TEAL = '#0E7470';
export const TEAL_SOMBRA = '#09504D';
