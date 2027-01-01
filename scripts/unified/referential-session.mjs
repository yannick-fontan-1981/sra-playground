// Public C event stream. Every episode starts with a new instance.
// The evaluator and worlds are inaccessible through the pilot API.
import assert from 'node:assert/strict';
import {digest} from './redistribution-trial.mjs';
import {assess} from './projection-measure.mjs';
import {address,apply,display,effects,same,sites} from './referential-world.mjs';

const order=points=>points.map((_,i)=>i).sort((i,j)=>points[i][1]-points[j][1]||points[i][0]-points[j][0]);
const stable=t=>JSON.parse(JSON.stringify(t));
export const behavior=({won,stop,log})=>({won,stop,log:log.map(({ms,...r})=>r)});

function step(t,world,turn,positions,skin){
  const {proof:p,applied:a,review:r,reference:h}=t;
  const cost=(r??p).cost;
  assert(t.before);
  for(const [key,start]of Object.entries(t.before)){
    let limit=start;
    for(const action of [p,a,r].filter(Boolean)){
      const {spent,left,branches}=action.cost;
      assert.equal(left[key]+spent[key],start);
      assert(Number.isInteger(left[key])&&left[key]>=0&&left[key]<=limit);
      assert(branches>=0&&branches<=32);
      limit=left[key];
    }
  }
  const v={receipt:digest(t),needs:p.requests.length,plans:p.plans,selection:p.project?.constraint,
    forms:[...new Set(cost.calls.flatMap(c=>c.used??[]))].sort(),branches:cost.branches,cuts:cost.cuts,spent:cost.spent};
  if(h&&turn===0)v.condition={reason:h.reason,candidates:h.log?.qualified,coherent:h.log?.coherent,
    defect:h.defects,relations:h.rules?.map(t=>[t.attribute,t.relative,t.relation,t.gain]),places:h.positions,
    ...h.log?.activation&&{activation:h.log.activation}};
  const expansion=p.attempts.find(t=>t.operation==='reopen-scope');
  if(expansion)v.reopening=expansion;
  if(!a)return {...v,abstain:p.lack};
  v.command=a.actual;v.at=address(world,skin,v.command);
  const x=assess(t);
  if(x){
    const o=x.read;
    const where=p.forecasts.find(u=>u.change==='conditional-repair').where;
    v.effect={project:x.verdict,first:o.status,remaining:x.remaining,expected:x.selected.left,
      scope:x.offered.length,revised:o.revision,held:o.extent,changed:o.changed,
      possible:o.indistinguishable,lost:o.narrowedDespiteTie,
      index:where,registered:positions[where]===v.at,left:o.pending,
      stop:o.stop,reused:x.reused,credit:r.credit};
    if(p.project.assumption)v.effect.assumption=p.project.assumption;
    if(p.project.premise){
      if(!['unknown','unexplained'].includes(x.verdict))
        assert.equal(r.outcome,r.credit?'unmeasured':x.verdict==='matched'?'confirmed':'contradicted');
      if(r.continued)assert.equal(r.outcome,'confirmed');
      v.effect.check=r.outcome;
      v.effect.resumed=x.carry;
    }
  }
  return v;
}
export function session(make,parameters,world,skin,rule,verbose=false){
  const a=performance.now();
  const learner=make(structuredClone(parameters));
  const loading=performance.now()-a;
  const columns=effects(world,rule.scope);
  let values=world.start,won=false,stop='horizon';
  const events=[],log=[],positions=order(sites(world.panels));
  let budget;
  for(let remaining=world.limit;remaining>0;remaining--){
    const frame=display(world,skin,values);
    const start=performance.now();
    const choice=learner.consider({frame,menu:[6],remaining});
    let elapsed=performance.now()-start;
    if(choice){
      const {command}=choice;
      const u=performance.now();
      learner.commit({command});
      elapsed+=performance.now()-u;
      values=apply(values,columns,address(world,skin,command));
      won=same(values,rule.goal);
      const response=won?{credit:true}:{credit:false,frame:display(world,skin,values),menu:[6]};
      const t=performance.now();
      learner.receive(response);
      elapsed+=performance.now()-t;
      if(won)stop='credit';
    }else stop='abstain';
    const {usage,...event}=learner.trace();
    if(budget)assert.deepEqual(event.before,budget);
    const receipt=step(event,world,log.length,positions,skin);
    budget=(event.review??event.proof).cost.left;
    log.push(stable({...receipt,ms:+elapsed.toFixed(4)}));
    if(verbose)events.push(stable(event));
    if(!choice||won)break;
  }
  const record={won,stop,log};
  replay(record,world,skin,rule);
  return {...record,loading,...verbose&&{events}};
}

export function replay({log,stop,won},world,skin,rule,shared){
  assert(log.length>0&&log.length<=world.limit);
  let values=world.start,credit=false,refused=false,prefix='';
  const columns=effects(world,rule.scope);
  for(const r of log){
    assert(!credit&&!refused);
    if(shared){
      // Within a pair, the full image is determined by these values.
      prefix+=values.join('');
      const c=JSON.stringify(r.command??null);
      if(shared.has(prefix))assert.equal(shared.get(prefix),c);
      shared.set(prefix,c);
      prefix+='/'+c+'/';
    }
    assert(r.branches<=32&&r.branches>=0);
    if(!r.command){assert(r.abstain);refused=true;continue}
    assert.equal(address(world,skin,r.command),r.at);
    // Rebuild destinations from the prior vector.
    values=values.map((t,j)=>columns[r.at]?.includes(j)?1-t:t);
    credit=same(values,rule.goal);
    if(r.effect)assert.equal(credit,r.effect.credit);
  }
  assert(credit||refused||log.length===world.limit);
  assert.equal(won,credit);
  assert.equal(stop,credit?'credit':refused?'abstain':'horizon');
}

export function audit(group,rows){
  const {world,skins,rules,bound}=group;
  assert.equal(rows.length,skins.length);
  for(const [j,skin]of skins.entries()){
    const shared=new Map();
    assert.equal(rows[j].length,2);
    for(const [k,rule]of rules.entries()){
      const t=rows[j][k];
      replay(t,world,skin,rule,shared);
      if(t.won)assert(bound.steps[k]!=null&&bound.steps[k]<=t.log.length);
    }
    assert(rows[j].filter(t=>t.won).length<=bound.possible);
  }
}
