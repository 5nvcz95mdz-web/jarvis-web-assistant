"""Convertit les images localisées de la ROM fournie en fichiers prêts à compiler, dans align/images_fr/ (jamais publié).
Les tuiles que le moteur a lui-même modifiées gardent la version du moteur ; chaque image est recompilée pour contrôle."""
import sys, json, os, subprocess, tempfile, filecmp, shutil
G = sys.argv[1]; sys.path.insert(0, G+'/tools'); from lz77 import lz
from PIL import Image
V = os.environ.get('PRET', '/home/user/pret')+'/pokeemerald'; E = G+'/work/genesis'; O = G+'/align/images_fr'; rom = open(G+'/rom/emeraude_fr.gba', 'rb').read()
R = json.load(open(G+'/align/images_fr.json')); shutil.rmtree(O, ignore_errors=True)
IGN = {'graphics/battle_transitions/pokeball.png', 'graphics/battle_frontier/factory_screen/pokeball.png', 'graphics/trade/pokeball.png', 'graphics/easy_chat/scroll_indicator.png', 'graphics/battle_frontier/factory_screen/arrow.png'}
TYPES = 'normal fight flying poison ground rock bug ghost steel mystery fire water grass electric psychic ice dragon dark contest_cool contest_beauty contest_cute contest_smart contest_tough'.split()
OPTIONS = 'hoenn_map condition match_call ribbons switch_off party search cool beauty cute smart tough cancel'.split()
GROUPES = {'graphics/types/move_types.4bpp': [f'graphics/types/{t}.png' for t in TYPES], 'graphics/pokenav/options/options.4bpp': [f'graphics/pokenav/options/{t}.png' for t in OPTIONS],
           **{f'graphics/battle_interface/{x}.4bpp': [f'graphics/battle_interface/{x}.png'] for x in ('hpbar', 'status', 'status2', 'status3', 'status4')}}
n = 0; rate = []; fusion = []
def poser(f, d, bpp=4, opt=''):
    """tuiles d -> image f, en partant de la version du moteur"""
    global n
    v = Image.open(f'{V}/{f}'); im = Image.open(f'{E}/{f}'); a = opt.split(); arg = lambda k: int(a[a.index(k)+1]) if k in a else 1
    if im.mode != 'P' or v.mode != 'P': g = Image.new('P', im.size); g.putpalette([c for i in range(16) for c in ((15-i)*17,)*3]); g.putdata([15-p//17 for p in im.convert('L').getdata()]); im = g; h = Image.new('P', v.size); h.putdata([15-p//17 for p in v.convert('L').getdata()]); v = h
    P = im.copy(); px = P.load(); mw, mh = arg('-mwidth'), arg('-mheight'); cols = v.width//8//mw; ts = 8*bpp; garde = 0
    for t in range(len(d)//ts):
        m, q = divmod(t, mw*mh); x0 = ((m % cols)*mw+q % mw)*8; y0 = ((m//cols)*mh+q//mw)*8; box = (x0, y0, x0+8, y0+8)
        if x0+8 > min(v.width, im.width) or y0+8 > min(v.height, im.height): continue
        if v.crop(box).tobytes() != im.crop(box).tobytes(): garde += 1; continue
        for k in range(64):
            b = d[t*ts+(k if bpp == 8 else k//2)]; px[x0+k % 8, y0+k//8] = b if bpp == 8 else (b >> 4 if k & 1 else b & 15)
    o = f'{O}/{f}'; os.makedirs(os.path.dirname(o), exist_ok=True); P.save(o, bits=8 if len(P.getpalette() or []) > 48 else bpp); n += 1   # palette complète conservée
    if garde: fusion.append(f'{f} ({garde} tuiles du moteur gardées)')
    z = tempfile.mktemp(suffix=f'.{bpp}bpp'); q = subprocess.run([V+'/tools/gbagfx/gbagfx', o, z]+a, capture_output=True, text=True); y = open(z, 'rb').read() if os.path.exists(z) else b''; k = min(len(y), len(d))
    if q.returncode or (not garde and y[:k] != d[:k]): rate.append(f'{f} : {sum(i != j for i, j in zip(y, d))} octets différents {q.stderr.strip()}')
for k, r in sorted(R.items()):
    f, ext = k.split('|')
    if f.endswith('.pal') or 'gbapal' in ext or f in IGN or 'latfont' in ext or 'dodrio' in f or 'pokemon_jump' in f or 'intro/scene' in f: continue
    d = lz(rom, r['fr'])[0] if r['lz'] else rom[r['fr']:r['fr']+r['n']]
    if f in GROUPES:
        o = 0
        for g in GROUPES[f]: w, h = Image.open(f'{V}/{g}').size; poser(g, d[o:o+w*h//2]); o += w*h//2
        continue
    if not os.path.exists(f'{E}/{f}'): rate.append(f+' absente du moteur'); continue
    if f.endswith('.png'): poser(f, d, 8 if '.8bpp' in ext else 4, r['opt'])
    elif not filecmp.cmp(f'{E}/{f}', f'{V}/{f}', False): rate.append(f+' modifiée par le moteur')
    else: o = f'{O}/{f}'; os.makedirs(os.path.dirname(o), exist_ok=True); open(o, 'wb').write(d); n += 1
# icônes de types ajoutées après 2005, composées avec les lettres des icônes françaises
def compose(dest, lettres, base):
    P = Image.open(f'{E}/graphics/types/{base}.png').copy(); fond = Image.open(f'{E}/graphics/types/{base}.png').load(); px = P.load()
    ref = Image.open(f'{O}/graphics/types/fire.png').load(); teinte = {}
    # colonne vide de référence : le fond de l'icône
    for y in range(16):
        for x in range(1, 31): px[x, y] = fond[1, y] if 1 <= y <= 13 else px[x, y]
    x = (32-sum(w+1 for _, _, w in lettres)+1)//2
    for src, x0, w in lettres:
        s = Image.open(f'{O}/graphics/types/{src}.png').load()
        for yy in range(3, 13):
            for xx in range(w+1):
                c = s[x0+xx, yy]
                if c != s[1, yy]: px[x+xx, yy] = c
        x += w+1
    P.save(f'{O}/graphics/types/{dest}.png', bits=4)
print(n, 'images françaises prêtes'); print('fusionnées :', *fusion, sep='\n   '); print('à revoir :', *rate, sep='\n   ')
# --- icônes des types apparus après 2005 : lettres reprises des icônes françaises ci-dessus
F, EE = ('fire', 7, 5), ('fire', 13, 5); S_, T_, E_, L_, A_ = ('bug', 10, 4), ('grass', 20, 5), ('grass', 26, 4), ('grass', 6, 3), ('grass', 10, 4)
def compose(chemin, lettres, boite=(0, 0, 32, 16), y0=4, src='graphics/types/{}.png', sy=4, h=8):
    s = f'{O}/{chemin}'; P = Image.open(s if os.path.exists(s) else f'{E}/{chemin}'); P = P.copy(); px = P.load(); bx, by = boite[0], boite[1]
    for y in range(by+y0, by+y0+h):
        fond = px[bx+1, y]
        for x in range(bx+1, bx+31): px[x, y] = fond
    x = bx+(32-sum(w+1 for _, _, w in lettres)+1)//2
    for t, x0, w in lettres:
        q = Image.open(f'{O}/'+src.format(t)).load()
        for yy in range(h):
            for xx in range(w+1):
                c = q[x0+xx, sy+yy]
                if c in (14, 15): px[x+xx, by+y0+yy] = c
        x += w+1
    os.makedirs(os.path.dirname(s), exist_ok=True); P.save(s, bits=8 if len(P.getpalette()) > 48 else 4)
compose('graphics/types/fairy.png', [F, EE, EE]); compose('graphics/types/stellar.png', [S_, T_, E_, L_, L_, A_])
compose('graphics/interface/menu_info.png', [F, EE, EE], (32, 0, 64, 12), 2)
print('icônes composées : fairy, stellar, menu_info (Fée)')
# --- polices : glyphes propres à la version française (« N. », guillemets, abréviations…)
import glob as _g
for k, r in R.items():
    f, ext = k.split('|')
    if 'latfont' not in ext: continue
    us = open(_g.glob(f'{V}/build/assets/{f}*latfont')[0], 'rb').read(); fr = rom[r['fr']:r['fr']+len(us)]
    ch = [i for i in range(len(us)//64) if us[i*64:i*64+64] != fr[i*64:i*64+64]]
    t = tempfile.mktemp(suffix='.latfont'); open(t, 'wb').write(fr); z = tempfile.mktemp(suffix='.png')
    q = subprocess.run([V+'/tools/gbagfx/gbagfx', t, z], capture_output=True, text=True)
    if q.returncode: rate.append(f+' '+q.stderr); print(q.stderr); continue
    a = Image.open(z); b = Image.open(f'{E}/{f}'); v = Image.open(f'{V}/{f}'); P = b.copy(); fait = []
    for i in ch:
        x, y = i % 16*16, i//16*16; box = (x, y, x+16, y+16)
        if b.size[1] < y+16 or b.crop(box).tobytes() != v.crop(box).tobytes(): continue
        P.paste(a.crop(box), box); fait.append(i)
    o = f'{O}/{f}'; os.makedirs(os.path.dirname(o), exist_ok=True); P.save(o, **({'bits': 2} if P.mode == 'P' else {})); n += 1
    print(f, a.mode, b.mode, b.size, 'glyphes repris', fait, 'gardés du moteur', [i for i in ch if i not in fait])
for dest, src in (('latin_narrower', 'latin_narrow'), ('latin_small_narrower', 'latin_small_narrow'), ('latin_short_narrow', 'latin_narrow'), ('latin_short_narrower', 'latin_narrow')):
    f = f'graphics/fonts/{dest}.png'; b = Image.open(f'{E}/{f}'); P = b.copy(); a = Image.open(f'{O}/graphics/fonts/{src}.png')
    for i in (52, 87, 88, 89, 100, 177, 178, 261, 262, 263, 264): box = (i % 16*16, i//16*16, i % 16*16+16, i//16*16+16); P.paste(a.crop(box), box)
    P.save(f'{O}/{f}', bits=2); print(f, 'glyphes français repris de', src, a.getpalette()[:12] == b.getpalette()[:12])
