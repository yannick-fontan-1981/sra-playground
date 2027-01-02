// Epochs have different readers. Only declarations pass from one to
// the next. The host retains sealed trajectories for a later audit.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from '../harness.mjs';
import {authority} from './footprint-study.mjs';
import {acquire,checked,materials} from './pulse-training.mjs';
import {apply,inspect,scenes,variants} from './pulse-transfer.mjs';
import {checkState,totals} from './pulse-laboratory.mjs';

export const rounds=[0,1,2,3],prefix='docs/unified/evidence/U877b-';
export const file=i=>prefix+'trials-'+i+'.json.gz';
export const course=i=>prefix+'course-'+i+'.json.gz';
export const snapshot=prefix+'declarations.json.gz';
const seed=(source,i,s)=>digest([source,'independent-receivers',i,s]);
export const classes=(source,i)=>materials(seed(source,i,'school'));
export const reserved=(source,i)=>scenes(seed(source,i,'test'));
const print=ts=>ts.map(x=>digest([x.scene.pads,x.scene.example,x.scene.rack]));
function separate(source){
  // Settings and control variants deliberately share a panel within
  // a block. No such identity between learning, test or repetitions.
  const seen=new Set();
  for(const i of rounds){
    const ts=Object.values(classes(source,i)).flat();
    const train=print(ts),test=print(reserved(source,i));
    assert.equal(new Set(train).size,ts.length);
    for(const id of train){assert(!seen.has(id));seen.add(id)}
    const held=new Set(test);
    for(const id of held){assert(!seen.has(id));seen.add(id)}
  }
  return seen.size;
}

export function qualify(steps,final=false){
  // Three consecutive opening forecasts, including any public history,
  // before the learner's own probes. Also show the post-probe variant.
  let run=0,probes=0,peers=0,results=0,edges=0,elapsed=0;
  for(const [j,row]of steps.entries()){
    const [,right,bad,issued,,,pre,preWrong,count,cost,,,ticks,choices]=row;
    const qualified=(final?bad:preWrong)===0&&6*(final?right:pre)>=5*choices;
    run=qualified?run+1:0;
    const third=row[5];
    if(run===3&&!final)return {episode:j+1,probes,peers:peers+third,results,edges,elapsed};
    probes+=count;peers+=third;results+=issued;edges+=cost;elapsed+=ticks;
    if(run===3)return {episode:j+1,probes,peers,results,edges,elapsed};
  }
  return {episode:null,probes,peers,results,edges,elapsed};
}
export function aggregate(list,name,accept=()=>true){
  return totals(list.flatMap(({data,report})=>report[name].view.filter((_,i)=>accept(data[i]))));
}
export function paired(list,name,base,accept=()=>true){
  let gains=0,losses=0,changes=0,first,questions=0,same=0;
  for(const [k,{records,report,data}]of list.entries()){
    for(const [i,task]of data.entries()){
      if(!accept(task))continue;
      const a=records[name].result[i],b=records[base].result[i];
      const delta=report[name].view[i].won-report[base].view[i].won;
      const act=t=>t.operation+'/'+t.word?.join('.');
      const different=act(a.moves[0])!==act(b.moves[0]);
      if(different)questions++;
      if(act(a.moves.at(-1))!==act(b.moves.at(-1)))changes++;
      if(delta>0){first??=[k,i];gains++}
      else if(delta<0)losses++;
      else same++;
    }
  }
  return {gains,losses,same,changes,questions,first:first??null};
}

export function restore(){
  const {source,states,seal}=read(snapshot);
  assert.equal(seal,digest(states));assert.equal(states.length,rounds.length);
  for(const state of states)for(const entry of Object.values(state))checkState(entry);
  return {source,states};
}
async function teach(source){
  authority(source);assert(!existsSync(snapshot));
  console.log('distinct panels',separate(source));
  const states=[];
  for(const i of rounds){
    assert(!existsSync(course(i)));
    const data=classes(source,i);
    const packet=await acquire(data);
    const report=checked(data,packet);
    states.push(packet.states);
    save(course(i),{source,i,domain:digest(data),...packet,report});
    console.log(i,digest(report),packet.states.xy.parent);
  }
  save(snapshot,{source,states,seal:digest(states)});
}

async function collect(source,i){
  // No calls to materials, acquire, checked or course here. No
  // executable from these modules in any restricted reader.
  assert(rounds.includes(i));assert(!existsSync(file(i)));
  const old=restore();assert.equal(old.source,source);
  const state=old.states[i],data=reserved(source,i);
  const packet=await apply(data,state);
  const report=inspect(data,state,packet);
  save(file(i),{source,i,domain:digest(data),memory:digest(state),...packet,report});
  console.log(i,digest(report),Object.keys(report).length,data.length,report.inherited.total.won);
}
export function table(){
  const {source}=restore();
  return rounds.map(i=>({...read(file(i)),data:reserved(source,i)}));
}
function replayed(copy,saved,channel){
  assert.deepEqual(copy.manifest,saved.manifest);
  assert.deepEqual(Object.keys(copy[channel]),Object.keys(saved[channel]));
  for(const [name,t]of Object.entries(copy[channel])){
    const r=saved[channel][name];
    assert.equal(r.seal,t.seal);
    assert.deepEqual(t.result,r.result);
  }
}
async function audit(repeat){
  const {source,states}=restore();
  const distinct=separate(source);
  const all=table();
  for(const i of rounds){
    const a=read(course(i)),b=all[i],data=classes(source,i);
    for(const t of [a,b]){assert.equal(t.source,source);assert.equal(t.i,i)}
    assert.equal(a.domain,digest(data));assert.equal(b.domain,digest(b.data));
    assert.deepEqual(a.states,states[i]);assert.equal(b.memory,digest(states[i]));
    assert.deepEqual(checked(data,a),a.report);
    assert.deepEqual(inspect(b.data,states[i],b),b.report);
    assert.deepEqual(Object.keys(b.records),Object.keys(variants(states[i])));
    if(repeat){
      const learnt=await acquire(data);
      replayed(learnt,a,'blocks');
      assert.deepEqual(checked(data,learnt),a.report);
      const trial=await apply(b.data,states[i]);
      replayed(trial,b,'records');
      assert.deepEqual(inspect(b.data,states[i],trial),b.report);
    }
    console.log(i,digest(a.report),digest(b.report));
  }
  const name='inherited';
  for(const k of ['cold','deprived','studied','otherOrder','after','mixed','first','menu']){
    const {won,pre,preWrong,wrong,probes}=aggregate(all,k);
    const x=paired(all,name,k);
    console.log(k,won,pre,preWrong,wrong,probes,x.gains,x.losses);
  }
  console.log('verified',distinct,digest(all.map(r=>r.report)));
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,source,j]=process.argv.slice(2);
  if(op==='--teach')await teach(source);
  else if(op==='--collect'){
    authority(source);
    for(const i of j==null?rounds:[Number(j)])await collect(source,i);
  }else{
    assert(!op||op==='--replay');
    await audit(op==='--replay');
  }
}
