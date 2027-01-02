// T0. Seal a shortlist from each acquired profile and the public demand.
// The selector cannot read training observations, answers or a simulator.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {limit,isolated,profiles,frozen} from './port-learning.mjs';
import {ids} from './port-evidence.mjs';
import {tasks} from './port-tasks.mjs';
import {leased} from './situation-room.mjs';
import {directory,seal,digest} from './anticipation-log.mjs';
export const t0=directory+'U945d-instrument-forecast.json.gz';
export const variants={
  cold:['cold'],A:['A'],B:['B'],AB:['AB'],BA:['BA'],
  preserve:['preserve'],invert:['invert'],mirror:['mirror'],
  supplied:['AB',{},true],direct:['AB',{direct:true}],
  origin:['AB',{identityOff:true}],receipt:['AB',{receiptOff:true}],
  both:['AB',{receiptOff:true,identityOff:true}],loss:['AB',{lossOff:true}],
  plain:['AB',{primitive:true}]
};
// Single invitation across all conditions. Near receives the very same
// candidates and bill as AB but ranks without the comparative predictions.
export const arms={
  ...Object.fromEntries(Object.keys(variants).filter(x=>x!=='plain').map(x=>[x,[x,'guided']])),
  near:['AB','near'],single:['AB','single'],cheap:['AB','cheap'],frequent:['AB','frequent'],
  reversed:['AB','reversed'],plain:['plain','near']
};
export function context(){
  const {seed,quoted,manifest,offers}=frozen(profiles,ids.profiles);
  const suite=tasks(seed);
  assert.equal(offers,digest(suite.map(v=>({tools:v.tools}))));
  function input(k,i){
    const [source,,supplied]=variants[k],row=suite[i],{catalog,charge}=quoted[source][i];
    const frame=supplied?row.actual:{...row.publicFrame,catalog};
    return {frame,charge};
  }
  return {seed,manifest,suite,input};
}
export function order(choice,entry){
  const key=choice==='reversed'?'guided':choice;
  const options=entry.alternatives[key]??[];
  assert(options.length<=1);
  return choice==='reversed'?options.map(p=>[...p].reverse()):options;
}
export async function run(write=false){
  const {seed,manifest,suite,input}=context(),bundle=await isolated();
  assert.deepEqual(bundle.manifest,manifest);
  const answers={},times={};
  for(const [name,[,options={}]]of Object.entries(variants)){
    const inputs=suite.map((_,i)=>input(name,i));
    const session=await leased(bundle,{limit,memory:null},async reader=>{
      const rows=[];
      for(let i=0;i<inputs.length;i+=8){
        const batch=inputs.slice(i,i+8);
        const {result}=await reader.send({inputs:batch,options});
        assert.equal(result.length,batch.length);
        for(const [j,entry]of result.entries()){
          assert(entry.charge.branches<=32);
          for(const [k,n]of Object.entries(limit)){
            assert(entry.charge.left[k]>=0);
            assert.equal(entry.charge.left[k]+entry.charge.spent[k],n);
          }
          rows.push({prefix:digest(batch[j].frame),entry});
        }
      }
      return rows;
    });
    assert.equal(session.performance.state.queries,suite.length);
    answers[name]=session.result;times[name]=session.performance;
  }
  const record={prior:ids.profiles,seed,manifest,variants,arms,answers};
  return seal(t0,record,times,write);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const s=await run(process.argv[2]==='--write');
  const {answers}=s.record;
  console.log(s.hash,s.sealedAt);
  for(const [arm,[name,choice]]of Object.entries(arms)){
    const invitations=answers[name].map(({entry})=>order(choice,entry)[0]?.length??0);
    console.log(arm,...[0,1,2].map(n=>invitations.filter(x=>x===n).length));
  }
}
