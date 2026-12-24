import { jointTrial, projectOccupants, consistentLoss, needsCrossing, coincidence } from './arrangement.mjs';
import { construction, obligations, relayPlan } from './contact-material.mjs';
// Counterfactual transport. All coordinates come from the public raster.
// State = position, displaced pieces, consumable crossings. A traversed
// cell cannot count both as a bridge and as a weight on a switch.

const dirs = [1, 2, 3, 4];
const ordered = (a) => a.sort((a, b) => a - b);
const at = (m, t, s) => m.walk.has(t) || s.bridges.includes(t);
// An inset in a pressure mark and the matching inset around an opening
// distinguish several circuits. Open passages carry a directional notch.
const byPos = (m, p, r) => {
  const [x, y] = m.xy(p);
  return [0, 1, 2].flatMap((j) => r[y + j].slice(x, x + 3));
};
const rim = [1, 3, 5, 7],
  angles = [0, 2, 6, 8];
// A single inset may lie on any corner or side of the glyph. Use its
// relation to the other three samples, independent of the viewing axes.
function notch(a, indices) {
  const common = indices.map((i) => a[i]).find((ink) => indices.filter((i) => a[i] === ink).length === 3);
  if (common == null) return;
  const at = indices.find((i) => a[i] !== common);
  return { common, at, other: a[at] };
}
// Detect a common cell pitch by consensus between the character, the
// floor visible inside the exit, and the field of repeated solid cells.
function fields(rows, reuse) {
  const w = rows[0].length,
    h = rows.length,
    out = [];
  for (let u = 0; u < 3; u++)
    for (let v = 0; v < 3; v++) {
      const xy = (p) => [p % w, Math.floor(p / w)],
        all = [],
        plain = new Map(),
        rings = [],
        actors = [];
      for (let y = v; y + 2 < h; y += 3)
        for (let x = u; x + 2 < w; x += 3) {
          const p = x + y * w,
            a = byPos({ xy }, p, rows),
            tone = a[0],
            mid = a[4];
          if (!angles.every((k) => a[k] === tone)) continue;
          if (rim.every((k) => a[k] === tone)) {
            if (tone === mid) plain.set(tone, 1 + (plain.get(tone) ?? 0));
            else rings.push({ p, tone, mid });
          }
          if (mid !== tone && rim.filter((k) => a[k] === mid).length === 3) actors.push({ p, tone, mid });
          all.push({ p, a, tone, mid });
        }
      // A highlighted shutter can have the same cross outline as
      // the actor. Require an attested moving colour and a visible field.
      if (actors.length>1 && reuse?.law==='field'){
        const matching=actors.filter(o=>o.mid===reuse.ink);
        if(matching.length===1){
          const candidate={from:matching[0].p,xy,actor:reuse.ink,w,walk:new Set(),fluid:new Set()};
          boundaryField(rows,candidate);
          if(candidate.radius)actors.splice(0,actors.length,matching[0]);
        }
      }
      if (actors.length !== 1 || rings.length < 1) continue;
      const a = actors[0],
        goals = rings.filter((t) => plain.get(t.mid) >= 4 && t.mid !== rows[0][0]);
      if (!goals.length) {
        const locked = all.filter((t) => {
          const side = notch(t.a, rim);
          return (
            t.mid !== t.tone &&
            side &&
            side.common !== t.tone &&
            all.some(
              (q) => q.mid === side.common && q.tone === a.tone && rim.every((i) => q.a[i] === side.other),
            )
          );
        });
        if (locked.length === 1) goals.push({ p: locked[0].p, mid: a.tone });
      }
      if (goals.length !== 1) continue;
      const goal = goals[0],
        floor = goal.mid,
        walk = new Set([goal.p, a.p]),
        fluid = new Set();
      const marks = all.filter(
        (t) => t.tone === floor && t.mid === t.a[1] && t.mid !== floor && rim.every((k) => t.a[k] === t.mid),
      );
      const gates = rings.filter((t) => t !== goal && marks.some((z) => z.mid === t.tone));
      const boxes = rings.filter((t) => t !== goal && !gates.includes(t)).map((t) => t.p);
      if (boxes.length > 30) continue;
      const pads = marks.filter((t) => gates.some((z) => z.tone === t.mid)).map((t) => t.p);
      for (const t of all) {
        if (t.tone === t.mid && rim.every((k) => t.a[k] === t.tone)) {
          if (t.tone === floor) walk.add(t.p);
          else if (t.tone !== rows[0][0] && plain.get(t.tone) >= 3) fluid.add(t.p);
        }
      }
      for (const p of [...boxes, ...pads, ...gates.map((t) => t.p)]) walk.add(p);
      out.push({
        w,h,
        xy,
        from: a.p,
        actor: a.mid,
        floor,
        goal: goal.p,
        boxes,
        gates: gates.map((t) => t.p),
        pads,
        walk,
        fluid,
        delta: [-3 * w, 3 * w, -3, 3],
        substrate: a.tone,
      });
    }
  return out;
}
function enriched(m, rows, reuse) {
  const markers = [],
    shutters = [];
  m.mirrors = new Map();
  m.faces = new Map();
  m.hazards = [];
  for (let y = m.xy(m.from)[1] % 3; y + 3 <= rows.length; y += 3)
    for (let x = m.xy(m.from)[0] % 3; x + 3 <= m.w; x += 3) {
      const p = x + y * m.w,
        a = byPos(m, p, rows);
      if (
        a[4] === a[0] &&
        a[1] !== a[0] &&
        angles.every((i) => a[i] === a[0]) &&
        rim.every((i) => a[i] === a[1])
      ) {
        m.hazards.push(p);
        m.walk.add(p);
      }
      for (const [i, j] of [
        [0, 8],
        [2, 6],
      ]) {
        if (
          a[i] === a[4] &&
          a[j] === a[4] &&
          rim.every((k) => a[k] !== a[4]) &&
          a[1] === a[i === 0 ? 5 : 3] &&
          a[7] === a[i === 0 ? 3 : 5] &&
          a[1] !== a[7]
        ) {
          m.mirrors.set(p, i === 0 ? 1 : -1);
          const face=[1,7,3,5].flatMap((k,d)=>a[k]===m.floor?[m.delta[d]]:[]);
          if(face.length===2)m.faces.set(p,face);
        }
      }
      const corner = notch(a, angles);
      if (corner && rim.every((i) => a[i] === a[1]) && a[4] !== a[1]) {
        markers.push({ p, id: corner.other, tone: corner.common, occupied: true });
        m.boxes.push(p);
        m.walk.add(p);
      }
      if (angles.every((k) => a[k] === m.floor) && rim.every((k) => a[k] === a[1]) && a[1] !== m.floor) {
        markers.push({ p, id: a[4], tone: a[1] });
      }
      if (
        angles.every((k) => a[k] === a[0]) &&
        a[0] !== m.floor &&
        a[4] !== a[0] &&
        (a[1] === a[7] || a[3] === a[5])
      ) {
        const side = notch(a, rim);
        if (!side || side.common === a[0] || side.common === a[4]) continue;
        const u = [1, 7, 3, 5].indexOf(8 - side.at);
        shutters.push({ p, id: side.common, tone: a[0], open: side.other === m.floor, k: m.delta[u] });
      }
    }
  if (reuse?.law==='field') {
    // A shared accent on a floor marking and on a framed aperture
    // supports a link even when the centre displays the accent itself.
    for (const t of markers) {
      if(t.tone===t.id||t.occupied)continue;
      for (let y=m.xy(m.from)[1]%3;y+3<=rows.length;y+=3)
        for (let x=m.xy(m.from)[0]%3;x+3<=m.w;x+=3){
          const p=x+y*m.w, a=byPos(m,p,rows);
          if(p===m.from||shutters.some(o=>o.p===p)||!angles.every(i=>a[i]===t.tone))continue;
          const side=notch(a,rim);
          if(side && side.common===t.id && a[4]===side.common){
            const u=[1,7,3,5].indexOf(8-side.at);
            shutters.push({p,id:t.id,tone:t.tone,open:true,seal:true,k:m.delta[u]});
          }else if(rim.every(i=>a[i]===t.id)&&a[4]!==t.id&&a[4]!==m.floor&&m.boxes.length){
            shutters.push({p,id:t.id,tone:t.tone,open:false});
          }
        }
    }
  }
  for(const z of shutters.filter(c=>c.seal)){
    if(!markers.some(t=>t.p===z.p))markers.push({p:z.p,id:z.id,tone:z.tone,overlay:true});
  }
  const circuits = [];
  if (m.gates.length) circuits.push({ mouths: m.gates, marks: m.pads, open: false });
  for (const z of shutters) {
    const marks = markers
      .filter((t) => t.id === z.id && (t.tone === z.tone || z.p === m.goal))
      .map((t) => t.p);

    if (!marks.length) continue;
    circuits.push({ mouths: [z.p], marks, open: z.open !== marks.every((t) => m.boxes.includes(t)), k: z.k,
      ...(z.seal?{seal:true,accent:z.id}:{}) });
    for (const p of [...marks, z.p]) m.walk.add(p);
  }
  const pads = circuits.flatMap((z) => (z.open ? [] : z.marks));
  m.pads = [...new Set(pads)];
  m.circuits = circuits;
  m.markers = markers;
  for (const t of markers) m.walk.add(t.p);
  boundaryField(rows, m);
  return m;
}
export function scenes(rows,reuse) {
  return fields(rows,reuse).map((m) => enriched(m, rows,reuse));
}
const on = (z, p, b) => z.marks.every((t) => p === t || b.includes(t));
const open = (m, t, s) =>
  !m.circuits.some(
    (z) => z.mouths.includes(t) && on(z, s.p, s.bad.length ? [...s.b, ...s.bad] : s.b) === z.open,
  );
const legal = (m, t, s) => at(m, t, s) && open(m, t, s);
function trigger(m, s, arrive) {
  let { b, p, bridges } = arrive;
  const fired = [];
  // An ejection may itself engage a second circuit. Reconsider links
  // without applying a second impulse from the same closing passage.
  for (let i = 0; i <= fired.length; i++)
    for (const z of m.circuits) {
      if (!z.open || !z.k || !on(z, p, b) || on(z, s.p, s.b) || fired.includes(z)) continue;
      fired.push(z);
      const t = z.mouths[0];
      if(m.transmit && t===p && at(m,t+z.k,arrive) && !b.includes(t+z.k) && !arrive.bad.includes(t+z.k)){
        p=t+z.k;
      }
      if (b.includes(t)) {
        let u = t + z.k;
        while (b.includes(u)) u += z.k;
        if (at(m, u, arrive)) b = ordered(b.map((x) => (x === t ? u : x)));
        else if (m.fluid.has(u)) {
          bridges = ordered([...bridges, u]);
          b = b.filter((x) => x !== t);
        }
      }
    }
  return { p, b, bridges, bad: arrive.bad };
}

export function initial(m) {
  return { p: m.from, b: ordered([...m.boxes]), bridges: [], bad: m.hazards };
}
const signature = (s) => s.p + '/' + s.b.join(',') + '/' + s.bridges.join(',') + '/' + s.bad.join(',');
// Straight sight can be redirected by a continuous diagonal marker.
// A box concealed by a solid wall is not a candidate for exchange.
function ray(m, s, d) {
  let k = m.delta[d - 1],
    t = s.p;
  const seen = new Set();
  while (!seen.has(t + '/' + k)) {
    seen.add(t + '/' + k);
    t += k;
    if (s.b.includes(t) || s.bad.includes(t)) return t;
    if (m.mirrors.has(t)) {
      const unit = m.mirrors.get(t) * Math.sign(k);
      k = unit * (Math.abs(k) === 3 ? 3 * m.w : 3);
    } else if (!legal(m, t, s) && !m.fluid.has(t)) return;
  }
}
// A dotted boundary around a cursor indicates a possible field of
// influence. Recover plain tiles behind the outline by local consensus.
function boundaryField(rows, m) {
  const [x, y] = m.xy(m.from),
    cx = x + 1,
    cy = y + 1;
  for (let radius = 1; radius <= 4; radius++) {
    const edge = radius * 3 + 1;
    let marks = 0,
      n = 0;
    for (let i = -edge; i <= edge; i++)
      for (const [u, v] of [
        [edge, i],
        [-edge, i],
        [i, edge],
        [i, -edge],
      ]) {
        const t = rows[cy + v]?.[cx + u];
        if (t == null) continue;
        marks += Number(t === m.actor);
        n++;
      }
    if (n >= 12 && marks * 4 >= n) {
      m.radius = radius;
      for (let j = -radius; j <= radius; j++)
        for (let i = -radius; i <= radius; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== radius) continue;
          const p = m.from + 3 * (j * m.w + i);
          if (x + 3 * i < 0 || x + 3 * i + 3 > m.w || y + 3 * j < 0 || y + 3 * j + 3 > rows.length) continue;
          const a = byPos(m, p, rows);
          if (a.every((t) => t === m.actor || t === m.floor)) m.walk.add(p);
          else if (a[4] !== rows[0][0] && a.every((t) => t === m.actor || t === a[4])) m.fluid.add(p);
        }
      break;
    }
  }
}
function projection(m, s) {
  if (m.project) return projectOccupants(m,s,legal,open,trigger);
  let best = Infinity,
    pos;
  for (const [q, kind] of m.mirrors) {
    const [x, y] = m.xy(s.p),
      [u, v] = m.xy(q),
      dx = x - u,
      dy = y - v;
    if ((dx && dy) || Math.abs(dx + dy) >= best) continue;
    const t = q - kind * (m.w * dx + dy);
    if (!legal(m, t, s) || s.b.includes(t) || s.bad.includes(t)) continue;
    best = Math.abs(dx + dy);
    pos = t;
  }
  return pos == null ? s : trigger(m, s, { ...s, p: pos });
}
function translate(m, s, d) {
  const k = m.delta[d - 1],
    p = s.p + k;
  if (!legal(m, p, s)) return s;
  const [x, y] = m.xy(s.p);
  const b = s.b.slice(),
    bridges = s.bridges.slice();
  const near = (t) => {
    const [u, v] = m.xy(t);
    return Math.max(Math.abs(x - u), Math.abs(y - v)) <= 3 * m.radius;
  };
  for (const t of s.bridges.filter(near)) {
    if (m.fluid.has(t + k) && !bridges.includes(t + k) && t !== s.p && p !== t)
      bridges[bridges.indexOf(t)] = t + k;
  }
  const active = s.b.filter(near).sort((a, b) => Math.sign(k) * (b - a));
  for (const t of active) {
    const q = t + k;
    if (b.includes(q)) continue;
    if (legal(m, q, s)) b[b.indexOf(t)] = q;
    else if (m.fluid.has(q)) {
      b.splice(b.indexOf(t), 1);
      bridges.push(q);
    }
  }
  const bad = s.bad.slice();
  for (const t of s.bad.filter(near).sort((a, b) => Math.sign(k) * (b - a))) {
    const q = t + k;
    if (legal(m, q, s) && !b.includes(q) && !bad.includes(q)) bad[bad.indexOf(t)] = q;
    else if(m.transmit && m.fluid.has(q) && !s.bridges.includes(q))bad.splice(bad.indexOf(t),1);
  }
  if (b.includes(p) || bad.some((t) => man(m, t, p) <= 1)) return s;
  return trigger(m, s, { p, b: ordered(b), bridges: ordered(bridges), bad: ordered(bad) });
}
export function consequence(m, s, law, d) {
  const k = m.delta[d - 1],
    p = s.p + k;
  if (law === 'field') return d === 5 ? projection(m, s) : translate(m, s, d);
  if (law === 'sight') {
    const target = ray(m, s, d);
    if (target) {
      const bad = s.bad.includes(target) ? ordered(s.bad.map((t) => (t === target ? s.p : t))) : s.bad;
      const b = s.b.includes(target) ? ordered(s.b.map((t) => (t === target ? s.p : t))) : s.b;
      if (bad.some((t) => man(m, t, target) === 1)) return s;
      return trigger(m, s, { p: target, b, bad, bridges: s.bridges });
    }
  }
  if (!legal(m, p, s) || s.bad.some((t) => man(m, t, p) === 1)) return s;
  let b = s.b,
    bridges = s.bridges;
  if (b.includes(p)) {
    if (law === 'exchange') b = ordered(b.map((t) => (t === p ? s.p : t)));
    else if (law === 'push') {
      let u = p + k;
      while (b.includes(u)) u += k;
      if (legal(m, u, s)) b = ordered(b.map((t) => (t === p ? u : t)));
      else if (m.fluid.has(u)) {
        bridges = ordered([...bridges, u]);
        b = b.filter((t) => t !== p);
      } else return s;
    } else return s;
  } else if (law === 'pull' && b.includes(s.p - k)) {
    const u = s.p - k;
    b = ordered(b.map((t) => (t === u ? s.p : t)));
  }
  return trigger(m, s, { p, b, bridges, bad: s.bad });
}
const man = (m, a, b) =>
  (Math.abs((a % m.w) - (b % m.w)) + Math.abs(Math.floor(a / m.w) - Math.floor(b / m.w))) /
  Math.abs(m.delta[3]);
// Lower bounds for the missing assignments on a relaxed board.
function scoring(m, law) {
  const cache = new Map();
  const maps = m.pads.map((t) => {
    const table = new Map([[t, 0]]),
      queue = [t];
    for (const p of queue)
      for (const k of m.delta) {
        const old = p - k;
        if (table.has(old) || !m.walk.has(old)) continue;
        if (law === 'pull' && !m.circuits.some((c) => c.open) && !m.walk.has(p + k)) continue;
        if (law === 'push' && !m.walk.has(old - k) && !m.fluid.size) continue;
        table.set(old, table.get(p) + 1);
        queue.push(old);
      }
    return table;
  });
  function minWork(b) {
    const key = b.join(',');
    if (cache.has(key)) return cache.get(key);
    function visit(i, unused) {
      if (i === maps.length) return 0;
      let best = Infinity;
      for (let j = 0; j < b.length; j++) {
        if (!(unused & (1 << j))) continue;
        const dist =
          maps[i].get(b[j]) ?? (law === 'push' && m.fluid.size ? man(m, b[j], m.pads[i]) : Infinity);
        if (dist < best) best = Math.min(best, dist + visit(i + 1, unused ^ (1 << j)));
      }
      return best;
    }
    const val = visit(0, (1 << b.length) - 1);
    cache.set(key, val);
    return val;
  }
  return (s) => {
    if (!m.pads.length || m.pads.length > 5) return man(m, s.p, m.goal);
    const work = minWork(s.b);
    if (!Number.isFinite(work)) return Infinity;
    if (work === 0) return man(m, s.p, m.goal);
    let nearest = Infinity;
    for (const t of s.b) {
      if (m.pads.includes(t)) continue;
      nearest = Math.min(nearest, man(m, s.p, t));
    }
    return 4 * work + nearest;
  };
}
function gateway(m) {
  // A cut by a gap can make a part of the board inaccessible until a
  // movable object is placed in a launcher. Estimate progress by closures.
  const components = new Map();
  const flood = (root) => {
    if (components.has(root)) return;
    components.set(root, root);
    const queue = [root];
    for (const t of queue)
      for (const k of m.delta)
        if (!components.has(t + k) && m.walk.has(t + k)) {
          components.set(t + k, root);
          queue.push(t + k);
        }
  };
  m.walk.forEach(flood);
  const routes = m.circuits.filter((c) => c.open && m.fluid.has(c.mouths[0] + c.k));
  const linked = routes.map((c) => {
    const src = c.mouths[0],
      bridge = src + c.k,
      dest = bridge + c.k;
    return {
      src,
      bridge,
      dest,
      targets: m.pads.filter((p) => components.get(p) === components.get(dest)),
      marks: c.marks,
    };
  });
  return (s) => {
    const token = (p) => s.b.includes(p) || s.bad.includes(p);
    let h = 0;
    for (const { src, bridge, dest, targets, marks } of linked) {
      if (s.bridges.includes(bridge)) {
        if (targets.length && !targets.every(token) && components.get(s.p) !== components.get(dest)) h += 8;
        continue;
      }
      h += 24;
      if (!s.b.includes(src)) {
        h += 10 + Math.min(6, ...s.b.map((t) => man(m, t, src)));
      } else h += Math.min(6, ...marks.map((t) => man(m, t, s.p)));
    }
    for (const t of m.pads) if (!token(t)) h += 25;
    return h + Math.ceil(man(m, s.p, m.goal) / 3);
  };
}
export function plan(m, start, law, budget, limit = 120000) {
  if (law === 'pull') {
    const path = relayPlan(m, start, consequence, budget, limit);
    if (path) return path;
  }
  const buckets = [],
    seen = new Map(),
    score =
      law === 'push' && m.pads.length <= 5 ? (obligations(m, start) ?? construction(m)) : scoring(m, law);
  const crossings =
    law === 'sight' && m.circuits.filter((z) => z.open && m.fluid.has(z.mouths[0] + z.k)).length > 1
      ? gateway(m)
      : null;
  let low = 0,
    total = 0;
  function add(s, path) {
    if (path.length + (law === 'sight' || law === 'field' ? 0 : man(m, s.p, m.goal)) > budget) return;
    const id = signature(s);
    if (seen.get(id) <= path.length) return;
    const cost =
      law === 'field'
        ? Math.ceil(man(m, s.p, m.goal) / 2)
        : crossings
          ? crossings(s)
          : law === 'sight'
            ? m.pads.length
              ? m.pads.filter((t) => !s.b.includes(t)).length * 12 + Math.ceil(man(m, s.p, m.goal) / 3)
              : 0
            : score(s);
    if (!Number.isFinite(cost)) return;
    seen.set(id, path.length);
    const v = path.length + Math.ceil(cost);
    (buckets[v] ??= []).push([s, path]);
    low = Math.min(v, low);
    total++;
  }
  add(start, '');
  while (total && seen.size <= limit) {
    while (!buckets[low]?.length) low++;
    const [s, path] = buckets[low].pop();
    total--;
    if (s.p === m.goal) return [...path].map(Number);
    if (path.length >= budget || seen.get(signature(s)) < path.length) continue;
    for (const d of law === 'field' ? [...dirs, 5] : dirs) {
      const next = consequence(m, s, law, d);
      if (next !== s) add(next, path + d);
    }
  }
}

// Try a common approach first, then the intervention with the most
// distinct predicted joint outcomes. Reject a reading only on evidence.
function alternatives(m, s, laws, d) {
  return laws.map((law) => ({ law, state: consequence(m, s, law, d) }));
}
const divergent = (items) => new Set(items.map((a) => signature(a.state))).size;
export function experiment(m, start, laws, budget) {
  const queue = [{ s: start, path: [] }],
    seen = new Set();
  let best,
    depth = Math.min(budget, 12);
  for (const { s, path } of queue) {
    if (path.length >= depth || seen.has(s.p)) continue;
    seen.add(s.p);
    for (const d of dirs) {
      const outcomes = alternatives(m, s, laws, d),
        n = divergent(outcomes);
      const next = outcomes[0].state;
      if (n === 1) {
        if (next !== s && next.b === s.b) queue.push({ s: next, path: [...path, d] });
        continue;
      }
      const progress = outcomes.filter((a) => a.state.p !== s.p).length;
      const score =
        (progress === laws.length ? 6 : 0) +
        n +
        progress / 10 -
        outcomes.filter((a) => a.state.b.length < s.b.length).length * 3;
      if (!best || best.score < score) best = { path: [...path, d], score };
      depth = path.length + 1;
    }
  }
  return best?.path;
}
function observed(m, s, rows, variable = false) {
  const b = [],
    players = [],
    bad = [],
    bridges = [];
  for (const p of [...m.walk, ...s.bridges]) {
    const a = byPos(m, p, rows);
    if (a[4] === m.actor && rim.filter((i) => a[i] === m.actor).length >= 3) players.push(p);
    else if (a[4] === m.hole && rim.every((i) => a[i] === m.cargo)) b.push(p);
    else if (m.risk != null && a[4] === m.risk && rim.every((i) => a[i] === m.contrast)) bad.push(p);
  }
  if (players.length !== 1 || (!variable && bad.length !== s.bad.length)) return;
  for (const p of m.fluid) {
    const a = byPos(m, p, rows);
    if (players.includes(p) || b.includes(p)) {
      bridges.push(p);
      continue;
    }
    if (a[4] !== m.cargo && rim.every((i) => a[i] === m.cargo) && angles.every((i) => a[i] === a[4]))
      bridges.push(p);
  }
  return { p: players[0], b: ordered(b), bad: ordered(bad), bridges: ordered(bridges) };
}
function unbound(m) {
  return m.markers.filter((t) => t.id !== t.tone && !m.circuits.some((z) => z.marks.includes(t.p)));
}
function exposed(m, before, after, rows) {
  const found = [];
  for (const p of [...before.b, before.p]) {
    if (after.b.includes(p) || after.p === p || m.circuits.some((z) => z.mouths.includes(p))) continue;
    const a = byPos(m, p, rows);
    for (const t of unbound(m)) {
      if (!angles.every((i) => a[i] === t.tone) || rim.filter((i) => a[i] === t.id).length !== 3) continue;
      const marks = m.markers.filter((v) => v.tone === t.tone && v.id === t.id).map((v) => v.p);
      const d = [1, 7, 3, 5].findIndex((i) => a[i] === t.id && a[8 - i] !== t.id);
      if (d < 0) continue;
      const pressed = marks.every((v) => after.p === v || after.b.includes(v));
      m.circuits.push({ mouths: [p], marks, k: m.delta[d], open: (a[4] === m.floor) !== pressed });
      found.push({ tile: m.xy(p), inputs: marks.map(m.xy), pressed, open: a[4] === m.floor });
    }
  }
  return found;
}
function snapshot(m, s) {
  return { actor: m.xy(s.p), load: s.b.map(m.xy), danger: s.bad.map(m.xy), bridges: s.bridges.map(m.xy) };
}
export class ContactLab {
  share(world) {
    if(world?.options?.arrange)this.world=world;
  }
  // Learn from another accepted forecast too. A capsule of the prior
  // carries only the supported law and a visual binding. No route survives.
  witness(before, p, after, matched) {
    const receipt = p.induction?.competition;
    if (this.fresh || !matched || this.witnessed || receipt?.kind !== 'transport' || !receipt.probe) return;
    const views = scenes(before.rows);
    if (views.length !== 1) return;
    const m = views[0],
      s = initial(m),
      d = Number(p.command.action_ref.slice(6));
    if (!s.b.length || !s.b.includes(s.p + m.delta[d - 1])) return;
    const tile = byPos(m, s.p + m.delta[d - 1], before.rows);
    m.cargo = tile[1];
    m.hole = tile[4];
    const result = observed(m, s, after.rows);
    if (!result || String(result.b) === String(s.b)) return;
    const options = alternatives(m, s, ['pull', 'push', 'sight'], d);
    const kept = options.filter((t) => signature(t.state) === signature(result));
    if (kept.length === 1)
      this.witnessed = {
        ink: m.actor,
        law: kept[0].law,
        source: 'observed contact',
        evidence: { before: snapshot(m, s), command: d, after: snapshot(m, result) },
      };
  }
  boundary() {
    this.witnessed = undefined;
    this.field = undefined;
    this.done = false;
    this.ref = undefined;
    this.path = [];
    this.changes = [];
    this.count = 0;
    this.tried = new Set();
    this.contrast = undefined;
    this.group = undefined;
    this.uncovered = new Set();
  }
  credit() {
    if (this.witnessed && !this.fresh) this.learned = this.witnessed;
    if (this.field && this.laws.length === 1 && !this.fresh)
      this.learned = { ink: this.field.actor, law: this.laws[0], source: 'credited simulation' };
  }
  propose(b, busy = false) {
    if (this.done) return;
    if (!this.field) {
      if (
        (busy && (!this.learned || this.learned.source === 'observed contact')) ||
        !dirs.every((d) => b.o.available_action_refs.includes('ACTION' + d))
      ) {
        this.done = true;
        return;
      }
      const models = scenes(b.rows,this.world && this.learned);
      if (models.length !== 1) {
        this.done = true;
        return;
      }
      const m = models[0];
      const transfer=this.world && this.learned?.ink===m.actor && this.learned.law==='field' && m.radius;
      if (!transfer && (
        (!m.boxes.length && !(m.radius && m.hazards.length)) ||
        (!m.circuits.length && !m.hazards.length && !m.markers.length && !m.radius)
      )) {
        this.done = true;
        return;
      }
      const t = m.boxes.length ? byPos(m, m.boxes[0], b.rows) : [];
      m.cargo = t[1];
      m.hole = t[4];
      if (m.hazards.length) {
        const z = byPos(m, m.hazards[0], b.rows);
        m.risk = z[4];
        m.contrast = z[1];
      }
      if(transfer && this.world.options.reflect)m.project=true;
      if(transfer && this.world.options.disclose)m.transmit=true;
      this.field = m;
      this.state = initial(m);
      if (m.radius && !b.o.available_action_refs.includes('ACTION5')) m.radius = 0;
      this.laws =
        this.learned?.ink === m.actor
          ? [this.learned.law]
          : m.radius
            ? ['field', 'pull', 'push', 'sight']
            : ['pull', 'push', 'sight'];
    }
    const m = this.field,
      s = this.state;
    if (this.ref && this.ref !== b.o.observation_ref) {
      this.done = true;
      return;
    }
    let objective = 'reach';
    if (!this.path.length) {
      if (this.laws.length > 1) {
        objective = 'discriminate';
        this.path = experiment(m, s, this.laws, b.left) ?? [];
      } else {
        const missing = unbound(m);
        if (m.substrate !== m.floor && this.count === 0) {
          objective = 'uncover';
          const d = dirs.find(
            (d) => m.boxes.includes(s.p - m.delta[d - 1]) && m.walk.has(s.p + m.delta[d - 1]),
          );
          if (d) this.path = [d];
        }
        // An unpaired mark may control a currently hidden passage. Prefer
        // a reachable contact, not the static assignment of a remote effect.
        if (missing.length && !this.path.length && (this.laws[0] !== 'field'||(m.transmit && needsCrossing(m,s)))) {
          const paths = missing
            .filter((t) => !this.tried.has(t.p))
            .map((t) => ({
              p: t.p,
              route: plan({ ...m, pads: [], goal: t.p }, s, this.laws[0], Math.min(b.left, 8), 2500),
            }))
            .filter((v) => v.route?.length)
            .sort((a, b) => a.route.length - b.route.length);
          if (paths.length) {
            objective = 'test switch';
            this.path = paths[0].route;
            this.tried.add(paths[0].p);
          }
        }
        if(m.transmit && !this.path.length && !this.group){
          this.group=coincidence(m,s,this.laws[0],b.left,consequence,signature);
          if(this.group){
            this.path=this.group.route.slice();
            objective='test-coincidence';
          }
        }
        if (!this.path.length) this.path = plan(m, s, this.laws[0], b.left, 320000) ?? [];
        if(this.world && !this.path.length && m.radius && this.laws[0]==='field'){
          // A different surface under the actor or an unrecognised overlay
          // may hide a prerequisite. Uncover it before declaring a dead end.
          if(!this.uncovered.has(s.p) && (m.substrate!==m.floor || (!m.boxes.length&&!m.hazards.length))){
            this.uncovered.add(s.p);
            const direction=dirs.find(d=>consequence(m,s,'field',d).p!==s.p);
            if(direction){
              this.path=[direction];
              objective='uncover-relation';
            }
          }
          if(!this.path.length&&!this.contrast && this.world.options.joint){
            this.contrast=jointTrial(m,s,this.laws[0],b.left,{step:consequence,signature,plan});
            if(this.contrast){
              objective='compare-contact';
              this.path=this.contrast.route.slice();
            }
          }
        }
      }
      this.objective = objective;
    }
    if (!this.path.length || this.path.length > b.left) {
      this.done = true;
      return;
    }
    const d = this.path[0],
      options = alternatives(m, s, this.laws, d);
    const encounter=this.objective==='compare-contact'&&this.path.length===1?this.contrast?.test:undefined;
    const full=this.objective==='test-coincidence'&&this.path.length===1?this.group?.test:undefined;
    const projection=d===5 && m.project && options[0].state!==s;
    const record = {
      ...(encounter?{counterfactual:snapshot(m,encounter.alt),
        checked:this.contrast.expanded,remaining:this.contrast.remaining}:{}),
      ...(full?{coincide:full.seal.marks.map(m.xy),alternative:snapshot(m,full.expected)}:{}),
      ...(projection?{bearer:options[0].state.p===s.p?'occupant':'actor'}:{}),
      laws: [...this.laws],
      objective: this.objective,
      probe: divergent(options) > 1,
      options: options.map((a) => [a.law, snapshot(m, a.state)]),
      prior: this.learned?.ink === m.actor,
      carry: this.count === 0 && this.learned?.ink === m.actor ? this.learned : undefined,
      forecast: this.path.slice(),
      before: snapshot(m, s),
      target: m.xy(m.goal),
      changes: this.changes.slice(-3),
    };
    return {
      command: { action_ref: 'ACTION' + d, data: {} },
      cost: this.path.length,
      rule: 'contact-revision',
      support: 24,
      operations: ['C01', 'S03', 'R03'],
      induction: { revision: record },
      test: (after) => {
        this.count++;
        this.ref = after.o.observation_ref;
        this.path.shift();
        if(this.objective==='uncover-relation'){
          const read=scenes(after.rows);
          const moved=options.some(x=>read.length===1&&read[0].from===x.state.p);
          if(moved && read[0].goal===m.goal && read[0].actor===m.actor){
            this.field=undefined;
            this.path=[];
            this.changes.push({step:this.count,found:'exposed surface',controls:read[0].circuits.length});
            return true;
          }
          this.done=true;
          return false;
        }
        const result = observed(m,s,after.rows,!!encounter || (m.transmit && options.some(t=>t.state.bad.length!==s.bad.length)));
        const memory=this.world?.knowledge;
        if(encounter&&result){
          const lost=consistentLoss(encounter.expected,result,encounter.pair);
          const conserved=signature(encounter.expected)===signature(result);
          if(lost||conserved){
            const claim=memory.expect({scope:'universe',subject:'co-moving pair',
              relation:'no-longer-visible',object:'both',when:{topology:'edge contact',law:this.laws[0]},
              alternative:'coexistence, occlusion or displaced parts'});
            memory.justify(claim,lost,{ref:after.o.observation_ref,before:b.o.observation_ref,
              action:'ACTION'+d,kind:'contact-contrast',sites:encounter.pair.map(m.xy)});
            this.changes.push({step:this.count,claim,lost});
            this.state=result;
            this.path=[];
            return lost;
          }
        }
        if(projection&&result){
          const claim=memory.expect({scope:'universe',subject:record.bearer,
            relation:'reflected-at',object:'aligned diagonal',when:{law:this.laws[0]},
            alternative:'stationary or obscured channel'});
          memory.justify(claim,signature(result)===signature(options[0].state),
            {ref:after.o.observation_ref,before:b.o.observation_ref,action:'ACTION'+d,kind:'projection'});
        }
        if (!result) {
          this.done = true;
          return false;
        }
        const found = exposed(m, s, result, after.rows);
        if(memory && found.length){
          const meaning=memory.expect({scope:this.world.scope,subject:found.map(t=>t.inputs),
            relation:'coincides-with-exposed-channel',object:found.map(t=>t.tile),
            when:{law:this.laws[0]},alternative:'uncovered static mark'});
          memory.justify(meaning,true,{kind:'discovery',ref:after.o.observation_ref,
            before:b.o.observation_ref,action:'ACTION'+d,effect:found});
        }
        if(full){
          const control=full.seal, mouth=control.mouths[0];
          control.checked=true;
          const here=byPos(m,mouth,after.rows);
          const siblings=m.circuits.filter(c=>c!==control&&c.marks.includes(mouth));
          const released=siblings.some(c=>c.mouths.some(p=>
            byPos(m,p,b.rows)[4]!==m.floor && byPos(m,p,after.rows)[4]===m.floor));
          const latched=released && ![result.p,...result.bad,...result.b].includes(mouth)
            && here[4]!==m.floor && here[4]!==control.accent;
          const claim=memory.expect({scope:this.world.scope,subject:control.marks.map(m.xy),
            relation:'opens-together',object:siblings.flatMap(c=>c.mouths.map(m.xy)),
            when:{law:this.laws[0]},alternative:'independent capacity'});
          if(siblings.length)memory.justify(claim,released,{kind:'coincidence',ref:after.o.observation_ref,
            before:b.o.observation_ref,action:'ACTION'+d,latched});
          if(latched){
            // The shutter itself now covers a mark. Track the visible
            // obstacle and qualify the remaining guard on future returns.
            this.state=result;
            m.walk.delete(mouth);
            m.circuits=m.circuits.filter(c=>c!==control);
            for(const peer of siblings)peer.marks=peer.marks.filter(t=>t!==mouth);
            this.changes.push({step:this.count,claim,covered:m.xy(mouth),observed:snapshot(m,result)});
            return true;
          }
        }
        const possible = options.filter((a) => signature(a.state) === signature(result)).map((a) => a.law);
        this.state = result;
        if (found.length || possible.length !== options.length) {
          this.path = [];
          this.changes.push({ step: this.count, kept: possible, found, observed: snapshot(m, result) });
        }
        if (possible.length) {
          this.laws = possible;
          return true;
        }
        if (!found.length || this.fixed) this.done = true;
        return false;
      },
    };
  }
}
