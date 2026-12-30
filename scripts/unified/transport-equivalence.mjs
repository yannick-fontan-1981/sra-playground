// Offline derivation from the actual negative certificates. A shared
// subproblem is a local implication, never an equivalence of whole games.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {digest,read,sum} from './harness.mjs';
import {match,reserve} from '../../src/gsa/exclusive-resources.ts';
import {incidenceCapacity} from '../../src/gsa/incidence-capacity.ts';
import {verifyContinuation} from '../../src/gsa/verified-continuation.ts';
import {readBoard} from '../../src/games/pico/read.ts';
import {createPicoBackend} from '../../src/games/pico/backend.ts';
import {begin} from './transport-teacher.mjs';

const root='docs/unified/transport/',file=root+'equivalences.json';
const sorted=xs=>[...xs].sort((a,b)=>a-b);
const set=xs=>sorted(new Set(xs));
const stateAfter=e=>e.observation.returns.find(t=>t.id==='etat/'+e.proposal.action[0]).actual;
const advice=(r,k)=>r.tickets[k-1].distribution;
const decode=s=>s.split('/').map(site=>site?site.split(',').map(Number):[]);
const encode=rows=>rows.map(items=>items.join(',')).join('/');

// A singleton is forced in any hypothetical complete assignment. Remove
// that demand AND its sole resource. Other shortages may be irreducible.
export function core(needs,domains,offers){
  assert.equal(needs.length,domains.length);
  assert.equal(set(needs).length,needs.length);
  assert.deepEqual(set(domains.flat()),sorted(offers));
  assert(needs.length>offers.length);
  const forced=[];
  let rows=needs.map((id,k)=>({id,options:set(domains[k])}));
  const steps=[];
  for(;;){
    const ids=set(rows.flatMap(row=>row.options));
    const edges=rows.map(r=>r.options.map(i=>ids.indexOf(i)));
    const {size}=match(edges,ids.length);
    assert(size<rows.length);
    steps.push({needs:rows.map(t=>t.id),offers:ids,size,edges});
    const fix=rows.find(r=>r.options.length===1);
    if(rows.length<=2||!fix)break;
    const [target]=fix.options;
    forced.push([fix.id,target]);
    rows=rows.filter(t=>t!==fix).map(t=>({id:t.id,options:t.options.filter(x=>x!==target)}));
  }
  const last=steps.at(-1);
  return {initial:steps[0],forced,residual:last,signature:last.edges};
}

function picoCut(history){
  const e=history.study.events.find(e=>e.proposal.level===2&&e.proposal.step===144);
  const f=e.proposal.facts,opt=f.options.find(t=>t.d===2);
  const {items,targets,choices}=opt.cut;
  const a=e.observation.alternate.find(t=>t.command[0]===opt.d);
  assert.equal(a.recovery,'undo');
  assert.equal(a.restored,e.proposal.before);
  const state=e.observation.returns.find(t=>t.id==='etat/'+opt.d).actual;
  assert(items.every(i=>state[1].includes(i)));
  assert.equal(state[1].filter(i=>f.goals.includes(i)).length,f.amount+opt.difference);
  return {level:e.proposal.level,step:e.proposal.step,chosen:e.proposal.action,alternative:opt.d,
    transfer:opt.push,recovery:a.recovery,amount:[f.amount,f.amount+opt.difference],observation:e.observation.proof,
    ...core(items,choices,targets)};
}

function activated(r,x){
  const t=r.tickets[x.index-1],frame=t.initial;
  const round=frame.proof.rounds[0],q=round.refusal;
  assert.equal(q.assuming,false);
  assert.deepEqual([q.left,q.right],[frame.x,frame.y]);
  const coords=q.variable.map(i=>[i%q.left.length,Math.floor(i/q.left.length)]);
  const checked=incidenceCapacity(coords,q.left,q.right);
  assert(checked.possible);
  assert.deepEqual(checked.refusal,{event:q.event,assuming:q.assuming,row:q.row,cut:q.cut});
  assert.deepEqual(checked.active.map(i=>q.variable[i]),round.on);
  const n=q.variable.length;
  let offset=n;
  const outlets=q.right.map(k=>Array.from({length:k},()=>offset++));
  const rows=coords.map(([,b],i)=>[i,...outlets[b]]);
  q.left.forEach((k,col)=>{
    const eligible=coords.flatMap(([a],i)=>col===a?[i]:[]);
    for(let i=0;i<k;i++)rows.push(eligible);
  });
  // Force inactivity by keeping the private resource of this event.
  const check=reserve(rows,offset);
  assert(check.exact&&!check.allowed(q.row,q.event));
  const options=q.cut.rows.map(j=>rows[j].filter(v=>v!==q.event));
  const slot=q.variable[q.event],y=coords[q.event][1];
  const available=q.variable.filter((a,k)=>coords[k][1]===y&&k!==q.event);
  const required=q.right[y];
  assert(required>available.length);
  const priority=frame.proof.priority;
  assert.deepEqual(sorted(priority.expect),sorted(x.seen));
  return {level:x.level,step:x.index,omitted:slot,row:y,required,available,
    assigned:round.on,priority:priority.site,result:x.seen,
    ...core(q.cut.rows,options,q.cut.slots)};
}

function visiting(r,x){
  const t=r.tickets[x.index-1],q=t.initial.proof.example;
  assert.deepEqual([q.from,q.to],x.condition);
  assert.deepEqual(q.needs,x.needs);assert.deepEqual(q.offers,x.offers);
  assert.deepEqual(t.frame.command.data,{x:21,y:8});
  return {level:x.level,index:x.index,internal:t.frame.command.data,click:x.first,condition:x.condition,
    ...core(x.needs,x.domains,x.offers)};
}

function picoDebt(history){
  const c=history.cases[0],debt=c.debts[0];
  const scene=readBoard(begin(createPicoBackend()));
  const rows=history.study.events.slice(0,c.actions);
  const count=s=>s.boxes.filter(i=>scene.goals.includes(i)).length;
  const states=[scene.start];
  const proof=verifyContinuation(scene.start,rows,c.actions,(s,e)=>{
    const t=scene.step(s,e.proposal.action[0]);
    assert.deepEqual([t.player,sorted(t.boxes),scene.solved(t)],stateAfter(e));
    states.push(t);return t;
  },scene.solved,{satisfied:count});
  assert(proof&&!proof.pending.length);
  const recovery=proof.recovered.find(t=>t.step===debt.step-1);
  assert.equal(recovery.after+1,debt.step+debt.total);
  const lost=debt.step,returned=lost+debt.total,restored=lost+debt.place;
  assert.equal(states.findIndex((s,k)=>k>lost&&s.boxes.includes(debt.vacant)),restored);
  assert.equal(states.findIndex((s,k)=>k>lost&&count(s)>=count(states[lost-1])),returned);
  return {level:c.level,drop:lost,place:debt.vacant,occupied:restored,recovered:returned,
    counts:[lost-1,lost,restored,returned].map(i=>count(states[i])),cost:recovery.cost,spent:proof.spent};
}

function hanoDebt(r,x){
  const start=x.index,first=advice(r,start),law=first.goal,places=decode(first.ledger);
  const value=s=>s.reduce((n,items,j)=>n+items.filter(i=>law[i].includes(j)).length,0);
  const steps=r.tickets.slice(start-1,start-1+first.continuation.cost);
  const deposits=steps.filter(t=>t.distribution.phase==='apply');
  const ledgers=[places];
  const proof=verifyContinuation(places,deposits,first.continuation.cost,(s,t,k)=>{
    const a=t.distribution,select=steps[2*k].distribution;
    assert.equal(select.phase,'select');
    assert(select.delivery.allocation.confirmed);
    assert.deepEqual([select.from,select.to,select.object],[a.from,a.to,a.object]);
    assert.equal(select.ledger,a.ledger);
    assert.equal(encode(s),a.ledger);
    assert.equal(s[a.from].at(-1),a.object);
    assert(a.delivery.allocation.confirmed||a.delivery.allocation.credit);
    const next=s.map(col=>[...col]);next[a.to].push(next[a.from].pop());
    ledgers.push(next);
    return next;
  },s=>value(s)===law.length,{price:()=>2,satisfied:value});
  assert.equal(steps.at(-1).outcome,'credit');
  assert.equal(proof.spent,first.continuation.cost);
  assert.deepEqual(proof.recovered,first.continuation.recovered);
  const debt=proof.recovered[0];
  const lifted=deposits[debt.step].distribution,accepted=deposits[debt.after].distribution;
  assert.equal(lifted.from,accepted.to);
  assert.notEqual(lifted.object,accepted.object);
  const counts=[debt.step,debt.step+1,debt.after+1].map(i=>value(ledgers[i]));
  assert.deepEqual(counts,x.counts);
  const offset=sum(r.cost.slice(0,x.level-1));
  assert.deepEqual([start+2*debt.step+1,start+2*debt.after+1],[x.first,x.recovered]);
  return {level:x.level,forecast:start-offset,drop:x.first-offset,recovered:x.recovered-offset,
    outgoing:lifted.object,incoming:accepted.object,site:lifted.from,counts,cost:debt.cost,spent:proof.spent};
}
export function equivalences(){
  const history=read(root+'decisions.json.gz'),transfer=read(root+'transfer.json.gz');
  assert.equal(digest(transfer.episodes),transfer.hash);
  const run=code=>transfer.episodes.find(r=>r.id==='active'&&r.code===code&&r.view==='native');
  const ex=transfer.examples;
  const shortages={PICO:picoCut(history),THER:activated(run('THER'),ex.THER),ZIPP:visiting(run('ZIPP'),ex.ZIPP)};
  for(const x of Object.values(shortages))assert.deepEqual(x.signature,[[0],[0]]);
  const recoveries={PICO:picoDebt(history),HANO:hanoDebt(run('HANO'),ex.HANO)};
  return {study:history.report.proof,episodes:transfer.hash,shortages,recoveries};
}
if(import.meta.main){
  const mode=process.argv[2]??'--check';
  assert(['--check','--write'].includes(mode));
  const result=equivalences();
  if(mode==='--write')writeFileSync(file,JSON.stringify(result,null,2)+'\n');
  else assert.deepEqual(result,JSON.parse(readFileSync(file,'utf8')));
  console.log(digest(result),result.recoveries);
}
