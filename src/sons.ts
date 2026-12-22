// Gerado por ferramentas/gerar_sons.py a partir de sons/. Não edite à mão.
// Todos os sons são CC0 (Kenney, rubberduck, BMacZero); ver sons/CREDITOS.md.
const ARQUIVOS: Record<string, string[]> = {"clique": ["select_002.ogg"], "aba": ["switch_002.ogg"], "tema": ["toggle_001.ogg"], "abrir": ["maximize_006.ogg"], "fechar": ["minimize_006.ogg"], "pagina": ["pluck_001.ogg", "pluck_002.ogg"], "erro": ["error_006.ogg"], "descoberta": ["confirmation_001.ogg"], "easter": ["confirmation_002.ogg"], "pegar": ["glass_002.ogg", "glass_003.ogg", "glass_006.ogg"], "devolver": ["impactGlass_light_000.ogg", "impactGlass_light_002.ogg", "impactGlass_light_004.ogg"], "cheio": ["impactGlass_medium_001.ogg", "impactGlass_medium_003.ogg"], "tilintar": ["glass_005.ogg"], "brilho": ["glass_004.ogg"], "gota": ["bubble_02.ogg", "bubbles-single1.wav", "bubbles-single2.wav"], "tirar": ["drop_002.ogg"], "esvaziar": ["splash_03.ogg"], "despejo": ["loop_water_01.ogg"], "borbulhar": ["loop_bubbles_1.ogg"]};

/** endereço de cada variação, servida de public/sons/ */
export const SONS: Record<string, string[]> = Object.fromEntries(
  Object.entries(ARQUIVOS).map(([nome, lista]) => [nome, lista.map((a) => `${import.meta.env.BASE_URL}sons/${a}`)]),
);
