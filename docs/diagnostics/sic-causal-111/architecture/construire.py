"""Fabriquer la carte et ses tables, en séparant propositions et constats."""
from pathlib import Path
import csv, json, re, io, subprocess
from collections import Counter
from functools import lru_cache

d=Path(__file__).resolve().parent
root=d.parents[3]
sic='5bbf04f17d0d2889691533cab76d7e218460b621'
github='https://github.com/yannick-fontan-1981/sra-playground/blob/'+sic+'/'
b='docs/diagnostics/sic-bca-experiment/'
def read(name):
    return (d/name).read_text(encoding='utf-8-sig')
def pin(name,rev=sic):
    return subprocess.check_output(['git','show',rev+':'+name],cwd=root).decode('utf-8-sig')
def save(name,body):
    (d/name).write_text(body.rstrip()+'\n',encoding='utf8',newline='\n')
def rows(t,sep=';'):
    return list(csv.DictReader(io.StringIO(t),delimiter=sep))
def table(name,header,data):
    with (d/name).open('w',encoding='utf-8-sig',newline='') as f:
        out=csv.writer(f,delimiter=';',lineterminator='\n')
        out.writerow(header)
        out.writerows(data)
def keys(t):
    return re.findall(r'C\d\d',t)

cat={r['id']:r for r in json.loads(pin('docs/diagnostics/sic-raisonnement-symbolique/rs04/catalogue.json'))}
assert len(cat)==28
previous='89cd7bcf63ae9db177a5befc5be862e5e4d8e644'
path='docs/diagnostics/sic-causal-111/cartographie/'
source={r['ID']:r for r in rows(pin(path+'principes.csv',previous))}
games=rows(pin(path+'jeux.csv',previous))
F=rows(pin(b+'inventaire/lectures.csv'),',')
R=rows(pin(b+'extraction-109/extraits.csv'),',')
assert len(F)==113 and len(R)==182
witness=[r for r in R if r['role']=='témoin lu']
assert len(witness)==138
fset={r['jeu'] for r in F}
gset={g['Jeu'] for g in games}
assert len(fset)==109 and len(gset)==111 and sum(int(g['Niveaux']) for g in games)==720
notes=[dict(game=r['jeu'],ref=r['jeu']+' A'+r['action'],kind='Lecture F',cs=keys(r['pistes']),info=r['relation_examinee'],test=r['limite'],exp='') for r in F]
notes.extend(dict(game=r['repere'].split()[0],ref=r['repere'],kind='Extrait F',cs=keys(r['familles']),info=r['attente_candidate'],test=r['experience'],exp=r['attente_distincte_archivee']) for r in witness)
groups=dict(A='Identifier et suivre une preuve',B='Départager des explications',C='Préserver une suite réalisable',D='Suivre les effets dans le temps',E='Décider de l’utilité')
base={i for i,p in source.items() if p['Statut']=='Général'}
assert base==set('P01 P15 P17 P28 P30 P32'.split())
ops={}
for line in read('operations.psv').splitlines():
    num,group,kind,needs,options,abstraction,bca,iv,test=line.split('|')
    i='P'+num
    assert i not in ops and group in groups and kind in ['S','D']
    dep={'P'+t[:2]:t[3:] for t in needs.split(',') if t}
    opt=['P'+k for k in options.split()]
    assert all(dep.values()) and not (set(dep)&set(opt)) and i not in [*dep,*opt]
    assert set(dep).union(opt)<=set(source)
    assert set(keys(bca))<=set(cat)
    ops[i]=dict(group=group,kind='Socle proposé' if kind=='S' else 'Dérivation proposée',needs=dep,
        options=opt,abstraction=abstraction,bca=bca,iv=iv,test=test)
assert set(ops)==set(source)-base and len(ops)==26
@lru_cache(None)
def ancestors(i,path=()):
    assert i not in path, path+(i,)
    needed=ops.get(i,{}).get('needs',{})
    return set(needed).union(*(ancestors(p,path+(i,)) for p in needed))
def depth(i):
    if i in base:return 0
    return 1+max([depth(p) for p in ops[i]['needs']] or [0])
titles={i:r['Opération auditée'] for i,r in source.items()}
direct={i:[p for p,o in ops.items() if i in o['needs']] for i in source}
links=[]
for i,o in ops.items():
    for j,desc in o['needs'].items():
        links.append([j,i,'Entrée proposée',desc])
    for j in o['options']:
        links.append([j,i,'Appui facultatif',titles[j]])
table('dependances.csv',['De','Vers','Relation','Apport'],links)
decisions=rows(pin('docs/diagnostics/sic-raisonnement-symbolique/rs05i/decisions.csv'),',')
assert len(decisions)==33
for r in decisions:
    changed=[k[5:] for k,v in r.items() if k.startswith('sans C') and v and v!=r['commande exécutée']]
    assert sorted(changed)==sorted(keys(r['retraits décisifs']))
    if r['sans option Undo']:assert r['sans option Undo']==r['commande exécutée']
assert sum(bool(r['retraits décisifs']) for r in decisions)==22
assert sum(bool(r['sans option Undo']) for r in decisions)==11
shaK='d58d99b258eae40699a07098cdefe6d73e3eafa8'
matrix=rows(pin('docs/diagnostics/sic-raisonnement-symbolique/rs05k/matrix.csv',shaK),',')
assert len(matrix)==111 and {r['game'] for r in matrix}==gset
projections={}
for row in matrix:
    measures={c:list(map(int,row[c].split('/'))) for c in cat if row[c]}
    assert set(measures)==set('C01 C02 C08 C11 C13 C24 C25'.split())
    assert len({tuple(v[1:]) for v in measures.values()})==1
    projections[row['game']]=measures
assert sum(r['C24'][2] for r in projections.values())==84
assert sum(r['C24'][3] for r in projections.values())==78
assert sum(bool(r['C01'][0]) for r in projections.values())==54
allgames={}
cross=[]
for g in games:
    game=g['Jeu']
    ids=re.findall('P[0-9]{2}',g['Tous les liens'])
    related=[i for i in ids if i in ops]
    found=[r for r in notes if r['game']==game]
    for r in found:
        r['shared']={i:sorted(set(keys(source[i]['Notions'])) & set(r['cs'])) for i in related}
        r['shared']={i:c for i,c in r['shared'].items() if c}
        cross.append([game,r['kind'],r['ref'],' '.join(r['cs']),', '.join(i+' '+' '.join(c) for i,c in r['shared'].items()),r['info'],r['test'],r['exp']])
    allgames[game]=dict(k=projections[game],decisions=[r for r in decisions if r['jeu']==game],ids=ids,related=related,notes=found,question=g['Lecture'],trial=g['Test à réaliser'])
table('lectures.csv',['Jeu','Source','Repère F','Pistes C de F','Intersections avec les P incomplets','Observation ou attente candidate','Limite ou expérience','Attente distincte consignée dans les extraits'],cross)
table('jeux.csv',['Jeu','Niveaux RS-05I','Principe initial','P incomplets associés','Lectures et extraits F','Même jeu et C en commun','Décisions modifiées par retrait RS-05I','Retraits Undo sans changement RS-05I','K détections C01','K expériences appliquées','K confirmations locales'],
    [[g['Jeu'],g['Niveaux'],g['Entrée initiale'],' '.join(z['related']),len(z['notes']),sum(bool(m['shared']) for m in z['notes']),sum(bool(r['retraits décisifs']) for r in z['decisions']),sum(bool(r['sans option Undo']) for r in z['decisions']),z['k']['C01'][0],z['k']['C24'][2],z['k']['C24'][3]] for g in games for z in [allgames[g['Jeu']]]])
index=[];cards=[];texts=[]
for i,r in source.items():
    js=[g for g,v in allgames.items() if i in v['ids']]
    c=keys(r['Notions'])
    assert set(c)<=set(cat)
    audience=[j for j in ops if i in ancestors(j)]
    item=dict(id=i,title=titles[i],state=r['Statut'],code=r['Code'].split(),observed=r['Constat'],limit=r['Limite ou test'],
         games=js,cs=c,uses=direct[i],audience=audience,depth=depth(i),**ops.get(i,{}))
    cards.append(item)
    if i not in ops: continue
    o=ops[i]
    deps=', '.join(p+' ('+v+')' for p,v in o['needs'].items()) or 'Filiation des mesures à instrumenter'
    opt=' '.join(o['options']) or 'Aucun'
    out=' '.join(direct[i]) or 'Aucun dans ce modèle'
    index.append([i,titles[i],item['state'],groups[o['group']],o['kind'],item['depth'],deps,opt,out,len(audience),item['observed'],
        o['abstraction'],' '.join(c),o['bca'],o['iv'],o['test'],' '.join(js),r['Code']])
    refs=' · '.join('['+url.split('/')[-1].split('#')[0]+']('+url+')' for url in item['code'])
    texts.append('### '+i+' · '+titles[i]+'\n\n'+item['state']+' · '+groups[o['group']]+' · '+o['kind']+
        '\n\n**Mécanismes existants** · '+item['observed']+'\n\n**Abstraction** · '+o['abstraction']+
        '\n\n**Entrées** · '+deps+'\n\n**Appuis facultatifs** · '+opt+'\n\n**Réemplois directs** · '+out+
        '\n\n**BCA** · '+o['bca']+'\n\n**Inner Voice** · '+o['iv']+'\n\n**Épreuve proposée** · '+o['test']+
        '\n\n**Terrains à examiner** · '+(' '.join(js) or 'Aucun jeu attribué')+'\n\n'+refs)
table('principes.csv',['ID','Principe','État RS-05I','Famille proposée','Nature','Profondeur','Entrées proposées','Appuis facultatifs','Réemplois directs','Descendants distincts','Existant','Abstraction','C de la cartographie','Lien BCA','Inner Voice','Épreuve proposée','Jeux','Sources'],index)
grid=['| P | Opération | Famille | Nature | Entrées proposées |','|---|---|---|---|---|']
for i,o in ops.items():grid.append('| '+' | '.join([i,titles[i],o['group'],o['kind'],' '.join(o['needs']) or 'Mesures sourcées'])+' |')
save('fiches.md','# Les 26 opérations\n\n[Guide et limites](README.md) · [Table des relations](dependances.csv) · [Définitions originales](https://github.com/yannick-fontan-1981/sra-playground/blob/89cd7bcf63ae9db177a5befc5be862e5e4d8e644/docs/diagnostics/sic-causal-111/cartographie/README.md)\n\n'+
    '\n'.join(k+' · '+v+'  ' for k,v in groups.items()).replace('  \n','\n\n').rstrip()+'\n\n'+'\n'.join(grid)+'\n\n'+'\n\n'.join(texts))
print('Jeux hors F',gset-fset,'F hors jeux',fset-gset,'liens',len(cross),'recoupements',sum(bool(x[4]) for x in cross),'jeux concernés',len({x[0] for x in cross if x[4]}))
print('Sans lien aux 26',[g for g,v in allgames.items() if not v['related']])
print(Counter(e[2] for e in links),Counter(o['kind'] for o in ops.values()),Counter(o['group'] for o in ops.values()))
print([(c['id'],len(c['uses']),len(c['audience'])) for c in cards if c['audience']])
print('Niveaux',[[i for i in source if depth(i)==k] for k in range(1,max(map(depth,source))+1)])
if (d/'modele.html').exists():
    payload=json.dumps(dict(groups=groups,cat=cat,cards=cards,games=allgames),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    save('carte.html',read('modele.html').replace('/*CARTE*/null',payload))
