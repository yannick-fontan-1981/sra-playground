// A planned experiment may depend on an unverified classification.
// Derive the rival from inactive bodies in this view. A similarity of
// pixels only warrants a test, never a new body by itself.
import { RoleDynamics, codeOf, registration } from '../../factors/role-dynamics.mjs';
import {contradictions} from './pair-composition.mjs';
import { reasoning } from './function-relations.mjs';
import { compositeReading } from './joint-effects.mjs';
import { closed, copy, held, identify, indexWorld, visibleCondition } from '../../factors/processes.mjs';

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
  ledger, tried, budget, limit, examine = false) {
  if (!menu.includes(6) || !goal?.missing?.length || remaining<2 ||
      plan?.intent!=='expose' || !budget.probes || ledger.cost.branches+3>limit) return;
  const subjects = open.filter(t=>plan.conditions?.includes(t.i));
  const candidates = rivals(m, cells, subjects, ledger, tried);
  if (!candidates.length || budget.tests < candidates.length || budget.edges<2) return;
  if (examine) {
    const group=alternativesFor(candidates,goal,plan);
    return group && bindings(m,cells,group,ledger,tried,budget,limit);
  }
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

// A collision in role assignment may invalidate the *space* of plans.
// When all candidate recipients must move, no full allocation can
// avoid an unverified participant. Investigate before pricing a route.
export function dependsOnMembers(m,cells,open,goal,menu,remaining,ledger,tried,budget,limit){
  const {agents,turn}=m.state;
  if(goal?.role!=='agents'||goal.sites.length!==agents.length||goal.missing.length!==agents.length||
    !menu.includes(6)||remaining<=goal.missing.length||!budget.probes||budget.edges<2||
    ledger.cost.branches+3>limit)return;
  const collisions=rivals(m,cells,open,ledger,tried);
  if(!collisions.length)return;
  const group=alternativesFor(collisions,goal);
  if(!group)return;
  group.alternative={intent:'allocate',unfilled:goal.missing.length,participants:agents.length,
    dependants:group.members.filter(t=>t.original&&t.site!==agents[turn]).map(t=>t.site)};
  return bindings(m,cells,group,ledger,tried,budget,limit);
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
  const alternate=role.original?m:rivalWorld(m,role,cells);
  const next=copy(alternate.state);
  next.turn=next.agents.indexOf(role.site);
  if (next.turn<0) throw Error('Unbound participant');
  return {role,alternate,stay:identify(m.state),select:identify(next)};
}

export function chooseInterpretation(role, observed, ledger) {
  if (observed==null) return;
  const disproved=contradictions(ledger,role.readings.map(site=>[site]),[observed],[0],'review-control').value;
  if (!disproved) return;
  const live=role.readings.filter((_,i)=>disproved[i]===-1);
  if (!live.length || !live.every(x=>x===live[0])) return;
  return {active:live[0],left:live.length,excluded:role.options.filter((_,i)=>disproved[i]!==-1)};
}

// Re-evaluate a relation suppressed by the former role assignment.
// This is a conjecture about access, not a measured remote effect.
// Use the same sensor once on the current image. Do not reindex an
// actor, a landmark, or a moving object in order to obtain a link.
function reassess(m, released, image, menu, cells) {
  if (!menu || released.length!==1 || !cells) return;
  const {g, state:s}=m, site=released[0], signal=cells[site]?.center;
  if (signal==null || g.tones.includes(signal)) return;
  const k=registration(image,menu,undefined,{tones:g.tones,signal,goal:g.goal,cargo:g.ink});
  if (!k || k.w!==g.w || k.h!==g.h || k.floor!==g.floor ||
      k.cells.some((cell,i)=>cell.source?.[0]!==g.cells[i]?.source?.[0] ||
        cell.source?.[1]!==g.cells[i]?.source?.[1])) return;
  const link=k.conditions.find(c=>c.plates.includes(site)&&c.linked.length);
  if (!link || k.tones.length!==g.tones.length || new Set(g.tones).size!==k.tones.length ||
      g.tones.some((tone,j)=>k.base.agents[k.tones.indexOf(tone)]!==s.agents[j]) ||
      k.tones[k.base.turn]!==g.tones[s.turn]) return;
  const same=(a=[],b=[])=>a.length===b.length&&a.every(x=>b.includes(x));
  if (!same(g.sites,k.sites) || ['crates','bridges','threats','mirrors','covered'].some(key=>!same(s[key],k.base[key]))) return;
  if (g.conditions.some(c=>c.linked.length&&!k.conditions.some(d=>
      same(c.plates,d.plates)&&same(c.linked.map(t=>t.i),d.linked.map(t=>t.i))))) return;
  k.tones=g.tones.slice();
  k.base=copy(s);
  if(g.areas)k.areas=new Map(g.areas);
  if(g.outlines)k.outlines=new Map(g.outlines);
  const revised=new RoleDynamics(k,{separate:true,calibrate:true});
  revised.surface=m.surface;
  for (const [j,row] of revised.candidates.entries()) {
    const prior=new Set(m.live[j].map(codeOf)), keep=row.filter(x=>prior.has(codeOf(x)));
    if(!keep.length)return;
    revised.live[j]=keep;
  }
  revised.rebound={site,signal,targets:link.linked.map(t=>t.i),status:'conjectured'};
  return {model:revised,evidence:revised.rebound};
}

export function reviseSelection(m, pending, image, prior, ledger, menu) {
  const {alternate,role,stay,select}=pending;
  const old=m.read(image,prior), added=alternate===m?old:alternate.read(image,prior);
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
  const assignment=role.members && membership(model,role,finding);
  const swapped=assignment?.released.length>0;
  const review=swapped && menu && reassess(assignment.model,assignment.released,image,menu,reading.map?.cells);
  const status=swapped?'reassigned':changed?(role.original?'selected':'reclassified'):'retained';
  return {model:review?.model??assignment?.model??model,cells:reading.map?.cells,next:assignment?.next,
    bound:assignment?.bound,receipt:{
    aligned:true,explained:true,status,
    ...(review?{relation:review.evidence}:{}),
    prior:role.options.length,left:finding.left,active:finding.active,
    excluded:finding.excluded,scope:!!details.scope,revised:swapped||(changed&&!role.original)||!!details.revised,
    ...(swapped?{revision:{kind:'reassignment',released:assignment.released,bound:assignment.bound}}:
       changed&&!role.original?{revision:{kind:'participant',role:model.state.turn,site:role.site}}:{}),
    continued:false
  }};
}

// The answer for one sign cannot determine the status of another.
// Enumerate local memberships, including the possibility that the
// original prototype was itself misclassified. Only the resulting
// control mark is observable. These are provisional exclusion tests.
export function bindings(m,cells,group,ledger,tried,budget,limit) {
  const {members,options}=group;
  if (!options.length || !budget.probes || budget.edges<2 ||
      ledger.cost.branches+2>limit || members.length>4) return;
  const from=m.state.agents[m.state.turn];
  const candidates=members.filter(v=>v.site!==from&&!tried.has(v.site));
  const cost=candidates.length*options.length;
  if (!cost || budget.tests<cost) return;
  const matrix=candidates.map(t=>options.map(mask=>(mask & (1<<members.indexOf(t)))?t.site:from));
  budget.tests-=cost;
  const worst=ledger.ask('inquiry.worst',{
    'inquiry.probes':matrix,'inquiry.remaining':options.map((_,i)=>i)
  },'unverified-membership').value;
  if (!worst || Math.min(...worst)>=options.length) return;
  const j=worst.indexOf(Math.min(...worst)), selected=candidates[j];
  const source=cells[selected.site]?.source ?? m.g.cells[selected.site]?.source;
  if (!source || source.length!==2) return;
  budget.probes--;
  budget.edges-=2;
  return {...group,...selected,from,readings:matrix[j],command:{d:6,p:source.slice()}};
}

export function alternativesFor(candidates,goal,plan) {
  const a=new Map();
  for (const x of candidates) {
    a.set(x.site,{...x,original:false});
    if (!a.has(x.similar)) a.set(x.similar,{site:x.similar,similar:x.site,original:true});
  }
  const members=[...a.values()];
  if (!members.length || members.length>4) return;
  return {members,options:Array.from({length:2**members.length},(_,i)=>i),
    missing:goal.missing.slice(),...(plan?{alternative:{intent:plan.intent,length:plan.path.length}}:{})};
}

function demote(m,site) {
  const i=m.state.agents.indexOf(site);
  if (i<0 || m.state.turn===i || m.state.agents.length<=1) return;
  const g=m.g, hue=g.tones[i];
  const base=copy(m.state);
  base.agents.splice(i,1);
  if (base.turn>i) base.turn--;
  const tones=g.tones.filter((_,j)=>j!==i);
  const gates=g.gates.map(({condition,...t})=>({...t}));
  const bySite=new Map(gates.map(t=>[t.i,t]));
  const conditions=g.conditions.map(c=>({...c,plates:c.plates.slice(),linked:c.linked.map(t=>bySite.get(t.i))}));
  // A sign whose control failed is an unassigned cue. Its influence
  // must still be discovered from a change, not granted by exclusion.
  conditions.push({hue,plates:[site],linked:[],op:'all'});
  const world=indexWorld({...g,base,tones,gates,conditions,signal:g.signal??hue});
  const n=new RoleDynamics(world,{separate:true,calibrate:true});
  n.surface=m.surface;
  for (const [j,row] of n.candidates.entries()) {
    const previous=m.live[g.tones.indexOf(tones[j])],keep=new Set(previous.map(codeOf));
    const retained=row.filter(t=>keep.has(codeOf(t)));
    if (retained.length) n.live[j]=retained;
  }
  return n;
}

function membership(m,role,finding) {
  const {members,missing,alternative}=role;
  const options=role.options.filter(k=>!finding.excluded.includes(k));
  const next=options.length>1?{members,options,missing,alternative}:undefined;
  const added=members.filter((t,i)=>!t.original&&options.every(k=>k&(1<<i)));
  const removed=members.filter((t,i)=>t.original&&options.every(k=>!(k&(1<<i))));
  let model=m;
  const released=[];
  // A failed selection alone is insufficient. Require positive evidence
  // of transfer to another sign of its family with the same operator.
  for(const t of removed){
    if (!added.some(x=>x.similar===t.site)) continue;
    const revised=demote(model,t.site);
    if (revised) { model=revised;released.push(t.site); }
  }
  const bound=added.map(x=>model.state.agents.indexOf(x.site)).filter(i=>i>=0);
  return {next,model,released,bound};
}

// A negative selection need not justify interrupting a competing plan.
// Keep only the unresolved membership, and only while its concrete
// holder is still anchored. A second measurement must both distinguish
// membership and offer a safe way to test the still competing mechanisms.
export function actionableBinding(m,cells,group,goal,menu,tried,budget) {
  if(!group || !menu.includes(6) || budget.probes<2 || !budget.walks ||
     !budget.edges || !budget.search || !group.missing.some(p=>goal.missing?.includes(p)))return;
  const product=m.live.reduce((n,row)=>n*row.length,1);
  if(product<=budget.walks)return;
  const {agents,turn}=m.state;
  const checks=[];
  for(const [k,x] of group.members.entries()){
    const i=agents.indexOf(x.site);
    if(!x.original || i<0 || i===turn || tried.has(x.site) || !cells[x.site] ||
        m.live[i].length<2 || !group.options.some(v=>v&(1<<k)) ||
        !group.options.some(v=>!(v&(1<<k))))continue;
    const directions=menu.filter(d=>d>=1&&d<=4);
    if(budget.tests<directions.length*m.candidates[i].length)break;
    const state={...m.state,turn:i};
    for(const d of directions){
      const test=m.forecast(state,d);
      budget.tests-=test.list.length;
      if(test.local.status!=='contrast'||test.indices.some(j=>test.projections[j].risk))continue;
      checks.push({site:x.site,d,possibilities:m.live[i].length,fields:test.local.different});
    }
  }
  if(!checks.length)return;
  return {product,walks:budget.walks,checks};
}

// Compare the next *already generated* public movement under every
// remaining assignment. A previous law may remain unknown. Then every
// live consequence must be compatible with the proposed measurement.
// Use the active position first. When it is ambiguous, the joint
// interpretation can seek additional evidence from the same operation.
export function motionSensor(m,cells,role,op,budget,ledger,limit,settings={}){
  if(!(op>=1&&op<=4)||!role?.members?.length||role.members.length>4||
      role.options.length+ledger.cost.branches+5>limit||!budget.tests)return;
  const candidates=role.members.filter(x=>!x.original);
  if(candidates.length!==1)return;
  const alternatives=[],worlds=[];
  const source=m.state.agents[m.state.turn];
  let steps=0;
  for(const mask of role.options){
    ledger.cost.branches++;
    let world=m;
    for(const [k,x] of role.members.entries()){
      if(!x.original&&mask&(1<<k)){
        if(!cells[x.site]||world.g.conditions[x.condition]?.plates?.length!==1||
           world.g.conditions[x.condition].plates[0]!==x.site)return;
        world=rivalWorld(world,x,cells);
      }
    }
    for(const [k,x]of role.members.entries()){
      if(x.original&&!(mask&(1<<k))){
        world=demote(world,x.site);
        if(!world)return;
      }
    }
    const i=world.state.turn,n=world.candidates[i].length;
    if(!n||world.state.agents[i]!==source||!budget.tests||budget.edges<n)return;
    budget.tests--;
    budget.edges-=n;
    steps+=n;
    const f=world.forecast(world.state,op);
    const live=f.indices.map(j=>f.projections[j]);
    const safe=live.every(t=>t&&!t.risk&&t.state.turn===i&&
      t.state.crates.length===world.state.crates.length&&
      t.state.bridges.length===world.state.bridges.length);
    const positions=[...new Set(live.map(t=>t.state.agents[i]))];
    if(!safe||!positions.length||!positions.every(Number.isSafeInteger))return;
    alternatives.push(positions);
    if(settings.jointReads){
      const trace=world.state.agents.indexOf(role.site);
      worlds.push(live.map(t=>({actor:t.state.agents[i],other:trace<0?null:t.state.agents[trace]})));
    }
  }
  const original={id:'motion',source,op,at:1,inPlan:true,readings:alternatives,steps};
  return settings.jointReads?
    reconsiderMotion(original,role,cells,worlds,ledger,budget,settings):original;
}

// Preserve a projection of the hypothesized occupant as well as the
// controlled location. Look only at positions suggested by a collision
// in the alternatives. Do not infer absence from a missing cell.
function reconsiderMotion(original,role,cells,worlds,ledger,budget,settings){
  const mark=cells[role.site]?.center;
  if(!Number.isSafeInteger(mark)||role.original||!role.readings)return original;
  const spots=[...new Set(worlds.flatMap(rows=>rows.map(t=>t.other)))]
    .filter(x=>Number.isSafeInteger(x)&&x>=0&&x!==role.site&&cells[x]&&
      Number.isSafeInteger(cells[x].center)&&cells[x].center!==mark);
  const fields=[{kind:'position'},...spots.map(at=>({kind:'trace',at,mark}))];
  if(!spots.length||fields.length>12)return original;
  const pairs=[];
  for(const [i,x]of role.readings.entries())for(let j=i+1;j<role.readings.length;j++)
    if(x!==role.readings[j])pairs.push({i,j});
  const rows=worlds.map(w=>w.map(({actor,other})=>[actor,...spots.map(p=>other===p)]));
  const brain=reasoning(ledger,settings);
  const missing=settings.noPosition?[0]:settings.noDisplaced?spots.map((_,i)=>i+1):[];
  const cover=compositeReading(brain,rows,pairs,budget,{exclude:missing,single:settings.singleReading});
  const reconstruction={fields,rows,pairs,cover,events:brain.events,
    initial:original.readings,basis:'same subject or a stationary signal',withdraw:'a visible reading outside the projection'};
  if(!cover.chosen)return {...original,reconstruction};
  return {...original,id:'joint',reconstruction,readings:cover.readings,
    fields:cover.chosen.map(i=>fields[i])};
}

// A control selection required by a plan is also a membership test.
// Predict the two visible outcomes before issuing it. No alternative
// role is promoted merely because the predicted hand-off failed.
export function transferTrial(m,cells,op,goal,plan,q,tried,budget,limit,includeUnclassified=false){
  if(!Number.isInteger(op)||op>=0||!goal?.missing?.length||!plan?.path.length||
     budget.tests<1||budget.edges<2||q.cost.branches+4>limit)return;
  const {state:s,g}=m;
  const site=s.agents[-op-1],from=s.agents[s.turn];
  if(site==null||site===from||tried.has(site))return;
  const unbound=g.conditions.flatMap((c,i)=>c.linked.length?[]:[{i,from:false,sites:c.plates,receivers:[]}]);
  if(includeUnclassified&&cells){
    const unavailable=new Set(g.conditions.flatMap(c=>c.plates).concat(g.sites,g.gates.map(t=>t.i)));
    // Candidates can be absent from both the current team and the
    // conditions. Only the subsequent analogy can propose a match.
    for(const [i,t] of cells.entries())if(!unavailable.has(i)&&!t.flat)
      unbound.push({i:-1,from:false,sites:[i],receivers:[]});
  }
  const candidates=rivals(m,cells,unbound,q,tried).filter(t=>t.similar===site);
  const group=alternativesFor(candidates,goal,plan);
  if(!group||budget.tests<group.options.length)return;
  const i=group.members.findIndex(t=>t.site===site);
  if(i<0)return;
  budget.tests-=group.options.length;
  budget.edges-=2;
  return {...group,site,from,original:true,readings:group.options.map(k=>(k&(1<<i))?site:from)};
}

export function reviewTransfer(m,trial,observation,q){
  if(!trial||!observation?.state||trial.from!==m.state.agents[m.state.turn])return;
  const site=observation.state.agents[observation.state.turn];
  const index=m.state.agents.indexOf(trial.site);
  if(index<0||![trial.from,trial.site].includes(site))return;
  const expected=site===trial.site?{...m.state,turn:index}:m.state;
  if(identify(observation.state)!==identify(expected))return;
  const finding=chooseInterpretation(trial,site,q);
  if(!finding)return;
  const {members,missing,alternative}=trial;
  const options=trial.options.filter(k=>!finding.excluded.includes(k));
  const changed=site!==trial.site;
  return {event:{site:trial.site,measured:site,contradicted:changed,options},
    next:changed&&options.length>1?{members,missing,alternative,options}:undefined};
}

// A local refutation may have changed a remote access prediction.
// State any contrast before the gesture. Never infer an open passage
// from the mere presence of a body on a prospective trigger.
export function dependencyTest(m, forecast) {
  const link=m.rebound;
  if (!link) return;
  const tests=[];
  for(const i of link.targets){
    const gate=m.g.barrier[i];
    if(!gate?.condition || gate.layered || gate.dir || !gate.condition.plates.includes(link.site))continue;
    const before=!closed(m.state,gate);
    const options=forecast.indices.map(j=>{
      const state=forecast.projections[j].state;
      return {active:held(state,gate.condition),open:!closed(state,gate)};
    });
    if(options.some(t=>t.open!==before))tests.push({site:link.site,receiver:i,before,options});
  }
  if(tests.length)return tests;
}
export function readDependencies(m,tests,received) {
  if(!tests)return;
  return tests.map(({site,receiver,before,options})=>{
    const s=received.state,gate=m.g.barrier[receiver],t=received.map?.cells?.[receiver];
    const active=held(s,gate.condition);
    const expected=new Set(options.filter(x=>x.active===active).map(x=>x.open));
    const open=!t||t.corner!==gate.key||s.covered?.includes(receiver)?null:
      (visibleCondition(m.g,s,received.map,gate)??null);
    const status=open==null?'unmeasured':!expected.size?'unanticipated':
      expected.size!==1?'ambiguous':!expected.has(open)?'contradicted':
      before===open?'unchanged':'consistent';
    return {site,receiver,active,open,status};
  });
}
