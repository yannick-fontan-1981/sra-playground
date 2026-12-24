// Proof obligations for new mechanical explanations and the first
// prospective intervention. Use only the same camera and commands.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { measureJointTransport } from '../../src/logos-engine/v6-joint-transport.ts';
import { simulate,movement } from '../../src/gsa/reaction-study.mjs';
import { theories } from '../../src/gsa/contact-choice.mjs';
import { experiment } from './new-surfaces.mjs';
import { digest,evidence,read,save,sum } from './harness.mjs';

const pose=f=>({at:f.player.join(),boxes:[...f.boxes].sort(),seen:0});
const signature=s=>s.at+'|'+s.boxes.join('|');
export function inspectStudy(reg,packet){
  const {case:t,run:r}=packet;
  assert.equal(digest(r),packet.hash);
  const {decisions:ds,knowledge}=r.unified;
  const returns=new Map(ds.map((d,i)=>[d.receipt.after,i]));
  assert.equal(returns.size,ds.length);
  const device=experiment(reg.set[t.layout].world,t.law);
  let board=device.send({type:'load'});
  let field=measureJointTransport(board.frame,[]);
  const targets=[...field.targets].map(p=>p.split(',').map(Number));
  const observations=[],announced=[],sourceFacts=[];
  const tests=[];
  let inquiry,firstContact,origin;
  for(const [i,d]of ds.entries()){
    const step=r.steps[i];
    assert.equal(d.exchange.command,'ACTION'+step.action);
    assert(d.exchange.source.endsWith(digest(board.frame).slice(0,16)));
    const prior=pose(field);
    if(d.contactChoice){
      assert.equal(inquiry,undefined);
      assert.equal(firstContact,undefined);
      origin=i;
      inquiry=d.contactChoice;
      assert.deepEqual(inquiry.models,theories(reg.examples));
      for(const v of [inquiry.prior,inquiry.selected]){
        assert.equal(v.feasible,v.estimates.filter(x=>x!==null).length);
        assert(v.estimates.every(x=>x===null||x>=v.approach&&x+i<=reg.horizon));
        assert(v.distinguished<=inquiry.models.length);
      }
      assert(inquiry.selected.feasible>=inquiry.prior.feasible);
      assert.equal(inquiry.changed,digest(inquiry.prior)!==digest(inquiry.selected));
    }
    const prediction=d.reaction;
    assert.equal(!!prediction,d.strategy.startsWith('inferred-push-'));
    if(prediction){
      const {model,contacts,birth,length,first,last}=prediction;
      assert(length>0&&length+i<=reg.horizon);
      const refs=contacts.map(q=>returns.get(q));
      assert(refs.length>0&&refs.every(j=>j<i&&observations[j].contact));
      assert(contacts.includes(birth));
      assert(refs.some(j=>ds[j].outcome==='refuted'));
      const evidence=refs.flatMap(j=>observations[j].deltas);
      assert.equal(model.reach,Math.max(...evidence.map(x=>x.steps)));
      assert.equal(model.spread,evidence.some(x=>!x.direct));
      for(const j of refs){
        const q=observations[j];
        const actual=simulate(q.start,q.d,q.floor,model)??q.start;
        assert.equal(signature(q.next),signature(actual));
      }
      assert.deepEqual(first,simulate(prior,step.action-1,field.floor,model));
      assert.deepEqual(last.boxes,[...field.targets].sort());
      if(i===0||!ds[i-1].reaction||ds[i-1].outcome==='refuted'){
        announced.push({at:i+1,creditAt:i+length,reach:model.reach,spread:model.spread,
          birth:returns.get(birth)+1,contacts:refs.map(x=>x+1),alternatives:prediction.alternatives});
      }
    }
    board=device.send({type:'action',actionId:step.action});
    const state=measureJointTransport(board.frame,targets),next=pose(state);
    const contact=d.strategy.endsWith('push-test');
    const delta=movement(prior,next,step.action-1);
    if(contact&&firstContact===undefined){
      firstContact=i+1;
      if(inquiry){
        const v=inquiry.selected;
        assert.deepEqual([v.approach,v.at,v.d],[firstContact-origin,prior.at,step.action-1]);
        const outcomes=inquiry.models.map(m=>simulate(prior,v.d,field.floor,m));
        assert.equal(new Set(outcomes.map(signature)).size,v.distinguished);
      }
    }
    const [px,py]=prior.at.split(',').map(Number);
    const [dx,dy]=[[0,-1],[0,1],[-1,0],[1,0]][step.action-1];
    const touched=prior.boxes.includes([px+dx,py+dy].join());
    const changedCargo=digest(prior.boxes)!==digest(next.boxes);
    observations.push({contact,touched,changedCargo,d:step.action-1,start:prior,next,floor:field.floor,deltas:delta??[]});
    if(prediction){
      const matched=signature(prediction.first)===signature(next);
      if(!d.receipt.credit)assert.equal(matched,d.outcome==='confirmed');
      tests.push({at:i+1,contact,matched,credit:d.receipt.credit});
    }
    field=state;
  }
  for(const p of knowledge.journal)if(p.source?.kind==='observed-displacement'){
    const i=returns.get(p.source.ref);
    assert.equal(p.source.source,ds[i].exchange.source);
    const test=tests.find(t=>t.at===i+1);
    assert(test?.contact);
    assert.equal(test.matched,!p.claim.startsWith('against/'));
    sourceFacts.push({at:i+1,matched:test.matched});
  }
  for(const a of announced){
    a.verified=!!ds[a.creditAt-1]?.receipt.credit&&
      tests.filter(t=>t.at>=a.at&&t.at<=a.creditAt&&t.matched).length===a.creditAt-a.at+1;
  }
  if(inquiry)assert(firstContact);
  return {...t,won:r.summary.levels,steps:ds.length,firstContact:firstContact??null,
    revisited:!!inquiry,redirected:!!inquiry?.changed,
    ...(inquiry?{proposed:origin+1,approach:inquiry.selected.approach,
      touchedBefore:observations.slice(0,origin).some(x=>x.touched),
      movedBefore:observations.slice(0,origin).some(x=>x.changedCargo)}:{}),
    active:tests.length,matching:tests.filter(q=>q.matched).length,
    witness:sourceFacts.length,refused:sourceFacts.filter(t=>!t.matched).length,
    commitments:announced,verified:announced.some(t=>t.verified)};
}
export function inspection(id){
  const {reg,packets}=read(evidence+id+'.json.gz');
  const verified=read(evidence+id+'.json');
  assert.equal(digest(reg),verified.binding);
  const rows=packets.map((p,i)=>{
    assert.deepEqual(p.case,reg.assays[i]);
    assert.equal(digest(p.run.steps),verified.rows[i].path);
    return inspectStudy(reg,p);
  });
  const totals=Object.fromEntries(['won','steps','revisited','redirected','active','matching','witness','refused','verified']
    .map(k=>[k,sum(rows,x=>+x[k])]));
  return {id,binding:verified.binding,totals,rows};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,flag]=process.argv.slice(2);
  const study=inspection(id);
  const path=evidence+id+'-study.json';
  if(flag==='--write')save(path,study);
  assert.deepEqual(read(path),study);
  console.log(study.totals);
}
