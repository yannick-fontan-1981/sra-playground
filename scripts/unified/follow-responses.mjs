// Transport the two diagnostic witnesses unchanged to the admitted
// trajectories. Keep pairs with intervening preparations in their own
// stratum. No subsequent credit is visible to either witness.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {compareTasks} from './extra-repetition.mjs';
import {otherActions,eventId} from './sample-motion-contrasts.mjs';
import {skip,audit} from './diagnostic-preparations.mjs';
import {inspectCase} from './delayed-motion.mjs';
import {options} from './operation-control.mjs';
import {move,scan} from '../../src/gsa/factors/scene.mjs';

const total=(a,f)=>a.filter(f).length;
export function criteria(t){
  const a=t.menus;
  const distant=a.some(t=>t.remoteSelective>0),later=!!t.long;
  return {always:true,visible:t.pixels>0,any:a.some(t=>t.changed),common:a.some(t=>t.changed)&&!a.some(t=>t.varying),
    uninterrupted:!!t.short,first:t.long===1,later,distant,either:distant||later,
    early:distant||t.long===1,vary:a.some(t=>t.varying)};
}
export function table(items){
  const lost=total(items,t=>t.lost),kept=items.length-lost;
  const ratios={};
  for(const key of Object.keys(criteria({menus:[]}))){
    const yes=total(items,t=>t.signals[key]&&t.lost),no=total(items,t=>t.signals[key]&&!t.lost);
    ratios[key]={yes,no,miss:lost-yes,correct:kept-no,credit:yes+kept-no,
      balanced:lost&&kept?.5*(yes/lost+1-no/kept):null};
  }
  return {n:items.length,lost,kept,unobservable:total(items,t=>!t.tracked),stopped:total(items,t=>t.unknown),
    first:total(items,t=>t.long===1),intermediate:total(items,t=>t.long&&!t.short),ratios};
}
export function diagnostic(){
  const prior=read(evidence+'U563c-preparations.json.gz'),result=read(evidence+'U564c-operations.json.gz');
  for(const r of [prior,result])assert.equal(digest(r.records),r.summary.proof);
  assert.equal(result.summary.parents[0],prior.summary.proof);
  const [row]=result.records;
  assert.equal(row.items.length,prior.records.length);
  const items=row.items.map((t,i)=>{
    const priorCase=prior.records[i];
    assert.equal(t.at,priorCase.at);assert.equal(t.lost,!priorCase.success);
    const {at,level,long,short,tracked,unknown}=priorCase;
    return {at,level,long,short,tracked,unknown,lost:t.lost,signals:criteria({...priorCase,menus:t.menus})};
  });
  return {parent:result.summary.proof,all:table(items),levels:Object.fromEntries([...Map.groupBy(items,t=>t.level)]
    .map(([level,a])=>[level,table(a)])),items};
}
export function comparison(t,events,views,lookup){
  const {at,level}=t;
  const menus=options(events,lookup,at,level);
  const flow=inspectCase(t,events,k=>views[k],()=>[]);
  const end=t.sequence.findIndex(i=>!move(events[i].action));
  const long=flow.first,short=end<0||long<=end?long:null;
  const pixels=events[at].view.some((r,j)=>r.some((v,k)=>v!==events[at+1].view[j][k]))?1:0;
  const signals=criteria({menus,long,short,pixels});
  return {at,level,lost:!t.won,reason:t.reason,long,short,direct:move(events[at+1].action),
    tracked:flow.size,unknown:flow.unknown,compared:flow.steps,limit:flow.limit,signals};
}
export function subjects(events,steps){
  const plan=new Map(),excluded=[];
  for(const {i}of otherActions(events)){
    let last=i;
    while(steps[last+1]?.level===steps[i].level)last++;
    if(steps.slice(i+1,last+1).some(t=>!Number.isInteger(t.action)||t.action<1||t.action>6)){
      excluded.push(i);continue;
    }
    plan.set(i,{...skip(steps,i),rebuild:true});
  }
  return {plan,excluded};
}
export async function main(input,root,part,n){
  const protocol=digest(read(evidence+'U567a-protocol.json'));
  const {rows}=admitted(input),reference=read(evidence+'U554b-motions.json');
  const earlier=read(evidence+'U560b-delays.json.gz'),initial=read(evidence+'U560c-delayed-motion.json.gz');
  for(const r of [reference,earlier,initial])assert.equal(digest(r.records),r.summary.proof);
  const records=[];
  for(const [j,source]of reference.records.entries()){
    if(part>=0&&j%n!==part)continue;
    const name=source.code+'.json.gz',file=join(root,'U567-omissions',name);
    const row=rows.find(t=>t.code===source.code),events=read(join(root,'U435-events',name));
    assert.equal(source.reference,row.hash);assert.equal(events.hash,row.hash);
    assert.equal(events.digest,digest(events.examples));
    const {plan,excluded}=subjects(events.examples,row.steps);
    const parent={protocol,observed:events.digest,questions:digest([...plan])};
    if(!existsSync(file)){
      assert(part>=0);save(file,await compareTasks(row,parent,plan,()=>true));
    }
    const data=read(file);assert.equal(data.questions,digest(parent));
    const probes=read(join(root,'U554-probes',name));
    assert.equal(digest(probes.entries),source.hash);
    const check=audit(row,plan,probes,data);
    console.log(j,data.items.length,check.total,check.costs.paid);
    if(part>=0)continue;
    const views=events.examples.map(t=>scan(t.view));
    const lookup=new Map(probes.entries.map(t=>[eventId(t.i,t.d),t.seen]));
    const old=earlier.records.find(t=>t.code===source.code)?.items??[];
    const older=initial.records.find(t=>t.code===source.code)?.items??[];
    let identical=0;
    const items=data.items.map(t=>{
      const r=comparison(t,events.examples,views,lookup);
      const prior=old.find(u=>u.at===t.at);
      if(prior){
        assert.equal(t.reason,prior.reason);
        assert.deepEqual(t.history.map(({observation,...h})=>h),prior.history);
        assert.equal(older.find(u=>u.at===t.at).first,r.short);identical++;
      }
      return {...r,comparedBefore:!!prior};
    });
    records.push({code:row.code,hash:digest(data),excluded,identical,check,items});
  }
  if(part<0){
    const a=records.flatMap(t=>t.items),identity=diagnostic();
    const summary={protocol,proof:digest(records),parent:reference.summary.proof,controls:identity.parent,
      diagnostic:identity.all,worlds:records.length,excluded:sum(records,t=>t.excluded.length),
      identical:sum(records,t=>t.identical),paid:sum(records,t=>t.check.costs.paid),
      commands:sum(records,t=>t.check.total),repeated:sum(records,t=>t.check.costs.repeated),
      all:table(a),previous:table(a.filter(t=>t.comparedBefore)),extra:table(a.filter(t=>!t.comparedBefore))};
    assert.equal(summary.identical,earlier.summary.checked);
    save(evidence+'U567b-follow.json',summary);save(evidence+'U567b-follow.json.gz',{summary,records,identity});
    for(const key of ['diagnostic','all','previous','extra']){
      const q=summary[key];
      console.log(key,q.n,q.lost,...Object.entries(q.ratios).map(([k,r])=>k+' '+r.yes+'/'+r.no));
    }
  }
}
if(import.meta.main){
  const [input,root,part,n]=process.argv.slice(2);
  await main(input,root,Number(part),Number(n));
}
