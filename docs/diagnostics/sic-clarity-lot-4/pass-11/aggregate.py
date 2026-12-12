"""Build the review tables from recorded verdicts. No thresholds or color decisions live here."""
from matrices import (read,read_delta,rebuild,old_review,here,fields,analyze,previous)
from datetime import datetime
from statistics import mean
from collections import defaultdict
import json

def save(file,x):
    (here/file).write_text(json.dumps(x,ensure_ascii=False,separators=(',',':'))+'\n')

def timing(tasks):
    changes=[]
    for task in tasks:
        for key,sign in [('start',1),('end',-1)]:
            changes.append((datetime.fromisoformat(task[key].replace('Z','+00:00')).timestamp(),sign))
    peak=now=0
    for instant,delta in sorted(changes):
        now+=delta
        peak=max(peak,now)
    return dict(wall=round(max(changes)[0]-min(changes)[0]),peak=peak,
        cumulative=round(-sum(t*d for t,d in changes)))

def table(header):
    return ['| '+' | '.join(header)+' |','|'+'---|'*len(header)]
def row(*values):
    return '| '+' | '.join(map(str,values))+' |'
def score(x):
    return f'{x:.1f}'.replace('.',',')
def triple(a):
    return ' / '.join(map(str,a))
def doc(name,lines):
    (here/name).write_text('\n'.join(lines)+'\n')

def main():
    source=read(here/'source.json')
    jobs=read(here/'receipts.json')
    verdict=read(here/'decisions.json')
    focus=read(here/'focus.json')
    url='https://github.com/yannick-fontan-1981/sra-playground/actions/runs/'+str(source['run'])
    summary={}
    examples=['# Décisions dans l’ordre du parcours','',
        'Chaque ligne rapproche le texte hérité, le candidat de la passe 10 puis le candidat de la passe 11. La dernière colonne donne la décision éditoriale et la couleur réellement lue dans Chromium. Les numéros de preuve désignent des retours précédents. Le zéro désigne le plateau initial. Le retour du geste courant ne sert qu’au champ Observed.','']
    lengths=['# Longueur des Why','','Les mesures incluent les espaces et les renvois. Le seuil est strictement supérieur à 500 caractères. Une phrase plus courte peut rester réservée.','',
        *table(['Jeu','Critère','Cas','Moyenne P10 → P11','Plus de 500 P10 → P11','Maximum P10 → P11','Maximum actuel'])]
    colors=['# Affichage mesuré dans Chromium','',
        'Les couleurs sont celles des pages réelles avant qualification commune. Le contrôle lit le texte, la couleur et le libellé « Prewritten explanation ». Une perte est un blanc de la dixième campagne devenu orange à la même position. Le texte peut rester identique si la preuve liée change.','',
        *table(['Jeu','Signatures','Blanc P10','Blanc P11','Orange P11','Perdu, texte différent','Perdu, texte identique','Rétabli','Proposé encore orange'])]
    review=['# Relecture des vingt et un jeux','',
        'Les notes sont la moyenne arrondie au dixième de la clarté, de la fidélité, de l’enchaînement, des preuves et de la couverture décisive. Le dernier axe est calculé sur la présence des trois champs et des preuves. Les quatre premiers résultent de la lecture comparative, sans test auprès de joueurs. Les triplets suivent l’ordre Why, Check, Observed. La sélection éditoriale est distincte des [couleurs constatées](playground.md).','',
        *table(['Jeu','Niveaux','Gestes','Modifiés','Proposés','Réservés','Cinq sous-notes','P10 → P11'])]
    for g,rules in verdict.items():
        j,=[j for j in jobs if g in j['games']]
        delta=read_delta(here,g)
        a,b=rebuild(g,delta)
        t=summary[g]=analyze(g,delta,j,rules)
        old=old_review[g]
        selected=[(x-set(y))|set(z) for x,y,z in zip(previous(g),rules['drop'],rules['add'])]
        bits=j['bits'][g]['bits']
        cnt=lambda key:sum(map(len,t[key]))
        colors.append(row(g,sum(t['registered']),sum(old['visible']),sum(t['visible']),t['visibleOrange'],
            cnt('lostEdited'),cnt('lostSame'),cnt('gains'),cnt('proposedStillOrange')))
        review.append(row(f"[{g}]({url}/job/{j['id']})", t['levels'],t['actions'],triple(t['changed']),
            triple(t['proposals']),triple(t['orange']),triple(map(score,t['axes'])),score(t['prior'])+' → '+score(t['score'])))
        examples.extend(['## '+g,''])
        include=set(focus[g])|{n for col in rules['add']+rules['drop'] for n in col}
        include.update(n for n,(u,w) in enumerate(zip(a,b),1) if u[3]!=w[3])
        for n in sorted(include):
            level,local,criterion,pairs,evidence,proof,match=b[n-1]
            examples.extend([f'### {g} L{level} A{n} · geste {local} du niveau','',
                f"Critère `{criterion}` · preuves {', '.join(map(str,evidence))} · verdict natif {match} · [rejeu]({url}/job/{j['id']})",'',
                *table(['Champ','Hérité','Passe 10','Passe 11','Décision et affichage'])])
            for k,(legacy,current) in enumerate(pairs):
                status=('Proposé' if n in selected[k] else 'Réservé')+' · '+('blanc' if bits[3*n-3+k]=='1' else 'orange')
                clean=lambda s:s.replace('|','&#124;').replace('\n',' ')
                examples.append(row(fields[k],clean(legacy),clean(a[n-1][3][k][1]),clean(current),status))
            examples.append('')
        grouped=defaultdict(list)
        for n,(x,y) in enumerate(zip(a,b),1):
            grouped[y[2]].append((n,len(x[3][0][1]),len(y[3][0][1])))
        for key,units in grouped.items():
            def comp(fn):return ' → '.join(str(fn([u[k] for u in units])) for k in [1,2])
            lengths.append(row(g,key,len(units),comp(lambda l:round(mean(l))),comp(lambda l:sum(i>500 for i in l)),comp(max),'A'+str(max(units,key=lambda u:u[2])[0])))
    totals={}
    for key in ['proposals','orange','changed','visible','registered','long']:
        totals[key]=[sum(t[key][i] for t in summary.values()) for i in range(2 if key=='long' else 3)]
    for key in ['lostSame','lostEdited','gains','proposedStillOrange','visibleOutsideSelection','historicMissing','historicRestored']:
        totals[key]=sum(sum(map(len,t[key])) for t in summary.values())
    for key in ['gestures','decisive']:
        totals[key]=sum(t[key] for t in summary.values())
    totals['examples']=sum(line.startswith('### ') for line in examples)
    totals['views']=sum(len(j['visits']) for j in jobs)
    for key in ('fields','links','images'):
        totals[key]=sum(j['links'][key] for j in jobs if j['links'])
    totals['times']=timing(jobs)
    totals['activeMs']={r['game']:sum(x['activeMs'] for x in r['perLevel']) for j in jobs for r in j['results']}
    for g,r in verdict.items():
        review.extend(['','## '+g,'',r['comment'],'',f"Prochaine vérification · {r['next']}"])
    save('summary.json',summary)
    save('totals.json',totals)
    # Keep the individual English comparisons browsable without loading all games.
    (here/'examples').mkdir(exist_ok=True)
    sections='\n'.join(examples).split('\n## ')
    index=[sections[0].rstrip(),'',*table(['Jeu','Gestes revus'])]
    for section in sections[1:]:
        g=section.splitlines()[0]
        assert g in summary
        doc('examples/'+g+'.md',['# '+section.rstrip()])
        index.append(row(f'[{g}](examples/{g}.md)',section.count('\n### ')))
    for name,lines in [('examples.md',index),('review.md',review),('length.md',lengths),('playground.md',colors)]:
        doc(name,lines)
    print('Proposed',totals['proposals'],'changed',totals['changed'],'white',totals['visible'],'long',totals['long'])
if __name__=='__main__':main()
