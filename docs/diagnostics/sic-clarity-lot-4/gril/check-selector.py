"""Recheck the retained selector evidence without replaying a game.

Run with Python 3 and the immutable native archive as the first argument.
This is a diagnostic for GRIL, never an input to the agent or the renderer.
"""
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile


def sha(data):
    return hashlib.sha256(data).hexdigest()


def frame(row, key):
    value = row[key]
    raw = json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()
    assert sha(raw) == row["beforeSha256" if key == "publicBefore" else "afterSha256"]
    return value["frame"]


def selector(board, x):
    # Top row, one-pixel white border around a solid control.
    assert all(board[y][i] == 0 for y in (1, 7) for i in range(x-4, x+5))
    assert all(board[y][i] == 0 for y in range(2, 7) for i in (x-4, x+4))
    ink = board[4][x]
    assert all(board[y][i] == ink for y in range(2, 7) for i in range(x-3, x+4))
    assert all(any(board[y][column] == ink for y in range(48, 60)
                   for column in range(left, left+8)) for left in range(3, 54, 10))
    return ink


def main(path):
    assert sha(path.read_bytes()) == "92c781008a3c5cc29d67bd9a226841a09f2d0603928e23d9bc81f7f712c5e53d"
    with ZipFile(path) as archive:
        rows = json.loads(archive.read("GRIL-review.json"))["rows"]
        journal = archive.read("candidate.jsonl.audit.jsonl")
    output = []
    for seq, witness_id, origin, dest in [(40,29,11,21),(41,32,21,31),(42,35,31,41),(43,None,41,11)]:
        row = rows[seq-1]
        assert row["sequence"] == seq and row["level"] == 6
        assert row["beforeSha256"] == rows[seq-2]["afterSha256"]
        location = row["location"]
        offset = location["offset"]
        line = journal[offset:offset+location["bytes"]]
        assert sha(line) == location["sha256"]
        assert json.loads(line)["decisionRef"] == row["decisionRef"]
        before, after = frame(row, "publicBefore"), frame(row, "publicAfter")
        assert row["command"] == {"id":6, "data":{"x":dest,"y":4}}
        start, end = selector(before, origin), selector(after, dest)
        assert start != end and before[4][dest] == end
        assert before[10:42] == after[10:42]
        assert before[48:60] != after[48:60]
        facts = row["choice"]["facts"]
        if witness_id is not None:
            preview = facts["preview"]
            assert preview["from"] == [2*origin,8] and preview["indicated"] == [2*dest,8]
            assert preview["peers"] == [] and preview["basis"] == "observed_in_previous_level"
            w = preview["witness"]
            old = rows[witness_id-1]
            assert old["level"] == 5 and old["receipt"]["nativeCheck"]["observationRef"] == w["after"]
            assert w["before"] == rows[witness_id-2]["receipt"]["nativeCheck"]["observationRef"]
            assert w["arrived"] == w["indicated"]
            controls = old["choice"]["facts"]["display"]["controls"]
            anchor = controls[(dest-11)//10]
            assert anchor["point"] == [w["arrived"][0]//2,4] and anchor["palette"] == end
            assert w["command"] != preview["command"]
            assert old["command"]["data"] == {"x":w["arrived"][0]//2, "y":w["arrived"][1]//2}
            assert row["criterion"] == "prepared.recheck_witnessed_preview"
        else:
            assert row["criterion"] == "catalogue.joint.read_unseen_cards"
            assert facts["choice"]["palette"] == end and facts["display"]["palette"] == start
            assert all(subject["palette"] != end for subject in facts["subjects"])
        output.append(dict(sequence=seq, witness=witness_id, fromInk=start, toInk=end,
                           center=[dest+1,5], receipt=location, before=row["beforeSha256"],
                           after=row["afterSha256"], criterion=row["criterion"],
                           legacy=row["legacy"], composed=row["composed"]))
    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
