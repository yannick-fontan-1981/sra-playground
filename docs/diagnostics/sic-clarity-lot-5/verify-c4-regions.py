"""Read the three relevant reader ZIPs. Check changed regions directly on public boards."""
import json
import sys
import zipfile

CASES = {
    "TRIA": [6, 8, 9, 10],
    "GMAP": [17, 18, 19, 20, 21],
    "GRAV": [19, 20, 21, 22, 23],
    "TR87": [161, 163, 165],
}

def components(before, after):
    assert len(before) == len(after)
    assert all(len(a) == len(b) for a, b in zip(before, after))
    pending = {(x, y) for y, row in enumerate(before) for x, v in enumerate(row) if v != after[y][x]}
    while pending:
        group = [pending.pop()]
        for x, y in group:
            for point in ((x, y-1), (x, y+1), (x-1, y), (x+1, y)):
                if point in pending:
                    pending.remove(point)
                    group.append(point)
        xx, yy = zip(*group)
        yield [len(group), min(xx)+1, min(yy)+1, max(xx)+1, max(yy)+1]

def verify(row, text):
    game, n = row["code"], row["sequence"]
    before, after = (row[key]["frame"] for key in ("publicBefore", "publicAfter"))
    regions = sorted(components(before, after), reverse=True)
    if game == "GRAV":
        if n != 21:
            assert not regions
        else:
            assert len(row["publicAfter"]["frames"]) == 18
            assert sum(v[0] for v in regions) == 139
            old, new = [{(x,y) for y,line in enumerate(board) for x,v in enumerate(line) if v == 14}
                        for board in (before, after)]
            assert len(old-new) == 15 and {(x-28,y+32) for x,y in old-new} == new-old
    elif game == "TR87":
        assert sorted(r[0] for r in regions) == [1,15] if n == 163 else len(regions) == (4 if n == 165 else 2)
    elif game == "GMAP" and n == 21:
        assert len(regions) == 11 and regions[0][0] == 793
    else:
        for count,x,y,u,v in regions:
            if count == 1:
                assert f"Pixel ({x}, {y}) changed from" in text
            else:
                assert f"{count} connected pixels changed between pixel ({x}, {y}) and pixel ({u}, {v})" in text
    return regions

if __name__ == "__main__":
    measurements = {}
    for filename in sys.argv[1:]:
        with zipfile.ZipFile(filename) as z:
            fields = {(f["game"], f["n"]): f["fields"][2] for f in json.loads(z.read("fields.json"))}
            for line in z.open("run.jsonl.audit.jsonl"):
                row = json.loads(line)
                if row["kind"] != "action":
                    continue
                g, n = row["code"], row["sequence"]
                if n not in CASES.get(g, []):
                    continue
                options = fields[g, n]["options"]
                text = (options[0].get("text") if options else "") or ""
                measurements[f"{g}/{n}"] = verify(row, text)
    assert len(measurements) == sum(map(len, CASES.values()))
    print(json.dumps(measurements, sort_keys=True))
