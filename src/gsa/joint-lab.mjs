import { diagnoseContacts, restorePlan } from './engagement.mjs';
import { point } from './plan-points.mjs';
// Read connectors as local signed edge profiles. A double pin fits a
// double recess. A bent tab and its counterpart also have a free axis.
import { handleField } from './grasp-lab.mjs';
const tile = (m, rows, p) => {
  const x = p % m.w,
    y = (p / m.w) | 0;
  return rows.slice(y, y + m.n).flatMap((r) => r.slice(x, x + m.n));
};
const horiz = (m, k) => Math.abs(k) === m.n;
function section(m, pixels, k, pred) {
  const n = m.n,
    c = n >> 1;
  const a = [];
  for (let d = 0; d < c; d++)
    for (let b = -1; b <= 1; b++) {
      const axis = k < 0 ? d : n - 1 - d;
      if (pred(pixels[horiz(m, k) ? (c + b) * n + axis : axis * n + (c + b)])) a.push(b + 1 + 3 * d);
    }
  if (a[0] === 1 && a.includes(4) && !a.includes(2)) return 'pin';
  if (a.join() === '0,2,3,5') return 'fork';
  if (a.join() === '0,3,4') return 'up';
  if (a.join() === '2,4,5') return 'down';
}
function form(m, rows, p, ink) {
  const profile = [];
  for (const k of m.deltas) {
    const dst = p + k;
    if (!m.walk.has(dst)) continue;
    const tab = section(m, tile(m, rows, dst), -k, (v) => v === ink);
    const slot = section(m, tile(m, rows, p), k, (v) => v !== ink);
    if (tab) profile.push({ k, tab: true, style: tab });
    if (slot) profile.push({ k, tab: false, style: slot });
  }
  return profile;
}
function station(m, a) {
  const c = a.length >> 1,
    n = m.n,
    colour = a[0];
  if ([m.floor, m.back, m.body, ...m.inks].includes(colour)) return;
  if (![n - 1, n * n - 1, n * n - n].every((i) => a[i] === colour)) return;
  const count = a.filter((x) => x !== colour).length;
  const has = (d) => a[c + d] !== colour;
  if (count === 6 && [-1, 0, 1].every((t) => has(t - n) && has(t + n)))
    return { k: -m.n, style: 'fork', tab: true };
  for (const v of [-1, 1])
    for (const r of [-1, 1]) {
      if (count === 3 && has(0) && has(n) && has(-n)) return { k: m.n * m.w, style: 'pin', tab: true };
      if (!has(r * n + v)) continue;
      if (count === 3 && has(r * n) && has(v))
        return { k: m.n * v, style: (v < 0 ? -r : r) < 0 ? 'up' : 'down', tab: v > 0 };
      if (count === 4 && has(r * n) && has(-r * n + v) && has(v))
        return { k: m.n * v, style: r < 0 ? 'up' : 'down', tab: v > 0 };
    }
}
export function interfaces(rows,partial=false) {
  const m = handleField(rows, 1, true,partial);
  if (!m || !m.actors.length || m.boxes.length !== m.goals.length) return;
  const actor = m.actors.map((p) => form(m, rows, p, m.body));
  const loads = m.boxes.map((p, i) => form(m, rows, p, m.inks[i]));
  if (!actor.some((a) => a.some((x) => x.tab)) || !loads.some((xs) => xs.some((x) => !x.tab))) return;
  const tools = new Map();
  for (const p of m.walk) {
    const tool = station(m, tile(m, rows, p));
    if (tool) tools.set(p, tool);
  }
  m.fixtures = tools;
  for (const p of m.boxes) m.turns.delete(p);
  m.forms = [...actor, ...loads];
  m.size = m.actors.length;
  m.effort = loads.map((a) => Math.max(1, Math.min(m.size, a.filter((t) => !t.tab).length)));
  return m;
}
// Edge directions follow the four movement commands. Positive means a
// projection and negative a recess. Magnitudes 1..4 encode the direction
// of a bend, 5 is a fork and 6 is a straight pin. Opposite faces mate.
const axis = [1, 0, 3, 2],
  right = [3, 2, 0, 1];
function code(m, { k, tab, style }) {
  const first = horiz(m, k) ? 0 : 2;
  return (
    (tab ? 1 : -1) * (style === 'pin' ? 6 : style === 'fork' ? 5 : style === 'up' ? 1 + first : 2 + first)
  );
}
export function imprint(m, items) {
  const slot = [0, 0, 0, 0];
  for (const t of items) slot[m.deltas.indexOf(t.k)] = code(m, t);
  return slot;
}
export const initial = (m) => ({
  u: m.active,
  p: [...m.actors, ...m.boxes],
  f: m.forms.map((a) => imprint(m, a)),
});
const id = (s) => String.fromCharCode(s.u, ...s.p, ...s.f.flat().map((x) => x + 6));
function valid(m, s) {
  for (const [i, p] of s.p.entries()) {
    for (let d = 0; d < 4; d++) {
      const edge = s.f[i][d];
      if (edge <= 0) continue;
      const q = p + m.deltas[d],
        j = s.p.indexOf(q);
      if (j >= 0 && s.f[j][axis[d]] !== -edge) return false;
    }
  }
  return true;
}
function rotate(a) {
  const b = [0, 0, 0, 0];
  for (const [d, e] of a.entries()) {
    const x = Math.abs(e);
    b[right[d]] = x >= 5 ? e : e === 0 ? 0 : Math.sign(e) * (right[x - 1] + 1);
  }
  return b;
}
function switchTools(m, s) {
  let changed = false;
  const f = s.f.map((a, i) => {
    const p = s.p[i],
      t = m.fixtures.get(p);
    const b = m.turns.has(p) ? rotate(a) : a.slice();
    if (t) b[m.deltas.indexOf(t.k)] = code(m, t);
    if (b.some((x, j) => x !== a[j])) changed = true;
    return b;
  });
  const t = { ...s, f };
  if (changed && valid(m, t)) return t;
}
export function jointMove(m, s, action) {
  if (action === 5) return switchTools(m, s);
  const d = action - 1,
    k = m.deltas[d],
    p = s.p.slice(),
    start = p[s.u];
  if (!m.walk.has(start + k)) return;
  const group = new Set([s.u]);
  for (const i of group) {
    for (let a = 0; a < 4; a++) {
      const edge = s.f[i][a];
      if (!edge) continue;
      const j = s.p.indexOf(s.p[i] + m.deltas[a]);
      if (j < 0 || group.has(j) || s.f[j][axis[a]] !== -edge) continue;
      const free = Math.abs(edge) >= 5 ? axis[a] : edge > 0 ? edge - 1 : axis[-edge - 1];
      if (i < m.size && d === free) continue;
      if (i >= m.size && j < m.size && axis[free] === d) return;
      group.add(j);
    }
  }
  for (const i of group) {
    if (i >= m.size && [...group].filter((j) => j < m.size).length < m.effort[i - m.size]) return;
    p[i] += k;
    if (!m.walk.has(p[i])) return;
  }
  if (new Set(p).size !== p.length) return;
  for (const i of group)
    for (const [a, edge] of s.f[i].entries()) {
      if (!edge) continue;
      const j = p.indexOf(p[i] + m.deltas[a]);
      if (j === -1 || group.has(j) || s.f[j][axis[a]] !== -edge) continue;
      const release = Math.abs(edge) >= 5 ? axis[a] : edge > 0 ? edge - 1 : axis[-edge - 1];
      if (d !== axis[release] || (Math.abs(edge) < 5 && s.f[i][d] === 5)) return;
    }
  const t = { ...s, p };
  if (valid(m, t)) return t;
}
export function objective(m,retainObserved=false) {
  // Project possible motion of an isolated load. Constrain every step by an
  // actual attachment point; include rotations and changing its connector.
  const key = (p, a) => String.fromCharCode(p, ...a.map((x) => x + 6)),
    lookup = new Map();
  const points = [];
  function add(p, a, source) {
    const k = key(p, a);
    if (!lookup.has(k)) {
      const item = { p, a, prev: [], dist: [] };
      lookup.set(k, item);
      points.push(item);
    }
    if (source) lookup.get(k).prev.push(source);
  }
  for (const [i, p] of m.boxes.entries()) add(p, imprint(m, m.forms[i + m.size]));
  for (const item of points) {
    const { p, a } = item;
    for (const [dir, k] of m.deltas.entries()) {
      const q = p + k;
      if (!m.walk.has(q)) continue;
      const can = a.filter((v, x) => {
        if (!v || !m.walk.has(p + m.deltas[x]) || !m.walk.has(q + m.deltas[x])) return false;
        const free = Math.abs(v) >= 5 ? x : v < 0 ? -v - 1 : axis[v - 1];
        return dir !== free;
      });
      if (can.length >= Math.max(1, Math.min(m.size, a.filter((v) => v < 0).length))) add(q, a, item);
    }
    if (m.turns.has(p)) add(p, rotate(a), item);
    const t = m.fixtures.get(p);
    if (t) {
      const next = a.slice();
      next[m.deltas.indexOf(t.k)] = code(m, t);
      const ceiling=retainObserved?Math.max(2,a.filter(Boolean).length):2;
      if (next.filter(Boolean).length <= ceiling) add(p, next, item);
    }
  }
  for (const [j, g] of m.goals.entries()) {
    const q = points.filter((t) => t.p === g.p);
    for (const t of q) t.dist[j] = 0;
    for (const t of q)
      for (const v of t.prev)
        if (v.dist[j] == null) {
          v.dist[j] = t.dist[j] + 1;
          q.push(v);
        }
  }
  const cache = new Map();
  return (s) => {
    const keys = s.p.slice(m.size).map((p, i) => key(p, s.f[i + m.size])),
      id = keys.join('');
    if (cache.has(id)) return cache.get(id);
    const memo = [];
    function pair(j, used) {
      if (j === m.goals.length) return 0;
      if (memo[used] != null) return memo[used];
      let best = Infinity;
      for (let i = 0; i < keys.length; i++) {
        if (m.inks[i] !== m.goals[j].ink || used & (1 << i)) continue;
        const d = lookup.get(keys[i])?.dist[j];
        if (d != null) best = Math.min(best, d + pair(j + 1, used | (1 << i)));
      }
      return (memo[used] = best);
    }
    const value = pair(0, 0);
    cache.set(id, value);
    return value;
  };
}
function* transitions(m, s) {
  if (m.size === 1) {
    for (let d = 1; d <= 5; d++) {
      const to = jointMove(m, s, d);
      if (to) yield [{ d, to }];
    }
    return;
  }
  const use = jointMove(m, s, 5);
  if (use) yield [{ d: 5, to: use }];
  for (let u = 0; u < m.size; u++) {
    const t = u === s.u ? s : { ...s, u };
    const pre = t === s ? [] : [{ select: u, to: t }];
    const q = new Map([[t.p[u], { s: t, moves: pre }]]);
    const choices = new Set([...m.turns.keys(), ...m.fixtures.keys()]);
    for (const [i, p] of t.p.entries())
      if (i >= m.size) {
        for (const [j, k] of m.deltas.entries())
          if (t.f[i][j] && t.f[i][j] === -t.f[u][axis[j]]) choices.add(p + k);
      }
    for (const { s: now, moves } of q.values())
      for (let d = 1; d <= 4; d++) {
        const to = jointMove(m, now, d);
        if (!to) continue;
        const p = to.p[u];
        if (to.p.some((x, j) => j !== u && x !== t.p[j])) {
          yield [...moves, { d, to }];
          continue;
        }
        if (q.has(p)) continue;
        const steps = [...moves, { d, to }];
        q.set(p, { s: to, moves: steps });
        if (choices.has(p)) yield steps;
      }
  }
}
export function connect(m, start, budget, limit = m.size > 1 ? 6400 : 65000, retainObserved=false) {
  const measure = objective(m,retainObserved),
    seen = new Map(),
    buckets = [];
  let count = 0,
    low = 0;
  function add(t, path) {
    const key = id(t),
      g = path.length;
    if (seen.get(key) <= g) return;
    const work = measure(t);
    if (!Number.isFinite(work) || g > budget) return;
    seen.set(key, g);
    const n = g + work * (m.size > 1 ? 15 : 6);
    (buckets[n] ??= []).push({ t, path });
    count++;
    low = Math.min(low, n);
  }
  add(start, []);
  while (count && seen.size <= limit) {
    while (!buckets[low]?.length) low++;
    const { t, path } = buckets[low].pop();
    count--;
    if (path.length > seen.get(id(t))) continue;
    if (!measure(t)) return path;
    for (const steps of transitions(m, t))
      if (steps.length + path.length <= budget) add(steps.at(-1).to, [...path, ...steps]);
  }
}
function agrees(m, s, rows) {
  return s.p.every((p, i) => {
    const ink = i < m.size ? m.body : m.inks[i - m.size];
    return tile(m, rows, p).filter((x) => x === ink).length >= m.n * 2;
  });
}
export class JointLab {
  constructor() {
    this.boundary();
  }
  share(world) {
    this.world=world?.options?.repairContacts&&world.diagnosis?world:undefined;
  }
  boundary() {
    this.evidence=undefined;
    this.m = undefined;
    this.path = [];
    this.done = false;
    this.ref = undefined;
  }
  propose(b) {
    if (this.done || ![1, 2, 3, 4, 5].every((d) => b.o.available_action_refs.includes('ACTION' + d))) return;
    if (!this.m) {
      const m = interfaces(b.rows)??(this.world?.options.adaptFaces?interfaces(b.rows,true):undefined);
      if(m?.partial)this.world.diagnosis.investigate('tracking',b.o.observation_ref,{partial:m.partial});
      if (!m) {
        this.done = true;
        return;
      }
      if (m.size > 1 && !b.o.available_action_refs.includes('ACTION6')) {
        this.done = true;
        return;
      }
      if (this.fixed) m.fixtures.clear();
      this.m = m;
      this.s = initial(m);
    }
    if (this.ref && this.ref !== b.o.observation_ref) {
      this.done = true;
      return;
    }
    let m = this.m;
    const s = this.s;
    if (!this.path.length) {
      const system={imprint,jointMove,objective,connect};
      const problem=this.world?diagnoseContacts(m,s,system):undefined;
      // Preserve any complete incumbent. An unfulfilled local
      // requirement can still be bypassed by moving a different load.
      this.path=connect(m,s,b.left)??[];
      if(!this.path.length&&problem){
        const repaired=restorePlan(m,s,b.left,b.o.observation_ref,system,this.world,problem);
        if(repaired){
          m=this.m=repaired.model;
          this.path=repaired.path;
          this.evidence=repaired.evidence;
        }
      }
    }
    if (!this.path.length) {
      this.done = true;
      return;
    }
    const { d, to: t } = this.path[0];
    const p = t.p[t.u],
      x = (p % m.w) + (m.n >> 1),
      y = ((p / m.w) | 0) + (m.n >> 1);
    const command = d ? { action_ref: 'ACTION' + d, data: {} } : { action_ref: 'ACTION6', data: { x, y } };
    return {
      command,
      rule: 'joint-revision',
      cost: this.path.length,
      support: 26,
      operations: ['C01', 'S03', 'R03'],
      induction: {
        ...(this.evidence?{intent:{inference:this.evidence}}:{}),
        revision: {
          objective: 'engage complementary connectors',
          before: s,
          next: t,
          forecast: this.path.map((v) => v.d ?? point(v.to.p[v.to.u], m.w, m.n)),
        },
      },
      test: (after) => {
        this.ref = after.o.observation_ref;
        this.path.shift();
        const changed=d===5&&this.evidence&&s.p.flatMap((p,i)=>{
          const tool=m.fixtures.get(p);
          if(tool?.style!=='pin'||i>=m.size)return [];
          const edge=m.deltas.indexOf(tool.k);
          if(t.f[i][edge]===s.f[i][edge]||t.f[i][edge]!==6)return [];
          return [{p,k:tool.k,i}];
        });
        if(changed?.length){
          const {knowledge,diagnosis}=this.world;
          for(const {p,k,i} of changed){
            const a=tile(m,after.rows,p+k);
            const yes=section(m,a,-k,v=>v===m.body)==='pin';
            const alt=section(m,tile(m,after.rows,p-k),k,v=>v===m.body)==='pin';
            if(yes===alt)continue;
            const id=knowledge.expect({subject:{p},relation:'projects-on',object:k,
              scope:this.evidence.from,when:{body:i},alternative:-k});
            knowledge.justify(id,yes,{kind:'contact-tool',ref:after.o.observation_ref,source:b.o.observation_ref});
            if(!yes){
              diagnosis.investigate('orientation',after.o.observation_ref,{id,alternative:-k});
              this.done=true;
              return false;
            }
          }
        }
        if (!agrees(m, t, after.rows) || !this.path.length) {
          this.done = true;
          return false;
        }
        this.s = t;
        return true;
      },
    };
  }
}
