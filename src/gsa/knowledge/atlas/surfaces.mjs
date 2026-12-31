// Ground roles on a *single* observation. A ring or a likely outline is
// evidence for an interpretation, not a frame, a goal or an actor by fiat.
import { surveys, layers, skeleton } from '../../factors/grounds.mjs';
import { terrain } from '../../factors/terrain.mjs';
import { indexWorld } from '../../factors/processes.mjs';
import { RoleDynamics } from '../../factors/role-dynamics.mjs';
import { discrepancy, profiles } from './habitat.mjs';

export const raster = Object.freeze({
  reference: { status: 'observed', because: 'same public image' },
  coordinates: { status: 'observed', because: 'locations within that image' }
});
function singleton(rows) {
  return rows.length === 1 ? rows[0] : undefined;
}

function cavity(ledger, stroke) {
  return ledger.ask('appearance.holes', { 'appearance.stroke': stroke }, 'figure-ground').value;
}
function features(ledger, rows, signs, source) {
  const matches = ledger.ask(
    'binding.compatible',
    {
      'binding.roles': rows,
      'binding.signs': signs,
      'binding.unknown': -1
    },
    source
  ).value;
  return matches?.length === 1 ? matches[0] : undefined;
}
function discover(scene, ledger, acquire) {
  const views = acquire(() => [...surveys(scene)].sort((a, b) => b.fit - a.fit));
  if (views.length) return { views, method: 'repeated-extents' };
  // One hollow insignia can propose a pitch. Accept that pitch only when
  // a second, *different* feature supports a participant on the same tiling.
  const candidates = scene.objects.filter(
    (t) => t.a >= 3 && 3 * t.a <= Math.min(scene.w, scene.h) && t.a === t.b && t.area < t.a * t.b
  );
  const tested = new Set();
  for (const t of candidates.slice(0, 4)) {
    if (tested.has(t.a)) continue;
    const gaps = cavity(ledger, t.mask);
    if (!gaps?.length) continue;
    tested.add(t.a);
    const others = acquire(() => [...surveys(scene, undefined, { d: t.a, tones: [] })]);
    for (const v of others) if (v.active.source.some((z, i) => z !== t.p[i])) views.push(v);
  }
  return { views, method: 'cavity-and-participant' };
}
function centered(view, ledger) {
  const { active, m, d } = view,
    stroke = [];
  for (const t of m.cells) {
    if (t === active || !t.ink.includes(active.center)) continue;
    t.lines.forEach((row, y) =>
      row.forEach((v, x) => {
        if (v === active.center) stroke.push([t.x + x, t.y + y]);
      })
    );
    if (stroke.length > 180) return;
  }
  if (stroke.length < 2 * d) return;
  const centers = ledger.ask(
    'appearance.centres',
    { 'appearance.ring': stroke },
    'controlled-centre'
  ).value;
  return centers?.length === 1 && centers[0].every((x, i) => x === active.source[i] * 2);
}

function contained(cells, body, ledger) {
  const candidates = [];
  for (const t of cells) {
    if (
      !t.enclosed ||
      t.flat ||
      t.center === t.rim ||
      t.center === body.center ||
      !cells.some((v) => v.flat && v.center === t.center)
    )
      continue;
    const stroke = t.lines.flatMap((a, y) => a.flatMap((c, x) => (c === t.rim ? [[x, y]] : [])));
    if (cavity(ledger, stroke)?.length === 1) candidates.push(t.center);
    if (candidates.length > 4) break;
  }
  return singleton([...new Set(candidates)]);
}

function underlay(cells, floor, active, ledger) {
  // The occluding cross must have a separate visible instance on plain
  // ground. A free mask chosen from unexplained pixels would always fit.
  const marks = cells.filter(
    (t) => t.corners && t.rim === floor && t.ends[0] !== floor && t.ends.every((x) => x === t.ends[0])
  );
  if (!marks.length) return;
  const matches = [];
  for (const t of cells) {
    if (
      t.flat ||
      !t.corners ||
      t.center === floor ||
      t.rim === floor ||
      t.rim === active.center ||
      cells.some((c) => c !== t && c.ink.includes(t.rim))
    )
      continue;
    const mark = marks.find((q) => t.ends.every((v) => v === q.ends[0] || v === q.center));
    if (!mark) continue;
    const intact = [],
      visible = [],
      mask = [];
    const end = t.lines.length - 1;
    t.lines.forEach((row, y) =>
      row.forEach((v, x) => {
        if (!x || !y || x === end || y === end) intact.push([x, y]);
        if (v === t.rim) visible.push([x, y]);
        if (mark.lines[y][x] !== floor) mask.push([x, y]);
      })
    );
    const residual = ledger.ask(
      'binding.unexplained',
      {
        'binding.intact': intact,
        'binding.visible': visible,
        'binding.coverage': mask
      },
      'occluded-site'
    ).value;
    if (residual?.length === 0) matches.push(t.rim);
    if (matches.length > 1) break;
  }
  return singleton(matches);
}

function covered(cells, floor, body, dock, ledger) {
  // A band appearing round a vacant centre and around a filled centre
  // suggests two layers, even when no isolated plate remains visible.
  const rows = cells.filter(
    (t) =>
      t.corners &&
      !t.enclosed &&
      t.rim !== floor &&
      t.rim !== dock &&
      t.rim !== body.center &&
      t.ends.every((v) => v === t.ends[0])
  );
  const candidates = rows.filter((t) => t.center !== floor && t.center !== t.rim && t.ends[0] !== floor);
  if (!candidates.length || candidates.length > 16) return;
  const keys = candidates.map((t) => [
    Number(rows.some((q) => q.rim === t.rim && q.center === floor && q.ends[0] === floor)),
    Number(!cells.some((q) => q.flat && q.center === t.ends[0])),
    Number(t.center !== t.ends[0])
  ]);
  const selected = candidates[features(ledger, keys, [1, 1, 1], 'superposed-roles')];
  if (selected) return { signal: selected.rim, cargo: selected.ends[0] };
}

export function inferSurface(scene, menu, ledger, acquire, reconsider) {
  if (![1, 2, 3, 4].every((d) => menu.includes(d))) return;
  const { views, method } = discover(scene, ledger, acquire);
  const rival=!views.length&&reconsider?acquire(reconsider):undefined;
  if(rival)views.push(rival.view);
  if (!views.length) return;
  const alternatives = views.slice(0, 4);
  const central =
    alternatives.length === 1 ? undefined : singleton(alternatives.filter((v) => centered(v, ledger)));
  let view = central ?? views[0];
  const evidence = { method, candidates: views.length, centered: !!central };
  let spec = acquire(() => skeleton(view, undefined, menu));
  if(rival){evidence.registration=rival.revision;evidence.method='contours'}
  const known = {};
  if (!spec) {
    const { cells } = acquire(() => layers(view));
    const support = contained(cells, view.active, ledger);
    if (support != null && support !== view.floor) {
      view = { ...view, floor: support };
      evidence.vacantSupport = true;
      spec = acquire(() => skeleton(view, undefined, menu));
    }
    if (!spec) {
      const goal = underlay(cells, view.floor, view.active, ledger);
      if (goal != null) {
        known.goal = goal;
        evidence.coveredSite = true;
        spec = acquire(() => skeleton(view, undefined, menu, known));
      }
    }
  }
  if (!spec || !spec.bodies.length || spec.bodies.length > 8) return;
  if (spec.signal == null) {
    const pair = covered(spec.cells, view.floor, view.active, spec.dock.hue, ledger);
    if (pair) {
      Object.assign(known, pair);
      evidence.superposition = true;
      spec = acquire(() => skeleton(view, undefined, menu, known));
    }
  }
  if (!spec) return;
  const g = acquire(() => indexWorld(terrain(spec)));
  if (g.w < 1 || g.h < 1 || g.w > 128 || g.h > 128 || !g.sites.length) return;
  const model = new RoleDynamics(g, { separate: true, calibrate: true });
  model.surface = evidence;
  return model;
}

// A solved axial transport with a single actor would provide a path on
// the optimistic support graph. Within that conditional model, an actual
// disconnection refutes the proposed wall material. A failed bounded
// search is never a disconnection. Keep the original if several survive.
export function reconsiderSupport(m, focus, gap, ledger, acquire, book, menu, without) {
  const { g, state } = m;
  if (
    m.version ||
    gap.kind !== 'disconnected' ||
    focus.role !== 'agents' ||
    state.agents.length !== 1 ||
    focus.missing.length !== 1 ||
    !g.frame ||
    (g.gates.length && !profiles(book, m, menu, without).dynamicAccess)
  )
    return;
  const others = [
    ...new Set(
      g.cells.filter((t) => t.flat && t.center !== g.floor && t.center !== g.border).map((t) => t.center)
    )
  ];
  if (!others.length || others.length > 3) return;
  const cases = [{ m, gap }];
  for (const border of others) {
    const world = acquire(() => indexWorld(terrain({ ...g.frame, border })));
    const alternate = new RoleDynamics(world, { separate: true, calibrate: true });
    const profile = profiles(book, alternate, menu, without);
    if (!profile.positioned || (world.gates.length && !profile.dynamicAccess)) return;
    if (state.agents[0] !== alternate.state.agents[0] || world.sites.join() !== g.sites.join()) return;
    const missing = discrepancy(alternate, focus, ledger, profile);
    if (missing.kind === 'unresolved') return;
    cases.push({ m: alternate, gap: missing, profile });
  }
  // Event ids are local to this deduction. Hold the goal, the initial
  // feasibility and the axial continuity hypothesis fixed, vary walls.
  const assumptions = ['participant destination', 'feasible at opening', 'axial continuity'];
  const variant = (i) => assumptions.length + 2 * i,
    reachable = (i) => variant(i) + 1;
  const hold = assumptions.map((_, i) => i);
  const rejected = ledger.ask(
    'inference.rejected',
    {
      'inference.implications': cases.map((_, i) => [reachable(i), ...hold, variant(i)]),
      'inference.excluded': cases.flatMap((t, i) => (t.gap.kind === 'disconnected' ? [reachable(i)] : [])),
      'inference.premises': hold
    },
    'material-revision'
  ).value;
  if (!rejected) return;
  const selected = singleton(cases.filter((_, i) => !rejected.includes(variant(i))));
  if (!selected || selected.m === m) return;
  selected.m.g.outcomes = g.outcomes;
  selected.m.surface = {
    ...m.surface,
    reconsidered: { assumptions, access: cases.map((v) => v.gap.kind), selected: cases.indexOf(selected) }
  };
  return selected;
}

// A relaxed graph permits all movable supports and every gate. Within a
// reading, reversible adjacency is a necessary envelope for any motion
// assembled from axial transfers. A full cover is *not* a route.
export function compatiblePopulation(links,origins,sites,q,budget,limit,{individualOnly=false}={}){
  const n=origins.length,k=sites.length;
  if(!k||k>8||!n||n>8||links.length>4096||
    new Set(origins).size!==n||new Set(sites).size!==k)return {status:'outside'};
  const component=q.lookup('reversible:set',['links:edges','origin:n'],true);
  const shortage=q.lookup('minimumShortage:n',['domains:sets'],true);
  if(!component||!shortage&&!individualOnly)return {status:'missing'};
  // One projection per distinct component, plus one global check.
  if(q.cost.branches+k+1>limit||budget.tests<k*n+2+links.length)return {status:'budget'};
  budget.tests-=k*n+2+links.length;
  const domains=[],parts=[];
  for(const point of sites){
    let region=parts.find(t=>t.has(point));
    if(!region){
      const answer=q.ask(component.output,{
        [component.inputs[0]]:links,[component.inputs[1]]:point
      },'conserved-reach');
      if(answer.status!=='found')return {status:answer.status};
      region=new Set(answer.value);
      parts.push(region);
    }
    domains.push(origins.flatMap((p,i)=>region.has(p)?[i]:[]));
  }
  if(individualOnly)return {status:'found',domains,shortage:domains.filter(t=>!t.length).length};
  const reply=q.ask(shortage.output,{[shortage.inputs[0]]:domains},'simultaneous-coverage');
  return reply.status==='found'?{status:'found',domains,shortage:reply.value}:{status:reply.status};
}

function incidence(model,focus,q,budget,limit,options){
  const {g,state}=model;
  if(!g.wall||g.count>1024||budget.tests<g.count*4)return {status:'budget'};
  const links=[];
  budget.tests-=g.count*4;
  for(let i=0;i<g.count;i++){
    if(g.wall[i])continue;
    for(let d=1;d<=4;d++){
      const j=g.step[d][i];
      if(j>=0&&!g.wall[j])links.push([i,j]);
    }
  }
  return compatiblePopulation(links,state.agents,focus.sites,q,budget,limit,options);
}

// Do not equate an arbitrary disconnected pair with impossibility for
// the whole group. All destinations, including occupied ones, count.
// The conditional premise is revocable. A later observation can falsify
// the continuity of travel, the objective or the material assumption.
export function revisePopulation(m,focus,gap,q,acquire,book,menu,without,budget,limit,options){
  const {state,g}=m;
  if(m.version||gap.kind!=='disconnected'||focus.role!=='agents'||!g.frame||
    state.agents.length<2||focus.sites.length>state.agents.length||
    g.gates.length&&!profiles(book,m,menu,without).dynamicAccess)return;
  const first=incidence(m,focus,q,budget,limit,options);
  if(first.status!=='found'||!first.shortage)return;
  const rest=[...new Set(g.cells.filter(t=>t.flat&&t.center!==g.floor&&t.center!==g.border).map(t=>t.center))];
  if(!rest.length||rest.length>3)return;
  const worlds=[{model:m,proof:first}];
  for(const border of rest){
    const world=acquire(()=>indexWorld(terrain({...g.frame,border})));
    if(state.agents.join()!==world.base.agents.join()||world.sites.join()!==g.sites.join())return;
    const model=new RoleDynamics(world,{separate:true,calibrate:true});
    const profile=profiles(book,model,menu,without);
    if(!profile.positioned||world.gates.length&&!profile.dynamicAccess)return;
    const proof=incidence(model,focus,q,budget,limit,options);
    if(proof.status!=='found')return;
    worlds.push({model,profile,proof});
  }
  const conditions=['simultaneous occupancy','conserved population','axial transfer','opening feasible'];
  const premises=conditions.map((_,i)=>i);
  const assumption=i=>premises.length+2*i;
  const obligation=i=>assumption(i)+1;
  const rejected=q.ask('inference.rejected',{
    'inference.implications':worlds.map((_,i)=>[obligation(i),...premises,assumption(i)]),
    'inference.excluded':worlds.flatMap((t,i)=>t.proof.shortage?[obligation(i)]:[]),
    'inference.premises':premises
  },'revise-coverage');
  if(rejected.status!=='found'||!rejected.value.includes(assumption(0)))return;
  const candidate=singleton(worlds.filter((_,i)=>!rejected.value.includes(assumption(i))));
  if(!candidate||candidate.proof.shortage||q.cost.branches+4>limit)return;
  const {model,profile}=candidate;
  const alternative=discrepancy(model,focus,q,profile);
  if(alternative.kind==='unresolved')return;
  const record={conditions,sites:focus.sites,origins:state.agents,
    readings:worlds.map(t=>({wall:t.model.g.border,domains:t.proof.domains,shortage:t.proof.shortage})),
    selected:worlds.indexOf(candidate)};
  if(options.observePopulation)return {record};
  model.g.outcomes=g.outcomes;
  model.surface={...m.surface,population:record};
  return {m:model,gap:alternative,profile,record};
}
