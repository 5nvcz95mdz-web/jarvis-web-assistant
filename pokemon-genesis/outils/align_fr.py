#!/usr/bin/env python3
"""Aligns the French Emerald ROM (BPEF) with a matching English build that has relocations.

The two games were compiled from the same code, so every pointer in the English build has a twin
in the French one. Starting from code (literal pools) we follow both sides in lock-step and learn
the French address of every English symbol. Output: JSON {symbol: fr_address} + quality report.
"""
import sys, json, bisect, struct, collections
import numpy as np
from elftools.elf.elffile import ELFFile

elf_path, us_path, fr_path, out = sys.argv[1:5]
US = np.frombuffer(open(us_path,'rb').read(), dtype=np.uint8)
FR = np.frombuffer(open(fr_path,'rb').read(), dtype=np.uint8)
usb, frb = US.tobytes(), FR.tobytes()
BASE = 0x08000000
e = ELFFile(open(elf_path,'rb'))
abs32, thm = set(), set()
secs = []
for s in e.iter_sections():
    a = s['sh_addr']
    if BASE <= a < BASE+0x1000000 and s['sh_size']: secs.append((a, a+s['sh_size'], s.name))
    if s['sh_type']=='SHT_REL':
        tgt = e.get_section(s['sh_info'])
        if not (BASE <= tgt['sh_addr'] < BASE+0x1000000): continue
        d = np.frombuffer(s.data(), dtype='<u4').reshape(-1,2)
        ty = d[:,1] & 0xFF
        abs32.update((d[ty==2,0]-BASE).tolist())
        thm.update((d[(ty==10)|(ty==30)|(ty==1)|(ty==28)|(ty==29),0]-BASE).tolist())
print('relocations: abs32', len(abs32), 'calls', len(thm))
syms = collections.defaultdict(list); funcs = []
for s in e.get_section_by_name('.symtab').iter_symbols():
    v = s['st_value']; t = s['st_info']['type']
    if not (BASE <= v < BASE+0x1000000) or not s.name or s.name.startswith('$') or s.name.startswith('.L') : continue
    if t in ('STT_SECTION','STT_FILE'): continue
    a = (v & ~1) - BASE if t=='STT_FUNC' else v-BASE
    syms[a].append(s.name)
    if t=='STT_FUNC': funcs.append((a, s['st_size'], s.name))
bounds = sorted(set(syms) | {a-BASE for a,_,_ in secs} | {b-BASE for _,b,_ in secs})
masked = np.zeros(len(US), dtype=bool)
for l in abs32: masked[l:l+4] = True
for l in thm: masked[l:l+4] = True
def sec_of(a):
    for s,b,n in secs:
        if s <= a+BASE < b: return n
# ---- 1. function alignment -------------------------------------------------
funcs = sorted(set((a,sz) for a,sz,_ in funcs if sz >= 4))
delta = 0; f_ok = {}; changed = []
def ratio(a, sz, b):
    if b < 0 or b+sz > len(FR): return 0.
    m = ~masked[a:a+sz]
    n = m.sum()
    return 1.0 if n == 0 else float((US[a:a+sz][m] == FR[b:b+sz][m]).sum())/n
for a, sz in funcs:
    r = ratio(a, sz, a+delta)
    if r < 0.98:
        n = min(sz, 256); m = ~masked[a:a+n]; idx = np.flatnonzero(m)
        best = (r, delta)
        if len(idx) >= 8:
            for d in range(delta-0x800, delta+0x800, 2):
                b = a+d
                if b < 0 or b+n > len(FR): continue
                q = float((US[a+idx] == FR[b+idx]).mean())
                if q > best[0] + 1e-9: best = (q, d)
        q, d = best
        if q > 0.9: delta = d; r = ratio(a, sz, a+delta)
    f_ok[a] = (a+delta, r, sz)
    if r < 0.98: changed.append((a, sz, r))
good = sum(1 for v in f_ok.values() if v[1] >= 0.98)
print(f'functions: {len(funcs)}  identical-after-masking {good}  modified in FR {len(changed)}  final code delta {delta:#x}')
# ---- 2. seeds from literal pools -------------------------------------------
fr_of = {}; votes = collections.defaultdict(collections.Counter)
al = sorted(abs32)
def u32(b, o): return struct.unpack_from('<I', b, o)[0]
def isptr(v): return BASE <= v < BASE+0x1000000
for a,(b,r,sz) in f_ok.items():
    if r < 0.9: continue
    for l in al[bisect.bisect_left(al,a):bisect.bisect_left(al,a+sz)]:
        p, q = u32(usb,l), u32(frb,b+(l-a))
        if isptr(p) and isptr(q): votes[p-BASE][q-BASE] += 1 if r > 0.98 else 0.2
queue = collections.deque()
def anchor(a, b, why):
    if a in fr_of: return
    fr_of[a] = b; queue.append(a)
for a,c in votes.items():
    if sec_of(a) in ('.text',): a &= ~1
    anchor(a, c.most_common(1)[0][0], 'code')
print('seeds from code', len(fr_of))
# ---- 3. breadth-first parallel walk ----------------------------------------
textlike = lambda n: True
conf = collections.Counter()
def end_of(a): 
    i = bisect.bisect_right(bounds, a); return bounds[i] if i < len(bounds) else len(US)
seen_conf = []
while queue:
    a = queue.popleft(); b = fr_of[a]; z = end_of(a)
    if sec_of(a) in ('.text','lib_text','multiboot_data'): continue
    rl = al[bisect.bisect_left(al,a):bisect.bisect_left(al,z)]
    if not rl: continue
    # check the block is structurally the same before trusting its pointers
    n = z-a
    m = ~masked[a:z]
    same = (US[a:z][m] == FR[b:b+n][m]).mean() if m.any() and b+n <= len(FR) else 1.0
    if same < 0.55:
        # tables with inline text differ a lot, but every pointer slot still holds a pointer
        okp = sum(isptr(u32(frb,b+(l-a))) or u32(frb,b+(l-a))==0 for l in rl if b+(l-a)+4 <= len(frb))
        if len(rl) < 4 or okp < 0.98*len(rl): conf['rejected'] += 1; seen_conf.append((a,same)); continue
        conf['tables'] += 1
    for l in rl:
        p, q = u32(usb,l), u32(frb,b+(l-a))
        if isptr(p) and isptr(q):
            if p-BASE in fr_of and fr_of[p-BASE] != q-BASE: conf['disagree'] += 1
            anchor(p-BASE, q-BASE, 'data')
        elif isptr(p) != isptr(q): conf['nonptr'] += 1
    # fall through into the next label when this block did not change size
    if same > 0.9 and z < len(US) and sec_of(z)==sec_of(a) and z not in fr_of:
        z2 = end_of(z); k = min(z2-z, 24); mm = ~masked[z:z+k]
        if k >= 2 and mm.any() and (US[z:z+k][mm]==FR[b+n:b+n+k][mm]).mean() > 0.95: anchor(z, b+n, 'fall')
print('anchors', len(fr_of), dict(conf))
res = {}
for a,b in fr_of.items():
    for n in syms.get(a, []): res.setdefault(n, []).append([a+BASE, b+BASE])
json.dump(res, open(out,'w'))
json.dump({'%x'%(a+BASE): b+BASE for a,b in fr_of.items()}, open(out.replace('.json','_addr.json'),'w'))
print('symbols located in the French ROM:', len(res), 'of', len(set(n for v in syms.values() for n in v)))
print('modified functions (sample):', [(syms[a][0], sz, round(r,2)) for a,sz,r in changed[:40]])
print('rejected blocks (sample):', [(syms.get(a,['?'])[0], round(float(s),2)) for a,s in seen_conf[:30]])
