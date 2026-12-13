#!/usr/bin/env python3
"""App logos (Dec 2026): Gambling Math Lab = G4 (A♠ + J♦ with a probability curve), Mnemonic Quant Lab = B4
(line brain with a gold bolt). Sources: brand-src/gamble.svg and brand-src/mql.svg, each with a #bg and an #art layer
on a 512 grid. Writes every icon the apps use: Android launcher icons (legacy, round, adaptive foreground/background,
themed monochrome), Android splash screens, PWA icons, favicons, Windows .ico and the Capacitor asset sources.
Needs rsvg-convert and ImageMagick (convert). Run from the repo root: python3 scripts/brand-logos.py
"""
import os, re, subprocess, tempfile, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
DENS = {'ldpi': 36, 'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}


def load(path):
    s = open(path, encoding='utf-8').read()
    defs = re.search(r'<defs>.*?</defs>', s, re.S)
    bg = re.search(r'<g id="bg">(.*?)</g>\n<g id="art">', s, re.S).group(1)
    art = re.search(r'<g id="art">(.*)</g>\s*</svg>', s, re.S).group(1)
    return {'defs': defs.group(0) if defs else '', 'bg': bg, 'art': art}


def svg(body, w=512, h=512, vb='0 0 512 512'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{body}</svg>\n'


def scaled(art, s):
    return f'<g transform="translate({256 - 256 * s} {256 - 256 * s}) scale({s})">{art}</g>'


def variant(L, kind):
    d, bg, art = L['defs'], L['bg'], L['art']
    if kind == 'rounded':  # app icon with its own rounded corners (legacy launcher, favicon, desktop)
        return svg(f'{d}<clipPath id="rr"><rect width="512" height="512" rx="112"/></clipPath><g clip-path="url(#rr)">{bg}{art}</g>')
    if kind == 'square':  # full bleed, the launcher or OS applies its own mask
        return svg(f'{d}{bg}{art}')
    if kind == 'maskable':  # PWA maskable: content inside the 80% safe zone
        return svg(f'{d}{bg}{scaled(art, 0.8)}')
    if kind == 'round':
        return svg(f'{d}<clipPath id="cc"><circle cx="256" cy="256" r="256"/></clipPath><g clip-path="url(#cc)">{bg}{scaled(art, 0.84)}</g>')
    if kind == 'fg':  # adaptive foreground: the visible area is a circle/squircle, keep the art well inside
        return svg(f'{d}{scaled(art, 0.78)}')
    if kind == 'bg':
        return svg(f'{d}{bg}')
    raise ValueError(kind)


def splash(L, w, h, fill, name):
    icon = round(min(w, h) * 0.34)
    x, y = (w - icon) / 2, h / 2 - icon * 0.62
    fs = max(10, round(icon * 0.15))
    inner = variant(L, 'rounded').replace('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">', '').replace('</svg>\n', '')
    body = (f'<rect width="{w}" height="{h}" fill="{fill}"/>'
            f'<svg x="{x}" y="{y}" width="{icon}" height="{icon}" viewBox="0 0 512 512">{inner}</svg>'
            f'<text x="{w / 2}" y="{y + icon + fs * 1.9}" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" '
            f'font-weight="700" font-size="{fs}" letter-spacing="{fs * 0.06}" fill="#E5E7EB">{name}</text>')
    return svg(body, w, h, f'0 0 {w} {h}')


def raster(svg_text, out, w, h=None):
    h = h or w
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    with tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False, encoding='utf-8') as f:
        f.write(svg_text)
    subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(h), f.name, '-o', out], check=True)
    os.unlink(f.name)


def ico(L, out, sizes=(16, 24, 32, 48, 64, 128, 256)):
    tmp = []
    for s in sizes:
        p = f'/tmp/brand-ico-{s}.png'
        raster(variant(L, 'rounded'), p, s)
        tmp.append(p)
    subprocess.run(['convert', *tmp, out], check=True)


def android(L, res, splash_fill, name, mono_xml):
    for den, px in DENS.items():
        d = f'{res}/mipmap-{den}'
        if not os.path.isdir(d):
            continue
        raster(variant(L, 'rounded'), f'{d}/ic_launcher.png', px)
        raster(variant(L, 'round'), f'{d}/ic_launcher_round.png', px)
        raster(variant(L, 'fg'), f'{d}/ic_launcher_foreground.png', px)
        raster(variant(L, 'bg'), f'{d}/ic_launcher_background.png', px)
    for p in glob.glob(f'{res}/drawable*/splash.png'):
        w, h = map(int, subprocess.run(['identify', '-format', '%w %h', p], capture_output=True, text=True, check=True).stdout.split())
        raster(splash(L, w, h, splash_fill, name), p, w, h)
    os.makedirs(f'{res}/drawable', exist_ok=True)
    open(f'{res}/drawable/ic_launcher_monochrome.xml', 'w', encoding='utf-8').write(mono_xml)


MONO_HEAD = ('<?xml version="1.0" encoding="utf-8"?>\n<!-- Android 13+ themed icon: {what} as a single-colour vector (brand-logos.py). -->\n'
             '<vector xmlns:android="http://schemas.android.com/apk/res/android"\n    android:width="108dp" android:height="108dp"\n'
             '    android:viewportWidth="512" android:viewportHeight="512">\n'
             '    <group android:scaleX="0.8" android:scaleY="0.8" android:pivotX="256" android:pivotY="256">\n')
MONO_TAIL = '    </group>\n</vector>\n'


def stroke(d, w):
    return f'        <path android:fillColor="#00000000" android:strokeColor="#FFFFFFFF" android:strokeWidth="{w}" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="{d}" />\n'


def card(x, y, w, h, r):
    return f'M{x + r},{y} L{x + w - r},{y} A{r},{r} 0 0 1 {x + w},{y + r} L{x + w},{y + h - r} A{r},{r} 0 0 1 {x + w - r},{y + h} L{x + r},{y + h} A{r},{r} 0 0 1 {x},{y + h - r} L{x},{y + r} A{r},{r} 0 0 1 {x + r},{y} Z'


def mono_gamble():
    return (MONO_HEAD.format(what='Gambling Math Lab (A and J cards with a probability curve)')
            + '        <group android:rotation="-12" android:pivotX="200" android:pivotY="270">\n' + stroke(card(96, 140, 170, 240, 18), 12).replace('        <path', '            <path') + '        </group>\n'
            + '        <group android:rotation="8" android:pivotX="300" android:pivotY="270">\n' + stroke(card(218, 118, 170, 240, 18), 12).replace('        <path', '            <path') + '        </group>\n'
            + stroke('M84,430 C170,430 200,300 256,300 C312,300 342,430 428,430', 12) + MONO_TAIL)


def mono_mql():
    src = open('brand-src/mql.svg', encoding='utf-8').read()
    paths = re.findall(r'<path d="([^"]+)"', src)
    bolt = [p for p in paths if p.startswith('M276 96')][0]
    lobes = paths[:2]
    folds = [p for p in paths[2:] if p != bolt]
    return (MONO_HEAD.format(what='Mnemonic Quant Lab (brain with a bolt)')
            + ''.join(stroke(p, 11) for p in lobes) + ''.join(stroke(p, 8) for p in folds)
            + f'        <path android:fillColor="#FFFFFFFF" android:pathData="{bolt}" />\n' + MONO_TAIL)


def write(path, text):
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    open(path, 'w', encoding='utf-8').write(text)


def main():
    G, M = load('brand-src/gamble.svg'), load('brand-src/mql.svg')

    # ---- Mnemonic Quant Lab
    android(M, 'android/app/src/main/res', '#101010', 'MNEMONIC QUANT LAB', mono_mql())
    write('public/icon.svg', variant(M, 'rounded'))
    write('public/brand/favicon.svg', variant(M, 'rounded'))
    write('public/brand/icon-only.svg', variant(M, 'square'))
    write('public/brand/icon-foreground.svg', variant(M, 'fg'))
    write('public/brand/icon-background.svg', variant(M, 'bg'))
    write('public/brand/splash.svg', splash(M, 2732, 2732, '#101010', 'MNEMONIC QUANT LAB'))
    for s in (192, 512):
        raster(variant(M, 'square'), f'public/brand/icon-{s}.png', s)
    raster(variant(M, 'maskable'), 'public/brand/icon-maskable-512.png', 512)
    raster(variant(M, 'square'), 'assets/icon-only.png', 1024)
    raster(variant(M, 'fg'), 'assets/icon-foreground.png', 1024)
    raster(variant(M, 'bg'), 'assets/icon-background.png', 1024)
    raster(splash(M, 2732, 2732, '#101010', 'MNEMONIC QUANT LAB'), 'assets/splash.png', 2732)
    raster(splash(M, 2732, 2732, '#101010', 'MNEMONIC QUANT LAB'), 'assets/splash-dark.png', 2732)
    ico(M, 'build/icon.ico')
    raster(variant(M, 'rounded'), 'build/icon.png', 256)
    ico(M, 'public/favicon.ico', (16, 32, 48))

    # ---- Gambling Math Lab
    android(G, 'brand-gamble/android-res', '#0E1122', 'GAMBLING MATH LAB', mono_gamble())
    write('public/gamble/icon.svg', variant(G, 'rounded'))
    write('brand-gamble/icon-square.svg', variant(G, 'rounded'))
    write('brand-gamble/icon-only.svg', variant(G, 'square'))
    write('brand-gamble/icon-foreground.svg', variant(G, 'fg'))
    write('brand-gamble/icon-background.svg', variant(G, 'bg'))
    write('brand-gamble/splash.svg', splash(G, 2732, 2732, '#0E1122', 'GAMBLING MATH LAB'))
    for s in (192, 512):
        raster(variant(G, 'square'), f'public/gamble/icon-{s}.png', s)
    raster(variant(G, 'maskable'), 'public/gamble/icon-maskable-512.png', 512)
    ico(G, 'brand-gamble/icon.ico')
    raster(variant(G, 'rounded'), 'brand-gamble/icon.png', 256)
    ico(G, 'public/gamble/favicon.ico', (16, 32, 48))
    print('logos done')


if __name__ == '__main__':
    main()
