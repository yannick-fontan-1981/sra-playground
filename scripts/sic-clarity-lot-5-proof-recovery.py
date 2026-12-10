"""Reopen exact lot-5 proof bytes without replaying archived games.
All images are nearest-neighbour renderings of public palette indices.
This script does not admit sentences or change a producer.
"""
import base64
import hashlib
import json
import math
import re
import sys

RELAY_ONLY = "--relay-only" in sys.argv
PLACEMENT = "--placement-links" in sys.argv
CONCISE = "--concise" in sys.argv or PLACEMENT
FOLLOWUP = "--final-followup" in sys.argv or RELAY_ONLY or CONCISE
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

INPUT = Path("lot5-proof-inputs")
OUTPUT = Path("lot5-artifacts/review-images")
OUTPUT.mkdir(parents=True, exist_ok=True)
SPECS = {
    "efef": (INPUT / "efef", "series-3b"),
    "2d56": (INPUT / "2d56", "series-235-final"),
    "8c28": (INPUT / "8c28", "series-6-final"),
    "9b66": (INPUT / "9b66", "series-7"),
    "72ce": (INPUT / "72ce", "series-47-final"),
    "599f": (INPUT / "599f", "series-34-final"),
    "7f82": (INPUT / "7f82", "series-2b"),
    "db100": (INPUT / "db100", "series-7b-final"),
    "b60": (INPUT / "b60", "priority"),
    "8c8a": (INPUT / "8c8a", "series-final-followup"),
    "previous": (INPUT / "previous", "series-concise"),
    "current": (Path("lot5-artifacts"), "series-concise" if CONCISE else "series-final-followup" if FOLLOWUP else "series-7b-final"),
}
indices = {}
verified = {}
def source(key):
    if key not in indices:
        root, stem = SPECS[key]
        matches = list(root.rglob(stem + ".jsonl.pairs.json"))
        assert len(matches) == 1, (key, "pairs not unique", matches)
        obj = json.loads(matches[0].read_text())
        indices[key] = (matches[0].parent, obj, {(r["game"], r["action"]): r for r in obj["pairs"]})
    return indices[key]

def action(key, game, number):
    root, obj, ix = source(key)
    pair = ix[(game, number)]
    ev = pair["evidence"]
    audit = root / Path(ev["file"]).name
    with audit.open("rb") as stream:
        stream.seek(ev["offset"])
        raw = stream.read(ev["bytes"])
    assert hashlib.sha256(raw).hexdigest() == ev["sha256"], (key, game, number, "raw hash")
    row = json.loads(raw)
    assert row["sequence"] == number and row.get("code", row.get("game")) == game
    verified[(key, game, number)] = ev["sha256"]
    return pair, row

def compare(old, new, game):
    _, old_obj, old_ix = source(old)
    _, new_obj, new_ix = source(new)
    ids = sorted(a for g, a in old_ix if g == game)
    assert ids == sorted(a for g, a in new_ix if g == game), (old, new, game, "action roster")
    changed = {"proofBeforeAfter": [], "publicFramesPalette": [], "command": [], "proofMetadata": []}
    for number in ids:
        p0, r0 = action(old, game, number)
        p1, r1 = action(new, game, number)
        a = r0.get("summary", {}).get("proof") or {}
        b = r1.get("summary", {}).get("proof") or {}
        if [a.get("before"), a.get("after")] != [b.get("before"), b.get("after")]:
            changed["proofBeforeAfter"].append(number)
        public = lambda r: [{k: (r.get(side) or {}).get(k) for k in ("frame", "frames", "palette")} for side in ("publicBefore", "publicAfter")]
        if public(r0) != public(r1):
            changed["publicFramesPalette"].append(number)
        if r0.get("command") != r1.get("command"):
            changed["command"].append(number)
        if p0.get("proof") != p1.get("proof"):
            changed["proofMetadata"].append(number)
    result = {"game": game, "oldSource": old_obj["sourceSha"], "newSource": new_obj["sourceSha"],
              "actions": len(ids), "rawHashesVerified": len(ids) * 2, "changes": changed}
    print("LOT5_PROOF_COMPARE " + json.dumps(result, separators=(",", ":")))
    assert not changed["publicFramesPalette"] and not changed["command"], result
    return result

if PLACEMENT:
    comparisons = [compare("previous", "current", game) for game in ("VALV", "VOIS")]
elif CONCISE:
    comparisons = [compare("8c8a", "current", "VALV"), compare("db100", "current", "VOIS")]
else:
    comparisons = [] if RELAY_ONLY else ([compare("db100", "current", "VC33"), compare("b60", "current", "VALV")] if FOLLOWUP else [
        compare("efef", "2d56", "KATA"),
        compare("7f82", "2d56", "CASC"),
        compare("2d56", "current", "GMAP"),
        compare("599f", "72ce", "ONDE"),
        compare("9b66", "72ce", "TRIA"),
        compare("9b66", "current", "VC33"),
        compare("9b66", "current", "VOIS"),
    ])
(OUTPUT / "proof-comparison.json").write_text(json.dumps(comparisons, indent=2) + "\n")

def locate(crop, board):
    if not crop or not board:
        return []
    h, w = len(crop), len(crop[0])
    if h > len(board) or w > len(board[0]):
        return []
    return [(x, y, x + w - 1, y + h - 1)
            for y in range(len(board) - h + 1)
            for x in range(len(board[0]) - w + 1)
            if board[y][x:x+w] == crop[0] and all(board[y+j][x:x+w] == crop[j] for j in range(1, h))]

def verify_crops(key, game):
    _, obj, ix = source(key)
    details = []
    for g, number in sorted(ix):
        if g != game:
            continue
        pair, row = action(key, game, number)
        proof = row.get("summary", {}).get("proof") or {}
        before, after = row.get("publicBefore") or {}, row.get("publicAfter") or {}
        before_candidates = [("before action", before.get("frame"))] + [(i+1, f) for i, f in enumerate(after.get("frames") or [])]
        before_sites = [{"frame": label, "boxes": hits} for label, board in before_candidates
                        if (hits := locate(proof.get("before"), board))]
        candidates = [(i+1, f) for i, f in enumerate(after.get("frames") or [])] + [("settled", after.get("frame"))]
        after_sites = [{"frame": label, "boxes": hits} for label, board in candidates
                       if (hits := locate(proof.get("after"), board))]
        details.append({"action": number, "beforeSites": before_sites, "afterSites": after_sites,
                        "beforePresent": bool(proof.get("before")), "afterPresent": bool(proof.get("after")),
                        "focus": proof.get("focus"), "label": proof.get("afterLabel")})
    result = {"game": game, "sourceSha": obj["sourceSha"], "actions": len(details), "crops": details}
    path = OUTPUT / (game.lower() + "-proof-crops.json")
    path.write_text(json.dumps(result, indent=2) + "\n")
    missing = [d["action"] for d in details if (d["beforePresent"] and not d["beforeSites"]) or (d["afterPresent"] and not d["afterSites"])]
    print("LOT5_PROOF_CROPS " + json.dumps({"game": game, "sourceSha": obj["sourceSha"], "actions": len(details), "unlocated": missing}))
    return result

crop_jobs = (["VALV", "VOIS"] if CONCISE else ["VC33", "VALV"] if FOLLOWUP else ["VC33", "VOIS"])
crop_sources = [("current", game) for game in crop_jobs]
if not FOLLOWUP:
    crop_sources += [("72ce", "TRIA"), ("2d56", "KATA")]
for key, game in ([] if RELAY_ONLY else crop_sources):
    verify_crops(key, game)

try:
    FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
    TITLE = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 17)
except OSError:
    FONT = TITLE = ImageFont.load_default()

def raster(rows, palette):
    assert rows and all(len(r) == len(rows[0]) for r in rows)
    im = Image.new("RGB", (len(rows[0]), len(rows)))
    for y, row in enumerate(rows):
        for x, ink in enumerate(row):
            assert isinstance(ink, int) and 0 <= ink < len(palette), ("palette index", ink, len(palette))
            im.putpixel((x, y), tuple(bytes.fromhex(palette[ink].lstrip("#")[:6])))
    return im

def paste(board, palette, canvas, xy, maximum):
    if not board:
        ImageDraw.Draw(canvas).text(xy, "No native image", fill="#eeb879", font=FONT)
        return
    im = raster(board, palette)
    scale = min(maximum[0] / im.width, maximum[1] / im.height)
    size = (max(1, round(im.width*scale)), max(1, round(im.height*scale)))
    canvas.paste(im.resize(size, Image.Resampling.NEAREST), xy)

def measured_after(pair, row):
    after = row.get("publicAfter") or {}
    frames = after.get("frames") or []
    proof = row.get("summary", {}).get("proof") or {}
    match = re.search(r"(?:Animation )?[Ff]rame (\d+)", proof.get("afterLabel", ""))
    facts = pair.get("observationFacts") or (pair.get("deferredObserved") or {}).get("facts") or {}
    number = int(match.group(1)) if match else facts.get("animationFrame")
    if not isinstance(number, int):
        index = facts.get("frameIndex")
        if not isinstance(index, int):
            index = (facts.get("completion") or {}).get("frameIndex")
        number = index + 1 if isinstance(index, int) else None
    if isinstance(number, int) and 1 <= number <= len(frames):
        return frames[number-1], "Native animation frame " + str(number)
    if facts.get("kind") == "completion-unobserved":
        return after.get("frame"), "Settled return; old-board final effect unobserved"
    return after.get("frame"), "Settled return of this action"

image_manifest = []
def sheet(key, game, numbers, name):
    _, obj, ix = source(key)
    row_height = 454
    canvas = Image.new("RGB", (1160, 48 + row_height*math.ceil(len(numbers)/2)), "#141922")
    draw = ImageDraw.Draw(canvas)
    draw.text((14, 10), game + " — public boards and native proof crops — " + obj["sourceSha"][:8], font=TITLE, fill="#ffffff")
    for index, number in enumerate(numbers):
        pair, row = action(key, game, number)
        x, y = 14 + (index % 2)*576, 45 + (index // 2)*row_height
        gesture = 1 + sum(1 for (g, a), p in ix.items() if g == game and p["level"] == pair["level"] and a < number)
        draw.text((x, y), "A%d / L%d gesture %d" % (number, pair["level"], gesture), font=TITLE, fill="#f3d57a")
        before = row.get("publicBefore") or {}
        palette = before.get("palette") or (row.get("publicAfter") or {}).get("palette")
        assert palette, (key, game, number, "missing public palette")
        after_board, label = measured_after(pair, row)
        proof = row.get("summary", {}).get("proof") or {}
        before_board, before_label = before.get("frame"), "Before action"
        before_match = re.search(r"(?:Animation )?[Ff]rame (\d+)", proof.get("beforeLabel", ""))
        returned_frames = (row.get("publicAfter") or {}).get("frames") or []
        if before_match and 1 <= int(before_match.group(1)) <= len(returned_frames):
            before_board = returned_frames[int(before_match.group(1))-1]
            before_label = "Native animation frame " + before_match.group(1)
        draw.text((x, y+25), before_label, font=FONT, fill="#dddddd")
        draw.text((x+280, y+25), label, font=FONT, fill="#dddddd")
        paste(before_board, palette, canvas, (x, y+46), (256, 256))
        paste(after_board, palette, canvas, (x+280, y+46), (256, 256))
        proof = row.get("summary", {}).get("proof") or {}
        draw.text((x, y+307), "Native proof: before", font=FONT, fill="#a9c8ed")
        draw.text((x+280, y+307), "Native proof: after", font=FONT, fill="#a9c8ed")
        paste(proof.get("before"), palette, canvas, (x, y+327), (256, 112))
        paste(proof.get("after"), palette, canvas, (x+280, y+327), (256, 112))
    path = OUTPUT / name
    canvas.save(path)
    data = path.read_bytes()
    encoded = base64.b64encode(data).decode("ascii")
    parts = [encoded[i:i+24000] for i in range(0, len(encoded), 24000)]
    meta = {"path": str(path), "filename": name, "sourceSha": obj["sourceSha"], "game": game,
            "actions": numbers, "sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data), "parts": len(parts)}
    image_manifest.append(meta)
    print("LOT5_PROOF_IMAGE " + json.dumps(meta, separators=(",", ":")))
    for n, part in enumerate(parts):
        print("LOT5_PROOF_IMAGE_DATA " + json.dumps({"filename": name, "part": n, "base64": part}, separators=(",", ":")))

followup_sheets = [
    ("current", "VC33", [26,38,40,46,98,105], "vc33-followup-part1.png"),
    ("current", "VC33", [99,101,114,178,192], "vc33-followup-part2.png"),
    ("current", "VALV", [1,4,7,8,10,11], "valv-followup-part1.png"),
    ("current", "VALV", [13,14,18,21,25,26], "valv-followup-part2.png"),
    ("current", "VALV", [33,41,42,56,57], "valv-followup-part3.png"),
]
if CONCISE:
    followup_sheets = [
        ("current", "VALV", [21,24,25,26,34,35], "valv-concise-threshold.png"),
        ("current", "VALV", [41,42,43,44,45,46], "valv-concise-gates.png"),
        ("current", "VALV", [47,49,50,51,56,57], "valv-concise-retry.png"),
        ("current", "VOIS", [126,152,170,179,180,181], "vois-concise-witness.png"),
        ("current", "VOIS", [182,183,184,185,195,196], "vois-concise-reuse.png"),
    ]
if PLACEMENT:
    followup_sheets.extend([
        ("current", "VALV", [1,2,3,4,5,6], "valv-fields.png"),
        ("current", "VOIS", [115,116,134,139,169,170], "vois-vacancies.png"),
    ])
if RELAY_ONLY:
    followup_sheets = [("current", "VALV", [44,46,48], "valv-final-incoming-relay.png")]
for key, game, ids, name in (followup_sheets if FOLLOWUP else [
    ("8c28", "TEQU", [1,2,3,4,5,6,7,8], "tequ-stages-8c289c99.png"),
    ("8c28", "TEQU", [27,28,41,50,51,106], "tequ-supports-8c289c99.png"),
    ("8c28", "TR87", [9,10,16,35,70,95], "tr87-learning-8c289c99.png"),
    ("8c28", "TR87", [129,132,151,170,180,197], "tr87-rules-8c289c99.png"),
    ("8c28", "TR87", [26,63,91,121,150,199], "tr87-witnesses-8c289c99.png"),
    ("2d56", "KATA", [3,15,20,45,46,68], "kata-final-part1-2d56bdb4.png"),
    ("2d56", "KATA", [69,75,80,103,106,144], "kata-final-part2-2d56bdb4.png"),
    ("72ce", "ONDE", [24,25,26,41,43,44], "onde-final-72ce3f1f.png"),
    ("72ce", "TRIA", [16,25,26,33,64,87], "tria-final-part1-72ce3f1f.png"),
    ("72ce", "TRIA", [97,98,104,110,111,119], "tria-final-part2-72ce3f1f.png"),
    ("current", "VC33", [26,38,40,46,98,105], "vc33-final-part1.png"),
    ("current", "VC33", [114,178,192], "vc33-final-part2.png"),
    ("current", "VOIS", [27,59,70,116,125,152], "vois-final-part1.png"),
    ("current", "VOIS", [170,182,184,196], "vois-final-part2.png"),
    ("current", "GMAP", [33,42,47,56,66,69], "gmap-final-revelations.png"),
]):
    sheet(key, game, ids, name)

manifest = {"schema": "sic.lot5-proof-recovery.v1", "rawAnchorsVerified": len(verified),
            "comparisons": comparisons, "images": image_manifest,
            "policy": "Exact archived public data; visual inspection and sentence admission remain separate."}
(OUTPUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print("LOT5_PROOF_RECOVERY " + json.dumps(manifest, separators=(",", ":")))

for key in (("current",) if FOLLOWUP else ("8c28", "2d56", "72ce", "current")):
    root, stem = SPECS[key]
    path = root / "decisive-coverage.json"
    quality = json.loads(path.read_text())
    (OUTPUT / ("decisive-coverage-" + quality["sourceSha"][:8] + ".json")).write_text(json.dumps(quality, indent=2) + "\n")
    print("LOT5_QUALITY " + json.dumps(quality, separators=(",", ":")))
