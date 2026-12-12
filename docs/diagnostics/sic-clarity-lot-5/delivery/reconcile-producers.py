"""PR 325. From the repository root, run once before and once after npm run build.

The first pass compares both parents, then --write binds only previously active
fingerprints. The default mode checks the bound files and the generated registry.
Both parent commits must be available locally. This never creates editorial votes.
"""
import argparse
import hashlib
import json
import subprocess
from functools import lru_cache
from pathlib import Path

MAIN = '0831c47de2efed3467355569a24bf52a3ac141e9'
LOT = '967759ce09ab477871d52d7cfac154a56109024f'
ROOT = 'docs/diagnostics/sic-choice-rationale-109/'
THREE = 'docs/diagnostics/sic-clarity-lot-3/'
SCRIPT = 'scripts/verify-sic-integration-retained.mjs'
REGISTRY = 'scripts/sic-choice-rationale-reviewed.json'
PUBLIC = 'src/sic/choice-rationale-reviewed.json'
FILES = [ROOT + 'review-' + key + '.json' for key in
         ('ft09', 'esct', 'spor', 'recovery', 'scope', 'scope-b')] + [THREE + 'review-lot3.json']


def digest(data):
    return hashlib.sha256(data).hexdigest()


@lru_cache(None)
def original(ref, name):
    return subprocess.check_output(['git', 'show', ref + ':' + name])


def fingerprints(raw):
    rows = json.loads(raw)['sourceFingerprints']
    index = {row['path']: row['sha256'] for row in rows}
    assert len(rows) == len(index)
    return index


def substitute(raw, before, after):
    assert before.keys() == after.keys()
    for name, value in before.items():
        if value == after[name]:
            continue
        assert raw.count(value.encode()) == 1, name
        raw = raw.replace(value.encode(), after[name].encode())
    assert fingerprints(raw) == after
    return raw


def decisions(data):
    """Only source hashes may change in the approved records."""
    rows = json.loads(data)['criteria']
    for item in rows.values():
        for variant in item['variants']:
            for source in variant['sourceFingerprints']:
                del source['sha256']
    return rows


def compare():
    left, right = (original(ref, REGISTRY) for ref in (MAIN, LOT))
    assert json.loads(left)['counts'] == json.loads(right)['counts']
    assert decisions(left) == decisions(right)
    assert original(MAIN, PUBLIC) == original(LOT, PUBLIC)
    for file in FILES:
        base, lot = (original(ref, file) for ref in (MAIN, LOT))
        assert substitute(base, fingerprints(base), fingerprints(lot)) == lot, file
    for ref in (MAIN, LOT):
        receipt = json.loads(original(ref, THREE + 'admission-validation.json'))
        del receipt['catalogueSha256']
        if ref == MAIN:
            baseline = receipt
        else:
            assert receipt == baseline
    print('Seven catalogues and all 132 lot 3 checks agree apart from source hashes.')
    print('Both parents have the same approved entries and browser registry.')


def pin():
    writes, joins, parents = {}, {}, {}
    for file in FILES:
        base, lot = (original(ref, file) for ref in (MAIN, LOT))
        left, right = fingerprints(base), fingerprints(lot)
        active = left.copy()
        for name, before in left.items():
            # Preserve intentionally stale, unapproved scope entries verbatim.
            if before != digest(original(MAIN, name)):
                assert '/review-scope' in file, name
                continue
            data = Path(name).read_bytes()
            assert b'<<<<<<<' not in data, name
            current = digest(data)
            if current != before:
                assert joins.setdefault(name, [current, before]) == [current, before]
                active[name] = current
        raw = substitute(base, left, active)
        assert substitute(raw, active, left) == base
        assert substitute(raw, active, right) == lot
        writes[file] = raw
        parents[file] = [digest(base), digest(lot),
                         {k: v for k, v in right.items() if v != left[k]}]
    name = THREE + 'admission-validation.json'
    receipt = original(MAIN, name)
    writes[name] = receipt.replace(json.loads(receipt)['catalogueSha256'].encode(),
                                   digest(writes[THREE + 'review-lot3.json']).encode())
    return writes, joins, parents


def verifier(joins, parents):
    data = original(MAIN, SCRIPT).decode()
    marker = 'const checked = new Set();'
    assert data.count(marker) == 1
    code = """// PR 325. Validate the actual producers before undoing only the recorded
// substitutions. The older checks below run on the reconstructed main catalogues.
const lot5Join = JOINS;
const lot5Parents = PARENTS;
const beforeLot5 = new Map(), checkedLot5 = new Set();
for (const [file, [mainHash, lotHash, branchSources]] of Object.entries(lot5Parents)) {
  const raw = bytes(file).toString();
  let main = raw, lot = raw;
  for (const {path, sha256} of JSON.parse(raw).sourceFingerprints) {
    const [current, previous] = lot5Join[path] ?? [sha256, sha256];
    if (lot5Join[path]) {
      assert.equal(sha256, current, file + ' current binding ' + path);
      assert.equal(digest(bytes(path)), current, path + ' current source');
      checkedLot5.add(path);
    }
    main = main.replace(sha256, previous);
    lot = lot.replace(sha256, branchSources[path] ?? previous);
  }
  assert.equal(digest(main), mainHash, file + ' main 0831c47d');
  assert.equal(digest(lot), lotHash, file + ' C9 967759ce');
  beforeLot5.set(file, main);
}
assert.equal(checkedLot5.size, Object.keys(lot5Join).length);
const producerAtLot4 = file => lot5Join[file]?.[1] ?? digest(bytes(file));

"""
    code = code.replace('JOINS', json.dumps(joins, indent=2)).replace('PARENTS', json.dumps(parents, indent=2))
    for old, new in [
        ('const raw = bytes(file).toString();', 'const raw = beforeLot5.get(file);'),
        ('assert.equal(digest(bytes(path)), source, path);', 'assert.equal(producerAtLot4(path), source, path);'),
        ('raw = bytes(name).toString();', 'raw = beforeLot5.get(name);'),
        ('const actual = digest(bytes(source.path));', 'const actual = producerAtLot4(source.path);'),
        ('producerCount: checked.size', 'producerCount: checked.size, lot5Producers: checkedLot5.size'),
    ]:
        assert data.count(old) == 1, old
        data = data.replace(old, new)
    return data.replace(marker, code + marker).encode()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--compare', action='store_true', help='compare the two parents only')
    mode.add_argument('--write', action='store_true', help='bind the merged producer files')
    args = parser.parse_args()
    compare()
    if args.compare:
        return
    writes, joins, parents = pin()
    writes[SCRIPT] = verifier(joins, parents)
    print('Checked replacements for', len(joins), 'producers.')
    for file, data in writes.items():
        if args.write:
            Path(file).write_bytes(data)
        else:
            assert Path(file).read_bytes() == data, file
    if not args.write:
        merged = Path(REGISTRY).read_bytes()
        assert decisions(merged) == decisions(original(MAIN, REGISTRY))
        for key in ['counts', 'pending', 'diagnostics', 'missingCatalogues']:
            assert json.loads(merged)[key] == json.loads(original(MAIN, REGISTRY))[key], key
        assert Path(PUBLIC).read_bytes() == original(MAIN, PUBLIC)
        print(json.loads(merged)['counts'])


if __name__ == '__main__':
    main()
