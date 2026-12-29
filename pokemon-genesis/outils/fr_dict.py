#!/usr/bin/env python3
"""Builds the English -> French text dictionary from the player's own ROM. Nothing here is redistributed:
the output lives in the build folder and is regenerated from the ROM."""
import sys, json, re, glob, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen3text import Codec
G, V = sys.argv[1], sys.argv[2]
C = Codec(V+'/charmap.txt')
us = open(G+'/align/us.gba','rb').read(); fr = open(G+'/rom/emeraude_fr.gba','rb').read()
S = json.load(open(G+'/align/fr_syms.json'))
A = {int(k,16): v for k,v in json.load(open(G+'/align/fr_syms_addr.json')).items()}
B = 0x08000000
# US symbol table (all labels, including those the pointer walk did not reach)
from elftools.elf.elffile import ELFFile
e = ELFFile(open(G+'/align/us_relocs.elf','rb')); addr = {}
for s in e.get_section_by_name('.symtab').iter_symbols():
    if B <= s['st_value'] < B+0x1000000 and s.name and s['st_info']['type'] not in ('STT_FUNC','STT_SECTION','STT_FILE'): addr.setdefault(s.name, s['st_value'])
labels = {}   # label -> file, in source order per file
for f in sorted(glob.glob(V+'/data/**/*.inc', recursive=True)+glob.glob(V+'/data/*.s')):
    lab = None
    for ln in open(f, encoding='utf-8'):
        m = re.match(r'^(\w+)::?', ln)
        if m: lab = m.group(1)
        elif re.match(r'\s*\.string', ln) and lab: labels.setdefault(lab, os.path.relpath(f,V)); lab = None
for f in sorted(glob.glob(V+'/src/**/*.[ch]', recursive=True)):
    for m in re.finditer(r'(\w+)\[[^\]=]*\]\s*(?:__attribute__\(\([^)]*\)\)\s*)?=\s*_\(', open(f, encoding='utf-8').read()): labels.setdefault(m.group(1), os.path.relpath(f,V))
# sequential fill: strings are laid out back to back, so an unreached string starts where its neighbour ends
order = sorted((addr[l], l) for l in labels if l in addr)
filled = 0
for rnd in range(2):
    for i,(a,l) in enumerate(order):
        if a in A or i==0: continue
        pa = order[i-1][0]
        if pa not in A: continue
        t,end,ok = C.decode(us, pa-B); 
        gap = a-B-end
        if not 0 <= gap <= 3: continue                       # not adjacent in the English ROM
        ft,fend,fok = C.decode(fr, A[pa]-B)
        if not fok: continue
        if l[0] in 'gs' and a % 4 == 0 and gap: fend = (fend+3)&~3   # C arrays are word aligned
        # the next anchored string must follow correctly when there is one
        t2,_,ok2 = C.decode(fr, fend)
        if ok2: A[a] = fend+B; filled += 1
by_label, by_us = {}, collections.defaultdict(collections.Counter); bad = []
for a,l in order:
    if a not in A: continue
    battle = labels[l] in ('src/battle_message.c',) or labels[l].startswith('data/battle_scripts')
    u,_,ok1 = C.decode(us, a-B, battle); t,_,ok2 = C.decode(fr, A[a]-B, battle)
    if not (ok1 and ok2): bad.append((l, u[:40], t[:60])); continue
    by_label[l] = [u, t]; by_us[u][t] += 1
# every other anchored address that decodes as text on both sides (strings inside structs and tables)
n = 0
for a,b in A.items():
    if not (0x081db67c <= a < 0x088fc03c): continue
    u,ue,ok1 = C.decode(us, a-B, False, 600)
    if not ok1 or not re.search(r'[A-Za-z]{2}', u) or u in by_us: continue
    t,_,ok2 = C.decode(fr, b-B, False, 900)
    if ok2 and t: by_us[u][t] += 1; n += 1
# fixed-width name tables
def table(sym, width, count=None, off=0, stride=None, key='names'):
    if sym not in S: print('no', sym); return
    a,b = S[sym][0]; stride = stride or width; out=[]
    i = 0
    while count is None or i < count:
        u,_,k1 = C.decode(us, a-B+off+i*stride, False, width+1); t,_,k2 = C.decode(fr, b-B+off+i*stride, False, width+1)
        out.append((u,t)); i += 1
    return out
V_ = V
def cnt(path, pat): return len(re.findall(pat, open(V+'/'+path, encoding='utf-8').read(), re.M))
tables = {
 'species': table('gSpeciesNames', 11, 412),
 'moves': table('gMoveNames', 13, 355),
 'abilities': table('gAbilityNames', 13, 78),
 'types': table('gTypeNames', 7, 18),
 'classes': table('gTrainerClassNames', 13, 66),
 'items': table('gItems', 14, 377, 0, 44),
 'trainers': table('gTrainers', 12, 855, 4, 40),
 'berries': table('gBerries', 7, 43, 0, 28),
}
for k,t in tables.items():
    if t: print(k, len(t), t[1:6], t[-1])
json.dump(tables, open(G+'/align/fr_tables.json','w'), ensure_ascii=False)
json.dump({'by_label': by_label, 'by_us': {u: c.most_common(1)[0][0] for u,c in by_us.items()}}, open(G+'/align/fr_dict.json','w'), ensure_ascii=False, indent=0)
print('labels with text', len(labels), 'recovered', len(by_label), 'filled by order', filled, 'undecodable', len(bad), 'extra table strings', n)
print('still missing', len([1 for a,l in order if a not in A]), collections.Counter(labels[l] for a,l in order if a not in A).most_common(10))
for b in bad[:10]: print(b)
