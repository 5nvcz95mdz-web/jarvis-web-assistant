"""Largeur en pixels d'un texte selon les polices du moteur, et retour à la ligne automatique."""
import re
class Largeur:
    def __init__(self, E):
        self.car = {}
        for ln in open(E+'/charmap.txt', encoding='utf-8'):
            m = re.match(r"^'(\\?.)'\s*=\s*([0-9A-F]{2})\s*(?:@.*)?$", ln.strip())
            if m: self.car.setdefault(m.group(1)[-1], int(m.group(2), 16))
        s = open(E+'/src/fonts.c').read()
        self.pol = {m.group(1): [int(x) for x in re.findall(r'\d+', m.group(2))] for m in re.finditer(r'gFont(\w+)LatinGlyphWidths\[\] = \{([^}]*)\}', s)}
    def __call__(self, t, police='Normal'):
        t = re.sub(r'\{[^}]*\}', '', t).replace("'", '’'); w = self.pol[police]
        return sum(w[self.car.get(c, 0)] for c in t)
    def coupe(self, t, maxi, lignes, police='Normal'):
        """liste de lignes, ou None si le texte ne tient pas"""
        L = ['']
        for m in t.split():
            e = (L[-1]+' '+m).strip()
            if self(e, police) <= maxi: L[-1] = e
            else: L.append(m)
        return L if len(L) <= lignes and all(self(x, police) <= maxi for x in L) else None
