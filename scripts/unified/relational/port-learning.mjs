// Learning room. Artifacts retain hypotheses and invoices only. There
// are no demonstrations, service names, test catalogs or verdicts in them.
import '../readiness/closed.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {directory,seal,digest,versioned} from './anticipation-log.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {leased,situationRoom} from './situation-room.mjs';
import {law} from './port-observations.mjs';
export const learning=directory+'U945b-instrument-learning.json.gz';
export const profiles=directory+'U945c-instrument-profiles.json.gz';
export const signature='7b7184391e81b47a9827b71145b0c0adcfa21eba27bbd8437e26b33685169ba5';
export async function isolated(){
  const room=await situationRoom('port-seat',['induce-ports','anticipate-services','service-shortlist']);
  assert.equal(room.manifest.seal,signature);return room;
}
export const limit=initialEffort();
export async function train(seed,write=false){
  const room=await isolated(),apparatus=law(seed);
  const traces=[apparatus.traces(0),apparatus.traces(1)];
  const costs={},learned={};
  const sequence={A:[0],B:[1],AB:[1,'A'],BA:[0,'B']};
  for(const [name,[context,prior]]of Object.entries(sequence)){
    const memory=prior?learned[prior].memory:null;
    const v=await leased(room,{limit,memory},async reader=>{
      const {result}=await reader.send({traces:traces[context]});
      return result;
    });
    assert.equal(v.performance.state.queries,1);
    const {charge,effort}=v.result;
    assert(charge.branches<=32&&charge.left.edges>=0);
    assert.equal(charge.cuts,0);
    const stored=v.result.memory??null;
    if(stored){
      assert(Buffer.byteLength(JSON.stringify(stored))<1024);
      assert.deepEqual(Object.keys(stored).sort(),['domains','input','spent']);
    }
    learned[name]={prior:prior??null,context,sensors:traces[context].length,
      pulses:traces[context].reduce((s,e)=>s+e.trials.length,0),
      input:digest(traces[context]),charge,effort,memory:stored,reason:v.result.reason??null};
    costs[name]=v.performance;
  }
  return seal(learning,{seed,limit,room:room.manifest,learned},costs,write);
}
export function frozen(path,hash){
  const saved=versioned(path);assert.equal(saved.hash,hash);return saved.record;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const write=process.argv[3]==='--write';
  const seed=process.argv[2];assert.match(seed,/^[a-f0-9]{40}$/);
  if(write)assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true}).trim(),seed);
  const v=await train(seed,write);
  console.log(v.hash);
  for(const [k,e]of Object.entries(v.record.learned))
    console.log(k,e.pulses,e.charge.branches,JSON.stringify(e.memory),e.reason);
}
