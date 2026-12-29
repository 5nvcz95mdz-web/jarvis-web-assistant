"""Gen 3 text codec driven by the decompilation's charmap.txt."""
import re
class Codec:
    def __init__(self, path):
        self.single, self.multi, self.names = {}, {}, {}
        for ln in open(path, encoding='utf-8'):
            ln = re.sub(r"@.*$", '', ln) if "'@'" not in ln else ln
            m = re.match(r"\s*('(?:\\.|[^'])'|[A-Z0-9_]+)\s*=\s*((?:[0-9A-Fa-f]{2}\s*)+)", ln)
            if not m: continue
            k, v = m.group(1), bytes(int(x,16) for x in m.group(2).split())
            if k.startswith("'"):
                k = k[1:-1].encode().decode('unicode_escape') if k.startswith("'\\") else k[1:-1]
                if len(v)==1 and v[0] not in self.single: self.single[v[0]] = k
            else: self.multi.setdefault(v, k); self.names.setdefault(v, []).append(k)
        self.single[0xB4] = '’'
        self.keypad = {v[1]:k for v,k in self.multi.items() if len(v)==2 and v[0]==0xF8}
        self.special = {v[1]:k for v,k in self.multi.items() if len(v)==2 and v[0]==0xF9}
        self.ph = {v[1]:k for v,ks in self.names.items() for k in reversed(ks) if len(v)==2 and v[0]==0xFD and not k.startswith('B_')}
        self.bph = {v[1]:k for v,ks in self.names.items() for k in reversed(ks) if len(v)==2 and v[0]==0xFD and k.startswith('B_')}
        self.colors = {0:'TRANSPARENT',1:'WHITE',2:'DARK_GRAY',3:'LIGHT_GRAY',4:'RED',5:'LIGHT_RED',6:'GREEN',7:'LIGHT_GREEN',8:'BLUE',9:'LIGHT_BLUE',10:'DYNAMIC_COLOR_1',11:'DYNAMIC_COLOR_2',12:'DYNAMIC_COLOR_3',13:'DYNAMIC_COLOR_4',14:'DYNAMIC_COLOR_5',15:'DYNAMIC_COLOR_6'}
        self.ext = {1:('COLOR',1),2:('HIGHLIGHT',1),3:('SHADOW',1),4:('COLOR_HIGHLIGHT_SHADOW',3),5:('PALETTE',1),6:('FONT',1),7:('RESET_FONT',0),8:('PAUSE',1),9:('PAUSE_UNTIL_PRESS',0),0xA:('WAIT_SE',0),0xB:('PLAY_BGM',2),0xC:('ESCAPE',1),0xD:('SHIFT_RIGHT',1),0xE:('SHIFT_DOWN',1),0xF:('FILL_WINDOW',0),0x10:('PLAY_SE',2),0x11:('CLEAR',1),0x12:('SKIP_TO',1),0x13:('CLEAR_TO',1),0x14:('MIN_LETTER_SPACING',1),0x15:('JPN',0),0x16:('ENG',0),0x17:('PAUSE_MUSIC',0),0x18:('RESUME_MUSIC',0)}
        self.fonts = {0:'FONT_SMALL',1:'FONT_NORMAL',2:'FONT_SHORT',7:'FONT_NARROW',8:'FONT_SMALL_NARROW'}
        self.lig = {0x34:'{LV}',0x53:'{PK}',0x54:'{MN}',0x79:'{UP_ARROW}',0x7A:'{DOWN_ARROW}',0x7B:'{LEFT_ARROW}',0x7C:'{RIGHT_ARROW}',0x84:'{SUPER_E}',0xA0:'{SUPER_RE}',0x2C:'{SUPER_ER}',0x77:'{UNK_SPACER}',0xF7:'{DYNAMIC %d}'}
    def decode(self, d, o, battle=False, limit=2000):
        """returns (text, end offset past terminator, clean?)"""
        out=[]; i=o; ok=True
        while i < len(d) and i-o < limit:
            c=d[i]; i+=1
            if c==0xFF: return ''.join(out), i, ok
            if c==0xFE: out.append('\\n')
            elif c==0xFB: out.append('\\p')
            elif c==0xFA: out.append('\\l')
            elif c==0xFD:
                t=(self.bph if battle else self.ph).get(d[i]); 
                if t is None: ok=False; t='?FD%02X'%d[i]
                out.append('{%s}'%t); i+=1
            elif c==0xFC:
                k=d[i]; i+=1
                if k not in self.ext: ok=False; out.append('{?FC%02X}'%k); continue
                nm,n=self.ext[k]; a=d[i:i+n]; i+=n
                if nm=='FONT' and a[0] in self.fonts: out.append('{%s}'%self.fonts[a[0]])
                elif n==0: out.append('{%s}'%nm)
                elif nm in('COLOR','HIGHLIGHT','SHADOW'): out.append('{%s %s}'%(nm,self.colors.get(a[0],'0x%X'%a[0])))
                elif nm=='COLOR_HIGHLIGHT_SHADOW': out.append('{%s %s}'%(nm,' '.join(self.colors.get(x,'0x%X'%x) for x in a)))
                elif nm in('PLAY_BGM','PLAY_SE'): out.append('{%s 0x%04X}'%(nm,a[0]|a[1]<<8))
                else: out.append('{%s 0x%02X}'%(nm,a[0]))
            elif c==0xF8: out.append('{%s}'%self.keypad.get(d[i],'?F8%02X'%d[i])); i+=1
            elif c==0xF9: out.append('{%s}'%self.special.get(d[i],'?F9%02X'%d[i])); i+=1
            elif c==0xF7: out.append('{DYNAMIC 0x%02X}'%d[i]); i+=1
            elif c==0x55 and d[i:i+4]==bytes([0x56,0x57,0x58,0x59]): out.append('{POKEBLOCK}'); i+=4
            elif c==0x53 and d[i]==0x54: out.append('{PKMN}'); i+=1
            elif c in self.lig: out.append(self.lig[c])
            elif c in self.single: out.append(self.single[c])
            else: ok=False; out.append('{?%02X}'%c)
        return ''.join(out), i, False
