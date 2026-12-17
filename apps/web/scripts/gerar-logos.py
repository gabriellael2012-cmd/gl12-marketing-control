#!/usr/bin/env python3
"""
Gera os ícones otimizados das marcas (PNG e WebP, 64/128/256 px) usados na interface do CRM Privado,
a partir dos logos OFICIAIS em assets/marca/ (que nunca são alterados: o script só lê).

Saída: apps/web/public/marca/<empresa>-icone-<tamanho>.{png,webp}

Recortes (o símbolo, sem o texto, para caber no quadrado da marca):
  - GL12 Studios:    o "G" sem o "GL12 STUDIOS" de baixo, fundo azul da própria arte.
  - GL12 Consulting: a arte inteira (já é quadrada), com uma margem mínima cortada.
  - SurgiLar:        só o símbolo à esquerda do wordmark, centralizado em fundo transparente.
Nenhum tamanho é ampliado além do original (a arte da SurgiLar tem 214 px de altura: o ícone de 256 não é gerado).

Uso (da raiz do repositório):  python3 apps/web/scripts/gerar-logos.py
Requer Pillow (já presente no ambiente).
"""
from __future__ import annotations

import hashlib
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / 'assets' / 'marca'
OUT = ROOT / 'apps' / 'web' / 'public' / 'marca'
SIZES = (64, 128, 256)


def studios(im: Image.Image) -> Image.Image:
    # O "G" ocupa ~x 245–1010, y 195–965 numa arte de 1254 px; o texto começa em y ≈ 1020.
    side = 836
    cx, cy = 627, 580
    return im.crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2))


def consulting(im: Image.Image) -> Image.Image:
    w, h = im.size
    m = round(w * 0.02)
    return im.crop((m, m, w - m, h - m))


def surgilar(im: Image.Image) -> Image.Image:
    im = im.convert('RGBA')
    # símbolo: primeira "ilha" de pixels visíveis da esquerda (antes do "S" de SURGI)
    alpha = im.split()[3]
    bbox = alpha.crop((0, 0, 170, im.height)).getbbox()
    assert bbox, 'símbolo da SurgiLar não encontrado'
    symbol = im.crop(bbox)
    side = max(symbol.size) + 12
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(symbol, ((side - symbol.width) // 2, (side - symbol.height) // 2), symbol)
    return canvas


BRANDS = {
    'gl12-studios': ('gl12-studios-logo.png', studios),
    'gl12-consulting': ('gl12-consulting-logo.png', consulting),
    'surgilar': ('surgilar-logo.png', surgilar),
}


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    before = {p.name: sha(p) for p in SRC.glob('*.png')}
    for brand, (filename, crop) in BRANDS.items():
        with Image.open(SRC / filename) as original:
            square = crop(original)
        for size in SIZES:
            if size > square.width:
                print(f'{brand}: {size} px pulado (arte original tem {square.width} px; não ampliamos)')
                continue
            icon = square.resize((size, size), Image.LANCZOS)
            png = OUT / f'{brand}-icone-{size}.png'
            webp = OUT / f'{brand}-icone-{size}.webp'
            icon.save(png, optimize=True)
            icon.save(webp, quality=86, method=6)
            print(f'{png.relative_to(ROOT)}  {png.stat().st_size:>6} B   {webp.name}  {webp.stat().st_size:>6} B')
    after = {p.name: sha(p) for p in SRC.glob('*.png')}
    assert before == after, 'os originais em assets/marca não podem mudar'
    print('Originais em assets/marca intactos (sha256 conferido).')


if __name__ == '__main__':
    main()
