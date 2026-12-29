import sys,os,json,glob,collections,re
G=sys.argv[1]; sys.path.insert(0,G+'/tools'); from csrc import *
E=sys.argv[2]; D=json.load(open(G+'/align/fr_dict.json')); by={norm(k):v for k,v in D['by_us'].items()}; fl={}
for k,v in D['by_us'].items(): fl.setdefault(flat(k),v)
tot=collections.Counter(); hit=collections.Counter(); near=collections.Counter(); un=collections.defaultdict(list); chars=collections.Counter()
for f in sorted(glob.glob(E+'/src/**/*.[ch]',recursive=True)):
    s=open(f,encoding='utf-8').read(); r=os.path.relpath(f,E)
    for a,b,t,m,ctx in c_literals(s):
        if not re.search('[A-Za-z]{2}',re.sub(r'\{[^}]*\}','',t)): continue
        tot[r]+=1
        if norm(t) in by: hit[r]+=1
        elif flat(t) in fl: near[r]+=1
        else: un[r].append(t); chars[r]+=len(t)
print('total',sum(tot.values()),'exact',sum(hit.values()),'reflowed',sum(near.values()),'unmatched',sum(map(len,un.values())),'chars',sum(chars.values()))
for r in sorted(un,key=lambda r:-len(un[r]))[:75]: print(f'{r}: total {tot[r]} exact {hit[r]} reflowed {near[r]} unmatched {len(un[r])} ({chars[r]} ch)')
json.dump(un,open(G+'/align/unmatched_c.json','w'),ensure_ascii=False,indent=0)
