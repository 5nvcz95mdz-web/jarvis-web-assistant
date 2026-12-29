import json,re,sys
G=sys.argv[1]
AL={'A':'B_ATK_NAME_WITH_PREFIX','A2':'B_ATK_NAME_WITH_PREFIX2','D':'B_DEF_NAME_WITH_PREFIX','D2':'B_DEF_NAME_WITH_PREFIX2','E':'B_EFF_NAME_WITH_PREFIX','E2':'B_EFF_NAME_WITH_PREFIX2','S':'B_SCR_NAME_WITH_PREFIX','S2':'B_SCR_NAME_WITH_PREFIX2','b1':'B_BUFF1','b2':'B_BUFF2','b3':'B_BUFF3','it':'B_LAST_ITEM','mv':'B_CURRENT_MOVE','sa':'B_SCR_ABILITY','aa':'B_ATK_ABILITY','da':'B_DEF_ABILITY','la':'B_LAST_ABILITY','at1':'B_ATK_TEAM1','at2':'B_ATK_TEAM2','dt1':'B_DEF_TEAM1','dt2':'B_DEF_TEAM2','et1':'B_EFF_TEAM1','et2':'B_EFF_TEAM2','o1':'B_LINK_OPPONENT1_NAME','o2':'B_LINK_OPPONENT2_NAME','t1':'B_TRAINER1_NAME_WITH_CLASS','t2':'B_TRAINER2_NAME_WITH_CLASS','om1':'B_OPPONENT_MON1_NAME','om2':'B_OPPONENT_MON2_NAME','pm1':'B_PLAYER_MON1_NAME','pm2':'B_PLAYER_MON2_NAME','pl':'B_PLAYER_NAME','lp':'B_LINK_PARTNER_NAME','lpm1':'B_LINK_PLAYER_MON1_NAME','lpm2':'B_LINK_PLAYER_MON2_NAME','lom1':'B_LINK_OPPONENT_MON1_NAME','lom2':'B_LINK_OPPONENT_MON2_NAME','dn':'B_DEF_NAME','atn':'B_ATK_TRAINER_NAME','atc':'B_ATK_TRAINER_NAME_WITH_CLASS','pc':'B_PARTNER_NAME_WITH_CLASS','spn':'B_SCR_PARTNER_NAME','apn':'B_ATK_PARTNER_NAME'}
us=json.load(open(G+'/align/unmatched_c.json'))['src/battle_message.c']; out={}; bad=0
base=lambda s: sorted(re.sub(r'_PREFIX2$','_PREFIX',re.sub(r'TEAM[12]','TEAM',x)) for x in re.findall(r'\{(B_\w+)\}',s))
for ln in open(G+'/l10n/messages_combat.fr.txt',encoding='utf-8'):
    i,t=ln.rstrip('\n').split('|',1); t=re.sub(r'<(\w+)>',lambda m:'{'+AL[m.group(1)]+'}',t); u=us[int(i)]
    if base(u)!=base(t): bad+=1; print('PLACEHOLDER MISMATCH',i,'\n  ',u,'\n  ',t)
    out[u]=t
print('translated',len(out),'of',len(set(us)),'missing',[u for u in us if u not in out][:5],'mismatches',bad)
json.dump(out,open(G+'/align/messages_combat.json','w'),ensure_ascii=False,indent=0)
