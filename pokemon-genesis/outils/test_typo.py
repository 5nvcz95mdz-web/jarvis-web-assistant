import sys,json,re; sys.path.insert(0,sys.argv[1]+'/tools'); from typo_fr import *
G=sys.argv[1]; T=Typo(G)
CAS=[('savoir-faire de\\nDEVON est remarquable','savoir-faire de\\nDevon est remarquable'),('étant un expert en POKéMON\\nINSECTE, c’est','étant un expert en Pokémon\\nInsecte, c’est'),
('l’ARENE de\\nCLEMENTI-VILLE.','l’Arène de\\nClémenti-Ville.'),('arrivés!\\pA l’intérieur, tu','arrivés!\\pÀ l’intérieur, tu'),('POTION MAX','Potion Max'),('SALAMECHE utilise\\nLANCE-FLAMME!','Salamèche utilise\\nLance-Flammes!'),
('A… A l’aide!','A… À l’aide!'),('CANNE A PECHE','Canne à Pêche'),('le CENTRE POKéMON de\\nMEROUVILLE','le Centre Pokémon de\\nMérouville'),('Tu as 10 PV et 5 PP.','Tu as 10 PV et 5 PP.'),('BOURG-EN-VOL','Bourg-en-Vol'),('CT08 GONFLETTE','CT08 Gonflette'),
('MAITRE DE LA LIGUE','Maître de la Ligue'),('JE SUIS TRES FORT!','Je suis très fort!'),('{PLAYER} trouve\\nune POKé BALL!','{PLAYER} trouve\\nune Poké Ball!')]
ko=0
for a,b in CAS:
    r=T(a)
    if r!=b: ko+=1; print('ÉCART',repr(a),'->',repr(r),'attendu',repr(b))
print(len(CAS)-ko,'/',len(CAS),'cas corrects')
D=json.load(open(G+'/align/fr_dict.json')); import collections
c=collections.Counter()
for l,(u,f) in D['by_label'].items():
    for w in re.findall(r"(?<![A-Za-zÀ-ÿ\\{ _])[A-ZÀ-ÝŒ]{3,}(?![A-Za-zÀ-ÿ_])",re.sub(r'\{[^}]*\}','',T(f))): c[w]+=1
print('capitales restantes :',c.most_common(60))
