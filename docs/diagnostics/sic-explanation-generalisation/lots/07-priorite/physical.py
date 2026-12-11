"""Post hoc audit only. python physical.py L5.jsonl > effects.json
Use settled observations, including all imposed steps from the start of G50T L5.
Scene geometry is read from a recorded proposal. No plan, route, future return
or engine module is used to identify an effect. No inference behind a sprite.
"""
import json
import sys
from pathlib import Path

if not __debug__:
    raise RuntimeError("Enable assertions")


def history(row):
    choice = (row.get("summary") or {}).get("choice") or {}
    return (choice.get("facts") or {}).get("history") or {}


def points(at, offsets):
    return {(at[0]+x, at[1]+y) for x, y in offsets}


def sample(frame, area):
    return tuple(frame[y][x] for x, y in sorted(area))


def solid(frame, area, ink):
    return set(sample(frame, area)) == {ink}


def audit(rows):
    h = next((history(r) for r in rows if history(r).get("preparations")), None)
    if not h:
        return {"unknown": "missing_public_geometry"}
    scene, probes = h["scene"], h["preparations"]
    body = scene["body"]
    actor, floor, mask = body["palette"], body["floor"], body["mask"]
    start, q = tuple(body["start"]), body["quantum"]
    box = [(x, y) for x in range(body["size"][0]) for y in range(body["size"][1])]
    slots = [{(x, y) for x in range(l, r+1) for y in range(t, b+1)} for l, t, r, b in scene["slots"]]
    indicators = set.union(*slots)
    shifts = {tuple(p["node"]["position"]): p for p in probes}
    holds = [node for node in scene["nodes"] if tuple(node["position"]) not in shifts]
    assert len(mask) == 24 and len(box) == 25 and len(shifts) == 2 and len(holds) == 1
    initial = rows[0]["publicBefore"]["frame"]
    assert solid(initial, points(start, mask), actor)
    hold = holds[0]
    support = {tuple(p) for p in hold["peer_support"]}
    gap = min(x for x, _ in support), min(y for _, y in support)
    assert len(support) == 23 and support <= points(gap, box)
    assert solid(initial, support, hold["palette"]) and hold["palette"] != floor
    sites = {}
    for at, p in shifts.items():
        block = tuple(p["block"])
        area = points(block, box)
        assert solid(initial, area, p["ink"]) and p["ink"] != floor
        sites[at] = dict(role="shift", passage=block, region=area, ink=p["ink"])
    sites[tuple(hold["position"])] = dict(role="hold", passage=gap, region=support, ink=hold["palette"])
    for site in sites.values():
        site["events"] = []
    records, unknown, attempted, nativeFalse = [], [], [], []
    moves = tick = 0
    phases, stationary, clears = [], [], []
    previous = initial
    last = None
    sources, active = {}, {}
    replay_ink = None

    def observe_pose(frame, ink):
        poses = [(x, y) for y in range(start[1] % q, len(frame)-body["size"][1]+1, q)
                 for x in range(start[0] % q, len(frame[0])-body["size"][0]+1, q)
                 if solid(frame, points((x, y), mask), ink)]
        return poses[0] if len(poses) == 1 else None

    def footprint(before, after, site):
        # Full vacated region plus the newly occupied neighbour, never a
        # prediction taken from the route or the ticket.
        region = site["region"]
        if not solid(before, region, site["ink"]) or not solid(after, region, floor):
            return None
        area = region
        if site["role"] == "shift":
            x, y = site["passage"]
            neighbors = [points((x+dx, y+dy), box) for dx, dy in h["vectors"].values()]
            moved = [a for a in neighbors if not solid(before, a, site["ink"]) and solid(after, a, site["ink"])]
            if len(moved) != 1:
                return None
            area = area | moved[0]
        diff = tuple((x, y, before[y][x], after[y][x]) for x, y in sorted(area) if before[y][x] != after[y][x])
        if len(diff) != (45 if site["role"] == "shift" else 23):
            return None
        assert all(initial[y][x] == old for x, y, old, _ in diff)
        return diff

    def matches(frame, diff, restored=False):
        return all(frame[y][x] == (old if restored else new) for x, y, old, new in diff)

    for row in rows:
        n = row["sequence"]
        assert row.get("code", "G50T") == "G50T" and row["level"] == 5
        before, public = row["publicBefore"]["frame"], row["publicAfter"]
        check = (row.get("receipt") or {}).get("nativeCheck") or {}
        if check.get("matched") is False:
            nativeFalse.append(n)
        if before != previous or (last is not None and last+1 != n) or row["kind"] != "action":
            unknown.append([n, "discontinuity_or_recovery"])
            moves, tick, replay_ink = None, None, None
            active.clear()
            sources.clear()
        last = n
        if public.get("level", 5) != 5 or public.get("levelsCompleted", 4) >= 5 or check.get("reason") == "official_boundary":
            break
        after = previous = public["frame"]
        if row["kind"] != "action":
            continue
        origin, pose = observe_pose(before, actor), observe_pose(after, actor)
        if origin is None or pose is None:
            unknown.append([n, "ambiguous_actor"])
        tick = tick+1 if tick is not None else None
        delta = {(x, y) for x, y in indicators if before[y][x] != after[y][x]}
        phase = "ACTION" + str(row["command"]["id"]) == h["phase"]
        if phase:
            attempted.append(n)
        if delta or phase:
            phases.append(dict(end=n,commands=tick-1 if tick is not None else None,changesOfPose=moves))
            if len(delta) == 26 and phase and pose == start and all(
                    after[y][x] == initial[y][x] for x,y in indicators):
                clears.append(dict(action=n, slotPixels=26, restored=[
                    at for at, (_, diff) in active.items() if matches(before, diff) and matches(after, diff, True)]))
                active.clear()
                sources.clear()
                replay_ink = None
                moves = tick = 0
                continue
            if len(delta) == 17 and phase and pose == start:
                inks = {after[y][x] for x, y in delta if before[y][x] == actor}
                assert len(inks) == 1 and actor not in inks and floor not in inks
                replay_ink = inks.pop()
                restored = []
                for at, (event, diff) in active.items():
                    if matches(before, diff) and matches(after, diff, True):
                        event["restored"] = n
                        restored.append(at)
                        if event["kind"] == "direct" and event["tick"] is not None:
                            sources.setdefault(at, []).append((event["action"], event["tick"], event["changesOfPose"], diff))
                records.append(dict(action=n, slotPixels=len(delta), restored=restored))
                active.clear()
                moves = tick = 0
                continue
            if delta:
                unknown.append([n, "unverified_indicator_change"])
                moves = tick = None
                active.clear()
                sources.clear()
                replay_ink = None
        if origin is None or pose is None:
            moves = None
        elif origin == pose:
            stationary.append(n)
        elif moves is not None:
            moves += 1
        for at, site in sites.items():
            passage = site["passage"]
            mask_at = points(at, mask)
            replay = replay_ink is not None and solid(after, mask_at, replay_ink)
            diff = footprint(before, after, site)
            if diff:
                direct = pose == at and origin is not None and origin != at
                matches_at_tick = [a for a,t,m,d in sources.get(at, []) if t == tick and d == diff]
                coincident = [a for a,t,m,d in sources.get(at, []) if moves is not None and moves == m and d == diff]
                # On a coincident footprint the actor can hide a due replay.
                kind = "unknown"
                if direct and not matches_at_tick and not coincident:
                    kind = "direct"
                elif replay and len(matches_at_tick) == 1 and pose is not None and pose != at:
                    kind = "replay"
                event = dict(action=n, tick=tick, changesOfPose=moves, kind=kind, pixels=len(diff))
                if kind == "replay":
                    event["source"] = matches_at_tick[0]
                    event["record"] = records[-1]["action"]
                    assert n - event["record"] == tick and pose != at
                if kind == "unknown":
                    unknown.append([n, "unattributed_opening", at])
                site["events"].append(event)
                active[at] = event, diff
            elif solid(before, site["region"], site["ink"]) and solid(after, site["region"], floor):
                unknown.append([n, "unverified_opening", at])
            if pose == passage and origin is not None and origin != passage:
                covered = len(points(passage, mask) & site["region"])
                if solid(before, points(passage, box), floor):
                    assert covered >= 22 and solid(after, points(passage, mask), actor)
                    entry = dict(action=n, covered=covered, tick=tick)
                    if site["role"] == "hold":
                        entry["replayVisibleOnContact"] = replay
                    site.setdefault("entries", []).append(entry)
                    if at in active:
                        prior, change = active[at]
                        if matches(before, change) and "unknownAt" not in prior and "maskedAt" not in prior:
                            prior.setdefault("entry", n)
                            entry["opening"] = prior["action"]
                else:
                    unknown.append([n, "floor_not_verified_before_entry", at])
            if at not in active:
                continue
            prior, change = active[at]
            if prior["action"] == n:
                continue
            if prior["kind"] == "replay" and site["role"] == "hold" and not replay and not matches(after, change, True):
                prior.setdefault("holdUnseenAt", n)
            if matches(after, change):
                if "unknownAt" not in prior and "maskedAt" not in prior:
                    prior["visibleThrough"] = n
                    if prior["kind"] == "direct" and origin == at and pose is not None and pose != at:
                        prior.setdefault("persistsAfterLeaving", n)
            elif matches(after, change, True):
                prior["closed"] = n
                del active[at]
            elif pose != passage:
                prior.setdefault("unknownAt", n)
                unknown.append([n, "partial_effect", at])
            else:
                prior.setdefault("maskedAt", n)
    return dict(records=records, clears=clears, stationary=stationary, phases=phases, phaseAttempts=attempted, nativeFalse=nativeFalse, unknown=unknown,
                sites=[dict(contact=k, **{a:b for a,b in d.items() if a not in ("region","ink")}) for k,d in sites.items()])


if __name__ == "__main__":
    with Path(sys.argv[1]).open() as stream:
        rows = [x for line in stream if (x := json.loads(line)).get("level") == 5
                and x.get("kind") in ("action", "undo", "reset", "recovery")]
    print(json.dumps(audit(rows), separators=(",", ":")))
