import type { Ing, Metodo, MetodoId } from '../dados.ts';

export const ingredientesEN: Record<Ing, { nome: string; sub: string }> = {
  rapidez: { nome: 'speed', sub: '(of the method)' },
  qualidade: { nome: 'quality', sub: '(of ideas)' },
  quantidade: { nome: 'quantity', sub: '(of ideas)' },
  interacao: { nome: 'interaction', sub: '(with others)' },
};

export const metodosEN: Record<MetodoId, Pick<Metodo, 'nome' | 'frase' | 'descricao' | 'passos'>> = {
  crazy8: {
    nome: 'Crazy 8s',
    frase: '8 ideas in 8 minutes',
    descricao: 'Everyone folds a sheet of paper into eight sections and sketches a different idea in each one. With only a minute per sketch, there’s little time to second-guess yourself. You have to move past your first idea.',
    passos: [
      'Fold a sheet of paper into eight sections.',
      'Set a timer for eight minutes.',
      'Sketch one idea per section, spending one minute on each.',
      'Share your sketches and vote on the best ideas as a group.',
    ],
  },
  mapas: {
    nome: 'Mind Mapping',
    frase: 'one idea leads to another',
    descricao: 'Start with a challenge in the center of a page. Draw branches for related topics, then split each branch into more specific ideas. The map reveals connections you might miss in a list.',
    passos: [
      'Write the challenge in the center of the page.',
      'Draw a branch for each main topic.',
      'Break each topic down into smaller ideas.',
      'Look for connections between branches.',
    ],
  },
  seis35: {
    nome: '6-3-5',
    frase: '6 people, 3 ideas, 5 minutes',
    descricao: 'In this form of brainwriting, six people each write down three ideas in five minutes. They pass their sheets along so others can build on their ideas. In six rounds the group can come up with up to 108 ideas, and everyone gets an equal voice.',
    passos: [
      'Draw a table with three columns and six rows.',
      'Take five minutes to write three ideas in the first row.',
      'Pass your sheet to the person next to you.',
      'Build on the previous row. Repeat until you get your sheet back.',
    ],
  },
  brainstorming: {
    nome: 'Brainstorming',
    frase: 'generate ideas before judging them',
    descricao: 'Everyone shares ideas out loud while one person writes them down. Hold off on judging ideas during the session. Even a wild suggestion can inspire someone else.',
    passos: [
      'Choose a question and set a time limit of 15 to 30 minutes.',
      'Ask someone to take notes.',
      'Share ideas freely and build on what others say.',
      'Wait until time is up to evaluate the ideas.',
    ],
  },
  scamper: {
    nome: 'SCAMPER',
    frase: '7 ways to rethink an existing idea',
    descricao: 'Look at an existing product or service through seven prompts. Substitute, Combine, Adapt, Modify, Put to another use, Eliminate and Reverse. Each prompt suggests a different way to improve it.',
    passos: [
      'Pick a product or service to improve.',
      'Work through the seven prompts one at a time.',
      'Write down at least one idea for each prompt.',
      'Compare the ideas and choose the most promising ones.',
    ],
  },
  role: {
    nome: 'Role Storming',
    frase: 'think like someone else',
    descricao: 'Brainstorm in character as a customer, a competitor, a child or a celebrity. Speaking as someone else can help people feel less self-conscious and bring fresh perspectives to the group.',
    passos: [
      'Choose roles related to the problem.',
      'Have each person take on a role.',
      'Suggest solutions from your character’s point of view.',
      'Switch roles and repeat.',
    ],
  },
  fiction: {
    nome: 'Design Fiction',
    frase: 'a prototype from the future',
    descricao: 'Imagine how people might solve a problem years from now. Create something from that future, like a news story, an ad or a manual. Use it to discuss which parts of that future you would welcome or want to avoid.',
    passos: [
      'Pick a year in the future, such as 2040.',
      'Imagine the changes that led up to it.',
      'Create an object from that world.',
      'Discuss what it reveals about the present.',
    ],
  },
  pior: {
    nome: 'Worst Possible Idea',
    frase: 'a bad idea can point the way',
    descricao: 'Come up with the worst solutions you can imagine. Without the pressure to be right, everyone can join in and have fun. Flip each suggestion around or look for something useful in it.',
    passos: [
      'Introduce the challenge.',
      'Ask for the most absurd solutions people can imagine.',
      'For each idea, ask what its opposite would be.',
      'Turn those opposites into workable ideas.',
    ],
  },
};

export const extrasEN: Record<Ing, { titulo: string; texto: string }> = {
  rapidez: { titulo: 'Potion of Haste', texto: 'That idea was ready before anyone thought of it. Speed helps, but an idea needs some depth to stand on its own.' },
  qualidade: { titulo: 'Elixir of Perfectionism', texto: 'One idea, polished to a shine… and still unfinished. Try generating a few options before refining one.' },
  quantidade: { titulo: 'Potion of a Thousand Sticky Notes', texto: 'The wall is covered in sticky notes, but no one has developed a single idea. Pick a few and dig deeper.' },
  interacao: { titulo: 'Potion of Endless Meetings', texto: 'Everyone is talking at once and no one is taking notes. Collaboration works best with a clear goal and a few ground rules.' },
};
