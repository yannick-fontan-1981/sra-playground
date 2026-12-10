#!/usr/bin/env python3
"""Compare the GLOB native replay to F and the archived 7f8293b2 observations.

Run from the repository root. Pass the new artifact ZIP (or extracted folder),
the expected full native SHA and --archive PATH_TO_ARTIFACT_16368867565.zip.
Output a compact JSON receipt to stdout. No replay or admission is performed.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import zipfile

BASE_SHA = '7f8293b2ffd15077414e98a827f1f7c50bc97ba4'
BASE_ZIP = '271f38d18ab88c3d77ae0eba30b33d19622369cb83a34b61e3b54bc249957e90'
F_SHA = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4'
F_FILE = '7ba4281e20f5932dd70f98659c3ab9f845b8bb0e517e245bd7f14b5fb98b8bf6'
COUNTS = [4, 2, 4, 2, 19, 48]
N = sum(COUNTS)


def require(ok, label):
    if not ok:
        raise ValueError(label)


def encode(obj):
    # Match JSON.stringify on integer raster data and the command object in recorded order.
    return json.dumps(obj, separators=(',', ':'), ensure_ascii=False).encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def unique(rows, label):
    matches = list(rows)
    require(len(matches) == 1, f'{label} count {len(matches)}')
    return matches[0]


class Artifact:
    def __init__(self, path):
        self.path = path
        self.z = None if path.is_dir() else zipfile.ZipFile(path)
        names = self.z.namelist() if self.z else [p.relative_to(path).as_posix() for p in path.rglob('*') if p.is_file()]
        self.stem = unique((n[:-11] for n in names if n.endswith('.jsonl.pairs.json')), 'pairs file')
        self.sha_name = unique((n for n in names if Path(n).name == 'source.sha'), 'source.sha')
        self.sha = self.read(self.sha_name).decode().strip()
        if self.z:
            with path.open('rb') as f:
                self.zip_sha = hashlib.file_digest(f, 'sha256').hexdigest()
        else:
            self.zip_sha = None

    def open(self, name):
        return self.z.open(name) if self.z else (self.path / name).open('rb')

    def read(self, name):
        with self.open(name) as f:
            return f.read()

    def data(self, suffix):
        return json.loads(self.read(self.stem + suffix))

    def rows(self, suffix):
        with self.open(self.stem + suffix) as f:
            offset = 0
            for line in f:
                if line.strip():
                    row = json.loads(line)
                    if row.get('code') == 'GLOB':
                        if row.get('kind') != 'audit-summary' or 'sourceSha' in row:
                            require(row['sourceSha'] == row['instrumentationSha'] == self.sha, 'source identity')
                        yield row, offset, line
                offset += len(line)


def crop_locations(proof, before, after, row):
    """Count common placements of the exact two crops on their anchored rasters."""
    match = re.match(r'Animation frame (\d+) ', proof.get('afterLabel', ''))
    frame = int(match[1]) if match else None
    old = before['frame']
    new = after['frames'][frame - 1] if frame else after['frame']
    a, b = proof['before'], proof['after']
    h, w = len(a), len(a[0])
    require(h == len(b) and all(len(r) == w for r in a + b) and w > 0, 'proof size')
    if not frame:
        # The generic click panel samples large public regions every ceil(max(w,h)/20) pixels.
        regions = [(s['box'], None) for s in row['decision']['subjects'] if s['label'] == proof['label']]
        if proof['label'] == 'Changed area':
            regions = [(s['box'], s['stride']) for s in row['receipt']['changes']['samples']]
        matches = 0
        for (x, y, right, bottom), stride in regions:
            step = stride or (max(right-x+1, bottom-y+1)+19)//20
            def crop(raster):
                return [line[x:right+1:step] for line in raster[y:bottom+1:step]]
            matches += (crop(old) == a and crop(new) == b)
        return matches
    return sum(all(old[y+j][x:x+w] == a[j] and new[y+j][x:x+w] == b[j] for j in range(h))
               for y in range(len(old) - h + 1) for x in range(len(old[0]) - w + 1)
               if old[y][x:x+w] == a[0])


def effect(command, before, after):
    delta = [(x, y) for y, row in enumerate(before['frame']) for x, v in enumerate(row)
             if v != after['frame'][y][x]]
    xs = [x for x, _ in delta]
    ys = [y for _, y in delta]
    box = [min(xs), min(ys), max(xs), max(ys)] if delta else None
    return [command['id'], command.get('data'), len(delta), box, len(after['frames']), after['levelsCompleted']]


def bind_last_trial(value, before_ref, prior_sequence):
    # captureChoiceRationale binds only the just-acquired return, by sequence.
    # An unrelated reference, raw fact or command must still compare exactly.
    if value == dict(kind='noun', head='trial', article='the', evidenceActionRef=before_ref):
        return dict(kind='reference', unit='action', index=prior_sequence)
    if isinstance(value, list):
        return [bind_last_trial(x, before_ref, prior_sequence) for x in value]
    if isinstance(value, dict):
        return {k: bind_last_trial(v, before_ref, prior_sequence) for k, v in value.items()}
    return value


def read_run(artifact, sha, ref):
    require(artifact.sha == sha and re.fullmatch('[a-f0-9]{40}', sha), 'unexpected native SHA')
    run = unique((x for x, _, _ in artifact.rows('')), 'GLOB run')
    require(run['startLevel'] == run['parallelWorkers'] == 1 and run['mode'] == 'sic'
            and run['reason'] == 'target_levels_completed' and run['levels'] == len(COUNTS)
            and run['actions'] == len(run['effects']) == N and run['sourceDirty'] is False
            and run['sourceTreeFingerprint'] == run['frozenSourceTreeFingerprint'], 'run identity and completeness')
    require(run['rationaleAudit']['coverageComplete'] and all(run['rationaleAudit'][key] == 0 for key in
            ('invalidChoice', 'futureEvidence', 'foreignEvidence', 'untraceableEvidence')), 'rationale audit')
    document = artifact.data('.pairs.json')
    require(document['sourceSha'] == sha, 'text export SHA')
    pairs = [p for p in document['pairs'] if p['game'] == 'GLOB']
    require([p['action'] for p in pairs] == list(range(1, N+1)), 'text export order')
    require([s['actions'] for s in run['levelStats']] == COUNTS, 'action counts by level')
    levels = [lv for lv, count in enumerate(COUNTS, 1) for _ in range(count)]
    events = artifact.rows('.audit-events.jsonl')
    known, frames, citations, previous, session = {}, 0, 0, None, None
    no_crop, ambiguous, missing_choice, immediate = [], [], [], []
    trajectory, public = hashlib.sha256(), hashlib.sha256()
    signatures = []
    journal, bindings = [], []
    for row, offset, line in artifact.rows('.audit.jsonl'):
        if row['kind'] != 'action':
            require(row['kind'] in ('stop', 'audit-summary'), 'unexpected audit entry')
            if row['kind'] == 'audit-summary':
                require(row['eventTrace'] == run['eventTrace'] and row['rationaleAudit'] == run['rationaleAudit'],
                        'summary vs audit')
            continue
        i = len(signatures) + 1
        def check(ok, label):
            require(ok, f'{sha[:8]} A{i} {label}')
        pair = pairs[i-1]
        ev, summary, raw = pair['evidence'], row['summary'], row.get('rawChoice', {})
        before, after, command = row['publicBefore'], row['publicAfter'], row['command']
        receipt = row['receipt']
        native = receipt['nativeCheck']
        if session is None:
            session = row['sessionId']
        check(row['sessionId'] == receipt['sessionId'] == session and session, 'session')
        check(row['sequence'] == receipt['sequence'] == summary['action'] == i and
              row['availableDecision']['sequence'] == i-1 and row['acquiredState']['sequence'] == i, 'order')
        check(row['level'] == pair['level'] == before['level'] == receipt['fromLevel'] == levels[i-1]
              and after['level'] == receipt['toLevel'], 'level')
        check(pair['command'] == command and command['id'] == receipt['command'] == summary['command'], 'command')
        check(receipt.get('clickPosition') == ([command['data'][k] for k in ('x','y')] if command['id']==6 else None), 'click')
        check(receipt['frameCount'] == len(after['frames']) and command['id'] in before['availableActionIds'], 'frames/command')
        check(previous is None or previous == before, 'board discontinuity')
        check(ev['offset'] == offset and ev['bytes'] == len(line) and ev['sha256'] == digest(line)
              and Path(ev['file']).name == Path(artifact.stem+'.audit.jsonl').name, 'evidence byte range')
        before_ref = f"{session}:epoch:{before['level']}:revision:{i}:frame:{digest(encode(before['frame']))[:16]}"
        after_ref = f"{session}:epoch:{after['level']}:revision:{i+1}:frame:{digest(encode(after['frame']))[:16]}"
        check(row['decisionRef'] == ev['beforeRef'] == before_ref and ev['afterRef'] == native['observationRef'] == after_ref
              and native['boardFingerprint'] == after_ref[-16:], 'observation anchors')
        known[before_ref] = i
        check(ev['cited'] == raw.get('evidence', []) and set(ev['cited']) <= known.keys(), 'pre-decision citations')
        check(pair['choiceFacts'] == raw.get('facts') and pair['criterion'] == raw.get('criterion')
              and pair['observationFacts'] == native.get('observationFacts'), 'raw facts')
        if raw:
            choice = summary['choice']
            bound = {**raw, 'clause': bind_last_trial(raw['clause'], before_ref, i-1)}
            if bound != raw:
                trial = raw['facts']['previousTrial']
                prior = pairs[i-2]['observationFacts']
                check(i > 1 and before_ref in ev['cited'] and prior['beforeRef'] in ev['cited']
                      and trial['afterRef'] == before_ref == prior['afterRef']
                      and trial['beforeRef'] == prior['beforeRef'] and trial['moves'] == prior['moves'],
                      'trial binding to the preceding measured move sequence')
                bindings.append([i-1, i])
            check({k:v for k,v in choice.items() if k != 'capturedAt'} == bound
                  and choice['capturedAt']['observationRef'] == before_ref
                  and choice['capturedAt']['sequence'] == i-1, 'choice before execution')
        else:
            missing_choice.append(i)
        citations += len(ev['cited'])
        check(pair['inherited'] == dict(why=summary.get('rationale'),check=summary.get('expected'),
                                         observed=summary.get('result')), 'inherited text')
        check(pair['composed']['why'] == row['audit']['why']
              and pair['composed']['observed'] == next(iter(pair['observedCandidates']), None), 'active export')
        check(pair.get('deferredObserved') is None, 'unexpected deferred observation')
        if pair['proposedObserved']:
            facts = pair['observationFacts']
            check(facts['beforeRef'] == before_ref and facts['afterRef'] == after_ref
                  and facts['schema'] == pair['proposedSchema'], 'immediate return')
            immediate.append(i)
        proof = summary.get('proof')
        check(pair['proof'] == ({k:v for k,v in proof.items() if k in
              ('label','caption','beforeLabel','afterLabel','focus')} if proof else None), 'proof label')
        if proof:
            positions = crop_locations(proof, before, after, row)
            check(proof['action'] == i and positions > 0, 'proof crop vs public rasters')
            if positions > 1:
                ambiguous.append(i)
        else:
            no_crop.append(i)
        issued = next(events)[0]
        acquired = next(events)[0]
        check(issued['kind'] == 'executed' and acquired['kind'] == 'acquired'
              and issued['sequence'] == acquired['sequence'] == i and issued['sessionId'] == session
              and issued['command'] == command and issued['decisionRef'] == before_ref
              and issued['before'] == before and issued['after'] == after
              and issued.get('rawChoice', {}) == raw and issued['availableDecision'] == row['availableDecision']
              and set(issued['knownEvidence']) == known.keys()
              and acquired['receipt'] == receipt and acquired['acquiredState'] == row['acquiredState'], 'event order and identity')
        journal.append(digest(line))
        check(effect(command, before, after) == run['effects'][i-1][:6] == ref['effects'][i-1][:6], 'command and public effect vs F')
        trajectory.update(encode([command,after['frame'],after['frames'],after['level'],after['levelsCompleted'],after['state']]))
        public.update(encode([command,before,after]))
        frames += len(after['frames'])
        if i == N or levels[i] != levels[i-1]:
            lv = levels[i-1]
            stat, canonical = run['levelStats'][lv-1], ref['levelStats'][lv-1]
            check(stat['level'] == lv == after['levelsCompleted'] and stat['won'] and stat['budget'] == canonical['budget']
                  and stat['actions'] <= stat['budget']['actions'] and stat['scoredMs'] <= stat['budget']['activeTimeMs']
                  and stat['prefixHash'] == canonical['prefixHash'] == trajectory.hexdigest(), 'prefix vs F or budget')
        signatures.append(dict(command=command, before=digest(encode(before)), after=digest(encode(after)),
            anchors=[before_ref[len(session):],after_ref[len(session):]], cited=[known[c] for c in ev['cited']],
            proof=digest(encode(proof)), family=pair['family'], criterion=pair['criterion'],
            inheritedWhy=pair['inherited']['why'], inheritedCheck=pair['inherited']['check'],
            inheritedObserved=pair['inherited']['observed'], **pair['composed'], proposedObserved=pair['proposedObserved']))
        previous = after
    tail = []
    for event, _, raw_line in events:
        if event['kind'] == 'action':
            tail.append(digest(raw_line))
        else:
            require(event['kind'] in ('stop', 'audit-summary'), 'unexpected follow-up event')
    require(tail == journal and len(tail) == N, 'action logs vs audited bytes')
    require(trajectory.hexdigest() == run['trace'] == ref['trace'], 'trajectory SHA vs F')
    require(immediate == list(range(1,13)), 'expected 12 directly measured returns')
    return dict(sourceSha=sha, artifactSha256=artifact.zip_sha, sourceTreeFingerprint=run['sourceTreeFingerprint'],
                publicSha256=public.hexdigest(), trajectorySha256=trajectory.hexdigest(), afterFrames=frames,
                matchedProofCrops=N-len(no_crop), missingProofCrops=no_crop, multipleMatchingPositions=ambiguous,
                trialBindings=bindings, citationsAvailableAtDecision=citations, missingChoice=missing_choice, immediateObserved=immediate), signatures


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('candidate', type=Path)
    ap.add_argument('sha')
    ap.add_argument('--archive', type=Path, required=True)
    ap.add_argument('--reference', type=Path,
                    default=Path('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/GLOB.json'))
    args = ap.parse_args()
    f = args.reference.read_bytes()
    ref = json.loads(f)
    require(digest(f) == F_FILE and ref['sourceSha'] == F_SHA and ref['code'] == 'GLOB', 'F reference identity')
    old = Artifact(args.archive)
    require(old.zip_sha == BASE_ZIP, 'archived ZIP digest')
    a, old_rows = read_run(old, BASE_SHA, ref)
    b, new_rows = read_run(Artifact(args.candidate), args.sha, ref)
    changes = {key:[i for i,(x,y) in enumerate(zip(old_rows,new_rows,strict=True),1) if x[key] != y[key]]
               for key in old_rows[0]}
    require(all(not changes[key] for key in ('command','before','after','anchors')), 'archived public trace mismatch')
    fields = {}
    for name in ('why','check','observed','proposedObserved'):
        fields[name] = dict(changed=changes[name],
                            identicalPresent=sum(x[name] is not None and x[name] == y[name] for x,y in zip(old_rows,new_rows)),
                            absentBoth=sum(x[name] is None and y[name] is None for x,y in zip(old_rows,new_rows)))
    print(json.dumps(dict(schema='sic.lot5-glob-replay.v1', game='GLOB', referenceSha=F_SHA, referenceFileSha256=F_FILE,
                          archive=a, candidate=b, verifiedActions=N, actionsByLevel=COUNTS,
                          verifiedLevelPrefixes=len(COUNTS), verifiedRawRowsPerSource=N, verifiedExecutionAcquisitionPairsPerSource=N,
                          changes={k:v for k,v in changes.items() if k not in fields}, fields=fields,
                          policy='Identity and text comparison only. No editorial admission or viewer verification.'),
                     indent=2,ensure_ascii=False))


if __name__ == '__main__':
    main()
