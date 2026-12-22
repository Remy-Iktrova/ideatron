"""Gera src/arte.ts vetorizando as artes de referencias/.

Por que não traçar a imagem direto: as referências são pequenas e têm
bordas serrilhadas e cores intermediárias (antialias), e o traçado sai
"tremido". Aqui cada imagem passa antes por uma limpeza:

  1. paleta: pega só as cores chapadas da arte (as mais frequentes);
  2. amplia 4x com Lanczos (borda suave, posição sub-pixel);
  3. reatribui cada pixel à cor mais próxima da paleta (bordas nítidas);
  4. filtro de moda sobre os rótulos (tira serrilhado e franjas);
  5. fundo = cor do fundo conectada à borda -> transparente;
  6. traça com vtracer em modo spline.

Nas poções, além disso: a paleta perde os tons de antialias (cores que são
mistura de duas outras e só existem como borda fina) e, depois do filtro de
moda, a máscara de cada cor é suavizada (gaussiana de 3 px na escala 4x).

Uso: python -I ferramentas/gerar_arte.py
"""
import os, re, json, io, base64
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
import vtracer

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(RAIZ, 'referencias')
TMP = os.path.join(RAIZ, 'ferramentas', 'saida')
os.makedirs(TMP, exist_ok=True)

E = 4  # fator de ampliação
POCOES = ['crazy8', 'mapas', 'seis35', 'brainstorming', 'scamper', 'role', 'fiction', 'pior']
# vãos que são "ver através" (mostram o fundo). Olhos das máscaras e a rachadura
# da lâmpada são desenho escuro e continuam opacos (importa no modo claro).
BURACOS = {'crazy8': 0.02, 'fiction': 0.003}


# ------------------------------------------------------------- líquido vivo
# Para só o líquido ondular no jogo: em volta de cada superfície, uma imagem
# "limpa" (só líquido e o vidro logo acima dele; reflexos, contornos e bolhas
# apagados e preenchidos com a cor vizinha) e uma máscara de onde a onda pode
# aparecer. O jogo desloca a imagem limpa e recorta pela máscara; o desenho
# original (reflexos, contornos) continua por cima, parado.

# cores do líquido (corpo + faixa clara da superfície), aproximadas
LIQUIDO = {
    'crazy8': ['#1D59F9', '#62A6FA'],
    'mapas': ['#8A2AE2', '#D646EE'],
    'seis35': ['#02B67A', '#32DA9A'],
    'brainstorming': ['#FAA606', '#FEEA52'],
    'scamper': ['#FE6602', '#FE5621', '#FEA25A'],
    'role': ['#FE4E66', '#FE9292'],
    'fiction': ['#3A3E9E', '#666AF2'],
    'pior': ['#76DE16', '#BEF262'],
}
# só o corpo do líquido (sem a faixa clara da superfície): bolhas da cor da faixa também são bolhas
CORPO = {
    'crazy8': ['#1D59F9'], 'mapas': ['#8A2AE2'], 'seis35': ['#02B67A'], 'brainstorming': ['#FAA606'],
    'scamper': ['#FE6602', '#FE5621'], 'role': ['#FE4E66'], 'fiction': ['#3A3E9E'], 'pior': ['#76DE16'],
}
VIDRO_POCAO = '#6ED2FE'
# superfícies medidas (y de cima e de baixo da onda da arte); 3º número: transição curta acima
# (Role Storming: os olhos das máscaras ficam logo acima do líquido, até y=602)
SUPERFICIES = {
    'crazy8': [[440, 505]],
    'mapas': [[252, 278], [495, 522]],
    'seis35': [[490, 525]],
    'brainstorming': [[455, 500]],
    'scamper': [[380, 415]],
    'role': [[625, 655, 15]],
    'fiction': [[425, 460]],
    'pior': [[650, 780]],
}
ONDA = {'acima': 35, 'abaixo': 55, 'escala': 22}  # o mesmo ONDA_POCAO do jogo
ABERTURA = 9  # tira linhas finas da cor do líquido (bordas de tubos), fica a massa de líquido
VAO = 34      # vidro até essa distância acima do líquido entra na área da onda (onde a crista sobe)


def _hex(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)])


def _png64(arr, modo):
    buf = io.BytesIO()
    im = Image.fromarray(arr, modo)
    if modo == 'RGB':
        im = im.quantize(colors=32, method=Image.Quantize.MEDIANCUT)
    im.save(buf, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


def liquido_vivo(nome, rgba):
    rgb = rgba[..., :3].astype(int)
    opaco = rgba[..., 3] > 0
    perto = lambda cores: np.any([np.abs(rgb - _hex(c)).sum(axis=2) < 30 for c in cores], axis=0) & opaco
    yy, xx = np.mgrid[-ABERTURA:ABERTURA + 1, -ABERTURA:ABERTURA + 1]
    disco = xx * xx + yy * yy <= ABERTURA * ABERTURA
    liq = ndimage.binary_opening(perto(LIQUIDO[nome]), structure=disco)
    vidro = perto([VIDRO_POCAO])
    vao = np.zeros_like(liq)
    for d in range(1, VAO + 1):
        abaixo = np.zeros_like(liq)
        abaixo[:-d] = liq[d:]
        vao |= vidro & abaixo
    zona = liq | vao
    # imagem limpa: tudo que não é zona recebe a cor do pixel de zona mais próximo
    _, (iy, ix) = ndimage.distance_transform_edt(~zona, return_indices=True)
    limpa = rgb[iy, ix].clip(0, 255).astype(np.uint8)
    faixas = []
    H = rgba.shape[0]
    for sup in SUPERFICIES[nome]:
        y0, y1 = sup[0], sup[1]
        acima = sup[2] if len(sup) > 2 else ONDA['acima']
        topo = max(0, int(y0 - 10 - acima - ONDA['escala'] - 4))
        fundo = min(H, int(y1 + 15 + ONDA['abaixo'] + ONDA['escala'] + 4))
        faixas.append({
            'sup': sup, 'y': topo, 'h': fundo - topo,
            'img': _png64(np.ascontiguousarray(limpa[topo:fundo]), 'RGB'),
            'mascara': _png64(np.ascontiguousarray((zona[topo:fundo] * 255).astype(np.uint8)), 'L'),
        })
    Image.fromarray(np.where(zona[..., None], limpa, 40).astype(np.uint8)).save(os.path.join(TMP, nome + '-liquido.png'))
    return faixas


def bolhas_da_arte(nome, rgba):
    """As bolhas que a arte já tem: manchas pequenas e redondas cercadas de líquido.
    Para cada uma: centro, raio e quanto ela pode subir sem sair do líquido.
    (Estrelas não entram: ocupam pouco da própria caixa. Reflexos do vidro não
    entram: não estão cercados de líquido.)"""
    rgb = rgba[..., :3].astype(int)
    opaco = rgba[..., 3] > 0
    liq = np.any([np.abs(rgb - _hex(c)).sum(axis=2) < 30 for c in LIQUIDO[nome]], axis=0) & opaco
    corpo = np.any([np.abs(rgb - _hex(c)).sum(axis=2) < 30 for c in CORPO[nome]], axis=0) & opaco
    escuro = rgb.max(axis=2) < 90  # olhos e bocas das máscaras não são bolhas
    lab, n = ndimage.label(opaco & ~corpo & ~escuro)
    bolhas = []
    candidatas = []
    for k, sl in enumerate(ndimage.find_objects(lab), start=1):
        ys, xs = sl
        h, w = ys.stop - ys.start, xs.stop - xs.start
        if max(h, w) > 100 or min(h, w) < 10 or not (0.6 < w / h < 1.7):
            continue
        comp = lab == k
        area = comp[sl].sum()
        if area / (h * w) < 0.6:  # estrela, risco, coisa que não é redonda
            continue
        anel = ndimage.binary_dilation(comp, iterations=6) & ~comp
        if liq[anel].mean() < 0.85:  # não está dentro do líquido
            continue
        candidatas.append(comp)
        bolhas.append([(xs.start + xs.stop) / 2, (ys.start + ys.stop) / 2, (h + w) / 4, ys.start, xs.start, xs.stop])
    # sobe enquanto tiver líquido (ou outra bolha) em cima, nas colunas da bolha
    livre_mask = liq.copy()
    for comp in candidatas:
        livre_mask |= comp
    saida = []
    for cx, cy, r, topo, x0, x1 in bolhas:
        livre = 10 ** 6
        for x in (int(x0 + (x1 - x0) * 0.25), int(cx), int(x0 + (x1 - x0) * 0.75)):
            y = topo - 1
            d = 0
            while y >= 0 and livre_mask[y, x]:
                d += 1
                y -= 1
            livre = min(livre, d)
        sobe = int(min(160, max(0, livre - r * 0.4)))
        if sobe >= 20:
            saida.append([round(cx, 1), round(cy, 1), round(r, 1), sobe])
    return saida


# ------------------------------------------------------------- limpeza

def paleta(rgb, min_frac=0.0004, dist=42):
    px = rgb.reshape(-1, 3).astype(int)
    q = (px // 4) * 4
    cols, counts = np.unique(q, axis=0, return_counts=True)
    sel = []
    for i in np.argsort(-counts):
        if counts[i] < min_frac * len(px):
            break
        c = cols[i] + 2
        if all(np.abs(c - s).sum() > dist for s in sel):
            sel.append(c)
    return np.array(sel)


def sem_antialias(rgb, pal, protegidas=3, resid=16.0, miolo=0.2):
    """Tira da paleta as cores de antialias: parecem a mistura de duas cores mais
    frequentes E só existem como borda fina (quase nada sobra ao erodir 1 px).
    Sem isso, um tom intermediário vira "cor" e aparece como risquinhos e
    bordas tremidas (ex.: anel do Design Fiction)."""
    base = mais_proxima(rgb, pal)
    fica = []
    for i, c in enumerate(pal.astype(float)):
        tira = False
        if i >= protegidas:
            m = base == i
            if ndimage.binary_erosion(m).sum() < miolo * max(m.sum(), 1):
                for a in range(len(fica)):
                    for b in range(a + 1, len(fica)):
                        d = fica[a] - fica[b]
                        t = float(np.dot(c - fica[b], d) / max(np.dot(d, d), 1e-6))
                        if 0.1 < t < 0.9 and np.linalg.norm(c - (fica[b] + t * d)) < resid:
                            tira = True
                            break
                    if tira:
                        break
        if not tira:
            fica.append(c)
    return np.array(fica).round().astype(pal.dtype)


def suavizar_rotulos(rot, sigma_px):
    """Suaviza a máscara de cada cor com gaussiana e fica, em cada pixel, com a
    cor de maior peso: alisa as bordas que o filtro de moda deixa onduladas."""
    melhor = np.full(rot.shape, -1.0, np.float32)
    out = rot.copy()
    for k in np.unique(rot):
        m = ndimage.gaussian_filter((rot == k).astype(np.float32), sigma_px)
        sel = m > melhor
        melhor[sel] = m[sel]
        out[sel] = k
    return out


def mais_proxima(rgb, pal):
    flat = rgb.reshape(-1, 3).astype(np.int32)
    out = np.empty(len(flat), np.uint8)
    for a in range(0, len(flat), 400_000):
        d = np.abs(flat[a:a + 400_000, None, :] - pal[None, :, :].astype(np.int32)).sum(axis=2)
        out[a:a + 400_000] = d.argmin(axis=1)
    return out.reshape(rgb.shape[:2])


def rotulos_suaves(rgb, pal, sigma):
    """Atribui cor por pixel na resolução nativa, amplia cada máscara de cor
    e suaviza com gaussiana; cada pixel ampliado fica com a cor de maior peso.
    Resultado: bordas lisas, sem degraus e sem manchinhas de ruído."""
    base = mais_proxima(rgb, pal)
    h, w = base.shape
    melhor = np.full((h * E, w * E), -1.0, np.float32)
    rot = np.zeros((h * E, w * E), np.uint8)
    for k in range(len(pal)):
        m = (base == k).astype(np.float32)
        if not m.any():
            continue
        up = np.array(Image.fromarray(m, 'F').resize((w * E, h * E), Image.BILINEAR))
        up = ndimage.gaussian_filter(up, sigma * E)
        sel = up > melhor
        melhor[sel] = up[sel]
        rot[sel] = k
    return rot


def limpar(rgb, fundo_rgb=None, moda=7, buracos_min=None, min_frac=0.0004, dist=42, franja=110, sigma=None, reparar=True,
           tirar_antialias=False, alisar=0.0):
    """rgb nativo (h,w,3) -> RGBA ampliado com cores chapadas e fundo transparente.

    franja: cores escuras a menos dessa distância do fundo contam como fundo
    quando encostam nele (são a transição serrilhada entre arte e fundo).
    """
    pal = paleta(rgb, min_frac, dist)
    if tirar_antialias:
        pal = sem_antialias(rgb, pal)
    if fundo_rgb is None:
        borda = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
        fundo_rgb = np.median(borda, axis=0)
    fundo_rgb = np.array(fundo_rgb, float)
    if sigma:
        rot = rotulos_suaves(rgb, pal, sigma)
    else:
        grande = np.array(Image.fromarray(rgb).resize((rgb.shape[1] * E, rgb.shape[0] * E), Image.LANCZOS))
        rot = mais_proxima(grande, pal)
        for _ in range(2):
            rot = np.array(Image.fromarray(rot, 'L').filter(ImageFilter.ModeFilter(moda)))
        if alisar:
            rot = suavizar_rotulos(rot, alisar)
    lum = pal @ np.array([0.299, 0.587, 0.114])
    d_fundo = np.abs(pal - fundo_rgb).sum(axis=1)
    i_fundo = int(d_fundo.argmin())
    tipo_fundo = [k for k in range(len(pal)) if k == i_fundo or (d_fundo[k] < franja and lum[k] < fundo_rgb.mean() + 45)]
    lab, _ = ndimage.label(np.isin(rot, tipo_fundo))
    ids_borda = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    transparente = np.isin(lab, list(ids_borda))
    if buracos_min:
        # buracos internos grandes com a cor do fundo (ex.: miolo do 8) também ficam vazados
        lab2, _ = ndimage.label(rot == i_fundo)
        tam = np.bincount(lab2.ravel())
        grandes = [k for k in range(1, len(tam)) if tam[k] >= buracos_min * lab2.size]
        transparente |= np.isin(lab2, grandes)
    # a franja que sobrou do lado de dentro vira a cor vizinha (não fica um anel escuro)
    franja_resto = np.isin(rot, tipo_fundo) & ~transparente & ~(rot == i_fundo)
    if reparar and franja_resto.any():
        _, (iy, ix) = ndimage.distance_transform_edt(franja_resto | transparente, return_indices=True)
        rot = np.where(franja_resto, rot[iy, ix], rot)
    out = np.zeros(rot.shape + (4,), np.uint8)
    out[..., :3] = pal[rot].clip(0, 255)
    out[..., 3] = np.where(transparente, 0, 255)
    return out


def recortar_opaco(rgba, pad=2):
    ys, xs = np.where(rgba[..., 3] > 0)
    y0, y1 = max(ys.min() - pad, 0), ys.max() + pad + 1
    x0, x1 = max(xs.min() - pad, 0), xs.max() + pad + 1
    return rgba[y0:y1, x0:x1], (x0, y0)


# ------------------------------------------------------------- traçado

def tracar(rgba):
    png = os.path.join(TMP, '_tmp.png')
    svg = os.path.join(TMP, '_tmp.svg')
    Image.fromarray(rgba, 'RGBA').save(png)
    cfg = vtracer.Config(
        hierarchical='stacked', mode='spline', filter_speckle=4 * E,
        color_precision=8, layer_difference=1, corner_threshold=70,
        length_threshold=6.0, max_iterations=10, splice_threshold=45,
        path_precision=1)
    cfg.convert_file(png, svg)
    txt = open(svg, encoding='utf-8').read()
    os.remove(png)
    os.remove(svg)
    return re.findall(r'<path [^>]*/>', txt)


def sobre_branco(img):
    base = Image.new('RGBA', img.size, (255, 255, 255, 255))
    base.alpha_composite(img.convert('RGBA'))
    return np.array(base.convert('RGB'))


def painel_escuro(rgb):
    escuro = rgb.max(axis=2) < 70
    linhas = np.where(escuro.mean(axis=1) > 0.5)[0]
    colunas = np.where(escuro.mean(axis=0) > 0.5)[0]
    return colunas.min(), linhas.min(), colunas.max(), linhas.max()


# ------------------------------------------------------------- peças

def pocao(nome):
    rgb = sobre_branco(Image.open(os.path.join(REF, nome + '.png')))
    x0, y0, x1, y1 = painel_escuro(rgb)
    rgb = np.ascontiguousarray(rgb[y0 + 6:y1 - 6, x0 + 6:x1 - 6])
    # tirar_antialias e alisar: tiram o tremido (anel do Design Fiction, rachadura da lâmpada)
    rgba = limpar(rgb, buracos_min=BURACOS.get(nome), tirar_antialias=True, alisar=3.0)
    rgba, _ = recortar_opaco(rgba)
    Image.fromarray(rgba).save(os.path.join(TMP, nome + '.png'))
    paths = tracar(rgba)
    return {'w': rgba.shape[1], 'h': rgba.shape[0], 'svg': ''.join(paths), 'onda': liquido_vivo(nome, rgba),
            'bolhas': bolhas_da_arte(nome, rgba)}


def fundo():
    rgb = np.array(Image.open(os.path.join(REF, 'fundo.png')).convert('RGB'))
    cor_fundo = np.array([28, 32, 40])
    dif = np.abs(rgb.astype(int) - cor_fundo).sum(axis=2) > 18
    dif[:270, 430:910] = False  # lâmpadas ficam de fora
    dif = ndimage.binary_dilation(dif, iterations=14)
    lab, n = ndimage.label(dif)
    grupos = []
    for sl in ndimage.find_objects(lab):
        ys, xs = sl
        if (ys.stop - ys.start) * (xs.stop - xs.start) < 400:
            continue
        if xs.start > 900:  # o quadro é desenhado no componente (QuadroNegro)
            continue
        grupos.append((xs.start, ys.start, xs.stop, ys.stop))
    partes = []
    for (x0, y0, x1, y1) in grupos:
        rec = np.ascontiguousarray(rgb[y0:y1, x0:x1])
        rgba = limpar(rec, fundo_rgb=cor_fundo, min_frac=0.012, dist=20, franja=40, sigma=0.9, reparar=False)
        Image.fromarray(rgba).save(os.path.join(TMP, f'fundo-{x0}-{y0}.png'))
        paths = tracar(rgba)
        partes.append(f'<g transform="translate({x0 * E} {y0 * E})">{"".join(paths)}</g>')
        print('  fundo', (x0, y0, x1, y1), len(paths))
    return {'w': rgb.shape[1] * E, 'h': rgb.shape[0] * E, 'svg': ''.join(partes)}


def main():
    saida = {}
    for nome in POCOES:
        saida[nome] = pocao(nome)
        print(nome, saida[nome]['w'], saida[nome]['h'], len(saida[nome]['svg']))
    saida['fundo'] = fundo()

    destino = os.path.join(RAIZ, 'src', 'arte.ts')
    with open(destino, 'w', encoding='utf-8') as f:
        f.write('// Gerado por ferramentas/gerar_arte.py a partir de referencias/. Não edite à mão.\n')
        f.write('/** faixa de líquido vivo: sup = [y de cima, y de baixo, transição curta?] da superfície; img = líquido limpo; mascara = onde a onda aparece */\n')
        f.write('export type Onda = { sup: number[]; y: number; h: number; img: string; mascara: string };\n')
        f.write('/** bolhas que a arte já tem: [x, y, raio, quanto pode subir sem sair do líquido] */\n')
        f.write('export type Arte = { w: number; h: number; svg: string; onda?: Onda[]; bolhas?: number[][] };\n')
        f.write('\n')
        for nome, d in saida.items():
            f.write(f'export const {nome.upper()}: Arte = {json.dumps(d, ensure_ascii=False)};\n')
    print('ok', os.path.getsize(destino))


if __name__ == '__main__':
    main()
