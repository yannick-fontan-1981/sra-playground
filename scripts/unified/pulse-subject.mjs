// The public part of the comparison. No identity, seed or examiner import.
import {createQuantityReader} from '../../src/gsa/knowledge/atlas/quantity-reader.mjs';
import {readQuantities,featuresAt} from '../../src/gsa/knowledge/atlas/quantity-links.mjs';
import {permits} from '../../src/gsa/knowledge/atlas/condition-induction.mjs';

export const arms=Object.freeze({
  cold:{cold:true},transfer:{},mixed:{shuffle:true},direct:{direct:true},
  fixed:{frozen:true},noAcquisition:{noLocal:true},rankOnly:{noProtection:true},
  boundOnly:{ignoreFree:true},noChallenge:{noChallenge:true},single:{single:true},
  lowCold:{tight:true,cold:true},lowTransfer:{tight:true},
  gap:{simple:true},gapCondition:{simple:true,check:true},random:{sample:true},
  observe:{simple:true,observe:true},relay:{simple:true,relay:true}
});

export const revisions=Object.freeze({
  paired:{perLaw:true},
  partial:{perLaw:true,split:true},
  localException:{perLaw:true,split:true,remember:true},
  probe:{reopen:true},
  contextual:{perLaw:true,split:true,remember:true,reopen:true},
  contextualDirect:{perLaw:true,split:true,remember:true,reopen:true,direct:true},
  partialProbe:{perLaw:true,split:true,reopen:true},
  coldProbe:{cold:true,reopen:true},
  narrow:{tight:true,perLaw:true,split:true,remember:true,reopen:true}
});

const context=revisions.contextual;
export const contrasts=Object.freeze({
  context,
  rebind:{...context,rebind:true},
  opposite:{...context,opposite:true},
  rival:{...context,opposite:true,rebind:true},
  rivalDirect:{...context,opposite:true,rebind:true,direct:true},
  rivalLow:{...context,opposite:true,rebind:true,tight:true}
});

const joint={...contrasts.rival,joint:true};
export const witnesses=Object.freeze({
  context,
  rival:contrasts.rival,
  common:joint,
  commonDirect:{...joint,direct:true},
  commonWithoutRebinding:{...joint,rebind:false},
  commonLow:{...joint,tight:true},
  commonCold:{...joint,cold:true}
});

function shuffled(memory){
  if(!memory)return;
  const map={compact:'elongated',elongated:'compact',own:'elsewhere',nearest:'own',elsewhere:'nearest'};
  return {...memory,feature:map[memory.feature]};
}

// The simple actor and the random control pay for the same sensor. The
// random control draws from detected contact sites plus the wait operation.
function simpleActor(condition){
  let previous;
  const attempts=new Map();
  function look({frame,menu,remaining},sample=false){
    if(!remaining||!menu.includes(6))return {reason:'no-contact'};
    const scene=readQuantities(frame,previous);
    if(scene.lack)return {reason:scene.lack};
    previous=scene;
    const {points,reading,goals}=scene,{values,loose}=reading;
    const key=[values,loose].join('/');
    const tried=attempts.get(key)??new Set();
    const choices=points.map((p,i)=>({d:6,p:p.slice()}));
    if(sample)return {choices:menu.includes(5)?choices.concat({d:5}):choices};
    const goal=goals[0],reference=goal.sample;
    const rank=values.map((_,i)=>i).sort((i,j)=>values[i]-values[j]);
    const deficits=values.map((x,i)=>reference[goal.kind==='inventory'?rank.indexOf(i):i]-x);
    const possibilities=deficits.flatMap((gap,i)=>!gap||tried.has(i)||
      permits(condition,featuresAt(scene,reading,i))===false?[]:[i]);
    possibilities.sort((i,j)=>Math.abs(deficits[j])-Math.abs(deficits[i]));
    const [i]=possibilities;
    const proof={rule:condition?'condition-then-gap':'gap',values,goals,deficits,possibilities};
    if(i==null)return {reason:'no-difference',proof};
    const expected=values.slice();
    expected[i]+=Math.sign(deficits[i]);
    tried.add(i);attempts.set(key,tried);
    return {command:choices[i],proof:{...proof,expected}};
  }
  return look;
}

export function subject(name,memory){
  const config=name==='induce'?{study:true}:arms[name]??revisions[name]??contrasts[name]??witnesses[name];
  if(!config)throw Error('Unknown control');
  const prior=config.cold?undefined:config.shuffle?shuffled(memory):memory;
  const observer=config.observe||config.relay||!config.simple&&!config.sample;
  const learner=observer?createQuantityReader(prior,config):null;
  const baseline=(config.simple||config.sample)?simpleActor(config.check?prior:undefined):null;
  let latest,clock;
  function measured(field,fn){
    const t=performance.now();
    try{return fn()}finally{clock[field]+=performance.now()-t}
  }
  function consider(input){
    clock={choose:0,commit:0,receive:0,simple:0};
    return measured('choose',()=>{
      const alternative=baseline&&measured('simple',()=>baseline(input,config.sample));
      const offer=learner?.consider(input);
      latest=learner?.journal.at(-1);
      const authorized=!baseline||config.relay&&!alternative?.command;
      const command=authorized?offer?.command:alternative?.command;
      return {command,draw:alternative?.choices,offered:offer?.command,
        authority:authorized?'learner':config.sample?'sample':'simple',
        alternative,reason:command?undefined:authorized?latest?.reason:alternative?.reason};
    });
  }
  const commit=input=>measured('commit',()=>latest?.proof?learner.commit(input):undefined);
  const receive=input=>measured('receive',()=>latest?.proof?learner.receive(input):undefined);
  function evidence(){
    if(!latest)return;
    const {proof,issued,reason,chosen,branches,calls,total}=latest;
    return {proof,issued,reason,chosen,branches,calls,total};
  }
  function cost(){
    const {perception=0,search=0}=latest?.time??{};
    const {choose,commit,receive,simple}=clock;
    // The simple actor includes its own scan in its time. Report that
    // complete subtotal rather than attributing it to the main actor.
    return {choose,commit,receive,simple,perception,search,total:choose+commit+receive,
      residual:Math.max(0,choose+commit+receive-simple-perception-search),
      branches:latest?.branches??0,used:latest?.total,calls:latest?.calls};
  }
  return {consider,commit,receive,evidence,cost,samples:()=>learner?.samples()??[]};
}
