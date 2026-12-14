"""Construire la cartographie et vérifier ses renvois sur l'arbre Git de RS-05I."""
import csv,html,io,json,re,subprocess,zipfile
from pathlib import Path
from collections import Counter,defaultdict
here=Path(__file__).resolve().parent
root=here.parents[3]
source='5bbf04f17d0d2889691533cab76d7e218460b621'
github='https://github.com/yannick-fontan-1981/sra-playground/'
base=github+'blob/'+source+'/'
def git(*args):return subprocess.check_output(['git',*args],cwd=root)
def load(name):return (here/name).read_text(encoding='utf-8-sig')
def save(name,data):(here/name).write_text(data,encoding='utf8',newline='\n')
def table(name,fields,rows):
    with (here/name).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter=';',lineterminator='\n')
        w.writerow(fields);w.writerows(rows)
def lines(name):return [s.split('|') for s in load(name).splitlines() if s.strip()]
with zipfile.ZipFile(io.BytesIO(git('archive','--format=zip',source,'src','tests'))) as z:
    files={p:z.read(p).decode('utf8').splitlines() for p in z.namelist() if p.endswith('.ts')}
def location(s):
    name,pos=s.split(':')
    a,b=map(int,pos.split('-'))
    p=('src/logos-engine/'+name[1:]+'.ts' if name.startswith('@') else 'tests/'+name[1:]+'.test.ts' if name.startswith('!') else 'src/sic/'+name+'.ts')
    assert 1<=a<=b<=len(files[p]),(p,a,b,len(files[p]))
    return (p.split('/')[-1]+' · '+pos,base+p+'#L'+str(a)+'-L'+str(b))
# Search beyond the files used as examples. A match is a review lead only.
queries={
'P05':r'independentPredictionSupport|common.?premise|shared.?(evidence|premise|dependency|measurement)|independent.?(source|evidence|support)|evidence.?(graph|overlap|lineage)|provenance|corroborat',
'P10':r'counterfactual|satisfiesObligation|compensat|self.?(induced|created)|remove.?(both|pair)|joint.?(removal|omission)|ablat|redundant.?step|plan.?(simplif|minimi)|revers(e|ible).?plan',
'P20':r'equivalent.?(action|command|effect|transition)|same.?(effect|outcome|destination)|revisitedEffect|valueInformation|transient|information.?(value|gain)|redundant.?effect',
'P29':r'planRoleOccupancy|role-occupancy-experiment'
}
hits=[]
for p,src in sorted(files.items()):
    if not p.startswith('src/'):continue
    for name,pat in queries.items():
        compiled=re.compile(pat,re.I)
        for i,line in enumerate(src,1):
            m=compiled.search(line)
            if m:hits.append([name,p,i,m[0],base+p+'#L'+str(i)])
table('recherche.csv',['Principe','Source','Ligne','Terme','Lien'],hits)
assert {x[1] for x in hits if x[0]=='P29'}=={'src/sic/role-occupancy-experiment.ts'}
old={i:(p.split(),s.split(),c,why) for i,title,p,s,c,desc,cap,status,why in lines('../inventaire/principes.psv')}
games=list(csv.DictReader(io.StringIO(load('../inventaire/jeux.csv')),delimiter=';'))
assert len(games)==len(set(g['Jeu'] for g in games))==111
assert sum(int(g['Niveaux']) for g in games)==720
assert len(set(f for g in games for f in g['Familles exécutées'].split()))==119
affirm={
'26':('SS08 SS09 MIND','C11 C25','Une prévision contredite ne doit pas condamner les autres emplois de la commande.'),
'27':('RLAI RSRV','C17 C13','Le coût d’un essai dépend aussi de ce qu’on pourra faire après l’avoir annulé.'),
'28':('SS06 WA30','C05 C11','Un plan de plusieurs gestes reste révisable entre deux commandes.'),
'29':('','C11 C13','On peut chercher un couple d’expériences où seule l’occupation d’un site change. Aucun jeu attribué.'),
'30':('LP85 RLAI RSRV','C11 C24','Le défaut d’une condition de mesure ne suffit pas à invalider une règle.'),
'31':('SS08 SS09','C09 C10','Une prédiction exacte peut présenter peu d’intérêt pour la suite.'),
'32':('RLAI RSRV','C13 C09','Un essai peut séparer deux hypothèses sans modifier le meilleur plan.')}
# Game links are suggested inspection contexts, not claims of branch execution.
for i,(gs,c,t) in affirm.items():old[i]=([],gs.split(),c,t)
probe={
'01':'Un désaccord donne un test. Un accord sur la même commande n’en donne aucun.',
'05':'Répéter l’adresse ou la référence donne un seul appui. Avec deux adresses et deux références, le compteur en retient deux sans examiner leur ascendance.',
'07':'La transmission d’une absence de réaction est acceptée avec projection conservée. Elle échoue avec une animation, le même propriétaire ou une autre projection.',
'15':'Deux pas dans les deux orientations testées. Un obstacle ou une transition interdite supprime le chemin.',
'17':'Deux représentations de l’état donnent deux étapes. Une précondition, une condition intermédiaire ou un résultat invalides suffisent à rejeter le plan.',
'24':'Trois retours B, C, B pour une même commande laissent une seule destination indéterminée.',
'27':'Annuler si le retour coûte moins. Conserver la suite à égalité ou si le retour excède le budget.',
'28':'La suite peut continuer avec un verdict inconnu. Un démenti, une frontière ou un budget épuisé l’arrêtent.',
'29':'Deux préparations sont produites, a puis a et a puis b. Cette sonde appelle directement la fonction.',
'30':'Les cinq verdicts sont distincts, y compris lorsque le témoin manque.',
'31':'La priorité ne change ni avec une référence dupliquée ni après satisfaction du but. Deux références distinctes sans progrès favorisent une alternative justifiée.',
'32':'Une issue sauvée ou une économie à réussite égale justifie le test. Une égalité simple ne le justifie pas. Des comptes invalides donnent un verdict inconnu.'}
assert set(probe)=={s[1:3] for s in load('sondes.txt').splitlines()}
labels={'A':'Non retrouvé','I':'Implicite','P':'Partiel','G':'Général'}
defs={'A':'La fonction précise recherchée n’a pas été retrouvée après examen du code voisin et recherche élargie. Cela ne prouve pas une absence absolue.',
'I':'Le comportement découle du déroulement des actions ou de la structure de recherche. L’opération n’est pas isolée comme une règle réutilisable.',
'P':'Un calcul explicite couvre une partie du problème ou reste attaché à un domaine. P29 est un cas particulier de fonction isolée.',
'G':'Un même calcul intervient dans des usages distincts ou dans le moteur commun. Une sonde contrôle sa réponse à une variation. Le verdict porte uniquement sur l’opération décrite.'}
allrows=lines('verdicts.psv')
assert [s[0] for s in allrows]==[f'{i:02}' for i in range(1,33)]
assert all(i in probe for i,k,*_ in allrows if k=='G')
distribution=Counter(r[1] for r in allrows[:25])
assert sum(distribution.values())==25
report=[];index=[];cards=[];rows=[]
for i,k,title,observation,limit,refs in allrows:
    primary,others,c,why=old[i]
    related=primary+others
    assert set(related)<=set(g['Jeu'] for g in games)
    anchors=[location(r) for r in refs.split()]
    gl=' '.join(related) or 'Aucun jeu attribué'
    group='Initial' if int(i)<=25 else 'Extension'
    verdict=labels[k] if i!='29' else 'Partiel · isolé'
    links=' · '.join('['+a+']('+b+')' for a,b in anchors)
    rows.append(['P'+i,group,verdict,title,observation,limit,gl,c,why,probe.get(i,''),' '.join(b for a,b in anchors)])
    if i in ('01','26'):report.append('## '+('Les 25 principes initiaux' if i=='01' else 'Sept mécanismes supplémentaires'))
    report.extend([f'### P{i} · {title} — {verdict}',observation,'**Limite ou test décisif** · '+limit,'**Jeux à examiner** · '+gl+'  ·  '+c,'**Repère** · '+why])
    if i in probe:report.append('**Sonde sur le code** · '+probe[i])
    report.append(links)
    index.append(f'| P{i} | {verdict} | {title} |')
    cards.append(dict(id='P'+i,status=k,title=title,observation=observation,limit=limit,games=related,links=anchors,notions=c,context=why,probe=probe.get(i,'')))
table('principes.csv',['ID','Origine','Statut','Opération auditée','Constat','Limite ou test','Jeux associés','Notions','Repère','Sonde','Code'],rows)
byid={x[0]:x for x in rows}
out=[]
for game in games:
    g=game['Jeu'];ids=[r['id'] for r in cards if g in r['games']]
    assert game['Principe'] in ids
    out.append([g,game['Principe'],byid[game['Principe']][2],', '.join(i+' '+byid[i][2] for i in ids),game['Hypothèse du jeu'],game['Test proposé'],game['Niveaux'],game['Familles exécutées']])
table('jeux.csv',['Jeu','Entrée initiale','Statut du principe','Tous les liens','Lecture','Test à réaliser','Niveaux','Familles'],out)
header='| ID | Verdict | Opération auditée |\n|---|---|---|\n'
save('README.md',load('introduction.md')+'\n\n'+header+'\n'.join(index[:25])+'\n\n## Autres mécanismes à distinguer\n\n'+header+'\n'.join(index[25:])+'\n\n'+'\n\n'.join(report)+'\n')
data=dict(cards=cards,labels=labels,defs=defs,games={g['Jeu']:[g['Hypothèse du jeu'],g['Test proposé']] for g in games})
save('audit.html',load('modele.html').replace('/*DATA*/null',json.dumps(data,ensure_ascii=False).replace('</','<\\/')))
print(dict(distribution),len(cards),len(games),len(probe),sum(p.startswith('src/') for p in files),Counter(x[0] for x in hits))
