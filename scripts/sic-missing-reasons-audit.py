"""Classify frozen missing composed reasons without using inherited prose.

Usage: python scripts/sic-missing-reasons-audit.py EXTRACTED ARCHIVES OUT_GZ FIXTURE_GZ [KA59_AUDIT]
Only pre-command proposal data are retained. Historical results are not upgraded.
"""
import collections
import gzip
import hashlib
import json
import pathlib
import sys
import zipfile


def digest(data):
    return hashlib.sha256(data).hexdigest()


def write_gz(path, value):
    path.write_bytes(gzip.compress((json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n').encode(), mtime=0))


def without_prose(value):
    if isinstance(value, list):
        return [without_prose(item) for item in value]
    if isinstance(value, dict):
        return {key: without_prose(item) for key, item in value.items()
                if not (key in ['why', 'rationale', 'reason', 'expected', 'title', 'label', 'description'] and isinstance(item, str))}
    return value


def identify(raw, compact=None):
    proposal = raw.get('availableDecision', {}).get('proposal') or {}
    local = proposal.get('sicLocalDecision') or {}
    choice = proposal.get('choice') or {}
    periodic = proposal.get('periodicRoute') or {}
    branches = {'strategy': local.get('strategy')}
    for label, source in [('choice', choice), ('proposal', proposal), ('periodic', periodic)]:
        for key in ['kind', 'phase', 'stage', 'intent', 'mode', 'selection', 'purpose', 'strategy']:
            if isinstance(source.get(key), (str, bool, int, float)):
                branches[label + '.' + key] = source[key]
    evidence = proposal.get('route_refs') or proposal.get('question', {}).get('hypothesis_refs') or []
    return {'game': raw['code'], 'sequence': raw['sequence'], 'level': raw['level'],
            'family': raw['family'], 'criterion': raw.get('audit', {}).get('criterion'),
            'failure': raw.get('audit', {}).get('reasons'), 'decisionRef': raw.get('decisionRef'),
            'sourceBranch': branches, 'proposalFields': sorted(proposal),
            'stepIndex': raw.get('summary', {}).get('execution', {}).get('index'),
            'preCommandEvidence': evidence,
            'sourceChoice': without_prose(choice) or None,
            'sourceLocations': compact.get('locations') if compact else None}


if __name__ == '__main__':
    extracted, archives, out, fixture = map(pathlib.Path, sys.argv[1:5])
    index_bytes = (extracted / 'all-games-index.json').read_bytes()
    index = json.loads(index_bytes)
    assert json.loads((extracted / 'indexes-complete.json').read_text())['complete']
    missing = []
    for code, game in index['perGame'].items():
        data = (extracted / game['index']['path']).read_bytes()
        assert digest(data) == game['index']['sha256'], code
        for line in gzip.decompress(data).splitlines():
            row = json.loads(line)
            if row['kind'] == 'action' and not row['fields']['reason']['structured']:
                missing.append(row)
    grouped = collections.defaultdict(list)
    for row in missing:
        loc = row['locations']['detail']
        grouped[loc['artifact']].append(row)
    details = []
    scope = []
    detail_by_id = {}
    scope_by_id = {}
    for name, rows in sorted(grouped.items()):
        path = archives / (name + '.zip')
        expected = rows[0]['locations']['detail']['artifactSha256']
        with open(path, 'rb') as stream:
            assert hashlib.file_digest(stream, 'sha256').hexdigest() == expected, name
        with zipfile.ZipFile(path) as archive:
            members = collections.defaultdict(list)
            for row in rows:
                members[row['locations']['detail']['member']].append(row)
            for member, selected in members.items():
                with archive.open(member) as stream:
                    for row in sorted(selected, key=lambda row: row['locations']['detail']['offset']):
                        loc = row['locations']['detail']; stream.seek(loc['offset']); data = stream.read(loc['bytes'])
                        assert digest(data) == loc['sha256']
                        raw = json.loads(data)
                        assert (raw['code'], raw['sequence'], raw['decisionRef']) == (row['game'], row['sequence'], row['decisionRef'])
                        entry = identify(raw, row)
                        details.append(entry)
                        detail_by_id[(row['game'], row['sequence'])] = entry
                        if row['family'] in ['sic_subset_experiment', 'sic_learn_scope_effects']:
                            proposal = raw['availableDecision']['proposal']
                            before = raw['publicBefore']
                            case = {'code': row['game'], 'level': row['level'], 'sequence': row['sequence'],
                                'family': row['family'], 'ref': row['decisionRef'],
                                'before': {k: before[k] for k in ['frame', 'level', 'levelsCompleted', 'state', 'palette', 'availableActionIds']},
                                'memory': proposal['domain'] if row['family'] == 'sic_subset_experiment' else {'memory': proposal['local']},
                                'actions': proposal['actions'], 'nativeChoice': proposal['choice'],
                                'location': loc}
                            scope.append(case)
                            scope_by_id[(row['game'], row['sequence'])] = case
            executed_members = collections.defaultdict(list)
            for row in rows:
                executed_members[row['locations']['executed']['member']].append(row)
            for member, selected in executed_members.items():
                with archive.open(member) as stream:
                    for row in sorted(selected, key=lambda row: row['locations']['executed']['offset']):
                        loc = row['locations']['executed']; stream.seek(loc['offset']); data = stream.read(loc['bytes'])
                        assert digest(data) == loc['sha256']
                        raw = json.loads(data); known = set(raw['knownEvidence'])
                        entry = detail_by_id[(row['game'], row['sequence'])]
                        entry['evidenceAlreadyKnown'] = [ref for ref in entry['preCommandEvidence'] if ref in known]
                        entry['evidenceNotInPreCommandLedger'] = [ref for ref in entry['preCommandEvidence'] if ref not in known]
                        case = scope_by_id.get((row['game'], row['sequence']))
                        if case is not None:
                            case['knownEvidence'] = raw['knownEvidence']
                            case['executedLocation'] = loc
        print(name.split('-71ad', 1)[0], len(rows), flush=True)
    details.sort(key=lambda row: (row['game'], row['sequence']))
    scope.sort(key=lambda row: (row['code'], row['sequence']))
    rollup = collections.defaultdict(lambda: {'count': 0, 'games': collections.Counter(), 'branches': collections.Counter()})
    for row in details:
        group = rollup[row['family']]; group['count'] += 1; group['games'][row['game']] += 1
        group['branches'][json.dumps(row['sourceBranch'], sort_keys=True)] += 1
    following = []
    if len(sys.argv) > 5:
        with open(sys.argv[5]) as stream:
            for line in stream:
                raw = json.loads(line)
                if raw.get('kind') == 'action' and raw.get('audit', {}).get('missingWhy'):
                    entry = identify(raw)
                    p = raw.get('availableDecision', {}).get('proposal') or {}
                    entry['periodicRoute'] = p.get('periodicRoute')
                    entry['periodicMoves'] = p.get('periodicMoves')
                    entry['actions'] = p.get('actions')
                    following.append(entry)
    write_gz(out, {'schema': 'sic.missing-reason-inventory.v1', 'sourceSha': index['sourceSha'], 'runId': index['runId'],
        'sourceIndexSha256': digest(index_bytes), 'missingComposedReasons': len(details), 'producers': dict(rollup),
        'records': details, 'followingKa59': following,
        'scope': 'Missing composed reasons only; source proposals and public pre-command evidence. Inherited prose is excluded. The following KA59 local run is separate from C.'})
    write_gz(fixture, {'schema': 'sic.scope-choice-public-fixture.v1', 'sourceSha': index['sourceSha'], 'runId': index['runId'],
        'observations': scope})
    print(json.dumps({'missing': len(details), 'producers': len(rollup), 'scopeCases': len(scope), 'followingKa59': len(following)}))
