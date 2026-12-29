"""Réécrit en français les petits boutons de combat du moteur (lettres 3×5 dessinées ici)."""
import sys; from collections import Counter; from PIL import Image
G = sys.argv[1]; D = G+'/work/genesis/graphics/battle_interface/'
L = {'A': '.#. #.# ### #.# #.#', 'B': '##. #.# ##. #.# ##.', 'C': '.## #.. #.. #.. .##', 'E': '### #.. ##. #.. ###', 'F': '### #.. ##. #.. #..', 'I': '# # # # #', 'M': '#...# ##.## #.#.# #...# #...#',
     'N': '#..# ##.# #.## #..# #..#', 'O': '.#. #.# #.# #.# .#.', 'Q': '.##. #..# #..# #.#. .#.#', 'S': '.## #.. .#. ..# ##.', 'T': '### .#. .#. .#. .#.', 'U': '#.# #.# #.# #.# ###', '.': '. . . . #'}
def mot(px, t, y, c, largeur=29):
    acc = {'É': 'E'}; gl = [L[acc.get(k, k)].split() for k in t]; w = sum(len(g[0])+1 for g in gl)-1; x = 1+(largeur-w)//2
    for k, g in zip(t, gl):
        for j, r in enumerate(g):
            for i, v in enumerate(r):
                if v == '#': px[x+i, y+j] = c
        if k in acc: px[x+1, y-2] = c
        x += len(g[0])+1
for nom, a, b in (('battle_status_window', 'ÉTAT', 'COMBAT'), ('move_info_window', 'INFOS', 'ATTAQ.')):
    for s in 'lr':
        p = f'{D}{nom}_{s}.png'; im = Image.open(p); px = im.load(); pal = im.getpalette(); clair = lambda k: sum(pal[3*k:3*k+3])
        deux = [k for k, _ in Counter(px[x, y] for y in range(12, 24) for x in range(4, 27)).most_common(2)]; fond, encre = sorted(deux, key=clair, reverse=True)
        for y in range(11, 25):
            for x in range(3, 28): px[x, y] = fond
        mot(px, a, 13, encre); mot(px, b, 20, encre); im.save(p, bits=4)
print('boutons refaits')
