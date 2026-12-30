// The examiner can interrupt a successful public recording. No command
// or answer from this script is available during autonomous play.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {read,save,digest,evidence} from './harness.mjs';
import {replay} from './replay.mjs';
import {otherActions,requests,measure,verify,eventId} from './sample-motion-contrasts.mjs';
import {compareTasks} from './extra-repetition.mjs';
import {PotentialParticipants} from '../../src/gsa/factors/potential-participants.mjs';
import {values} from '../../src/gsa/factors/participant-study.mjs';
import {move,scan} from '../../src/gsa/factors/scene.mjs';

export function skip(steps,at){
  const level=steps[at].level;
  let first=at,last=at;
  while(steps[first-1]?.level===level)first--;
  while(steps[last+1]?.level===level)last++;
  assert(last>at);
  const sequence=Array.from({length:last-at},(_,k)=>at+k+1);
  assert(sequence.every(i=>Number.isInteger(steps[i].action)&&steps[i].action>0&&steps[i].action<=6));
  return {at,first,last,end:last,sequence,recovery:false,added:false};
}
export function anticipate(examples,tree){
  const reader=new PotentialParticipants(),predictions=[];
  let s=scan(examples[0].view);
  for(const [i,t]of examples.entries()){
    const other=examples[i+1],n=other&&scan(other.view);
    if(t.credit||!n)reader.clear();
    else{
      const command={d:t.action,...t.point&&{p:[t.point.x,t.point.y]}};
      reader.observe(s,command,n);
      if([5,6].includes(command.d)){
        const menu=t.menu.filter(d=>move(d)&&other.menu.includes(d));
        if(menu.length){
          const claims=reader.propose(menu);
          const groups=values(claims,tree);
          predictions.push({i,menu,claims:claims.length,options:menu.map(d=>({d,...groups.get(d)}))});
        }
      }
    }
    s=n;
  }
  return predictions;
}
export function audit(row,tasks,answers,omissions,runs=1){
  let same=0,total=0;
  const entries=new Map(answers.entries.map(t=>[eventId(t.i,t.d),t]));
  assert.deepEqual(omissions.items.map(t=>t.at),[...tasks.keys()]);
  assert.equal(omissions.reference,row.hash);
  for(const t of omissions.items){
    assert.deepEqual(t.sequence,tasks.get(t.at).sequence);
    let prior=t.at?row.steps[t.at-1].after:row.opening;
    for(const [j,h]of t.history.entries()){
      assert.equal(h.k,t.sequence[j]);assert.equal(h.before,prior);
      assert.equal(h.after,digest(h.observation));
      assert.equal(h.credit,h.observation.levelsCompleted>=t.level);
      const d=row.steps[h.k].action;
      if(j===0&&entries.has(eventId(t.at,d))){
        const e=entries.get(eventId(t.at,d));
        assert.equal(e.after,h.after);assert.equal(e.film,h.film);
        same++;
      }
      prior=h.after;total++;
    }
    assert.equal(t.won,t.reason==='credit');
    if(t.reason==='complete')assert.equal(t.history.length,t.sequence.length);
  }
  const costs=omissions.costs;
  assert.equal(costs.paid,runs*row.steps.length+costs.attempted+costs.repeated+total);
  return {same,total,costs};
}
export async function rebuild(row,locks,plan,local,index,n){
  assert(Number.isSafeInteger(n)&&n>0&&index<n);
  const key=i=>local('prefix-'+n+'-'+i);
  if(index>=0){
    const subset=new Map([...plan].filter((_,j)=>j%n===index).map(([k,v])=>[k,{...v,rebuild:true}]));
    const file=key(index);
    if(!existsSync(file))save(file,await compareTasks(row,locks,subset,()=>true));
    const data=read(file);
    assert.equal(data.questions,digest(locks));assert.equal(data.reference,row.hash);
    assert.deepEqual(data.items.map(t=>t.at),[...subset.keys()]);
    console.log(index,data.items.length,data.costs.paid);
    return;
  }
  const costs={},items=[];
  for(let i=0;i<n;i++){
    const data=read(key(i));
    assert.equal(data.questions,digest(locks));assert.equal(data.reference,row.hash);
    for(const [k,v]of Object.entries(data.costs))costs[k]=(costs[k]??0)+v;
    items.push(...data.items);
  }
  return {reference:row.hash,questions:digest(locks),costs,items:items.sort((a,b)=>a.at-b.at)};
}
export async function collect(root,index=-1,n=4){
  const proof=read(evidence+'U552g-inquiry.json').records.base.proof;
  const source=read(join(root,'diag-U552f',proof.view,proof.policy,'panel.json.gz'));
  assert.equal(source.rows.length,1);
  const [row]=source.rows;
  assert.equal(row.code,proof.code);assert.equal(row.hash,proof.hash);
  assert.equal(digest(row.steps),row.hash);assert.equal(row.steps.length,proof.count);
  const local=k=>join(root,'U563-'+k+'.json.gz');
  if(!existsSync(local('trace'))){
    const examples=[];
    await replay(row,(before,after,i,t)=>{
      const {action,point}=t;
      examples.push({view:before.frame,menu:before.availableActionIds,action,...point&&{point},
        credit:after.levelsCompleted>before.levelsCompleted,changed:t.changed});
    });
    save(local('trace'),{hash:row.hash,observations:digest(examples),examples});
  }
  const {hash,observations,examples}=read(local('trace'));
  assert.equal(hash,row.hash);assert.equal(observations,digest(examples));
  assert.equal(examples.length,row.steps.length);
  const items=otherActions(examples),tasks=requests(examples,items,true);
  const split=read(evidence+'U559b-roles.json.gz').folds.find(t=>t.test.includes(row.code));
  assert(!split.donors.includes(row.code));assert.equal(digest(split.models),split.hash);
  const predictions=anticipate(examples,split.models);
  assert.deepEqual(predictions.map(t=>t.i),items.map(t=>t.i));
  const plan=new Map(items.map(({i})=>[i,skip(row.steps,i)]));
  const locks={protocol:digest(read(evidence+'U563a-protocol.json')),hash,observations,
    tree:split.hash,proposals:digest(predictions),plan:digest([...plan])};
  if(existsSync(local('predictions')))assert.deepEqual(read(local('predictions')).locks,locks);
  else save(local('predictions'),{locks,predictions});
  console.log('locked',items.length,locks.proposals);
  if(!existsSync(local('probes')))save(local('probes'),await measure(row,tasks));
  const probes=read(local('probes'));
  const motion=verify(row,tasks,{items},probes);
  console.log('probes',motion.requests,motion.costs.paid);
  const omissions=await rebuild(row,locks,plan,local,index,n);
  if(!omissions)return;
  assert.equal(omissions.questions,digest(locks));
  const control=audit(row,plan,probes,omissions,n);
  console.log('omitted',control.total,control.same,control.costs.paid);
  return {row,examples,predictions,probes,omissions,locks,motion,control};
}
if(import.meta.main)await collect(process.argv[2],process.argv[3]==null?-1:Number(process.argv[3]));
