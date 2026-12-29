"""Écrit un atlas dans les sources du jeu : tuiles, palettes, métatuiles à trois couches, animations, portes, cartes."""
import os, json, struct, re
import numpy as np
from PIL import Image
from chantier import *
LIMITE_TUILES = 504     # les 8 dernières tuiles servent à l'animation des portes
def pal_jasc(p): return 'JASC-PAL\r\n0100\r\n16\r\n'+''.join('%d %d %d\r\n' % tuple(int(v) for v in c) for c in p)
def ecrire(f, d):
    """n'écrit que si le contenu change (compilation incrémentale)"""
    d = d if isinstance(d, bytes) else d.encode()
    if os.path.exists(f) and open(f, 'rb').read() == d: return False
    os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(d); return True
def en_4bpp(q): q = q.reshape(8, 8); return bytes(int(q[y, x]) | int(q[y, x+1]) << 4 for y in range(8) for x in range(0, 8, 2))
def symbole(nom): return 'Genesis_'+''.join(m.capitalize() for m in nom.split('_'))
def porte_images(m, x, y, genre):
    """les 3 images d'ouverture d'une porte (case x, y et celle du dessus) : 8 tuiles + palettes"""
    q = np.zeros((32, 16), np.uint8); pal = []
    for k, (ty, tx) in enumerate([(2*y-2, 2*x), (2*y-2, 2*x+1), (2*y-1, 2*x), (2*y-1, 2*x+1), (2*y, 2*x), (2*y, 2*x+1), (2*y+1, 2*x), (2*y+1, 2*x+1)]):
        bas, haut = m.F[ty, tx]; f = [b for b in bas if b[0] != 'G' and (b[2][0] > 0).all()]
        if not f: raise ValueError(f'porte ({x}, {y}) : la tuile {k} n’est pas un mur plein')
        q[k//2*8:k//2*8+8, k % 2*8:k % 2*8+8] = f[-1][2][0]; pal.append(f[-1][1])
    im = []
    for a in (2, 4, 5):
        s = q.copy(); h = 10
        if genre == 'coulissante': s[h:31, 8-a:8+a] = 1; s[h:h+2, 8-a:8+a] = 9
        else: s[h:31, 8-a:8+a] = 1; s[h:31, 8-a] = 9; s[h:31, 7+a] = 9
        im.append(s)
    return b''.join(en_4bpp(s[k//2*8:k//2*8+8, k % 2*8:k % 2*8+8]) for s in im for k in range(8)), (pal+pal[-4:])[:12]
def exporter(G, A, infos, palettes):
    """infos : nom de carte -> dict(dossier, layout, bordure, nouveau) ; nouveau = False : la carte existe déjà dans le jeu"""
    R = G+'/work/genesis'; D = R+'/data/tilesets/secondary/genesis'; h = []; ext = []; portes = []; vides = [[(0, 0, 0)]*16]*16; pals = list(vides); retouches = {}
    for i, p in enumerate(palettes): pals[6+i] = P.palette(p)
    for i, p in enumerate(pals): ecrire(f'{D}/palettes/{i:02}.pal', pal_jasc(p))
    h.append('// Fichier écrit par pokemon-genesis/outils/art/export.py : ne pas modifier à la main.\nstatic const u16 sPalettes_Genesis[][16] =\n{\n'+''.join(f'    INCGFX_U16("data/tilesets/secondary/genesis/palettes/{i:02}.pal", ".gbapal"),\n' for i in range(16))+'};\n')
    lj = R+'/data/layouts/layouts.json'; LJ = json.load(open(lj)); parid = {l['id']: l for l in LJ['layouts'] if 'id' in l}
    for c in A.cartes:
        S = symbole(c.nom); dos = f'data/tilesets/secondary/genesis_{c.nom}'; n = max(c.tuiles, default=0)+1; nm = max(c.metas, default=0)+1
        if n > LIMITE_TUILES or nm > 512: raise SystemExit(f'{c.nom} : {n} tuiles, {nm} métatuiles : trop pour le jeu')
        im = np.zeros((-(-n//16)*8, 128), np.uint8)
        for i, q in c.tuiles.items(): im[i//16*8:i//16*8+8, i % 16*8:i % 16*8+8] = q[0]
        p = Image.fromarray(im, 'P'); p.putpalette([v for k in range(16) for v in (k*17,)*3]); import io; b = io.BytesIO(); p.save(b, 'PNG', bits=4); ecrire(f'{R}/{dos}/tiles.png', b.getvalue())
        mt = np.zeros((nm, 8), '<u2'); ch = np.zeros((nm, 4), '<u2'); at = np.zeros(nm, '<u2'); mt[:, :4] = c.m.gm[8:12]
        for i, (t, mb) in c.metas.items(): mt[i] = t[:8]; ch[i] = t[8:]; at[i] = mb | (3 if any(t[8:]) else 1) << 12
        ecrire(f'{R}/{dos}/metatiles.bin', mt.tobytes()); ecrire(f'{R}/{dos}/couche_haute.bin', ch.tobytes()); ecrire(f'{R}/{dos}/metatile_attributes.bin', at.tobytes())
        pl = A.plages[c.nom]; tot = sum(b-a for a, b in pl); anim = 'NULL'
        if tot:
            ecrire(f'{R}/{dos}/animations.bin', b''.join(en_4bpp(c.tuiles[i][k % len(c.tuiles[i])]) for k in range(4) for a, b in pl for i in range(a, b)))
            o = 0; l = []
            for a, b in pl: l.append(f'    {{sAnimations_{S} + {o*16}, {tot*16}, {512+a}, {b-a}}},\n'); o += b-a
            h.append(f'static const u16 sAnimations_{S}[] = INCBIN_U16("{dos}/animations.bin");\nstatic const struct AnimationTuiles sPlages_{S}[] =\n{{\n'+''.join(l)+'    {}\n};\n'); anim = f'sPlages_{S}'
        h.append(f'static const u32 sTuiles_{S}[] = INCGFX_U32("{dos}/tiles.png", ".4bpp.fastSmol", "-num_tiles {n} -Wnum_tiles");\nstatic const u16 sMetatuiles_{S}[] = INCBIN_U16("{dos}/metatiles.bin");\nstatic const u16 sCoucheHaute_{S}[] = INCBIN_U16("{dos}/couche_haute.bin");\nstatic const u16 sAttributs_{S}[] = INCBIN_U16("{dos}/metatile_attributes.bin");\nconst struct Tileset gTileset_{S} =\n{{\n    .isCompressed = TRUE,\n    .isSecondary = TRUE,\n    .tiles = sTuiles_{S},\n    .palettes = sPalettes_Genesis,\n    .metatiles = sMetatuiles_{S},\n    .metatileAttributes = sAttributs_{S},\n    .callback = InitTilesetAnim_Genesis,\n    .coucheHaute = sCoucheHaute_{S},\n    .animations = {anim},\n}};\n')
        ext.append(f'extern const struct Tileset gTileset_{S};\n'); I = infos[c.nom]; z = c.m.blocs[c.y0:c.y1, c.x0:c.x1].astype('<u2')
        for x, y, genre in getattr(c.m, 'portes', []):
            if c.x0 <= x < c.x1 and c.y0 <= y < c.y1: d, pp = porte_images(c.m, x, y, genre); portes.append((S, int(z[y-c.y0, x-c.x0]) & 1023, genre, d, pp))
        l = parid.get(I['layout'])
        if I.get('origine'): # carte d'origine conservée : seules les cases changées sont notées, appliquées à la compilation
            l['secondary_tileset'] = f'gTileset_{S}'; o = np.frombuffer(open(R+'/'+l['blockdata_filepath'], 'rb').read(), '<u2').reshape(c.H, c.L); retouches[l['blockdata_filepath']] = [[int(x), int(y), int(z[y, x])] for y, x in zip(*np.nonzero(o != z))]
        else:
            dl = f'data/layouts/Genesis_{I["dossier"]}'; ecrire(f'{R}/{dl}/map.bin', z.tobytes()); bl, bh = (c.bord[3], c.bord[4]) if c.bord else (2, 2); bb = [int(c.bord[0].carte[y, x]) for y in range(c.bord[2], c.bord[2]+bh) for x in range(c.bord[1], c.bord[1]+bl)] if c.bord else I['bordure']; ecrire(f'{R}/{dl}/border.bin', np.array(bb, '<u2').tobytes())
            if l is None: l = {'id': I['layout'], 'name': I['dossier']+'_Layout'}; LJ['layouts'].append(l)
            l.update({'width': c.L, 'height': c.H, 'primary_tileset': c.m.prim, 'secondary_tileset': f'gTileset_{S}', 'border_filepath': dl+'/border.bin', 'blockdata_filepath': dl+'/map.bin', 'layout_version': 'emerald'}); c.bord and l.update({'border_width': bl, 'border_height': bh})
    ecrire(R+'/src/data/tilesets/genesis.h', '\n'.join(h)); ecrire(R+'/include/genesis_tilesets.h', '#ifndef GUARD_GENESIS_TILESETS_H\n#define GUARD_GENESIS_TILESETS_H\n\n// Fichier écrit par pokemon-genesis/outils/art/export.py.\n'+''.join(ext)+'\n#endif // GUARD_GENESIS_TILESETS_H\n')
    im = {}; t = ['// Portes des cartes de Genesis (fichier écrit par pokemon-genesis/outils/art/export.py).\n']; e = []
    for S, n, genre, d, pp in portes:
        if d not in im: im[d] = len(im); ecrire(f'{R}/graphics/door_anims/genesis_{im[d]}.bin', d); t.append(f'static const u8 sPorteGenesis{im[d]}[] = INCBIN_U8("graphics/door_anims/genesis_{im[d]}.bin");\n')
        pn = 'sPalettesPorteGenesis_'+'_'.join(map(str, pp)); ligne = f'static const u8 {pn}[] = {{{", ".join(map(str, pp))}}};\n'; ligne in t or t.append(ligne)
        x = f'    {{ .metatileNum = {n}, .tileset = &gTileset_{S}, .sound = {"DOOR_SOUND_SLIDING" if genre == "coulissante" else "DOOR_SOUND_NORMAL"}, .size = DOOR_SIZE_1x2, .tiles = sPorteGenesis{im[d]}, .palettes = {pn} }},'; x in e or e.append(x)
    ecrire(R+'/src/data/genesis_portes.h', ''.join(t)+'\n#define PORTES_GENESIS \\\n'+' \\\n'.join(e)+'\n'); ecrire(lj, json.dumps(LJ, indent=2, ensure_ascii=False)+'\n'); ecrire(R+'/data/layouts/genesis_retouches.json', json.dumps(retouches)+'\n')
    print('export :', len(A.cartes), 'cartes,', len(portes), 'portes,', {k.split('/')[2]: len(v) for k, v in retouches.items()}, 'cases retouchées')
