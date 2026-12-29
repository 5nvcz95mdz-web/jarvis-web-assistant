"""Typographie moderne : « le CHAMPION D’ARENE » -> « le Champion d’Arène ».
Le script de 2005 écrit les noms en capitales sans accents ; on restaure accents et casse
à partir des noms officiels, d'un lexique français et d'une table manuelle pour les cas ambigus."""
import json, re, unicodedata
def sans(s): return ''.join(c for c in unicodedata.normalize('NFD', s.replace('œ','oe').replace('Œ','OE').replace("'", '’')) if unicodedata.category(c) != 'Mn')
GARDE = set('''PV PP PC CT CS SP TV GBA OK ID SS PKMN KO AI CO RC HP USA NCL ABCDEFG ABCDEFGHIJKLMNOPQRSTUVWXY ADN DEF ATQ SPE EXP VS ON OFF EV IV NIV AS VMC LCD CD SOS HM TM L R A B'''.split())
PETITS = {'DE':'de','DU':'du','DES':'des','LA':'la','LE':'le','LES':'les','ET':'et','AU':'au','AUX':'aux','EN':'en','SUR':'sur','SANS':'sans','PAR':'par','POUR':'pour','AVEC':'avec','UN':'un','UNE':'une','OU':'ou','SOUS':'sous','DANS':'dans'}
PHRASE = set('JE TU IL ELLE NOUS VOUS ILS ELLES EST SUIS ES SONT NE PAS QUE QUI QUOI ETAIT VEUX VAIS VAS VA PEUX FAUT TRES TROP BIEN CE CA ME TE SE MON TON SON MA TA SA MES TES SES NOTRE VOTRE LEUR'.split())
# accents et formes que le lexique ne peut pas deviner
MANUEL = {k.upper(): v for k, v in (x.split('=') for x in '''
arene=Arène|arenes=Arènes|maitre=Maître|maitres=Maîtres|boite=Boîte|boites=Boîtes|defense=Défense|velo=Vélo|velos=Vélos|secrete=Secrète|secretes=Secrètes|dome=Dôme|poupee=Poupée|poupees=Poupées|mecapoupee=Mécapoupée|mecapoupees=Mécapoupées
merouville=Mérouville|clementi-ville=Clémenti-Ville|clementi=Clémenti|nenucrique=Nénucrique|autequia=Autéquia|eternara=Éternara|rosyeres=Rosyères|bourg-en-vol=Bourg-en-Vol|chimnee=Chimnée|meteore=Météore|meteorite=Météorite|meteorites=Météorites|merazon=Mérazon|emeraude=Émeraude|ile=Île|iles=Îles|epave=Épave|celeste=Céleste|cachee=Cachée|cyclable=Cyclable|musee=Musée|beaute=Beauté|pieges=Pièges|piege=Piège|oeufs=Œufs|oeuf=Œuf|oeil=Œil|ecole=École|electrik=Électrik|psy=Psy|quete=Quête|pantheon=Panthéon|donnees=Données|triathlete=Triathlète|triathletes=Triathlètes|flute=Flûte|flutes=Flûtes|categorie=Catégorie|cle=Clé|cles=Clés|president=Président|telepherique=Téléphérique|tenebres=Ténèbres|evenements=Événements|evenement=Événement|event=Event|embarcadere=Embarcadère|capacite=Capacité|capacites=Capacités|mystere=Mystère|resume=Résumé|desert=Désert|marche=Marché|speciale=Spéciale|special=Spécial|entree=Entrée|tresors=Trésors|tresor=Trésor|ecaillecoeur=Écaillecœur|ecailleocean=Écailleocéan|flutebl anche=Flûteblanche|flutebl=Flûtebl|flutebl anc=Flûtebl
fluteblanche=Flûteblanche|flutenoire=Flûtenoire|presentateur=Présentateur|duree=Durée|specialiste=Spécialiste|stratege=Stratège|precision=Précision|ocean=Océan|epreuve=Épreuve|mega=Méga|eleveur=Éleveur|eleveuse=Éleveuse|pecheur=Pêcheur|pecheurs=Pêcheurs|peche=Pêche|defi=Défi|chaine=Chaîne|eteindre=Éteindre|echanges=Échanges|echange=Échange|echanger=Échanger|resultats=Résultats|serieux=Sérieux|deposer=Déposer|enreg=Enreg|regles=Règles|regle=Règle|deplacer=Déplacer|regional=Régional|region=Région|oceanographique=Océanographique|generateur=Générateur|debut=Début|gite=Gîte|recuperation=Récupération|proteines=Protéines|echantillon=Échantillon|qualite=Qualité|oceane=Océane|regenerateur=Régénérateur|naif=Naïf|freres=Frères|frere=Frère|proprete=Propreté|eleve=Élève|kinesiste=Kinésiste|lache=Lâche|cage-eclair=Cage-Éclair|poudreclaire=Poudreclaire|faineant=Fainéant|electrique=Électrique|etat=État|felicitations=Félicitations|plait=Plaît|interet=Intérêt|reussite=Réussite|hote=Hôte|hotesse=Hôtesse|enigma=Énigma|cramois’ile=Cramois’Île|ecran=Écran|strategie=Stratégie|etais=Étais|pres=Près|enorme=Énorme|numerique=Numérique|foret=Forêt|metamo=Métamo|etiquette=Étiquette|precis=Précis|decoration=Décoration|decorations=Décorations|details=Détails|hotel=Hôtel|reconnaitre=Reconnaître|utilite=Utilité|epoustouflante=Époustouflante|extreme=Extrême|inouie=Inouïe|etage=Étage|erosion=Érosion|soeur=Sœur|sœur=Sœur|legendaire=Légendaire|recompense=Récompense|preferer=Préférer|repondu=Répondu|reponds=Réponds|avance=Avancé|deception=Déception|parametre=Paramètre|difficulte=Difficulté|vecues=Vécues|enrubannes=Enrubannés|deco=Déco|barriere=Barrière|teleporter=Téléporter|ecailles=Écailles|ecaille=Écaille|pepites=Pépites|pepite=Pépite|eteignez=Éteignez|lumiere=Lumière|evoluer=Évoluer|encyclopedie=Encyclopédie|tete=Tête|fumee=Fumée|deguisement=Déguisement|schema=Schéma|decider=Décider|echec=Échec|demenager=Déménager|genie=Génie|legende=Légende|echapper=Échapper|defaite=Défaite|recu=Reçu|nullite=Nullité|debutons=Débutons|voila=Voilà|enchante=Enchanté|mere=Mère|pere=Père|grand-pere=Grand-père|grand-mere=Grand-mère|garcon=Garçon|bebe=Bébé|allie=Allié|etaient=Étaient|desagreable=Désagréable|plutot=Plutôt|succes=Succès|surement=Sûrement|pret=Prêt|reellement=Réellement|serieusement=Sérieusement|completement=Complètement|etre=Être|peut-etre=Peut-être|la-bas=Là-bas|etourdi=Étourdi|enerve=Énervé|impressionne=Impressionné|drole=Drôle|demoralise=Démoralisé|decu=Déçu|mecontent=Mécontent|degoute=Dégoûté|ecoeure=Écœuré|rassure=Rassuré|effraye=Effrayé|passionne=Passionné|motive=Motivé|decourage=Découragé|etonne=Étonné|adore=Adoré|desastre=Désastre|stresse=Stressé|humilie=Humilié|rejoui=Réjoui|negatif=Négatif|emerveille=Émerveillé|exces=Excès|approuve=Approuvé|facilite=Facilité|occupe=Occupé|etant=Étant|delicieux=Délicieux|doue=Doué|bebete=Bébête|inevitable=Inévitable|irresistible=Irrésistible|fatigue=Fatigué|habilete=Habileté|tiede=Tiède|ennuie=Ennuie|agreable=Agréable|cede=Cède|alle=Allé|reveille-toi=Réveille-toi|reveille=Réveillé|enerver=Énerver|depense=Dépense|ecouter=Écouter|ecoute=Écoute|entraine=Entraîne|connait=Connaît|provoque=Provoque|disparaitre=Disparaître|libere=Libéré|pretends=Prétends|exagere=Exagère|apparait=Apparaît|evanouis=Évanouis|evanoui=Évanoui|systeme=Système|controle=Contrôle|epicerie=Épicerie|television=Télévision|telephone=Téléphone|celebre=Célèbre|fete=Fête|etudier=Étudier|ordinateur=Ordinateur|recherche=Recherche|tete=Tête|sauvegarde=Sauvegarde|decoupage=Découpage|memoria=Mémoria|verite=Vérité|theatre=Théâtre|energie=Énergie|elite=Élite|equipe=Équipe|economie=Économie|general=Général|generation=Génération|reveil=Réveil|vedette=Vedette|reserve=Réserve|resistance=Résistance|preference=Préférence|exterieur=Extérieur|interieur=Intérieur|modele=Modèle|specimen=Spécimen|medaille=Médaille|medailles=Médailles|theorie=Théorie|repete=Répète|securite=Sécurité|liberte=Liberté|electronique=Électronique|bibliotheque=Bibliothèque|verdanturf=Vergazon|tachete=Tacheté|epuisette=Épuisette|epee=Épée|etoile=Étoile|etoiles=Étoiles|etrange=Étrange|a=À|robustesse=Robustesse|intelligence=Intelligence|surete=Sûreté|fidelite=Fidélité|electricite=Électricité|amelioration=Amélioration|degats=Dégâts|numero=Numéro|numeros=Numéros|cafe=Café|the=Thé|cote=Côte|cotes=Côtes|refuge=Refuge|poke=Poké|pokenav=PokéNav|pokebloc=Pokébloc|pokeblocs=Pokéblocs|pokenews=PokéNews|goutte=Goutte|tonton=Tonton|orbe=Orbe|passe=Passe|mode-g=mode G|mode-e=mode E|sg-fd=Sg-Fd|sang-froid=Sang-froid|eva=Éva|eve=Ève|ines=Inès|levy=Lévy|lea=Léa|theo=Théo|zoe=Zoé|chloe=Chloé|remi=Rémi|frederic=Frédéric|gerard=Gérard|rene=René|andre=André|helene=Hélène|valerie=Valérie|stephane=Stéphane|melanie=Mélanie|celine=Céline|francois=François|jerome=Jérôme|raphael=Raphaël|joel=Joël|noel=Noël|gael=Gaël|mickael=Mickaël|desire=Désiré|emilie=Émilie|emilien=Émilien|elodie=Élodie|eric=Éric|etienne=Étienne|elise=Élise|edouard=Édouard|edgar=Edgar|felix=Félix|leo=Léo|leon=Léon|gregoire=Grégoire|matheo=Mathéo|cecile=Cécile|agnes=Agnès|irene=Irène|therese=Thérèse|benedicte=Bénédicte|aurelie=Aurélie|aurelien=Aurélien|amelie=Amélie|clement=Clément|damien=Damien|sebastien=Sébastien|jeremy=Jérémy|jeremie=Jérémie|kevin=Kévin|regis=Régis|remy=Rémy|barnabe=Barnabé|dorothee=Dorothée|gwenaelle=Gwenaëlle|maelle=Maëlle|anais=Anaïs|loic=Loïc|benoit=Benoît
'''.replace('\n','|').strip('|').split('|') if '=' in x)}
class Typo:
    def __init__(self, G, lexique='/usr/share/dict/french'):
        self.noms = {}                                  # noms officiels sans accents -> forme moderne
        for f in ('items','abilities','moves','species'):   # l'espèce l'emporte en cas d'homonymie
            d = json.load(open(f'{G}/pokeapi/{f}.json'))['data']; d = d[list(d)[0]]
            for r in d:
                for x in r['fr']: self.noms[sans(x['name']).upper()] = x['name'].replace("'", '’')
        for k in ('FEU','EAU','PLANTE','GLACE','SOL','VOL','ROCHE','SPECTRE','DRAGON','ACIER','COMBAT','INSECTE','NORMAL','POISON'): self.noms.pop(k, None)
        cle = lambda x: re.sub('[^a-z0-9]', '', sans(x).lower())
        T = json.load(open(f'{G}/align/fr_tables.json')); self.actuel = {}
        ANG = {'faintattack':'feintattack','hijumpkick':'highjumpkick','smellingsalt':'smellingsalts','vicegrip':'visegrip'}
        for tab, f in (('items','items'),('abilities','abilities'),('moves','moves'),('species','species')):
            d = json.load(open(f'{G}/pokeapi/{f}.json'))['data']; d = d[list(d)[0]]
            en = {cle(r['en'][0]['name']): r['fr'][0]['name'].replace("'", '’') for r in d if r['en'] and r['fr']}
            for us, fr in T[tab]:
                k = cle(us); v = en.get(ANG.get(k, k))
                if v and fr and fr != us:
                    self.actuel[(tab, us)] = v
                    if sans(fr).upper() in {'TENEBRES','INTIMIDATION','ADAPTATION','FLEAU','PIEGE','DEGUISEMENT','LETTRE','GLUE'}: continue
                    if len(fr) > 3 and fr.isupper() or '’' in fr or ' ' in fr:
                        self.noms[sans(fr).upper()] = v
        self.multi = sorted((k for k in self.noms if ' ' in k or '’' in k or '-' in k), key=len, reverse=True)
        self.lex = {}
        for w in open(lexique, encoding='utf-8'):
            w = w.strip()
            if w: self.lex.setdefault(sans(w).upper(), []).append(w)
        self.cache = {}
        self.multi_re = re.compile(r'(?<![A-Za-zÀ-ÿ’-])(' + '|'.join(re.escape(k).replace(r'\ ', '[ \ue100\ue101]') for k in self.multi if len(k) > 3) + r')(?![A-Za-zÀ-ÿ’-])')
    def mot(self, w):
        if w in self.cache: return self.cache[w]
        k = sans(w)
        if w in GARDE: r = w
        elif k in MANUEL: r = MANUEL[k]
        elif k in self.noms and ' ' not in self.noms[k]: r = self.noms[k]
        elif '-' in w: r = '-'.join(p if p in GARDE else (self.mot(p) if i == 0 or p not in PETITS else PETITS[p]) for i, p in enumerate(w.split('-')))
        else:
            c = self.lex.get(k, [])
            low = [x for x in c if x.islower()] or c
            if any(sans(x) == x for x in low): x = k.lower()    # le mot existe sans accent
            elif low: x = low[0]
            else: x = w.lower()
            r = x[:1].upper() + x[1:]
        self.cache[w] = r; return r
    def __call__(self, t):
        t = t.replace('POKéMON','Pokémon').replace('POKéDEX','Pokédex').replace('POKéBLOCS','Pokéblocs').replace('POKéBLOC','Pokébloc').replace('POKéNAV','PokéNav').replace('POKéNEWS','PokéNews').replace('POKéFAN','Poké Fan').replace('POKé BALL','Poké Ball').replace('POKéMANIAC','PokéManiac').replace('POKé','Poké')
        jetons = []                                     # on protège les codes {…}
        def cache(m): jetons.append(m.group(0)); return chr(0xE200+len(jetons)-1)
        t = re.sub(r'\{[^}]*\}', cache, t)
        t = t.replace('\\n','\ue100').replace('\\l','\ue101').replace('\\p','\ue102')
        def nom(m):
            v = self.noms[re.sub('[\ue100\ue101]', ' ', m.group(1))]
            for i, c in enumerate(re.findall('[ \ue100\ue101]', m.group(1))):   # on conserve le saut de ligne d'origine
                if c != ' ':
                    sp = [x.start() for x in re.finditer(' ', v)]
                    if i < len(sp): v = v[:sp[i]] + c + v[sp[i]+1:]
            jetons.append(v); return chr(0xE200+len(jetons)-1)
        t = self.multi_re.sub(nom, t)
        # suites de mots en capitales
        W = r"(?:[A-ZÀ-ÝŒ]’)?[A-ZÀ-ÝŒ]{2,}(?:[-’][A-ZÀ-ÝŒ]+)*|(?<![A-Za-zÀ-ÿ])[ALDJCNSMTY]’(?=[A-ZÀ-ÝŒ]{2})|(?<![A-Za-zÀ-ÿ.])[AY](?= [A-ZÀ-ÝŒ]{2})"
        run = re.compile(rf"(?<![A-Za-zÀ-ÿ])({W})((?:(?:[ \ue100\ue101]|, | & )(?:{W}))*)(?![a-zà-ÿ])")
        def suite(m):
            s = m.group(0); mots = re.findall(W, s); cri = len(mots) >= 3 and any(x in PHRASE for x in mots)
            n = [0]
            def un(mm):
                w = mm.group(0); i = n[0]; n[0] += 1
                el = re.match(r'^([ALDJCNSMTY])’(.+)$', w)
                if el:
                    a = el.group(1); b = self.mot(el.group(2))
                    if cri: b = b.lower() if el.group(2) not in GARDE else b
                    return (a if i == 0 else a.lower()) + '’' + b
                if cri and i > 0 and w not in GARDE:
                    b = self.mot(w); return b.lower() if sans(w) not in self.noms else b
                if w in PETITS and i > 0: return PETITS[w]
                if w == 'A': return 'à' if i else 'À'
                if w in PETITS: return PETITS[w].capitalize()
                return self.mot(w)
            return re.sub(W, un, s)
        t = run.sub(suite, t)
        for i in range(len(jetons)-1, -1, -1): t = t.replace(chr(0xE200+i), jetons[i])
        t = re.sub('(^|[\ue102.!?…:“][ \ue100\ue101]?)A (?=[a-zà-ÿl])', lambda m: m.group(1)+'À ', t)
        t = t.replace('\ue100','\\n').replace('\ue101','\\l').replace('\ue102','\\p')
        t = re.sub(r'\bPV MAX\b','PV Max',t); t = re.sub(r'\bATQ\.? ?SPE\b\.?','Atq. Spé.',t); t = re.sub(r'\bDEF\.? ?SPE\b\.?','Déf. Spé.',t); t = re.sub(r'\bATQ\b\.?','Atq.',t); t = re.sub(r'\bDEF\b\.?','Déf.',t); t = re.sub(r"(?<![A-Za-z])A l’","À l’",t); t = re.sub(r"(\\[pnl]|… |[.!?] |^)A (?=[a-zà-ÿ]|l’)", lambda m: m.group(1)+'À ', t)
        return t
if __name__ == '__main__':
    import sys
    G = sys.argv[1]; T = Typo(G); D = json.load(open(G+'/align/fr_dict.json'))
    import random; random.seed(int(sys.argv[2]) if len(sys.argv) > 2 else 1)
    for l, (u, f) in random.sample([x for x in D['by_label'].items() if re.search('[A-Z]{3}', x[1][1])], 34): print(l, '\n   ', f[:230], '\n   ', T(f)[:230])
