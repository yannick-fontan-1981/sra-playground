"""Contrôle hors ligne des objets Git G02. Ne lance ni le banc ni SIC."""
import gzip
import hashlib
import json
import subprocess
import sys
from pathlib import Path

DOC = '12e62677a9b0b8e21f5598fd6265869491fb26e3'
HIST = '6aca6b24da3799845cd74c407d73e5127938f898'
BASE = 'a4c62cc70ea41f1046983212e0ae4e61c54a7927'
ROOT = 'docs/diagnostics/sic-p09-compositions/'
RECEIPT = '8479cbacd8ea2ab15a6546a6573d3312879f9b69d6a54afa0be9a4cff443b46c'
ID = 'p09-next-counterexample-stationary-inquiry'
GAUGE = 'read_unchanged_diagnostic_gauge'
OUT = Path(__file__).with_name('historique.json')


def blob(ref, path):
    return subprocess.check_output(['git', 'cat-file', 'blob', f'{ref}:{path}'])


def sha(data):
    return hashlib.sha256(data).hexdigest()


def require(condition, key):
    if not condition:
        raise ValueError(key)


def check(data, report, raw):
    s = json.loads(data)
    m = json.loads(gzip.decompress(report))
    require(sha(raw) == RECEIPT == s['receipts']['sha256'] == m['receipts']['sha256'], 'SHA-256 reçu')
    require(len(raw) == m['receipts']['bytes'], 'octets')
    lines = gzip.decompress(raw).splitlines()
    require(len(lines) == m['total']['cases'] == s['metadataCorrection']['actualCases'] == 1, 'quota réel')
    r = json.loads(lines[0])
    require(r['id'] == s['id'] == ID and r['family'] == s['family'], 'identité')
    require(m['signatures'] == [{k: r[k] for k in ('id', 'family', 'signature')}]
            and r['signature'] == s['signature'], 'signature')
    require((m['seed'], m['perFamily']) == (26112809, 10)
            and r['seed'] == s['seed'] == s['metadataCorrection']['actualSeed'] == 26113009, 'graine')
    require(m['source']['commit'] == s['executionSha'] == HIST and m['base'] == BASE, 'versions')
    sources = m['source']['sources']
    require(len(sources) == 16 and all(sha(blob(HIST, p)) == digest for p, digest in sources.items()), '16 sources')
    require(sha(json.dumps(sources, separators=(',', ':')).encode()) == m['source']['digest']
            == s['sourceDigest'], 'manifeste')
    require(s['budget'] == dict(commands=96, states=12000, ticks=160) and r['ablation'] is None, 'contrat')

    result = dict(archive=DOC, summarySha256=sha(data), measurementSha256=sha(report),
                  receiptSha256=sha(raw), case=r['id'], seed=r['seed'], signature=r['signature'],
                  headerOnly=dict(seed=m['seed'], perFamily=m['perFamily']), sourceDigest=s['sourceDigest'],
                  sourcesChecked=len(sources), limits=s['budget'], ablation=r['ablation'], arms={})
    for key, version in [('frozen', BASE), ('candidate', HIST)]:
        a = r[key]
        rows = a['trace']
        require(a['limits'] == s['budget'] and all(a[k] == v for k, v in s['arms'][key].items()), key)
        require(a['signature'] == r['signature'] and a['id'] == ID and r['audit'][key]['valid'], 'audit')
        require(len(rows) == a['commands'] == a['gameTicks'] == a['nativeTickets'] == a['ownerRecords']
                == len({t['ticket']['id'] for t in rows}) == 96, 'coût et tickets')
        require(not a['solved'] and a['stopReason'] == 'native_game_over', 'coupure')
        plans = {p['revision']: p for p in a['plans']}
        seals = {b['revision']: b['acquired_actions'] for b in a['nativeSeals']}
        require(seals == {n: len(p['actions']) for n, p in plans.items()}, 'clôtures')
        require(sum(p['explored'] for p in plans.values()) == a['searchStates'], 'états')
        executions = {e['before']: e for owner in a['ownerStates'].values() for e in owner['executions']}
        require(len(executions) == 96, 'enregistrements')
        gauges = []
        for i, t in enumerate(rows, 1):
            ticket, after = t['ticket'], t['after']
            plan = plans[ticket['decisionRevision']]
            require(i == t['index'] and t['elapsed'] == 1 and ticket['graphChain'] and ticket['nativeExecutionDigest']
                    and plan['actions'][ticket['actionIndex']] == t['command'], f'{key} A{i} ticket')
            if i > 1:
                require(all(v == rows[i-2]['after'][k] for k, v in t['before'].items()), 'continuité')
            e = executions[ticket['observationRef']]
            require(e['command'] == t['command'] and e['effect'] == t['effect']
                    and 'sic_panel_' + e['owner'].lower() == t['owner'], 'propriétaire')
            if t['effect'] == GAUGE:
                gauges.append(i)
                require(t['owner'] == 'sic_panel_p13' and not e['confirmation'] and after['accepted']
                        and after['reason'] == 'local_effect_confirmed' and after['official']['outcome'] is None
                        and t['before'] == {k: after[k] for k in ('facts','goal')}
                        and t['animationFacts'] == [after['facts']], f'{key} A{i} stationnarité')
        require(gauges == list(range(5 if key == 'candidate' else 7, 97)), 'lectures')
        result['arms'][key] = dict(runtime=version, **s['arms'][key], plans=len(plans), readings=len(gauges),
                                   repeats=len(gauges)-1, end=rows[-1]['after']['facts'])
    f, c = r['frozen'], r['candidate']
    first_plan = next(x['revision'] for x, y in zip(f['plans'], c['plans'])
                      if (x['family'], x['actions']) != (y['family'], y['actions']))
    first_command = next(x['index'] for x, y in zip(f['trace'], c['trace']) if x['command'] != y['command'])
    require(first_plan == 4 and first_command == r['firstDifference']['index'] == s['firstDifferenceIndex'] == 5,
            'premiers écarts')
    require(all(x['ticket']['frameHash'] == y['ticket']['frameHash'] and x['before'] == y['before']
                for x, y in zip(f['trace'][:5], c['trace'][:5])), 'préfixe')
    require(all(x['effect'] == y for x,y in zip(f['trace'][4:6], ['effect-2','effect-0'])), 'charge et accès')
    require(s['stationaryInquiries'] == result['arms']['candidate']['readings']
            and s['firstRepeatedUninformativeInquiryIndex'] == 6
            and s['firstRepeatedUninformativeInquiryTick'] == c['trace'][5]['gameTick'] == 2, 'A6')
    require([(x['ticket']['decisionRevision'], x['ticket']['actionIndex']) for x in c['trace'][3:6]]
            == [(4,0),(4,1),(6,0)], 'préfixe gardé')
    require(all(x['confirmed'] for x in c['composerRecords']) and len(c['composerRecords']) == 93
            and not c['goalRevisions'] and not c['revisions'], 'confirmations')
    proof, = c['learned']['claims']
    require(proof['status'] == 'restricted' and proof['command'] == 'ACTION1'
            and set(proof['supportingReturnIds']) == {x['ticket']['observationRef'] for x in c['trace'][1:3]}
            and set(proof['supportingReturnIds']) <= set(c['composerRecords'][0]['consumed']), 'réemploi P05')
    for name in ('oracle', 'publicCertificate'):
        require(all(r[name][k] == v for k,v in s[name].items()), name)
    cert = r['publicCertificate']
    actions = [x['action'] for x in cert['trace']]
    require(cert['publicPolicyVerified'] and cert['solved'] and len(actions) == 8
            and actions[:4] == [t['command'] for t in c['trace'][:4]]
            and all(t['independentTransitionAgrees'] for t in cert['trace'])
            and cert['trace'][-1]['reason'] == 'official_completion', 'politique publique')
    result.update(firstDifferentPlan=first_plan, firstDifferentCommand=first_command, firstRepeatedReading=6,
                  candidatePrefix=[dict(A=t['index'], level=t['level'], tick=t['gameTick'], command=t['command'],
                                        owner=t['owner'], effect=t['effect'], frame=t['ticket']['frameHash'],
                                        revision=t['ticket']['decisionRevision'], index=t['ticket']['actionIndex'],
                                        after=t['after']) for t in c['trace'][:6]],
                  certificate=dict(**s['publicCertificate'], actions=actions), oracle=s['oracle'])
    return result


def read():
    return [blob(DOC, ROOT + 'next-failure' + suffix) for suffix in
            ('.json', '-measurement.json.gz', '-receipts.jsonl.gz')]


if __name__ == '__main__':
    data = json.dumps(check(*read()), ensure_ascii=False, indent=2) + '\n'
    if sys.argv[1:] == ['--write']:
        OUT.write_text(data, encoding='utf-8')
    else:
        require(not sys.argv[1:] and data == OUT.read_text(encoding='utf-8'), 'extrait versionné')
    print('G02 · 16 sources, 1 cas, 192 tickets historiques, plans A4, commandes A5, répétition A6')
