"""Copia os sons usados de sons/ para public/sons/ e gera src/sons.ts com a lista.

Os sons ficam como arquivos estáticos (o navegador baixa e guarda em cache cada
um). Antes eles iam embutidos em base64 no sons.ts, pensando em colar o jogo
no Figma; isso deixava o bundle ~33% maior e sem cache próprio.

Cada nome de som tem uma ou mais variações; o jogo sorteia uma a cada vez
para a repetição não cansar. Origem e licença (todas CC0): sons/CREDITOS.md.

Uso: python -I ferramentas/gerar_sons.py
"""
import os, json, shutil

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA = os.path.join(RAIZ, 'sons')

SONS = {
    # interface
    'clique': ['select_002.ogg'],
    'aba': ['switch_002.ogg'],
    'tema': ['toggle_001.ogg'],
    'abrir': ['maximize_006.ogg'],
    'fechar': ['minimize_006.ogg'],
    'pagina': ['pluck_001.ogg', 'pluck_002.ogg'],
    'erro': ['error_006.ogg'],
    'descoberta': ['confirmation_001.ogg'],
    'easter': ['confirmation_002.ogg'],
    # vidro
    'pegar': ['glass_002.ogg', 'glass_003.ogg', 'glass_006.ogg'],
    'devolver': ['impactGlass_light_000.ogg', 'impactGlass_light_002.ogg', 'impactGlass_light_004.ogg'],
    'cheio': ['impactGlass_medium_001.ogg', 'impactGlass_medium_003.ogg'],
    'tilintar': ['glass_005.ogg'],
    'brilho': ['glass_004.ogg'],
    # líquido
    'gota': ['bubble_02.ogg', 'bubbles-single1.wav', 'bubbles-single2.wav'],
    'tirar': ['drop_002.ogg'],
    'esvaziar': ['splash_03.ogg'],
    'despejo': ['loop_water_01.ogg'],
    'borbulhar': ['loop_bubbles_1.ogg'],
}



def main():
    publico = os.path.join(RAIZ, 'public', 'sons')
    if os.path.isdir(publico):
        shutil.rmtree(publico)
    os.makedirs(publico)
    saida = {}
    total = 0
    for nome, arquivos in SONS.items():
        saida[nome] = []
        for a in arquivos:
            shutil.copyfile(os.path.join(PASTA, a), os.path.join(publico, a))
            total += os.path.getsize(os.path.join(publico, a))
            saida[nome].append(a)
    for licenca in ('CREDITOS.md', 'LICENCA-kenney-interface-sounds.txt', 'LICENCA-kenney-impact-sounds.txt'):
        if os.path.exists(os.path.join(PASTA, licenca)):
            shutil.copyfile(os.path.join(PASTA, licenca), os.path.join(publico, licenca))
    destino = os.path.join(RAIZ, 'src', 'sons.ts')
    with open(destino, 'w', encoding='utf-8') as f:
        f.write('// Gerado por ferramentas/gerar_sons.py a partir de sons/. Não edite à mão.\n')
        f.write('// Todos os sons são CC0 (Kenney, rubberduck, BMacZero); ver sons/CREDITOS.md.\n')
        f.write('const ARQUIVOS: Record<string, string[]> = ' + json.dumps(saida, ensure_ascii=False) + ';\n\n')
        f.write('/** endereço de cada variação, servida de public/sons/ */\n')
        f.write('export const SONS: Record<string, string[]> = Object.fromEntries(\n')
        f.write('  Object.entries(ARQUIVOS).map(([nome, lista]) => [nome, lista.map((a) => `${import.meta.env.BASE_URL}sons/${a}`)]),\n')
        f.write(');\n')
    print('ok', len(saida), 'sons,', round(total / 1024), 'KB de áudio em public/sons/')


if __name__ == '__main__':
    main()
