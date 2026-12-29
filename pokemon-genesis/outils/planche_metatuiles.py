"""Planche numérotée des métatuiles d'un tileset : python3 planche_metatuiles.py <G> <primaire> <secondaire|-> <sortie.png> [début fin] [--src build]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rendu_carte import Jeu
from PIL import Image, ImageDraw
G, pri, sec, sortie = sys.argv[1:5]; d, f = (int(sys.argv[5], 0), int(sys.argv[6], 0)) if len(sys.argv) > 6 and sys.argv[5][0].isdigit() else (0, 512)
j = Jeu(G+'/work/'+('build' if '--src' in sys.argv and sys.argv[sys.argv.index('--src')+1] == 'build' else 'genesis')); E = 2; C = 32; P = 16*E+2
n = f-d; im = Image.new('RGB', (C*P+34, (n+C-1)//C*(P+8)+4), (30, 30, 36)); t = ImageDraw.Draw(im)
for i in range(n):
    m = d+i; x = 34+i % C*P; y = 2+i//C*(P+8)
    if i % C == 0: t.text((2, y+20), f'{m:03X}', fill=(255, 230, 120))
    try: im.paste(j.meta(pri, 'gTileset_Petalburg' if sec == '-' else sec, m).resize((16*E, 16*E), Image.NEAREST), (x, y))
    except IndexError: pass # métatuile absente
    t.text((x, y+16*E-1), f'{m:X}', fill=(150, 150, 160))
im.save(sortie); print(im.size)
