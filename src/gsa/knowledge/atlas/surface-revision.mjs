// When an object appears in the displacement reading but not on the
// original map, ask whether a static composition was overlooked. The
// command, images, learned laws, sites and reference frame are fixed.
// A distinct parser is not by itself evidence of a physical change.
import {registration,RoleDynamics,codeOf} from '../../factors/role-dynamics.mjs';
import {identify,copy} from '../../factors/processes.mjs';

const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const groups=['crates','threats','mirrors','bridges'];
const exact=values=>values.length&&values.every(x=>x===values[0])?values[0]:undefined;
const kept=xs=>xs.filter(t=>Number.isSafeInteger(t));

export function residuals(m,prior,forecast,reading){
  if(!reading?.map?.cells||!forecast?.indices?.length)return [];
  const occupied=new Set(prior.agents.concat(...groups.map(k=>prior[k])));
  const used=new Set([...m.g.sites,...m.g.conditions.flatMap(c=>c.plates),...m.g.gates.map(t=>t.i)]);
  const missing=[];
  for(const kind of groups)for(const i of reading.state[kind]){
    if(used.has(i)||occupied.has(i)||forecast.indices.some(k=>forecast.projections[k].state[kind].includes(i)))continue;
    const cell=reading.map.cells[i],before=m.g.cells[i];
    if(!cell||cell.flat||!before||before.code!==cell.code||!same(before.source,cell.source))continue;
    missing.push({kind,site:i});
  }
  return missing;
}

function atEverySite(groups) {
  const a=groups.map(exact);
  return a.every(x=>x!=null)?exact(a):undefined;
}

// Search over descriptions of material shared by the disputed sites.
// Exact equality is a hypothesis too. If it fails inside a unit, search
// the existing operations by input/output types to prepare a second
// comparison, leaving minority marks available as relational cues.
export function inferBindings(parts,excluded,q,settings,limit) {
  const axes=Object.keys(parts);
  const direct=axes.map(axis=>({axis,token:atEverySite(parts[axis])}));
  const reports=[];
  const add=(list,term)=>{
    const results=[];
    for(const {axis,token} of list)
      if(Number.isSafeInteger(token)&&!excluded.has(token)&&!results.some(t=>t.token===token))
        results.push({axis,token});
    reports.push({term,results});
    return results;
  };
  const regular=add(direct,'equal');
  function vary(){
    if(settings.strictBinding)return [];
    if(settings.enumerateBindings){
      const entries=axes.flatMap(axis=>kept(parts[axis].flat()).map(token=>({axis,token})));
      return add(entries,'all-values');
    }
    const disagreements=axes.filter(axis=>parts[axis].some(row=>exact(row)==null));
    if(!disagreements.length)return [];
    const op=q.lookup('majorityTable:rows',['examples:seq','outcomes:seq']);
    if(!op||q.cost.branches+1>limit)return [];
    const values=[],labels=[],units=[];
    for(const axis of disagreements) {
      for(const source of parts[axis]){
        const id=units.length;
        for(const value of kept(source)){values.push(value);labels.push(id)}
        units.push(axis);
      }
    }
    if(!values.length||values.length>256)return [];
    const table=q.ask(op.output,{[op.inputs[0]]:labels,[op.inputs[1]]:values},'unexplained-membership').value;
    if(!table)return [];
    const by=new Map(table.map(([i,value])=>[i,value]));
    return add(disagreements.map(axis=>{
      const ids=units.flatMap((a,i)=>a===axis?[i]:[]);
      const token=ids.every(i=>by.has(i))?exact(ids.map(i=>by.get(i))):undefined;
      return {axis,token};
    }),op.output);
  }
  return {regular,vary,reports};
}

function verify(m,before,candidate,effect,missing,menu,budget) {
  const {g}=m;
  const known={tones:g.tones,goal:g.goal,cargo:g.ink,signal:candidate.token};
  const k=registration(before,menu,undefined,known);
  const stop=reason=>({reason});
  if(!k||k.w!==g.w||k.h!==g.h||k.floor!==g.floor||
      !same(k.sites,g.sites)||!same(k.tones,g.tones)||
      k.cells.some((t,i)=>!same(t.source,g.cells[i].source)))return stop('changed-frame');
  if(missing.some(({site})=>k.cells[site].code!==g.cells[site].code))return stop('unstable-mark');
  const expected=copy(effect.start);
  for(const {site,kind}of missing)expected[kind].push(site);
  if(!same(k.base.agents,expected.agents)||k.base.turn!==expected.turn||
      groups.some(group=>!same(k.base[group].slice().sort((a,b)=>a-b),expected[group].slice().sort((a,b)=>a-b))))
    return stop('unexplained-occupancy');
  const affected=k.conditions.filter(c=>c.linked.length&&c.plates.some(i=>missing.some(t=>t.site===i)));
  if(!affected.length)return stop('no-implication');
  if(g.conditions.some(c=>!k.conditions.some(z=>same(z.plates,c.plates)&&
    same(z.linked.map(t=>t.i),c.linked.map(t=>t.i)))))return stop('displaced-relation');
  if(g.areas)k.areas=new Map(g.areas);
  if(g.outlines)k.outlines=new Map(g.outlines);
  const alt=new RoleDynamics(k,{separate:true,calibrate:true});
  for(const [i,row]of m.live.entries()){
    const old=new Set(row.map(codeOf));
    const active=alt.candidates[i].filter(t=>old.has(codeOf(t)));
    if(!active.length||active.length!==row.length)return stop('lost-law');
    alt.live[i]=active;
  }
  const price=alt.candidates[k.base.turn].length;
  if(budget.edges<price)return stop('limit');
  budget.edges-=price;
  const f=alt.forecast(alt.state,effect.op);
  const read=alt.read(effect.after,effect.point?before.rows:undefined);
  if(!read||identify(read.state)!==identify(m.state))return stop('changed-response');
  const compatible=f.indices.filter(t=>identify(f.projections[t].state)===identify(read.state));
  if(!compatible.length)return stop('no-replay');
  alt.receive(undefined,read);
  const claims=affected.map(c=>({sources:c.plates.slice(),receivers:c.linked.map(t=>t.i)}));
  return {model:alt,compatible,claims,reason:'candidate'};
}

export function rebindSurface(m,before,effect,missing,menu,budget,q,settings,limit) {
  if(!missing.length||missing.length>8||!budget.investigations||!m.g.frame)return;
  const cells=missing.map(t=>m.g.cells[t.site]);
  const parts={vertices:cells.map(t=>t.vertices),ends:cells.map(t=>t.ends),interior:cells.map(t=>[t.center])};
  const {g}=m;
  const excluded=new Set([g.signal,g.floor,g.ink,g.goal,g.border,...g.tones]);
  const count=Object.values(parts).flat(2).length;
  if(budget.tests<count+1)return;
  budget.tests-=count;
  budget.investigations--;
  const search=inferBindings(parts,excluded,q,settings,limit);
  const trace={missing,parts,search:search.reports,checked:[],preserves:['registration','occupants','motion','sites'],
    changes:'surface-signal',refute:'receiver-state',expires:'boundary'};
  const checked=new Set();
  function assess(candidates) {
    const models=[];
    for(const item of candidates){
      if(checked.has(item.token))continue;
      if(checked.size>=6||!budget.tests||q.cost.branches+checked.size+1>limit)
        return {status:'limit',trace};
      checked.add(item.token);
      budget.tests--;
      const {model,...status}=verify(m,before,item,effect,missing,menu,budget);
      trace.checked.push({...item,...status});
      if(status.reason==='limit')return {status:'limit',trace};
      if(model)models.push(model);
    }
    if(!models.length)return;
    if(models.length!==1)return {status:'ambiguous',trace};
    const [model]=models;
    model.surface={...m.surface,composition:trace};
    return {model,status:'reconstructed',trace};
  }
  return assess(search.regular)??assess(search.vary())??{status:'open',trace};
}
