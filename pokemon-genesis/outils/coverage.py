import json,sys,re,glob,os,collections
G=sys.argv[1]; V=os.environ.get('PRET', '/home/user/pret')+'/pokeemerald'; S=json.load(open(G+'/align/fr_syms.json'))
tot=collections.Counter(); hit=collections.Counter(); miss=collections.defaultdict(list)
for f in glob.glob(V+'/data/**/*.inc',recursive=True)+glob.glob(V+'/data/*.s'):
    lab=None; k='scripts' if '/maps/' in f else 'data'
    for ln in open(f,encoding='utf-8'):
        m=re.match(r'^(\w+)::?',ln)
        if m: lab=m.group(1); new=True
        elif re.match(r'\s*\.string',ln) and lab and new:
            tot[k]+=1; hit[k]+= lab in S; new=False
            if lab not in S: miss[k].append((os.path.relpath(f,V),lab))
for f in glob.glob(V+'/src/**/*.[ch]',recursive=True):
    t=open(f,encoding='utf-8').read()
    for m in re.finditer(r'(\w+)\[\w*\]\s*(?:__attribute__\(\([^)]*\)\)\s*)?=\s*_\(',t):
        tot['C']+=1; hit['C']+= m.group(1) in S
        if m.group(1) not in S: miss['C'].append((os.path.relpath(f,V),m.group(1)))
for k in tot: print(k,hit[k],'/',tot[k],'%.1f%%'%(100*hit[k]/tot[k]))
for k in miss:
    c=collections.Counter(f for f,_ in miss[k]); print(k,'missing by file',c.most_common(12)); print('   e.g.',[l for _,l in miss[k][:14]])
