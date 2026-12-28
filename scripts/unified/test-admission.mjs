// Controlled preconditions on successful traces only. For each observed
// placement, test all proposed positive-capacity destinations from the
// same prefix. Never consult another intervention when choosing a probe.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,matchSet,digest,sum} from './harness.mjs';
import {inspect} from './panel.mjs';
import {runPath} from './branch-tests.mjs';
import {signature,visible} from './interventions.mjs';
import {admission} from './success-admission.mjs';
import {frame,account} from '../../src/gsa/factors/delivery.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {preparePlacement} from '../../src/gsa/factors/prepare-placement.mjs';
import {transfer,station} from '../../src/gsa/factors/allocation.mjs';
import {refusal} from '../../src/gsa/factors/admission.mjs';
import {exchange,locations} from '../../src/gsa/factors/residual-stock.mjs';

const path=evidence+'U222c-placements.json.gz';
const reference=read(evidence+'U222a-admission.json.gz');
const participants=admission(reference).uses.filter(t=>t.active.includes('allocation/eligible')).map(t=>t.code);
const click=([x,y])=>({action:6,point:{x,y}});
const point=({point:{x,y}})=>[x,y];
const source=code=>reference.views[0].receipts.find(t=>t.proof.code===code);
export function experiments(row,decisions){
  const cases=[];
  for(const [j,d]of decisions.entries()){
    const a=d.modeling?.question?.allocation;
    if(a?.phase!=='apply')continue;
    const {from,object,proposal:p}=a;
    const places=a.ledger.split('/').map(s=>s?s.split(',').map(Number):[]);
    const spec={capacity:p.counts,items:p.desired.map(where=>({where})),precedence:p.precedence};
    assert.equal(places[from].at(-1),object);
    assert.equal(row.steps[j-1].level,row.steps[j].level);
    assert.equal(row.steps[j-1].action,6);
    assert.deepEqual(p.sites[a.to],point(row.steps[j]));
    const pick=click(point(row.steps[j-1]));
    const trials=[];
    for(const [to,destination]of p.sites.entries()){
      if(to===from||p.counts[to]<=0)continue;
      const direct=[pick,click(destination)];
      const plan=preparePlacement(spec,places,from,to);
      const reason=plan.obstruction?.rule??'allowed';
      const same=to===a.to;
      trials.push({to,reason,direct,same,plan});
      if(!plan.preparation?.length)continue;
      const prepare=plan.preparation.flatMap(move=>move.map(k=>click(p.sites[k])));
      const q=trials.at(-1);
      q.treatment=prepare.concat(direct);
      // Same number of prior gestures but leave both relevant sites
      // unchanged. Reject a control if it would lose the obstruction.
      const sham=[];
      let state=places;
      for(const _ of plan.preparation){
        let changed;
        outer:for(let i=0;i<state.length;i++)if(i!==to&&i!==from&&state[i].length)
          for(let k=0;k<state.length;k++)if(k!==from&&k!==to){
            changed=transfer(spec,state,i,k);
            if(changed){
              state=changed;sham.push(click(p.sites[i]),click(p.sites[k]));break outer;
            }
          }
        if(!changed)break;
      }
      if(sham.length===prepare.length&&refusal(state[to],object,station(spec,to)))q.sham=sham.concat(direct);
    }
    cases.push({i:j-1,trials});
  }
  return cases;
}
async function measure(dir,code){
  const leaf=join(dir,'U222a','native',reference.views[0].manifest.policy,code+'.json.gz');
  const packet=read(leaf);
  const row=inspect(packet,reference.views[0].manifest),decisions=packet.receipt.unified.decisions;
  assert.equal(source(code).audit,row.audit);
  const choices=experiments(row,decisions);
  const result=await runPath(row,decisions,async({i,state,branch})=>{
    const entry=choices.find(t=>t.i===i);
    if(!entry)return;
    const trials=[];
    for(const q of entry.trials)for(const type of ['direct','treatment','sham'])if(q[type]){
      const proof=await branch(q[type],visible,(_,n,o)=>o.state==='GAME_OVER');
      trials.push({to:q.to,type,proof});
    }
    return {start:visible(state),trials};
  });
  console.log(code,choices.length,result.costs);
  return {code,row,decisions,result};
}
if(import.meta.main&&process.argv[2]==='--run'){
  const set=[];
  for(const c of participants)set.push(await measure(process.argv[3],c));
  save(path,set);
}

// Compare every visible role, including both ends of an apparent
// exchange. Only unique signatures at the reported centres count.
function substitution(ledger,sites,from,to,old,next){
  const stock=locations(ledger.split('/').map(s=>s?s.split(',').map(Number):[]));
  if(!stock||stock[to]==null)return;
  const read=scene=>sites.map(p=>{
    const at=scene.objects.filter(t=>String(t.p)===String(p));
    if(at.length===1)return at[0].kind;
  });
  const u=read(old),v=read(next);
  if(!u.every(Boolean)||!v.every(Boolean))return;
  if(u.every((k,i)=>v[i]===k))return u[from]===u[to]?'ambiguous':'stationary';
  if(exchange(u,from,to)?.every((k,i)=>v[i]===k))return 'exchange';
  return 'other';
}
function examine(start,trace,expected,level,proposal){
  const {history,restored}=trace;
  assert(history.length>0&&history.length<=expected.length);
  assert.equal(restored,signature(start));
  const frames=[start];
  let stopped=false;
  for(const [k,t]of history.entries()){
    assert(!stopped);
    assert.deepEqual(t.cmd,expected[k]);
    assert.equal(t.before,signature(frames.at(-1)));
    assert.equal(t.after,signature(t.effect));
    assert.equal(t.credited,t.effect.levelsCompleted>=level);
    frames.push(t.effect);
    stopped=t.credited||t.effect.state==='GAME_OVER';
  }
  if(history.length!==expected.length){assert(stopped);return {interrupted:true}}
  const deliveries=[];
  for(let i=0;i<history.length;i+=2){
    const [a,b,c]=frames.slice(i,i+3);
    const old=scan(a.frame),mid=scan(b.frame);
    const mark=frame(old,point(expected[i]),mid);
    const credited=history[i+1].credited;
    const next=!credited&&scan(c.frame);
    const reply=mark&&!credited&&account(mark,{d:6,p:point(expected[i+1])},next);
    const comparison=i===0&&proposal&&next?substitution(proposal.ledger,proposal.proposal.sites,proposal.from,proposal.to,old,next):undefined;
    deliveries.push({credited,comparison,marked:!!mark?.mark,packet:!!reply?.packets?.length,
      changed:signature(b)!==signature(c),delivery:!!reply?.delivery});
  }
  const last=deliveries.at(-1);
  return {...last,preparations:deliveries.slice(0,-1),
    prepared:deliveries.slice(0,-1).every(q=>q.packet),
    positive:last.packet||last.credited};
}
export function verify({code,row,decisions,result}){
  assert.equal(row.code,code);
  assert.equal(row.opening,source(code).opening);
  assert.equal(row.hash,source(code).proof.hash);
  assert.equal(digest(row.steps),row.hash);
  assert.equal(row.audit,source(code).audit);
  assert.equal(row.audit,result.audit);
  assert.equal(row.audit,digest(decisions));
  const choices=experiments(row,decisions);
  assert.deepEqual(choices.map(t=>t.i),result.cases.map(t=>t.i));
  const records=[];
  let n=0;
  for(const [j,{i,trials,start,base}]of result.cases.entries()){
    assert.equal(base,signature(start));
    assert.equal(base,i?row.steps[i-1].after:row.opening);
    let index=0;
    for(const q of choices[j].trials){
      const r={code,i,to:q.to,reason:q.reason,same:q.same,required:q.plan.removals?.required?.length};
      for(const type of ['direct','treatment','sham'])if(q[type]){
        const t=trials[index++];
        assert.equal(t.to,q.to);assert.equal(t.type,type);
        const {history}=t.proof;
        n+=history.length;
        if(type==='direct'){
          assert.equal(history[0].after,row.steps[i].after);
          if(q.same)assert.equal(history[1].after,row.steps[i+1].after);
        }
        const compare=type==='direct'?{...decisions[i+1].modeling.question.allocation,to:q.to}:undefined;
        r[type]=examine(start,t.proof,q[type],row.steps[i].level,compare);
      }
      records.push(r);
    }
    assert.equal(index,trials.length);
  }
  const costs=result.costs;
  assert.equal(costs.paid,row.steps.length+n+costs.attempted+costs.repeated);
  return records;
}
export function check(set=read(path)){
  matchSet(set,participants);
  const records=set.flatMap(verify);
  const groups=Object.groupBy(records,t=>t.reason);
  const counts=items=>({n:items.length,selected:items.filter(t=>t.same).length,
    interrupted:items.filter(t=>t.direct.interrupted).length,positive:items.filter(t=>t.direct.positive).length,
    credit:items.filter(t=>t.direct.credited).length,delivery:items.filter(t=>t.direct.delivery).length,
    changed:items.filter(t=>t.direct.changed).length,
    signatures:Object.fromEntries(Object.entries(Object.groupBy(items,t=>t.direct.comparison??'unknown')).map(([k,v])=>[k,v.length])),
    treatment:items.filter(t=>t.treatment).length,prepared:items.filter(t=>t.treatment?.prepared).length,
    treatedPositive:items.filter(t=>t.treatment?.prepared&&t.treatment.positive).length,
    sham:items.filter(t=>t.sham).length,placedSham:items.filter(t=>t.sham?.prepared).length,
    shamPositive:items.filter(t=>t.sham?.prepared&&t.sham.positive).length,
    contrasts:items.filter(t=>!t.direct.interrupted&&!t.direct.positive&&t.treatment?.prepared&&t.treatment.positive&&t.sham?.prepared&&!t.sham.positive).length});
  const costs=Object.fromEntries(Object.keys(set[0].result.costs).map(k=>[k,sum(set,t=>t.result.costs[k])]));
  return {costs,records,summary:Object.fromEntries(Object.entries(groups).map(([k,t])=>[k,counts(t)]))};
}
if(import.meta.main){
  const {costs,summary}=check();
  console.log(costs,summary);
}
