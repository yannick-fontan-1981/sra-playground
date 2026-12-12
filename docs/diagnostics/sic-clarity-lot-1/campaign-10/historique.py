#!/usr/bin/env python3
"""Append the C10 measurement and editorial columns to the C1–C9 evidence."""
import argparse, csv, hashlib, io, json
from decimal import Decimal as D, ROUND_HALF_UP
from pathlib import Path

ROOT = Path("docs/diagnostics/sic-clarity-lot-1")
HISTORY = "historique-editorial.csv"
BASE = "jeu,campagne,note,clarte,fidelite,enchainement,preuves,couverture_decisive,why,check,observed,blancs,orange,triplets,champs,commandes,resets,source_depuis_lot_1".split(",")
EXTRA = "variation_blancs,variation_triplets,blancs_revises_documentes,variantes_ecartees_documentees,acquis_ou_repere,limite_de_la_campagne,sha256_source".split(",")
def sha(data):
    return hashlib.sha256(data).hexdigest()
def table(data):
    return list(csv.reader(io.StringIO(data.decode("utf-8"), newline=""), strict=True))
def digest(campaign, row, previous, note, count, notes_hash):
    g = row[0]
    assert row[1] == "C"+str(campaign) and row[-1] == f"campaign-{campaign}/notes.json", row
    assert previous[:2] == [g, "C"+str(campaign-1)]
    score = "tenth" if campaign == 10 else "ninth"
    assert [D(x) for x in row[2:8]] == [D(str(n)) for n in [note[score], *note["scores"]]], g
    assert (sum(map(D,row[3:8]))/5).quantize(D(".1"),rounding=ROUND_HALF_UP) == D(row[2]), g
    assert D(row[7]) == D(str(count["coverage"]["score"])), g
    assert list(map(int,row[8:15])) == [*count["after"], count["white"], count["orange"], count["triplets"], count["fields"]], g
    assert count["before"] == list(map(int,previous[8:11])) and row[15:17] == previous[15:17], g
    assert count["white"] == sum(count["after"]) and count["white"] + count["orange"] == 3*(int(row[15])+int(row[16])), g
    assert count["newFields"] == int(row[11])-int(previous[11]), g
    assert note["gain"].strip() and note["limits"].strip()
    return [str(count["newFields"]), str(int(row[13])-int(previous[13])), str(count["revised"]), str(count["withheld"]), note["gain"], note["limits"], notes_hash]
def sources(folder):
    nb = (folder/"notes.json").read_bytes()
    cb = (folder/"counts.json").read_bytes()
    notes = json.loads(nb)["reviews"]
    counts = json.loads(cb)
    assert len(notes) == len(counts) == 21
    return {x["game"]:x for x in notes}, {x["game"]:x for x in counts}, sha(nb), sha(cb)
def build(root):
    c9,c10 = root/"campaign-9",root/"campaign-10"
    raw = (c9/HISTORY).read_bytes()
    lines = raw.splitlines(keepends=True)
    old=table(raw)
    assert old[0] == BASE + EXTRA and len(old)==len(lines)==190 and all(l.endswith(b"\r\n") for l in lines)
    previous_rows = [r[:len(BASE)] for r in old]
    assert previous_rows == table((c9/"comparaison-C1-C9.csv").read_bytes())
    nb9, cb9, nh9, _ = sources(c9)
    nb, cb, nh, ch = sources(c10)
    comparison = (c10/"comparaison-C1-C10.csv").read_bytes()
    rows = table(comparison)
    assert len(rows) == 211 and rows[0] == BASE and all(len(r)==len(BASE) for r in rows)
    assert [r for r in rows if r[1] != "C10"] == previous_rows
    games = [r[0] for r in rows[10::10]]
    assert len(set(games))==21 and set(games)==nb9.keys()==cb9.keys()==nb.keys()==cb.keys()
    out = bytearray(lines[0])
    for i,g in enumerate(games):
        j=9*(i+1)
        assert [r[:2] for r in rows[i*10+1:i*10+11]] == [[g,'C'+str(n)] for n in range(1,11)]
        # Confirm each of the seven appended columns against C9 before producing C10.
        assert old[j][len(BASE):] == digest(9,previous_rows[j],previous_rows[j-1],nb9[g],cb9[g],nh9), g
        out.extend(b''.join(lines[j-8:j+1]))
        row = rows[10*(i+1)]
        extra = digest(10,row,previous_rows[j],nb[g],cb[g],nh)
        buf=io.StringIO(newline="")
        csv.writer(buf,lineterminator="\r\n").writerow(row+extra)
        out.extend(buf.getvalue().encode("utf-8"))
    final = table(out)
    assert [r for r in final if r[1] != 'C10'] == old
    assert [r[:len(BASE)] for r in final] == rows
    assert sum(int(r[15]) for r in rows[10::10])==3886 and sum(int(r[16]) for r in rows[10::10])==1
    return bytes(out),{"rows":210,"oldRowsPreserved":189,"sha256":{HISTORY:sha(out),"notes.json":nh,"counts.json":ch,"comparaison-C1-C10.csv":sha(comparison),"../campaign-9/"+HISTORY:sha(raw)}}
if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--check", action="store_true")
    args=p.parse_args()
    data,receipt=build(ROOT)
    destination=ROOT/"campaign-10"/HISTORY
    if args.check:
        assert destination.read_bytes()==data, destination
    else:
        destination.write_bytes(data)
    print(json.dumps(receipt,ensure_ascii=False,indent=2))
