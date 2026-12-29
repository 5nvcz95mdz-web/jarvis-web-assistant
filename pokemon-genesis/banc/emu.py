"""Python driver for the headless GBA runner. Every check in this project goes through the real game."""
import subprocess, os, struct, tempfile, re
from PIL import Image
KEYS = dict(A=1,B=2,SELECT=4,START=8,RIGHT=16,LEFT=32,UP=64,DOWN=128,R=256,L=512)
HERE = os.path.dirname(os.path.abspath(__file__))
def mask(keys):
    if not keys: return 0
    if isinstance(keys, int): return keys
    return sum(KEYS[k] for k in re.split(r'[+ ]', keys))
class Emu:
    def __init__(self, rom, elf=None, log=None, rtc=None):
        self.log = log or tempfile.mktemp(suffix='.log')
        self.p = subprocess.Popen([os.path.join(HERE,'runner'), self.log], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
        r = self.cmd('load '+rom); assert r=='OK', r
        if rtc: self.cmd(f'rtc {rtc}')
        self.sym = {}
        if elf: self.load_syms(elf)
    def load_syms(self, elf):
        c = elf+'.syms'
        if not os.path.exists(c) or os.path.getmtime(c) < os.path.getmtime(elf):
            open(c,'w').write(subprocess.run(['arm-none-eabi-nm','-S',elf],capture_output=True,text=True).stdout)
        for ln in open(c):
            q = ln.split()
            if len(q)==4: self.sym[q[3]] = (int(q[0],16), int(q[1],16))
            elif len(q)==3: self.sym.setdefault(q[2], (int(q[0],16), 0))
    def cmd(self, s):
        self.p.stdin.write(s+'\n'); self.p.stdin.flush()
        r = self.p.stdout.readline()
        if r=='' : raise RuntimeError('runner died on: '+s)
        return r.strip()
    def addr(self, a): return self.sym[a][0] if isinstance(a,str) else a
    def run(self, n=1, keys=None): return self.cmd(f'run {n} {mask(keys):x}')
    def tap(self, keys, hold=4, wait=12, times=1):
        for _ in range(times): self.run(hold, keys); self.run(wait)
    def r8(self,a): return int(self.cmd(f'r8 {self.addr(a)}'))
    def r16(self,a): return int(self.cmd(f'r16 {self.addr(a)}'))
    def r32(self,a): return int(self.cmd(f'r32 {self.addr(a)}'))
    def rb(self,a,n): return bytes.fromhex(self.cmd(f'rb {self.addr(a)} {n}'))
    def w8(self,a,v): return self.cmd(f'w8 {self.addr(a)} {v}')
    def w16(self,a,v): return self.cmd(f'w16 {self.addr(a)} {v}')
    def w32(self,a,v): return self.cmd(f'w32 {self.addr(a)} {v}')
    def wb(self,a,b): return self.cmd(f'wb {self.addr(a)} {b.hex()}')
    def save_state(self,p): r=self.cmd('ss '+p); assert r=='OK', r
    def load_state(self,p): r=self.cmd('ls '+p); assert r=='OK', r
    def rtc(self,t): self.cmd(f'rtc {int(t)}')
    def img(self):
        t = tempfile.mktemp(suffix='.ppm'); self.cmd('shot '+t); im = Image.open(t).convert('RGB'); im.load(); os.unlink(t); return im
    def shot(self, path, scale=1):
        im = self.img(); im.resize((im.width*scale, im.height*scale), Image.NEAREST).save(path); return path
    def faults(self): return int(self.cmd('faults'))
    def nom(self, a):
        """nom de la fonction qui contient l'adresse a"""
        import bisect
        if not hasattr(self, '_tri'): self._tri = sorted((v[0] & ~1, k) for k, v in self.sym.items() if 0x03000000 <= v[0] < 0x0A000000)
        i = bisect.bisect_right(self._tri, ((a & ~1), '~'))-1; return f'{self._tri[i][1]}+{(a & ~1)-self._tri[i][0]:#x}' if i >= 0 else hex(a)
    def fautes(self, n=3):
        """premières fautes du journal, avec les fonctions en cause"""
        r = []
        for l in open(self.log, errors='replace'):
            m = re.search(r'(.*) pc=(\w+) lr=(\w+) r0=(\w+) r1=(\w+) pile:(.*)', l)
            if m: r.append(m.group(1)+' | '+self.nom(int(m.group(2),16))+' < '+self.nom(int(m.group(3),16))+' | pile '+' < '.join(self.nom(int(x,16)) for x in m.group(6).split()[:14]))
            if len(r) >= n: break
        return r
    def close(self):
        try: self.cmd('quit')
        except Exception: pass
        self.p.wait(timeout=5)
def sheet(ims, path, cols=4, scale=2, pad=4, labels=None):
    from PIL import ImageDraw
    w,h = ims[0].size; rows=(len(ims)+cols-1)//cols; lh = 12 if labels else 0
    S = Image.new('RGB',(cols*(w*scale+pad)+pad, rows*(h*scale+pad+lh)+pad),(30,30,36)); d=ImageDraw.Draw(S)
    for i,im in enumerate(ims):
        x=pad+(i%cols)*(w*scale+pad); y=pad+(i//cols)*(h*scale+pad+lh)
        S.paste(im.resize((w*scale,h*scale),Image.NEAREST),(x,y+lh))
        if labels: d.text((x,y),labels[i],fill=(255,230,120))
    S.save(path); return path
