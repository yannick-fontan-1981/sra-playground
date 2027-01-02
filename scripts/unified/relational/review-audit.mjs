// Reconstruct every disposition independently of the worker's solver.
import assert from 'node:assert/strict';
import {digest} from '../harness.mjs';
import {charge,semantic,majority,universe} from './footprint-school.mjs';
import {inspectProof,satisfying,expose,admission} from './review-domain.mjs';
import {ordered,designs,suite} from './review-trials.mjs';

function projection(p,m,c){
  const f=m.projection;
  return !f||f.test===p.test&&f.axes.length===p.axes.length;
}

function inspectForecast(remaining,pending,task,packets,prior,pool,inherited,control){
  assert.deepEqual(remaining,pending.remains);
  const {changes}=task;
  assert.equal(remaining.length,pending.forecasts.length);
  for(const [j,i]of remaining.entries()){
    const actual=pending.forecasts[j],p=packets[i],c=changes[i];
    const same=JSON.stringify(c.old.fields)===JSON.stringify(c.now.fields);
    if(!same&&!control.unsafe){assert.equal(actual.rights,false);continue}
    const now=prior[i].yes||control.wrongSign?p.present:p.absent;
    if(control.plain){
      assert.equal(actual.decision,control.plain==='always'?true:control.plain==='count'?
        now.parts.flat().length>=p.before.parts.flat().length:null);
      continue;
    }
    const apply=s=>semantic(s,{before:p.before,now});
    const active=inherited.length?inherited:pool;
    const all=pool.map(apply),votes=active.map(apply);
    const warm=majority(votes),plain=majority(all);
    const strict=votes.includes(null)||new Set(votes).size>1?null:warm;
    assert.equal(actual.available,pool.length);
    assert.equal(actual.warm,warm);assert.equal(actual.plain,plain);
    assert.equal(actual.strict,strict);
    assert.equal(actual.decision,control.withheld?plain:warm);
  }
}

export function judge(task,r,[memory,control],checkLocal){
  const {changes,next}=task;
  const {initial,work,pending,returned,studies,answer}=r;
  const {prior,warrants}=initial;
  const packets=expose(task,warrants);
  const truth=changes.map(({old,now},i)=>{
    const self=inspectProof(prior[i],old,old);
    assert(self.valid&&self.yes===prior[i].yes);
    assert.equal(prior[i].yes,changes[i].kind);
    const p=prior[i];
    assert.deepEqual(warrants[i],p.yes?p.needs:p.cap.map(t=>t==null?0:old.fields.length-t));
    return inspectProof(prior[i],old,now);
  });
  let pool=universe(),warm=pool.filter(p=>projection(p,memory,control));
  let left=changes.map((_,i)=>i);
  const score={
    episodes:1,questions:left.length,positive:0,negative:0,held:0,blocked:0,
    usedYes:0,usedNo:0,invalidYes:0,invalidNo:0,invalid:0,reused:0,wrong:0,certified:0,
    alert:0,staleSame:0,flip:0,reopened:0,changedResult:0,
    probe:work.length,practices:studies.length,adopted:0,joint:0,
    exam:0,answers:0,retained:0,walks:0,edges:0,tests:0,search:0,before:0
  };
  assert.equal(initial.cost.spent.walks,changes.length);
  for(const {pending:plan,result,review}of work){
    assert.equal(plan.type,'inspect');
    inspectForecast(left,plan,task,packets,prior,pool,warm,control);
    const i=plan.which;
    assert(left.includes(i));
    const check=truth[i];
    assert.equal(result.yes,check.yes);
    assert.equal(result.valid,check.strict);
    assert.deepEqual(result.certificate,returned.decisions[i].proof);
    assert(!returned.decisions[i].reuse);
    const p=packets[i],now=prior[i].yes||control.wrongSign?p.present:p.absent;
    const compatible=s=>{
      const v=semantic(s,{before:p.before,now});
      return v===null||v===check.strict;
    };
    pool=pool.filter(compatible);warm=warm.filter(compatible);
    assert.equal(review.live,pool.length);assert.equal(review.transferred,warm.length);
    left=left.filter(k=>k!==i);
  }
  if(checkLocal){
    assert.equal(work.length,0);
    checkLocal(pending,task,packets,initial,memory,control);
  }else inspectForecast(left,pending,task,packets,prior,pool,warm,control);
  assert.equal(pending.type,'decide');
  const granted=left.filter((i,j)=>{
    const p=pending.forecasts[j];
    if(checkLocal)return p.granted;
    return !control.withoutReuse&&(control.cautious?p.strict:p.decision)===true;
  });
  assert.deepEqual(pending.proposed,granted);
  assert.deepEqual(pending.open,control.local||control.withdraw?left:left.filter(i=>!granted.includes(i)));
  for(const [i,{reuse,proof,verified}]of returned.decisions.entries()){
    const ref=truth[i],{old,now}=changes[i],p=prior[i];
    const ok=inspectProof(proof,reuse?old:now,now);
    if(control.local)assert.equal(reuse,control.relax?
      JSON.stringify(old.fields)===JSON.stringify(now.fields)&&ref.valid:ref.strict);
    else assert.equal(reuse,!control.withdraw&&granted.includes(i));
    score.positive+=Number(p.yes);score.negative+=Number(!p.yes);
    score.held+=Number(ref.valid&&p.yes);score.blocked+=Number(ref.valid&&!p.yes);
    score.flip+=Number(p.yes!==ref.yes);
    score.staleSame+=Number(!ref.valid&&p.yes===ref.yes);
    if(reuse){
      assert.deepEqual(proof,p);assert.equal(verified,null);
      score.reused++;
      score[p.yes?'usedYes':'usedNo']++;
      if(!ok.valid){
        score.invalid++;
        score[p.yes?'invalidYes':'invalidNo']++;
      }
      score.wrong+=Number(proof.yes!==ref.yes);
    }else{
      assert.equal(verified,ref.strict);
      assert(ok.valid&&proof.yes===ref.yes);
      score.reopened++;
      score.changedResult+=Number(p.yes!==ref.yes);
      score.alert+=Number(!ref.valid);
    }
    score.certified+=Number(ok.valid);
  }
  assert.equal(returned.cost.spent.walks,changes.length+score.reopened);
  const active=[0,1,2,3],used=new Set();
  let live=active;
  for(const {request,signal}of studies){
    const i=request.which;
    assert(!used.has(i));used.add(i);
    const board=next.practice[i];
    const possible=satisfying(board);
    const votes=active.map(k=>possible.some(row=>row[0]===k));
    assert.deepEqual(request.options,votes);
    assert.deepEqual(request.live,live);
    assert.equal(signal,admission(board,next.hidden));
    live=live.filter(k=>votes[k]===signal);
  }
  assert(live.includes(next.hidden));
  assert.deepEqual(answer.live,live);
  assert.equal(answer.forecast.length,next.exam.length);
  for(const [j,query]of next.exam.entries()){
    const set=new Set(live.map(k=>query.includes(k)));
    const decision=answer.forecast[j];
    assert.equal(decision,set.size===1?query.includes(next.hidden):null);
    score.answers+=Number(decision!==null);score.exam++;
  }
  assert.equal(answer.cost.spent.walks,changes.length+score.reopened+studies.length);
  charge(answer.cost,work.length+studies.length);
  score.adopted=Number(live.length===1);
  score.joint=Number(!score.invalid&&score.adopted);
  score.retained=Number(!score.invalid);
  score.before=returned.cost.spent.edges;
  for(const key of ['walks','edges','tests','search'])score[key]=answer.cost.spent[key];
  return score;
}

export function total(list){
  return Object.fromEntries(Object.keys(list[0]).map(k=>[k,list.reduce((s,t)=>s+t[k],0)]));
}

export function audit(data,memory,pack){
  assert.deepEqual(pack.manifest,suite().manifest);
  const {tracks}=pack;
  assert.deepEqual(Object.keys(tracks),Object.keys(designs(memory)));
  const summaries={};
  for(const [name,options]of Object.entries(designs(memory))){
    const {result}=tracks[name];
    assert.equal(result.length,data.length);
    const view=result.map((r,i)=>judge(ordered(data[i],options[2]),r,options));
    summaries[name]={view,total:total(view),peak:Math.max(...result.map(r=>r.answer.cost.peak)),
      hash:digest(result)};
  }
  assert.deepEqual(tracks.inherited.result,tracks.restart.result);
  assert.deepEqual(tracks.inherited.result,tracks.other.result);
  for(const [i,t]of tracks.inherited.result.entries()){
    for(const [a,b]of [[t,tracks.withdrawn.result[i]],[tracks.majority.result[i],tracks.late.result[i]]]){
      assert.deepEqual(a.initial,b.initial);
      assert.deepEqual(a.work.map(w=>w.pending.which),b.work.map(w=>w.pending.which));
      assert.deepEqual(a.work.map(w=>w.pending.cost),b.work.map(w=>w.pending.cost));
      assert.deepEqual(a.pending.cost,b.pending.cost);
    }
  }
  return summaries;
}
