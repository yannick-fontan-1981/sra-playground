"""C20. Usage: python3 verify-tria-a14.py artifact-16372366772.zip > tria-a14.json"""
import copy, hashlib, json, sys, zipfile
from pathlib import Path

if not __debug__:
    raise RuntimeError('Do not disable assertions')
sha = '72ce3f1fafd481640a036b3a843b289280abccb0'
digest = 'cfdcfe1a01c2b5d4d08c85507d1092e47113e0b614dc90f55b9baf5670e8c067'
archive = Path(sys.argv[1])
assert hashlib.sha256(archive.read_bytes()).hexdigest() == digest
z = zipfile.ZipFile(archive)
assert z.read('source.sha').decode().strip() == sha
stem = 'series-47-final.jsonl.'
family = 'sic_test_prepared_effects'
locators = {}

def load(member):
    name = stem + member + '.jsonl'
    offset = 0
    with z.open(name) as stream:
        for line, raw in enumerate(stream, 1):
            start, offset = offset, offset + len(raw)
            row = json.loads(raw)
            if row['code'] != 'TRIA':
                continue
            if row['level'] > 1:
                break
            assert row['sourceSha'] == row['instrumentationSha'] == sha
            n, kind = row['sequence'], row['kind']
            if 12 <= n <= 15:
                locators[f'{n}-{kind}'] = dict(file=name, line=line, offset=start, bytes=len(raw),
                                               sha256=hashlib.sha256(raw).hexdigest())
            yield (n, kind), row

events = dict(load('audit-events'))
assert list(events) == [(n, k) for n in range(1,16) for k in ('executed', 'acquired')]
rows = {n: row for (n, k), row in load('audit') if k == 'action'}
assert locators['14-action']['sha256'] == '591f1f34bf336338d8cf2c4c1dc7a33c963cff0ef0f8e12228a76bcfc49d3a88'
pairs = {p['action']:p for p in json.loads(z.read(stem+'pairs.json'))['pairs'] if p['game']=='TRIA'}
refs, trials = [], []
for n, command, start, stop in [(12,3,29,26), (13,4,26,29), (14,4,29,32)]:
    x, a, row = events[n,'executed'], events[n,'acquired'], rows[n]
    r = a['receipt']
    ref = r['nativeCheck']['observationRef']
    assert x['sessionId'] == r['sessionId'] == row['sessionId'] == rows[14]['sessionId']
    assert x['command']['id'] == r['command'] == row['command']['id'] == command
    assert r == row['receipt'] and a['acquiredState'] == row['acquiredState']
    assert x['before'] == row['publicBefore'] and x['after'] == row['publicAfter']
    assert x['decisionRef'] == row['decisionRef'] == pairs[n]['evidence']['beforeRef']
    assert ref == pairs[n]['evidence']['afterRef'] and ref not in x['knownEvidence']
    assert n == 12 or (x['decisionRef'] == refs[-1] and x['before']['frame'] == rows[n-1]['publicAfter']['frame'])
    refs.append(ref)
    changes = r['changes']
    assert changes['totalPixels'] == 36 and changes['regionCount'] == 3
    for sample in changes['samples']:
        x0,y0,x1,y1 = sample['box']
        for side in ('before','after'):
            assert sample[side] == [line[x0:x1+1] for line in x[side]['frame'][y0:y1+1]]
    for side, col in [('before',start),('after',stop)]:
        assert [x[side]['palette'][i] for i in (0,9)] == ['#FFFFFF','#1E93FF']
        assert [line[col-2:col+1] for line in x[side]['frame'][22:25]] == [[9]*3,[9,0,9],[9]*3]
    trials.append(dict(action=n, command=command, beforeRef=x['decisionRef'], afterRef=ref,
                       row24Columns=[start,stop], sampleBoxes=[s['box'] for s in changes['samples']]))
assert rows[12]['publicBefore']['frame'] == rows[13]['publicAfter']['frame']
assert rows[14]['publicAfter']['frame'] != rows[13]['publicAfter']['frame']
x, a = events[14,'executed'], events[14,'acquired']
choice, experiment = x['rawChoice'], x['availableDecision']['proposal']['experiment']
assert choice['criterion'] == 'prepared.comparison_control' and choice == rows[14]['rawChoice']
assert [experiment[k] for k in ('phase','a','b','rule','refs')] == ['control','ACTION3','ACTION4','5|ACTION3|ACTION4',[13,14]]
assert all(choice['facts'][key] == value for key,value in experiment.items() if key != 'origin')
assert set(choice['evidence']) == set(refs[:2]) <= set(x['knownEvidence'])
assert refs[2] not in x['knownEvidence'] and refs[2] in events[15,'executed']['knownEvidence']
p = pairs[14]
assert p['observationFacts'] is None and p['deferredObserved'] is None
assert 'exact winning condition remains open' in rows[15]['summary']['result']

def publication(part):
    if (14,'acquired') not in part:
        return None
    # Verify both measured returns and the control condition before using the finding.
    for v, n in enumerate((12,13,14)):
        receipt = part.get((n,'acquired'), {}).get('receipt',{})
        if receipt.get('nativeCheck',{}).get('observationRef') != refs[v]:
            return None
        if receipt.get('changes') != rows[n]['receipt']['changes']:
            return None
    event = part[14,'acquired']
    trace, check = event['acquiredState']['trace'], event['receipt']['nativeCheck']
    if check['family'] != family or check.get('experimentVerdict') != 'supported':
        return None
    for i, item in enumerate(trace[1:-1], 1):
        before, after = trace[i-1], trace[i+1]
        if (item['kind'] == 'sic_preparation_outcome' and item['hypothesis'] == experiment['rule']
            and item['refs'] == experiment['refs'] and item['phase'] == 'control' and item['result'] == 'differential'
            and before['kind'] == 'actual_outcome' and before['action'] == 14
            and before['observation_ref'] == after['observation_ref'] == refs[2]
            and before['family'] == after['family'] == family and after['kind'] == 'sic_resolution_finding'
            and after['verdict'] == 'supported' and after['observed'] == check.get('observed')):
            return i
    return None

prefix = {k:v for k,v in events.items() if k[0] < 14 or k == (14,'executed')}
assert publication(prefix) is None
assert all('differential' not in json.dumps(v) and p['inherited']['observed'] not in json.dumps(v) for v in prefix.values())
prefix[14,'acquired'] = a
i = publication(prefix)
assert i == 96 and a['receipt']['nativeCheck']['observed'] == p['inherited']['observed']
for n in (12,13,14):
    assert publication({k:v for k,v in prefix.items() if k != (n,'acquired')}) is None
bad = copy.deepcopy(a)
bad['acquiredState']['trace'][i]['refs'] = [14,13]
assert publication({**prefix,(14,'acquired'):bad}) is None
assert publication({**prefix,(13,'acquired'):events[5,'acquired']}) is None
print(json.dumps(dict(
    case='C20', game='TRIA', level=1, action=14, sourceSha=sha, runId=48485082391,
    artifactId=16372366772, archiveSha256=digest, locators=locators, trials=trials,
    units='Columns and rows are one-based pixel coordinates. Sample boxes are inclusive zero-based [x0,y0,x1,y1].',
    preChoice=dict(event='14-executed',choice='/rawChoice', experiment='/availableDecision/proposal/experiment',
                   cited=choice['evidence'], preparation='12-acquired', preparedRight='13-acquired'),
    firstPublication=dict(event='14-acquired', phase=a['acquiredState']['phase'],
        nativeVerdict='/receipt/nativeCheck/experimentVerdict', nativeText='/receipt/nativeCheck/observed',
        actual=f'/acquiredState/trace/{i-1}', comparison=f'/acquiredState/trace/{i}', finding=f'/acquiredState/trace/{i+1}',
        result=a['acquiredState']['trace'][i], measuredSamples='/receipt/changes/samples',
        availableToNextChoice='15-executed /knownEvidence', observationFacts=None, deferredObserved=None),
    controlsPassed=['No publication before A14 acquisition','Reject any missing measurement','Reject reversed refs','Reject another Right trial from A5'],
    inherited=p['inherited'], active=p['composed'],
    proposedForCommonReview=dict(
        why='Left followed by Right restored the board. SIC can now try Right from that same starting position without first going left.',
        check='Watch the blue mark with the white center on row 24, column 29. Where does it end up after Right alone?',
        observed='After Left, Right brought the mark back from column 26 to 29. From the restored board, Right took it from 29 to 32. Both moves went three columns right. The landing positions differed.'),
    limits='Only the public pattern is located. The native result has no tracked actor or coordinates. Different endpoints do not establish a changed movement rule. Use both trials and the restored starting board. A14 alone cannot show the comparison. No winning cause or choice of Up follows from this finding.',
    decision='Keep all three inherited fields pending shared producer, paired proof and editorial review. No rating change.'
),indent=2))
