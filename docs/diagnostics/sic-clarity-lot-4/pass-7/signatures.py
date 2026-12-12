"""Check preservation and report independent changes at each signed field."""
from collections import Counter
import gzip, hashlib, json
from matrices import old,here,read,rebuild,read_delta,fields

keys=('reason','expectation','result')


def records(folder):
    source=read(folder/'artifacts.json')['qualification']
    assert set(source['packSha256'])==set(read(folder/'decisions.json'))
    result={}
    for g,expected in source['packSha256'].items():
        packet=(folder/'certificates'/(g+'.json.gz')).read_bytes()
        assert hashlib.sha256(packet).hexdigest()==expected
        for item in json.loads(gzip.decompress(packet)):
            key=(g,item['sequence'],item['field'])
            assert key not in result
            result[key]=item
    assert len(result)==source['linked']
    return result


def positions(summary,k):
    return {(g,n,field) for g,s in summary.items() for field,seq in zip(keys,s[k]) for n in seq}


def compare():
    a,b=records(old),records(here)
    assert len(a)==9634 and a.keys()<=b.keys()
    summary=read(here/'summary.json')
    totals=read(here/'totals.json')
    lost_same=positions(summary,'lostSame')
    lost_edited=positions(summary,'lostEdited')
    lost=lost_same|lost_edited
    assert not lost_same&lost_edited
    assert lost<=a.keys()
    assert sum(sum(t['registered']) for t in summary.values())==4727
    assert not positions(summary,'visibleOutsideSelection')
    same=Counter()
    related=Counter()
    changed=Counter()
    for g in summary:
        prev,now=rebuild(g,read_delta(here,g))
        for n,(x,y) in enumerate(zip(prev,now),1):
            edited=[fields[i] for i in range(3) if x[3][i][1]!=y[3][i][1]]
            for i,f in enumerate(keys):
                key=(g,n,f)
                if key not in a:continue
                prior,current=a[key],b[key]
                # A new explanation may cite more evidence for the same scene.
                for h in ('beforeHash','afterHash'):
                    assert prior.get(h)==current.get(h),(key,h)
                invariant=prior['signature']==current['signature']
                if invariant:
                    assert fields[i] not in edited
                    same[f]+=1
                else:changed[f]+=1
                if key in lost:
                    assert not invariant and (key in lost_edited)==(fields[i] in edited)
                    if key in lost_same:
                        context=[]
                        if prior['clauseShape']!=current['clauseShape']:context.append('forme de la clause')
                        if prior['cited']!=current['cited']:context.append('renvois')
                        if edited:context.append('texte '+', '.join(edited))
                        related[(fields[i],' et '.join(context) or 'aucun des trois textes')]+=1
    assert sum(same.values())+sum(changed.values())==9634
    assert sum(related.values())==len(lost_same)
    assert len(b)==sum(totals['proposals'])
    old_status,current=[read(p/'registry-status.json') for p in (old,here)]
    assert old_status['current']-current['current']==len(lost)-totals['gains']
    assert current['historical']==1347
    count=lambda x:f'{x:,}'.replace(',',' ')
    lines=['# Propositions, certificats et affichage','',
        'Chromium lit les couleurs, le texte et la mention « Prewritten explanation ». La qualification vérifie chaque proposition contre la ligne native, les images publiques et la clause anglaise. Aucune signature n’est installée par ce contrôle.','',
        '| Emplacement d’une proposition | Passe 6 | Passe 7 |','|---|---:|---:|']
    for title,k in [('Signature identique et blanc affiché','current'),('Autre signature et orange affiché','different'),('Aucune signature et orange affiché','missing')]:
        lines.append(f'| {title} | {count(old_status[k])} | {count(current[k])} |')
    lines.extend([f'| Total éditorial | {count(len(a))} | {count(len(b))} |','',
        f"Le registre contient 4 727 signatures sur les 21 jeux. Les {count(sum(totals['orange']))} réserves restent orange. Les {count(totals['proposedStillOrange'])} autres champs orange sont des propositions en attente de rapprochement sur la source commune.",'',
        '## Conservation de la passe 6','',
        'Chacune des 9 634 positions proposées en passe 6 possède un certificat en passe 7. Les empreintes des observations publiques avant le geste et, pour Observed, après le geste concordent à chaque position. Les certificats précédents restent consultables [dans le dossier de la passe 6](../pass-6/certificates/).','',
        '| Champ | Même signature | Signature modifiée | Nouvelle proposition | Blanc devenu orange, texte modifié | Blanc devenu orange, même texte |','|---|---:|---:|---:|---:|---:|'])
    for i,f in enumerate(keys):
        lines.append(f"| {fields[i]} | {count(same[f])} | {count(changed[f])} | {count(totals['proposals'][i]-same[f]-changed[f])} | {sum(k[2]==f for k in lost_edited)} | {sum(k[2]==f for k in lost_same)} |")
    lines.extend(['','## Rapprochement pour l’intégration commune','',
        f"Les [matrices par jeu](summary.json) détaillent les {count(len(lost))} pertes de cette campagne, dont {count(len(lost_same))} à texte inchangé. Parmi les 1 347 pertes des campagnes antérieures, {count(totals['historicMissing'])} restent orange et {count(totals['historicRestored'])} sont de nouveau blanches.",'',
        'Une signature couvre le choix, la clause, le texte et la phrase héritée. Pour le retour, elle inclut aussi la référence de l’observation. Un texte identique peut donc rester orange. Le tableau indique les changements constatés au même geste. Il ne permet pas à lui seul de désigner la cause d’une différence de signature.','',
        '| Champ revenu en orange sans changement de texte | Autres éléments modifiés | Nombre |','|---|---|---:|'])
    for (field,change),n in sorted(related.items()):
        lines.append(f'| {field} | {change} | {n} |')
    if not related:lines.append('| Aucun | Aucun | 0 |')
    lines.extend(['','Exporter les pertes antérieures avec `python3 qualification.py --historical --certificates` et celles de cette campagne avec `python3 qualification.py --new-losses --certificates`. L’intégration commune vérifie les références et le texte sur la source combinée avant de changer une admission.'])
    (here/'admissions.md').write_text('\n'.join(lines)+'\n')
    print(f'{sum(same.values())} certificates unchanged, {sum(changed.values())} changed, {len(b)-len(a)} newly proposed. {len(lost)} new losses.')


if __name__=='__main__':compare()
