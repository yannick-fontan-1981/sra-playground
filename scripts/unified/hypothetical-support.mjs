import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest} from './harness.mjs';
import {situation,cohort} from './translation-lab.mjs';
import {support} from './material-lab.mjs';
import {ContactExperiments} from '../../src/gsa/factors/contact-experiments.mjs';
import {unit,at} from '../../src/gsa/factors/scene.mjs';

export function attempt(task,imagine,blocked=false,budget=30){
  const w=situation(task),m=new ContactExperiments({surface:true,extend:true,order:'late',terrain:imagine});
  const map=s=>support(s,task,'regions');
  let s=map(w.scene);
  const initial=map(w.initial);
  m.observe(initial,s,{d:w.start},false);
  // The examiner controls only the response of a material region. Its
  // criterion uses the original geometry, without consulting any plans.
  const ink=task.style?12:3,other=task.style?5:10;
  let credit=0,rejections=0,first,again=0;
  const actions=[],accepted=[];
  let causal=0,confounded=0,priorContact=false,repeatedClaim=0,earlyClaims=0;
  for(let i=0;i<budget;i++){
    const t=m.propose(s,[1,2,3,4],budget-i);
    if(!t)break;
    const {d}=t.command;actions.push(d);
    const piece=s.objects.find(o=>o.color===ink);
    const q=unit[d].map(v=>v*task.size);
    const refuses=blocked&&piece.mask.some(p=>{
      const [x,y]=at(at([piece.x,piece.y],p),q);
      return s.rows[y]?.[x]===other;
    });
    if(blocked){
      // A large piece could touch a wall and the new material in
      // the same command. Only the examiner can separate the causes.
      const open=w.judge(accepted.concat(d));
      if(refuses){
        const entry=t.proof.premise?.after===1;
        if(open==='none'||open==='goal'){
          if(!first)first=actions.slice();
          else if(t.proof.premise)again++;
          if(entry&&causal)repeatedClaim++;
          causal++;
        }else{
          confounded++;
          if(entry)earlyClaims++;
          if(!first)priorContact=true;
        }
        rejections++;m.observe(s,s,t.command,false,t);continue;
      }else if(open==='none')accepted.push(d);
    }
    const r=w.advance(d);
    const next=r.image&&map(r.image);
    m.observe(s,next,t.command,r.credit,t);
    if(r.credit){credit++;break}
    s=next;
  }
  return {credit,actions,first,rejections,again,causal,confounded,priorContact,repeatedClaim,earlyClaims,counts:m.terrain};
}
function describe(rows){
  const sum=f=>rows.reduce((s,t)=>s+Number(f(t)),0);
  return {n:rows.length,accessible:sum(t=>t.minimum!=null),
    before:sum(t=>t.old.credit),after:sum(t=>t.now.credit),
    shortest:sum(t=>t.now.credit&&t.minimum===t.now.actions.length),
    gained:sum(t=>t.now.credit>t.old.credit),lost:sum(t=>t.now.credit<t.old.credit),
    priorCost:sum(t=>t.old.actions.length),cost:sum(t=>t.now.actions.length),
    examined:sum(t=>t.now.counts.imagined),proposed:sum(t=>t.now.counts.issued),
    entry:sum(t=>t.now.counts.passed),refused:sum(t=>t.now.counts.contradicted),
    paid:sum(t=>!!t.denied.first),contradictions:sum(t=>t.denied.counts.contradicted),
    repeated:sum(t=>t.denied.again),retested:sum(t=>t.denied.repeatedClaim),
    peripheral:sum(t=>t.denied.confounded),causal:sum(t=>t.denied.causal),
    incidental:sum(t=>t.denied.priorContact),misattributed:sum(t=>t.denied.earlyClaims),
    falseRewards:sum(t=>t.denied.credit)};
}
export function compare(tasks){
  const rows=[];
  for(const task of tasks){
    const old=attempt(task,false),now=attempt(task,true),denied=attempt(task,true,true);
    const minimum=situation(task).shortest(30)?.length;
    if(now.credit)assert.ok(minimum&&minimum<=now.actions.length);
    if(denied.first)assert.deepEqual(denied.first,now.actions.slice(0,denied.first.length));
    else assert.deepEqual(denied.actions,now.actions);
    assert.equal(denied.credit,0);
    rows.push({task,old,now,denied,minimum});
  }
  const groups={};
  for(const k of ['distinct','ambiguous'])groups[k]=describe(rows.filter(t=>t.task.signal===k));
  return {scope:'Generated region. The identical visible prefix precedes both the open and impassable treatments. The latter has no reachable target.',
    input:digest(tasks),output:digest(rows),total:describe(rows),groups};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=compare(cohort()),file=evidence+'U372a-hypothesis.json';
  console.log(out.total);
  if(process.argv.includes('--save'))save(file,out);else assert.deepEqual(read(file),out);
}
