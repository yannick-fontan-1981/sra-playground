// Training-side intervention. Exchange whole preparations, never choose
// an action by feedback. Stop after the last observed crossing, before
// the terminal event. No path search, no access to the pilot or the rules.
import assert from 'node:assert/strict';
import {read,save,digest,evidence} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {laboratory} from './branch-tests.mjs';
import {assumptions} from '../../src/gsa/factors/assumption-tests.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {components} from './widening-diagnosis.mjs';

const point=(t,w)=>t.p[0]+t.p[1]*w;
const order=a=>a.slice().sort((a,b)=>a-b);
const screen=t=>scan(decode(t.frame,t.w));
const command=({action,point})=>({action,...point&&{point}});
export function response(t,{grid,form}){
  const s=screen(t),set=grid.scenes.map(([k])=>k);
  const sites=(shape,kind)=>order(s.objects.filter(r=>r.shape===shape&&(!kind||r.kind===kind)).map(r=>point(r,s.w)).filter(i=>set.includes(i)));
  return {actors:sites(form.actors,form.active),marks:sites(form.marks)};
}
export function design(graph,trace,m){
  const {at:[base,resume],steps,grid}=graph;
  assert.equal(graph.measurement,trace.proof);
  const scene=screen(trace.events[base]);
  const shape=k=>scene.objects.find(t=>point(t,scene.w)===k).shape;
  const active=scene.objects.find(t=>point(t,scene.w)===grid.actors[0]).kind;
  assert(grid.actors.every(k=>scene.objects.some(t=>point(t,scene.w)===k&&t.kind===active)));
  const form={actors:shape(grid.actors[0]),marks:shape(grid.start[0]),active};
  const plan={grid,form,base,resume};
  const first=trace.events.slice(base).findIndex(t=>t.credit);
  assert(first>resume-base);
  const crossings=grid.start.map(k=>{
    const i=trace.events.slice(resume+1,base+first+1).findIndex(t=>response(t,plan).actors.includes(k));
    assert(i>0);
    return i;
  });
  const length=Math.max(...crossings);
  assert(resume+1+length<base+first+1);
  const blocks=grid.start.map((k,j)=>{
    const changes=steps.filter((s,i)=>i&&steps[i-1].occupied[j]!==s.occupied[j]);
    assert(changes.length);
    const begin=base+changes[0].i-2,end=base+changes.at(-1).i;
    assert.equal(m.steps[begin].action,6);
    assert.equal(changes.length,end-begin-1);
    return {begin,end,short:steps[end-base-1].occupied[j]};
  });
  assert.equal(blocks[0].begin,base);assert.equal(blocks.at(-1).end,resume);
  assert(blocks.every((b,j)=>!j||b.begin===blocks[j-1].end));
  const neutral=command(m.steps[resume]);assert.equal(neutral.action,6);
  const suffix=m.steps.slice(resume+1,resume+1+length).map(command);
  assert.equal(suffix.length,length);
  return {...plan,crossings,blocks,neutral,suffix};
}
function schedule(p,m){
  const configs=[];
  for(let ref=0;ref<2**p.blocks.length;ref++){
    const blocked=p.grid.start.map((v,i)=>(ref&(1<<i))?p.grid.parked[i]:v);
    const prepare=p.blocks.map(({begin,end},j)=>(ref&(1<<j))?m.steps.slice(begin,end).map(command):[]);
    for(const method of ['omit','pad']){
      const entries=prepare.flatMap((w,k)=>method==='pad'&&!w.length?
        Array(p.blocks[k].end-p.blocks[k].begin).fill(p.neutral):w);
      configs.push({method,ref,blocked,entries});
    }
  }
  for(const [ref,block] of p.blocks.entries()){
    const entries=m.steps.slice(p.base,p.resume).map(command);
    entries[block.end-p.base-1]=p.neutral;
    configs.push({method:'short',ref,blocked:p.grid.parked.with(ref,block.short),entries});
  }
  return configs.map(({entries,...q})=>({...q,length:entries.length+1,
    word:[...entries,p.neutral,...p.suffix]}));
}

export async function collect(p,m,configs=schedule(p,m)){
  const h=dispatcher(m.seed),b=bench(h,m),rows=[];
  try{
    const base=await b.prefix(p.base),branch=laboratory(b,m,p.base,base);
    const observe=s=>({w:s.frame[0].length,frame:pixels(s),state:s.state,available:s.availableActionIds});
    for(const {method,ref,word} of configs){
      const r=await branch(word,observe,(t,i)=>t.state!=='NOT_FINISHED'||i<word.length&&!t.available.includes(word[i].action));
      assert.equal(r.restored,signature(base));assert.equal(r.history.length,word.length);
      rows.push({method,ref,...r});
    }
    return {rows,costs:b.costs,signature:signature(base)};
  }finally{h.close()}
}

export function analyze(p,m,experiment){
  const expected=schedule(p,m),{grid}=p;
  assert.equal(expected.length,experiment.rows.length);
  assert.equal(experiment.signature,p.base?m.steps[p.base-1].after:m.opening);
  const arms=expected.map(({method,ref,length,blocked,word},i)=>{
    const r=experiment.rows[i];assert.equal(method,r.method);assert.equal(ref,r.ref);
    assert.deepEqual(word,r.history.map(t=>t.cmd));assert.equal(r.restored,experiment.signature);
    for(const [j,t] of r.history.entries()){
      assert.equal(t.before,j?r.history[j-1].after:r.restored);assert(!t.credited);
      assert.equal(t.effect.state,'NOT_FINISHED');
      if(j)assert(r.history[j-1].effect.available.includes(t.cmd.action));
    }
    const start=response(r.history[length-1].effect,p);
    assert.deepEqual(start.actors,order(grid.actors));assert.deepEqual(start.marks,order(blocked));
    const suffix=r.history.slice(length).map(t=>response(t.effect,p));
    assert(suffix.every(t=>t.actors.length===grid.actors.length));
    const visits=grid.start.map(k=>suffix.findIndex(t=>t.actors.includes(k))+1);
    const punctual=visits.map((v,i)=>v===p.crossings[i]);
    const g={...grid,open:grid.scenes.map(([k])=>k)};
    const common=components(g,blocked).shared.length;
    const states=suffix.map(s=>s.actors);
    return {method,ref,blocked,length,common,visits,punctual,states,
      retained:suffix.every(t=>t.marks.join()===start.marks.join()),result:punctual.every(Boolean)};
  });
  const baseline=grid.start.map(()=>false);
  const contrasts=['omit','pad'].map(method=>{
    const group=arms.filter(t=>t.method===method);
    const test=f=>assumptions(group.map(t=>({ref:t.ref,accepted:f(t),facts:baseline.map((_,j)=>!!(t.ref&(1<<j)))})),baseline);
    return {method,each:baseline.map((_,j)=>test(t=>t.punctual[j])),all:test(t=>t.result)};
  });
  const pairs=arms.filter(t=>t.method==='pad').map(t=>{
    const other=arms.find(u=>u.ref===t.ref&&u.method==='omit');
    return {ref:t.ref,identical:digest(t.states)===digest(other.states)};
  });
  const full=arms.find(t=>t.method==='pad'&&t.ref===2**grid.start.length-1);
  for(const t of arms){
    t.diverged=t.states.findIndex((p,i)=>p.join()!==full.states[i].join())+1;
  }
  return {arms,contrasts,pairs};
}

if(import.meta.main){
  const [op,tag,dir]=process.argv.slice(2);
  assert.match(tag,/^U\d+[a-z]+$/);
  const file=evidence+tag+'-withdrawal.json.gz';
  const survey=read(evidence+'U242b-survey.json.gz'),diagnosis=read(evidence+'U242b-diagnosis.json.gz');
  assert.equal(survey.proof,diagnosis.graph.survey);
  const m=mentors.find(t=>t.code===survey.report.source);
  if(op==='--collect'){
    const p=design(diagnosis.graph,recordAt(dir,m),m);
    const experiment=await collect(p,m);
    const findings=analyze(p,m,experiment);
    save(file,{p,experiment,findings,proof:digest([p,experiment,findings])});
  }else assert.equal(op,'--check');
  const {p,experiment,findings,proof}=read(file);
  assert.deepEqual(p.grid,diagnosis.graph.grid);
  if(dir)assert.deepEqual(p,design(diagnosis.graph,recordAt(dir,m),m));
  assert.equal(proof,digest([p,experiment,findings]));
  assert.deepEqual(findings,analyze(p,m,experiment));
  console.log(proof,experiment.costs);
  console.log(findings.arms.map(t=>[t.method,t.ref,t.common,t.visits.join('/'),t.retained].join(' ')).join('\n'));
  console.log(findings.contrasts.map(t=>t.each.map(s=>s.required)),findings.pairs.filter(t=>t.identical).length);
}
