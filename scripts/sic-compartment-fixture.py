"""Extract the chronological public record for marked-compartment source review.

Usage: python scripts/sic-compartment-fixture.py BY_GAME_GZ ARCHIVES OUT_GZ
All source hashes are checked. No inherited explanatory string becomes a fact.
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


def extract(index_path, archives, output):
    rows = [json.loads(line) for line in gzip.decompress(index_path.read_bytes()).splitlines()]
    assert rows and all(row['kind'] == 'action' for row in rows)
    grouped = collections.defaultdict(list)
    for row in rows:
        grouped[row['locations']['detail']['artifact']].append(row)
    observations = {}
    for artifact, selected in grouped.items():
        path = archives / (artifact + '.zip')
        with open(path, 'rb') as stream:
            assert hashlib.file_digest(stream, 'sha256').hexdigest() == selected[0]['locations']['detail']['artifactSha256']
        with zipfile.ZipFile(path) as archive:
            for kind in ['detail', 'executed']:
                members = collections.defaultdict(list)
                for row in selected:
                    members[row['locations'][kind]['member']].append(row)
                for member, member_rows in members.items():
                    with archive.open(member) as stream:
                        for row in sorted(member_rows, key=lambda row: row['locations'][kind]['offset']):
                            location = row['locations'][kind]
                            stream.seek(location['offset'])
                            data = stream.read(location['bytes'])
                            assert digest(data) == location['sha256']
                            raw = json.loads(data)
                            assert (raw['code'], raw['sequence'], raw['decisionRef']) == (row['game'], row['sequence'], row['decisionRef'])
                            if kind == 'executed':
                                observations[row['sequence']]['knownEvidence'] = raw['knownEvidence']
                                observations[row['sequence']]['executedLocation'] = location
                                continue
                            proposal = raw['availableDecision']['proposal']
                            before, after = raw['publicBefore'], raw['publicAfter']
                            public = lambda view: {key: view[key] for key in ['frame', 'level', 'levelsCompleted', 'state', 'palette', 'availableActionIds']}
                            native_keys = ['actions', 'changedRegion', 'concurrentRegion', 'attempt', 'review', 'flow', 'source', 'startBatch', 'startProcess', 'delivery', 'wait', 'release']
                            card = proposal.get('sicSituationCard') or {}
                            native = {key: proposal[key] for key in native_keys if key in proposal}
                            native['card'] = {key: card[key] for key in ['strategy', 'chamber', 'outlet', 'concurrent'] if key in card}
                            observations[row['sequence']] = {'code': row['game'], 'sequence': row['sequence'], 'family': row['family'], 'level': row['level'],
                                'ref': row['decisionRef'], 'afterRef': raw['receipt']['nativeCheck']['observationRef'],
                                'before': public(before), 'after': public(after), 'frames': after['frames'], 'command': raw['command'],
                                'native': native, 'location': location}
    ordered = [observations[key] for key in sorted(observations)]
    assert [row['sequence'] for row in ordered] == list(range(1, len(ordered) + 1)), 'Chronological public record must start at L1 without gaps'
    assert ordered[0]['level'] == 1
    fixture = {'schema': 'sic.compartment-choice-public-fixture.v1', 'sourceSha': rows[0]['sourceSha'],
        'sourceIndexSha256': digest(index_path.read_bytes()), 'observations': ordered}
    output.write_bytes(gzip.compress((json.dumps(fixture, ensure_ascii=False, separators=(',', ':')) + '\n').encode(), mtime=0))
    print(json.dumps({'actions': len(ordered), 'familyActions': sum(row['family'] == 'sic_follow_observed_compartment_readiness' for row in ordered), 'bytes': output.stat().st_size}))


if __name__ == '__main__':
    extract(*map(pathlib.Path, sys.argv[1:4]))
