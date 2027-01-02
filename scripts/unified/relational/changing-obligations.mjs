// Synthetic C examiner. The reader never imports the order of requests.
// The court varies renewal and routing independently of the actual law
// governing a handover. A reversed continuation is never shown early.
import assert from 'node:assert/strict';
import {population} from './contrast-school.mjs';
import {expected} from './service-workshop.mjs';
import {rules} from './prior-receipts.mjs';
import {samples} from './service-trials.mjs';

function make(seed,width,orientation,expense,kind,version){
  const {a,b}=seed,n=width;
  const left=version?[n-1,2]:[0,n-2],right=version?[0,1]:[1,n-1];
  const link=orientation?[left[0],right[1]]:[right[1],left[0]];
  const build=indices=>Array.from({length:n},(_,i)=>Number(indices.includes(i)));
  const train=version?[left,left,right,right]:[left,right,right];
  if(width>6){train.unshift(left);train.push(right)}
  const map=version?[1,2,0]:[0,1,2];
  const affected=map.indexOf(0);
  const p=kind==='current'?[1,0,1]:[0,1,0];
  const origins=map.slice();
  const offers=map.map(i=>[p[i]]);
  const need=kind==='obligation'?[2,1]:[1,1];
  const budget=expense?1:need[0]+need[1];
  const sample={offers,need,budget,pairs:[[0,1,0],[0,2,0],[1,2,0]],
    hold:{people:n,original:left[0],frames:train.map(build),authority:[link],affected:[affected]}};
  const privileged=expected(sample,origins,rules('allocate')[a],rules('maintain')[b]);
  assert.notEqual(privileged.state,'unknown');
  return {a,b,sample,origins,privileged};
}
export function streams(){
  const roster=population(),play=[];
  for(const [i,prior]of roster.entries()){
    if(prior.memory.maintain.length!==3)continue;
    if(prior.memory.maintain.some(t=>t.identity!=='any'||t.strength!=='joint'))continue;
    const grace=prior.memory.maintain.every(t=>t.interval==='bounded');
    assert(grace||prior.memory.maintain.every(t=>t.interval==='continuous'));
    for(const spare of [false,true])for(const link of [false,true]){
      // Two deliberately created regimes. Under continuous duty a spare
      // used now is consumed. Under temporary coverage the spare can be
      // renewed, but a missing budget may reopen as a conditional task.
      const matters=spare!==grace;
      const forward=link!==grace;
      const before=(n,version)=>make(prior,n,link,!spare,'current',version);
      const after=(n,version,r=forward,q=matters)=>make(prior,n,r,false,q?'obligation':'invariant',version);
      const trial={i,grace,spare,link,matters,forward,memory:prior.memory,
        source:[before(4,false),after(5,true)],pre:before(7,true),
        later:after(9,false),inverse:after(9,false,!forward),other:after(9,false,forward,!matters)};
      samples([...trial.source,trial.pre,trial.later,trial.inverse,trial.other]);
      play.push(trial);
    }
  }
  return play;
}
