// Prequential score on the already solved, fixed public trajectories.
// Never let the condition learner see the response of its current query.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {successes} from './admitted-games.mjs';
import {coordinates} from '../../src/gsa/factors/reference-frame.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {channel} from '../../src/gsa/factors/case-evidence.mjs';
import {extendPast,anticipate,distinguish,answerCondition,conditionBudget} from '../../src/gsa/factors/effect-refinement.mjs';

const all=['time','space','single','combined'];
const methods={time:{fields:['time']},space:{fields:['space']},single:{width:1},combined:{}};
const known=x=>typeof x==='boolean';
const counter=()=>({asked:0,sparse:0,unexplained:0,limited:0,fit:0,ambiguous:0,answered:0,
  correct:0,majority:0,last:0,repaired:0,damaged:0,extra:0,newCorrect:0,newLast:0,
  composed:0,composedRight:0,composedLast:0,attempts:0,maxAttempts:0});
const costs=a=>{
  if(!a.length)return {n:0,p95:0,mean:0,max:0};
  const s=a.slice().sort((x,y)=>x-y);
  return {n:s.length,p95:s[Math.ceil(.95*s.length)-1],mean:a.reduce((u,x)=>u+x,0)/a.length,max:s.at(-1)};
};
export function subset(part){
  assert(['development','confirmation'].includes(part));
  const sorted=successes.slice().sort((a,b)=>digest('U597/'+a).localeCompare(digest('U597/'+b)));
  return part==='development'?sorted.slice(0,40):sorted.slice(40);
}
const action=e=>({d:e.action,...e.point&&{p:[e.point.x,e.point.y]}});
export function local(ex,frame){
  if(!frame)return {c:action(ex),rows:ex.view,read:rows=>rows,key:'identity'};
  const map=coordinates(frame,ex.view[0].length,ex.view.length);
  const op=frame.command;
  const projected=map.project({command:op}).command;
  const c={d:Number(op.action_ref.slice(6)),...op.action_ref==='ACTION6'&&{p:[op.data.x,op.data.y]}};
  assert.equal(projected.action_ref,'ACTION'+ex.action);
  if(ex.action===6)assert.deepEqual([projected.data.x,projected.data.y],[ex.point.x,ex.point.y]);
  return {c,rows:map.raster(ex.view),read:map.raster,key:JSON.stringify([frame.right,frame.out])};
}

export function before(m,domain,name,view,measure){
  const rows=m.get(domain)??[];
  const answers={};
  for(const k of all){
    const start=performance.now();
    const rule=distinguish(rows,name,methods[k]),value=answerCondition(rule,view);
    const {status,width,yes,no,last,majority,attempts}=rule;
    answers[k]={status,width,yes,no,last,majority,attempts,value};
    measure?.(k,performance.now()-start);
  }
  return answers;
}
function score(m,x,t){
  m.asked++;m[x.status]++;
  m.attempts+=x.attempts;m.maxAttempts=Math.max(m.maxAttempts,x.attempts);
  if(!known(x.value)){if(x.status==='fit')m.ambiguous++;return}
  const ok=x.value===t.actual,same=t.last===t.actual;
  m.answered++;m.correct+=+ok;m.last+=+same;m.majority+=+(t.majority===t.actual);
  m.repaired+=+(ok&&!same);m.damaged+=+(!ok&&same);
  if(!known(t.old)){m.extra++;m.newCorrect+=+ok;m.newLast+=+same}
  if(x.width>1){m.composed++;m.composedRight+=+ok;m.composedLast+=+same}
}
const clear=()=>({asked:0,measurable:0,represented:0,verified:0,last:0,majority:0,old:0,oldLast:0,oldCorrect:0,
  noAnswer:0,commands:0,actor:0,host:0,credits:0,missing:0,unverified:0,reframed:0});

export function assess(rows){
  const c=clear(),counts=Object.fromEntries(all.map(k=>[k,counter()]));
  for(const t of rows){
    c.commands++;
    if(t.host){c.host++;continue}
    c.actor++;c.reframed+=+!!t.reframed;c.credits+=+!!t.credit;c.missing+=+!!t.missing;
    c.verified+=+!!t.verified;
    if(!t.request)continue;
    c.asked++;
    if(!known(t.actual)){c.noAnswer++;continue}
    c.measurable++;
    if(!t.verified){c.unverified++;continue}
    c.represented++;
    c.last+=+(t.last===t.actual);c.majority+=+(t.majority===t.actual);
    if(known(t.old)){c.old++;c.oldLast+=+(t.last===t.actual);c.oldCorrect+=+(t.old===t.actual)}
    for(const k of all)score(counts[k],t.answers[k],t);
  }
  return {c,counts};
}

export function chronological(events,plans){
  assert.equal(events.length,plans.length);
  const ledger=new Map(),results=[],clocks=Object.fromEntries([...all,'sensor'].map(k=>[k,[]]));
  const measure=(k,n)=>clocks[k].push(n);
  let past=[],scene,basis;
  for(let i=0;i<events.length;i++){
    const ex=events[i];
    if(typeof ex.action!=='number'){
      assert(['undo','reset'].includes(ex.action));
      results.push({host:true});past=[];scene=undefined;continue;
    }
    const frame=plans[i].modeling?.question?.referenceFrame;
    const {c,rows,read,key}=local(ex,frame),domain=channel(c);
    if(key!==basis){scene=undefined;past=[];basis=key}
    const p=plans[i].modeling?.question?.effectRequest;
    if(!p){results.push({missing:true});past=[];scene=undefined;continue}
    const s=scene??scan(rows);
    const start=performance.now();
    const view=anticipate(s,c,past);
    measure('sensor',performance.now()-start);
    const name=p.effect;
    const request=!!p.contrast;
    const answers=request?before(ledger,domain,name,view,measure):undefined;
    const result={request,name,answers,old:p.forecast,last:p.last,majority:p.majority,
      ...opKey(c)!==opKey(action(ex))&&{reframed:true}};
    results.push(result);
    // Only now read the next image, including terminal and host flags.
    const receipt=plans[i].modelReceipt?.effectAnswer;
    if(!receipt||!receipt.issued||p.input!==opKey(c)||p.input!==p.chosen){
      result.missing=true;past=[];scene=undefined;continue;
    }
    if(receipt.credit||ex.credit){
      assert.equal(receipt.credit,ex.credit);
      result.credit=true;past=[];scene=undefined;continue;
    }
    if(!receipt.measured){
      result.missing=true;past=[];scene=undefined;continue;
    }
    result.actual=receipt.actual;
    assert(events[i+1]);
    scene=scan(read(events[i+1].view));
    const observation=transition(s,c,scene,i).public;
    if(observation.facts[name]!==result.actual){
      result.missing=true;past=[];continue;
    }
    result.verified=true;
    if(request){
      // Compare the history of outcomes to the pilot's independently
      // computed state. A missing or shifted history invalidates scoring.
      for(const x of Object.values(answers)){
        assert.equal(x.yes,p.yes);assert.equal(x.no,p.no);
        assert.equal(x.last,p.last);assert.equal(x.majority,p.majority);
      }
    }
    past=extendPast(past,c,scene,observation);
    const records=ledger.get(domain)??[];
    records.push({ref:i,view,facts:observation.facts});
    if(records.length>conditionBudget.history)records.shift();
    ledger.set(domain,records);
  }
  return {results,clocks};
}

export function aggregate(data){
  const totals=assess(data.flatMap(t=>t.results));
  for(const k of all){
    const d=data.map(t=>assess(t.results).counts[k]);
    const n=totals.counts[k];
    n.improved=d.filter(x=>x.correct>x.last).length;
    n.harmed=d.filter(x=>x.correct<x.last).length;
    n.withFallback=totals.c.last+n.correct-n.last;
    n.oldWithFallback=totals.c.last+totals.c.oldCorrect-totals.c.oldLast;
  }
  return totals;
}
export function run(input,captures,part){
  const {rows}=admitted(input),names=subset(part);
  const expected=read('docs/unified/evidence/U596e-admissions.json.gz');
  const data=[],measurements=Object.fromEntries([...all,'sensor'].map(k=>[k,[]]));
  for(const code of names){
    const proof=expected.data.find(t=>t.code===code);
    const cache=read(join(captures,code+'.json.gz'));
    const q=read(join(input,code+'.json.gz')).receipt;
    assert.equal(q.source,expected.manifest.source);
    assert.equal(q.policy,expected.manifest.policy);
    assert.equal(q.view,'native');
    assert.equal(q.code,code);
    assert.equal(proof.hash,digest(q.steps));
    assert.equal(cache.hash,proof.hash);
    assert.equal(cache.hash,rows.find(t=>t.code===code).hash);
    assert.equal(digest(cache.examples),cache.digest);
    assert.equal(cache.examples.length,q.steps.length);
    for(const [i,t] of q.steps.entries()){
      const e=cache.examples[i];
      assert.equal(t.action,e.action);
      assert.deepEqual(t.point??null,e.point??null);
    }
    const {results,clocks}=chronological(cache.examples,q.unified.decisions);
    const {c}=assess(results);
    assert.equal(c.commands,proof.paid);
    assert.equal(c.credits,proof.counters.credit);
    assert.equal(c.missing,proof.counters.unresolved+proof.counters.occupied);
    assert.equal(c.verified,proof.counters.observed);
    assert.equal(c.asked,proof.measurements.status.asked);
    assert.equal(c.old,proof.measurements.qualities.total);
    for(const k in clocks)measurements[k].push(...clocks[k]);
    data.push({code,hash:proof.hash,input:cache.digest,results});
  }
  const timing=Object.fromEntries(Object.entries(measurements).map(([k,v])=>[k,costs(v)]));
  return {part,budget:conditionBudget,source:expected.manifest.source,summary:aggregate(data),timing,data};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,captures,part,target]=process.argv.slice(2);
  const v=run(folder,captures,part);
  if(target)save(target,v);
  console.log(JSON.stringify(v.summary),JSON.stringify(v.timing));
}
