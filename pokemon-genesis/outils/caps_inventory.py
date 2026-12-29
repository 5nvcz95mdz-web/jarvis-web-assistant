import json,re,collections,sys,unicodedata
G=sys.argv[1]
D=json.load(open(G+'/align/fr_dict.json')); T=json.load(open(G+'/align/fr_tables.json')); P=G+'/pokeapi/'
def strip(s): return ''.join(c for c in unicodedata.normalize('NFD',s.replace('œ','oe').replace('Œ','OE').replace('’',"'")) if unicodedata.category(c)!='Mn')
known=set()
for f in ('species','moves','abilities','items'):
    d=json.load(open(P+f+'.json'))['data']; d=d[list(d)[0]]
    for r in d:
        for x in r['fr']: known.add(strip(x['name']).upper())
for t in T['trainers']: known.add(strip(t[1]).upper())
c=collections.Counter(); ex={}
txt=[v[1] for v in D['by_label'].values()]
for t in txt:
    u=re.sub(r'\{[^}]*\}','\x00',t); u=re.sub(r'\\[nlp]',' ',u).replace('POKéMON','Pokémon').replace('POKéDEX','Pokédex').replace('POKé','Poké')
    for m in re.finditer(r"(?<![A-Za-zÀ-ÿ])[A-ZÀ-ÝŒ]{2,}(?:[-’'][A-ZÀ-ÝŒ]{1,})*(?![a-zà-ÿ])",u):
        w=m.group(0); c[w]+=1; ex.setdefault(w,u[max(0,m.start()-28):m.end()+22])
rest={w:n for w,n in c.items() if strip(w) not in known}
print('unique caps tokens',len(c),'not directly a known name',len(rest))
json.dump(rest,open(G+'/align/caps_rest.json','w'),ensure_ascii=False)
print(' '.join(f'{w}:{n}' for w,n in sorted(rest.items(),key=lambda x:-x[1])))
