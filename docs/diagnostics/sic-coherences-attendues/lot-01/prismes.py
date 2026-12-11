"""Recouper les deux sources PRSM historiques, sans démarrer le jeu."""
import hashlib
import json
from pathlib import Path
import sys

from verifier import read, ROOT, G01, check, NATIVE


def verify(folder):
    meta = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))["prismes"]

    def get(name, key):
        data = (folder / name).read_bytes()
        check(hashlib.sha1(f"blob {len(data)}\0".encode()+data).hexdigest() == meta[key], name)
        return json.loads(data)

    site = get("site-sic.json", "site_sic_blob_git")
    native = get("sic-integration.json", "natif_sic_blob_git")
    check(site["source"] == meta["site_385"] and site["version"] == 385 and
          site["run"]["end"]["actions"] == 494 and site["run"]["end"]["levelsSolved"] == 1,
          "session site")
    check(site["timeline"]["planWhyA1through25"] == site["timeline"]["planWhyA35through59"],
          "comparaison des préfixes")
    archive = json.loads((G01.parent / "G03/PRSM-clics.json").read_text(encoding="utf-8"))
    check(native["sha"] == NATIVE and native["trajectory"] == archive["secondRun"]["trajectorySha256"]
          and len(native["events"]) == 555, "session native")
    for i, event in enumerate(native["events"], 1):
        check([event[k] for k in ("level", "action", "frames", "pixels", "completed")] ==
              archive["rows"][i-1], f"natif A{i}")
    for f in read():
        if f["jeu"] != "PRSM":
            continue
        k = f["avant_action"]
        check(f"A{k}" in site["excerptsInDisplayCoordinates"] and
              k in dict(site["observations"]), f"site A{k}")
        event = native["events"][k-1]
        check(f["natif"] == dict(action=event["revision"], xy=event["action"],
              pixels=event["pixels"], famille=event["family"]), f"natif A{k}")
    print("PRSM · site 385, deux extraits et 555 retours natifs séparés")


if __name__ == "__main__":
    verify(Path(sys.argv[1]))
