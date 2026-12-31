// A planned experiment may depend on an unverified classification.
// Derive the rival from inactive bodies in this view. A similarity of
// pixels only warrants a test, never a new body by itself.
import { RoleDynamics, codeOf } from '../../factors/role-dynamics.mjs';
import { copy, identify, indexWorld } from '../../factors/processes.mjs';

function pattern(t) {
  if (!t?.lines?.length || t.tip || !t.source || t.center === t.rim) return;
  const a = t.lines;
  if (a.length * a[0].length > 256 || !a.every(row => row.length === a[0].length)) return;
  return { w: a[0].length, h: a.length, data: [t.rim, t.center, ...a.flatMap(row => Array.from(row))] };
}

export function rivals(m, cells, open, ledger, tried) {
  const {g, state:s} = m;
  if (!cells || s.agents.length < 2 || s.agents.length >= 8 ||
      !cells[s.agents[s.turn]]?.tip) return [];
  const reference = s.agents.filter((_,i)=>i!==s.turn)
    .map(site=>({site, ink:pattern(cells[site])})).filter(x=>x.ink);
  if (!reference.length) return [];
  const occupied = new Set([...s.agents,...s.crates,...s.mirrors,...s.bridges,...s.threats]);
  const choices=[];
  for (const x of open) {
    if (x.from || x.receivers.length || x.sites.length !== 1) continue;
    const site = x.sites[0], cell = cells[site];
    if (occupied.has(site) || !cell || g.tones.includes(cell.center) || tried.has(site)) continue;
    const ink = pattern(cell);
    if (!ink || !reference.some(r=>r.ink.w===ink.w && r.ink.h===ink.h)) continue;
    choices.push({site,condition:x.i,ink});
    if (choices.length>8) return [];
  }
  if (!choices.length) return [];
  const rows = reference.concat(choices);
  const w=rows[0].ink.w, h=rows[0].ink.h;
  if (!rows.every(t=>t.ink.w===w && t.ink.h===h)) return [];
  const matches = ledger.ask('reasoning.analogy.agreement',
    {'reasoning.analogy.agreement#matrices':rows.map(t=>t.ink.data)},
    'alternative-participant').value;
  if (!matches) return [];
  return choices.flatMap(({site,condition},i)=>{
    const pair = matches.find(([a,b])=>a<reference.length && b===i+reference.length);
    return pair?[{site,condition,similar:reference[pair[0]].site}]:[];
  });
}

// Compete one local reinterpretation at a time against the current
// model. Other causes of selecting a mark remain open after this test.
export function selectionQuestion(m, cells, open, goal, plan, menu, remaining,
  ledger, tried, budget, limit) {
  if (!menu.includes(6) || !goal?.missing?.length || remaining<2 ||
      plan?.intent!=='expose' || !budget.probes || ledger.cost.branches+3>limit) return;
  const subjects = open.filter(t=>plan.conditions?.includes(t.i));
  const candidates = rivals(m, cells, subjects, ledger, tried);
  if (!candidates.length || budget.tests < candidates.length || budget.edges<2) return;
  const old = m.state.agents[m.state.turn];
  const domain = [old,...candidates.map(t=>t.site)];
  const matrix = candidates.map(t=>domain.map(site=>site===t.site?site:old));
  budget.tests -= candidates.length;
  const worst = ledger.ask('inquiry.worst', {
    'inquiry.probes':matrix,'inquiry.remaining':domain.map((_,i)=>i)
  },'discriminate-control').value;
  if (!worst || Math.min(...worst)>=domain.length) return;
  const j=worst.indexOf(Math.min(...worst)), candidate=candidates[j];
  budget.probes--;
  budget.edges-=2;
  return {
    ...candidate, from:old, missing:goal.missing.slice(), options:domain, readings:matrix[j],
    alternative:{intent:plan.intent,length:plan.path.length},
    command:{d:6,p:cells[candidate.site].source.slice()}
  };
}

function rivalWorld(m, role, cells) {
  // Separately indexed gates and conditions. indexWorld/configure must
  // never overwrite a relation of the incumbent hypothesis before review.
  const g=m.g;
  const gates=g.gates.map(({condition,...t})=>({...t}));
  const bySite=new Map(gates.map(t=>[t.i,t]));
  const conditions=g.conditions.flatMap((c,i)=>i===role.condition?[]:
    [{...c,plates:c.plates.slice(),linked:c.linked.map(t=>bySite.get(t.i))}]);
  const base=copy(m.state);
  base.agents.push(role.site);
  const tone=cells[role.site].center;
  const world=indexWorld({...g,base,gates,conditions,
    tones:g.tones.concat(tone),signal:g.signal===tone?undefined:g.signal,
    ...(g.areas&&{areas:new Map(g.areas)}),...(g.outlines&&{outlines:new Map(g.outlines)})});
  const rival=new RoleDynamics(world,{separate:true,calibrate:true});
  rival.surface=m.surface;
  // The demonstration of a hand-off is not evidence for discarding
  // previously isolated movement laws for the other participants.
  for (const [i,row] of m.live.entries()) {
    const keep=new Set(row.map(codeOf));
    const kept=rival.candidates[i].filter(t=>keep.has(codeOf(t)));
    if(kept.length)rival.live[i]=kept;
  }
  return rival;
}

export function prepareSelection(m, cells, role) {
  const alternate=rivalWorld(m,role,cells);
  const next=copy(alternate.state);
  next.turn=next.agents.length-1;
  return {role,alternate,stay:identify(m.state),select:identify(next)};
}

export function chooseInterpretation(role, observed, ledger) {
  if (observed==null) return;
  const disproved=ledger.ask('evidence.counterexample',{
    'evidence.forecasts':role.readings.map(site=>[site]),
    'evidence.return':[observed], 'evidence.measured':[0]
  },'review-control').value;
  if (!disproved) return;
  const live=role.readings.filter((_,i)=>disproved[i]===-1);
  if (!live.length || !live.every(x=>x===live[0])) return;
  return {active:live[0],left:live.length,excluded:role.options.filter((_,i)=>disproved[i]!==-1)};
}

export function reviseSelection(m, pending, image, prior, ledger) {
  const {alternate,role,stay,select}=pending;
  const old=m.read(image,prior), added=alternate.read(image,prior);
  const moved=added && identify(added.state)===select;
  const stable=old && identify(old.state)===stay;
  // Ambiguity, missing control, an unrelated movement or a simultaneous
  // world edit cannot decide between these two local predictions.
  const observed=Boolean(moved)===Boolean(stable)?undefined:moved?role.site:role.from;
  const finding=chooseInterpretation(role,observed,ledger);
  if (!finding) return;
  const changed=finding.active===role.site;
  const model=changed?alternate:m, reading=changed?added:old;
  const details=model.receive(undefined,reading);
  return {model,cells:reading.map?.cells,receipt:{
    aligned:true,explained:true,status:changed?'reclassified':'retained',
    prior:role.options.length,left:finding.left,active:finding.active,
    excluded:finding.excluded,scope:!!details.scope,revised:changed||!!details.revised,
    ...(changed&&{revision:{kind:'participant',role:model.state.turn,site:role.site}}),
    continued:false
  }};
}
