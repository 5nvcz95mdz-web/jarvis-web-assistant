import os
import json,sys; sys.path.insert(0,sys.argv[1]); from gen3text import Codec
G=sys.argv[2]; C=Codec(os.environ.get('PRET', '/home/user/pret')+'/pokeemerald/charmap.txt')
us=open(G+'/align/us.gba','rb').read(); fr=open(G+'/rom/emeraude_fr.gba','rb').read()
S=json.load(open(G+'/align/fr_syms.json'))
for n in sys.argv[3:]:
    if n not in S: print(n,'—'); continue
    a,b=S[n][0]; print('##',n,hex(a),hex(b)); print('  US',C.decode(us,a-0x8000000)[0][:300]); print('  FR',C.decode(fr,b-0x8000000)[0][:300])
