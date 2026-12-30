"""Noms logés dans des structures (Zone de Combat, concours, décorations, échanges) : même décalage dans la ROM française."""
import json, sys, re, bisect, subprocess, os
G = sys.argv[1]; sys.path.insert(0, G+'/tools'); from gen3text import Codec
from csrc import norm
C = Codec(os.environ.get('PRET', '/home/user/pret')+'/pokeemerald/charmap.txt'); US = open(G+'/align/us.gba', 'rb').read(); FR = open(G+'/rom/emeraude_fr.gba', 'rb').read()
A = {int(k, 16): v for k, v in json.load(open(G+'/align/fr_syms_addr.json')).items()}
S = []
for l in subprocess.run(['arm-none-eabi-nm', '-S', G+'/align/us_relocs.elf'], capture_output=True, text=True).stdout.split('\n'):
    q = l.split()
    if len(q) == 4 and q[0].startswith(('08', '09')): S.append((int(q[0], 16), int(q[1], 16), q[3]))
S.sort(); st = [s[0] for s in S]
enc = {}
for ln in open(os.environ.get('PRET', '/home/user/pret')+'/pokeemerald/charmap.txt', encoding='utf-8'):
    m = re.match(r"^'(\\?.)'\s*=\s*([0-9A-F]{2})\s*(?:@.*)?$", ln.strip())
    if m: enc.setdefault(m.group(1).lstrip('\\') if len(m.group(1)) > 1 else m.group(1), int(m.group(2), 16))
def code(s):
    s = s.replace("'", '’'); return bytes(enc[c] for c in s) if all(c in enc for c in s) else None
M = json.load(open(G+'/align/manque.json')); out = {}; src = {}
for f in ['src/data/battle_frontier/battle_frontier_trainers.h', 'src/data/battle_frontier/battle_tent.h', 'src/data/battle_frontier/apprentice.h', 'src/data/battle_frontier/trainer_hill.h', 'src/data/contest_opponents.h', 'src/data/decoration/header.h', 'src/data/trade.h', 'src/berry.c', 'src/battle_controller_oak_old_man.c', 'src/data/union_room.h']:
    for us in dict.fromkeys(M.get(f, [])):
        for v in dict.fromkeys((us, us.upper(), us.replace('Poké', 'POKé'))):
            b = code(v)
            if not b or len(v) < 2: continue
            i = -1
            while True:
                i = US.find(b+b'\xff', i+1)
                if i < 0: break
                a = 0x8000000+i; k = bisect.bisect_right(st, a)-1
                if k < 0 or a >= S[k][0]+max(S[k][1], 1) or a % 4 and S[k][2].startswith('sText'): continue
                n = S[k][2]
                if not re.search(r'Trainers|Apprentice|ContestOpponents|Decorations|IngameTrades|gBerries|Floor|Hill|ChallengeData|DataTag', n): continue
                if S[k][0] not in A: continue
                o = A[S[k][0]]+a-S[k][0]-0x8000000; t, e, ok = C.decode(FR, o, limit=24)
                if ok and t.strip('$'):
                    out.setdefault(f, {}).setdefault(us, t.rstrip('$')); src[n] = src.get(n, 0)+1
print({f: (len(v), len(set(M[f]))) for f, v in out.items()}, src)
for f in out: print(f, list(out[f].items())[:9])
json.dump(out, open(G+'/align/noms_tables.json', 'w'), ensure_ascii=False, indent=0)
