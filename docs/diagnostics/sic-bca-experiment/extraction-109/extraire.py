"""Audit hors ligne de la campagne F. Aucune projection tardive ne vaut prédiction."""
import collections
import csv
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(HERE.parent / 'inventaire'))
import inventaire as F


def read(path, delimiter=','):
    with path.open(encoding='utf-8', newline='') as fh:
        return list(csv.DictReader(fh, delimiter=delimiter))


def save(name, rows):
    b = F.table(rows)
    if '--ecrire' in sys.argv:
        (HERE/name).write_bytes(b)
    F.check((HERE/name).read_bytes().replace(b'\r\n',b'\n') == b, name)


def run():
    report, index, corpus = (F.read_source(ROOT, k) for k in
                             ('official-report','projection-exact-proof','explainability-corpus'))
    games, ops, _, criteria = F.index_f(report, index)
    samples, _ = F.samples_f(corpus, games, ops)
    history = F.notes_f(ops, samples)
    previous = {ops[k]['criterion'] for k in history if ops[k]['criterion']}
    by_ref = {F.ref(s): k for k,s in samples.items()}
    seeds = read(HERE/'amorce.csv')
    initial = {x['Critère'] for x in seeds}
    for x in seeds:
        F.check(samples[by_ref[x['Repère']]]['criterion']==x['Critère'],x)
    F.check(len(previous)==102 and len(initial)==len(seeds)==10 and not initial & previous,'amorce')
    rows = read(HERE/'relations.psv','|')
    available = {s['criterion'] for s in samples.values() if s['criterion']} - initial - previous
    lookup = {r['critere']:r for r in rows}
    F.check(set(lookup)==available and len(rows)==len(lookup)==138,'couverture des critères')
    refs = collections.defaultdict(list)
    for k,s in samples.items():
        if s['criterion'] in lookup:
            refs[s['criterion']].append(k)
    evidence = []
    chosen = set()
    for r in rows:
        c = r['critere']
        tags = ['C'+i if i.isnumeric() else i for i in r['familles'].split()]
        F.check(set(tags)<=set(F.PISTES) and tags and all(r.values()),c)
        keys = sorted(refs[c],key=lambda k:not samples[k]['texts']['expectation'])
        chosen.add(keys[0])
        for j,k in enumerate(keys):
            s = samples[k]
            F.check(s['facts'] and s['texts']['reason'],k)
            evidence.append(dict(critere=c, role='témoin lu' if not j else 'autre occurrence à comparer',
                repere=F.ref(s), familles=' '.join(tags) if not j else '',
                attente_candidate=r['attente_candidate'] if not j else '',
                experience=r['experience_proposee'] if not j else '',
                champs=' '.join(s['facts']),motif_archive=s['texts']['reason'],
                attente_distincte_archivee=s['texts']['expectation'] or '',
                retour_archive=s['texts']['result'],empreinte=s['locations']['executed']['sha256']))
    F.check(len(evidence)==182 and len(chosen)==138,'extraits')
    seen = previous | initial | available
    pending = [dict(critere=c, jeux=F.counts(part),gestes=sum(part.values()))
               for c,part in criteria.items() if c not in seen]
    pending.sort(key=lambda r:(-r['gestes'],r['critere']))
    F.check(len(pending)==359 and not any(s['criterion'] in {p['critere'] for p in pending}
                                         for s in samples.values()),'file restante')
    audit = []
    covered = set(history) | chosen | {by_ref[x['Repère']] for x in seeds}
    for code,g in sorted(games.items()):
        for level in g['levels']:
            keys = [k for k,v in ops.items() if k[0]==code and v['level']==level['level']]
            audit.append(dict(jeu=code,niveau=level['level'],gestes=len(keys),
                sans_critere=sum(not ops[k]['criterion'] for k in keys),
                extraits=sum(k in samples for k in keys),
                lectures=' '.join('A'+str(k[1]) for k in keys if k in covered),
                criteres_sans_extrait=' '.join(sorted({ops[k]['criterion'] for k in keys
                                                   if ops[k]['criterion'] and ops[k]['criterion'] not in seen}))))
    F.check(len(audit)==708 and sum(x['sans_critere'] for x in audit)==636,'niveaux')
    save('extraits.csv',evidence)
    save('a-retrouver.csv',pending)
    save('niveaux.csv',audit)
    print(len(games),'jeux;',len(covered),'lectures dont',len(chosen),'nouvelles;',
          len({k[0] for k in chosen}),'jeux du lot;',sum(bool(r['lectures']) for r in audit),
          'niveaux abordés;',len(seen),'critères abordés;',len(pending),'sans extrait')
    print('Attentes distinctes dans les témoins',sum(bool(samples[k]['texts']['expectation']) for k in chosen))


if __name__ == '__main__':
    run()
