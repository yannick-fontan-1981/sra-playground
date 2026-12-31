// A public sensor cohort, fixed before any verdict from the challenger.
// All worlds have an existing victory and belong to the development split.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {play,firstChange} from './continuous-play.mjs';
import {read,digest,save,sum,check} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {createContactReader} from '../../src/gsa/factors/contact-world.mjs';
export function motionCohort(){
  const source=read('docs/unified/evidence/U616a-observed.json.gz');
  assert.equal(source.hash,digest(source.rows));
  const roster=source.rows.filter(t=>t.episodes.some(ep=>ep.some(x=>x.facts))).map(r=>r.code);
  assert.equal(new Set(roster).size,roster.length);
  for(const c of roster)assert(subset('development').includes(c));
  return roster;
}
export const studies={
  base:{contact:{enabled:false},arrangement:{}},
  recovery:{arrangement:{},recover:{restore:true}},
  controls:{undo:{restore:'undo'},reset:{restore:'reset'},rebuild:{restore:true,rebuild:true}},
  knowledge:{erase:{restore:true,erase:true},unique:{restore:true,unique:true},recover:{restore:true}},
  coexistence:{exclusive:{restore:true},marked:{restore:true,coexist:'marked'},open:{restore:true,coexist:true}},
  factor:{coexist:{coexist:true},unique:{restore:true,coexist:true,unique:true},open:{restore:true,coexist:true}},
  precedent:{fresh:{restore:true,coexist:true},perception:{restore:true,coexist:true,inherit:'perception'},
    mechanism:{restore:true,coexist:true,inherit:'mechanism'},preference:{restore:true,coexist:true,inherit:'preference'}},
  retention:{same:{restore:true,coexist:true,inherit:'preference',fixedScale:true},
    hold:{restore:true,coexist:true,inherit:'preference',keepMismatch:true},
    revise:{restore:true,coexist:true,inherit:'preference'}},
  alternatives:{unique:{unique:true},assume:{uncritical:true},forget:{retain:false},
    immediate:{noContrast:true,noInference:true}}
};

export function score(rows){
  const t={n:rows.length,finished:0,won:0,gestures:0,controls:0,identified:0,pursued:0,
    anticipated:0,competing:0,retained:0,moved:0,denied:0,settled:0,refused:0,changed:0,
    ambiguous:0,ceiling:0,stopped:0,cpuUs:0};
  for(const row of rows){
    check(row);
    assert.equal(row.steps.length,row.proof.count);
    assert.equal(row.proof.hash,row.hash);
    assert.equal(row.steps.length,row.decisions.length);
    t.won+=row.won;t.finished+=Number(row.finished);
    t.gestures+=row.steps.length;t.cpuUs+=row.cpuUs;
    t.stopped+=Number(row.stopped==='abstention');
    for(const {before,replyA,commitment}of row.decisions){
      assert.equal(digest(before),commitment);
      const {proof:v,command}=before.candidate;
      if(v.need==='establish control')t.controls++;
      if(replyA?.status==='grounded')t.identified++;
      if(v.unassisted&&v.unassisted!==command.d)t.changed++;
      if(before.candidate.host){t.returns=(t.returns??0)+1;continue}
      if(!v.subject)continue;
      t.pursued++;
      if(v.meter.rivals>1)t.competing++;
      if(v.meter.cut)t.ceiling++;
      if(v.steps===1)t.anticipated++;
      if(v.continued)t.retained++;
      if(!v.decisive)t.ambiguous++;
      if(replyA?.outcome?.realized)t.moved++;
      if(replyA?.outcome?.realized===false)t.denied++;
      if(replyA?.outcome?.incomplete)t.refused++;
      if(replyA?.outcome?.confirmed)t.settled++;
    }
  }
  return t;
}
export function paired(a,b){
  assert.equal(a.rows.length,b.rows.length);
  const changes=[];
  for(const [i,r]of a.rows.entries()){
    const s=b.rows[i];
    assert.equal(r.code,s.code);
    const c=firstChange(r,s);
    if(c){
      const before=s.decisions[c.at-1]?.before;
      changes.push({code:s.code,at:c.at,prior:c.prior,old:c.old,issued:c.issued,
        commitment:before?digest(before):undefined,
        won:s.won-r.won,cost:s.steps.length-r.steps.length});
    }
  }
  assert.equal(b.total.won-a.total.won,sum(changes,x=>x.won));
  assert.equal(b.total.gestures-a.total.gestures,sum(changes,x=>x.cost));
  return changes;
}
export async function compare(settings,roster=motionCohort()){
  assert(roster.length>0&&new Set(roster).size===roster.length);
  assert(roster.every(k=>motionCohort().includes(k)));
  const arms=[];
  for(const [name,params]of Object.entries(settings)){
    const rows=[];
    for(const code of roster){
      const r=await play(code,{factory:()=>createContactReader(params)});
      rows.push(r);
      console.log(name,r.code,r.won,r.steps.length);
    }
    const total=score(rows),arm={name,params,total,rows};
    if(arms.length)arm.changes=paired(arms[0],arm);
    arms.push(arm);
    console.log(JSON.stringify(total));
  }
  return {scope:'First frame of completed development games, no external objective or other decision provider. Host returns charged as actions.',
    roster,arms};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [study,target,...codes]=process.argv.slice(2);
  assert(Object.hasOwn(studies,study));
  const report=await compare(studies[study],codes.length?codes:undefined);
  if(target)save(target,report);
  console.log(report.arms.map(r=>[r.name,r.total.won,r.total.gestures,r.changes?.length]));
}
