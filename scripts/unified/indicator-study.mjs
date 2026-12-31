// Examiner for authorized synthetic experiments. This file owns the
// world and episode boundary. The learner gets only the public channel.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {machine,development} from './indicator-world.mjs';
import {PublicLearner} from '../../src/gsa/factors/public-learner.mjs';
import {createIndicatorReader} from '../../src/gsa/knowledge/atlas/indicator-reader.mjs';
import {learnIndicator,relation} from '../../src/gsa/knowledge/atlas/indicator-memory.mjs';

export const fingerprint=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const pure=x=>JSON.parse(JSON.stringify(x));
const now=()=>performance.now();

export function play(m,options={},record=false){
  let note,clock;
  const learner=new PublicLearner(createIndicatorReader({...options,trace(t){note=t},
    charge(k,t){clock[k]+=t}}));
  const game=machine(m),log=[],commands=[],samples=[],charges=[],timings=[];
  let view=game.show(),changes=0,retracted=0,first,lack,observation;
  function time(f){
    const start=now();
    try{return f()}finally{clock.total+=now()-start}
  }
  while(view.remaining>0){
    note=undefined;
    clock={total:0,sensors:0,search:0,projection:0,revision:0};
    timings.push(clock);
    const offer=time(()=>learner.consider(view));
    if(!first)first=note;
    const index=commands.length;
    const action=offer?.command??(offer?{host:offer.host}:undefined);
    const scheduled=offer?.command?time(()=>learner.commit(action,{selected:true})):undefined;
    const before=record?pure({index,observed:fingerprint(view),offer:note,action,scheduled}):undefined;
    if(!offer){
      learner.stop();lack=note.lack;charges.push(note.cost);
      if(record)log.push({before});
      break;
    }
    commands.push(action);
    const next=game.send(action);
    if(action.host){
      time(()=>learner.restore(action.host,{selected:true}));
      charges.push(note.cost);
      if(record)log.push({before,after:{host:action.host,observed:fingerprint(next)}});
    }else{
      const response=time(()=>learner.receive(next));
      if(response.change){
        changes++;
        observation??={step:index+1,contact:offer.proof.at,...response.change};
      }
      retracted+=Number(!!response.retracted);
      if(response.sample)samples.push(response.sample);
      if(response.lack)lack=response.lack;
      charges.push(response.cost);
      if(record)log.push({before,after:{observed:fingerprint(next),response:pure(response)}});
    }
    view=next;
    if(lack)break;
  }
  const peak=Math.max(...charges.map(t=>t.branches)),last=charges.at(-1);
  assert(peak<=32);
  const spent={};
  for(const {spent:bill,left}of charges)for(const k of Object.keys(bill)){
    spent[k]=(spent[k]??0)+bill[k];
    assert.equal(spent[k]+left[k],charges[0].spent[k]+charges[0].left[k],k);
  }
  assert.equal(learner.counts.committed,learner.counts.observed);
  assert(commands.length<=m.budget);
  if(record){
    const replay=machine(m);
    let publicView=replay.show();
    for(const {before,after}of log){
      assert.equal(before.observed,fingerprint(publicView));
      if(!after)break;
      publicView=replay.send(before.action);
      assert.equal(after.observed,fingerprint(publicView));
    }
  }
  return {credit:view.credit,commands,samples,peak,cuts:charges.reduce((s,t)=>s+t.cuts,0),
    spent,changes,retracted,observation,remaining:last.left,law:first.binding?.law,
    decision:first.plan?.alternatives?.[0],lack:lack??(!view.credit?'allowance':undefined),
    calls:[...new Set(charges.flatMap(t=>t.calls.map(c=>c.term)))],timings,...record&&{log}};
}

export function calibrate(sources,options={},record=false){
  // Each of the two input populations supplies separate unlabeled
  // attempts. Keep only the earliest tested completion per episode.
  const runs=sources.map(t=>t.map(m=>play(m,{direct:options.direct,onlyFirst:true},record)));
  const examples=runs.map(t=>t.flatMap(v=>v.samples.slice(0,1)));
  return {runs,fit:learnIndicator(examples[0],examples[1],options)};
}

export function variants(memory){
  return {
    cold:{},passive:{memory,passive:true},use:{memory},direct:{memory,direct:true},
    reverse:{memory:relation(-memory.direction)},rise:{memory:relation(1)},
    fall:{memory:relation(-1)},cancel:{alwaysReturn:true},
    pooled:{memory,total:true},absolute:{memory,absolute:true},noReturn:{memory,noReturn:true},
    fastest:{memory,noProtection:true},nearest:{memory,nearest:true}
  };
}
export const pair=m=>[0,1].map(cause=>({...m,cause}));

export function illustrate(){
  const result=[];
  for(const polarity of [1,-1]){
    const bases=development().map(t=>({...t,polarity}));
    for(const [i,x]of bases.entries()){
      const sources=bases.filter(t=>t!==x).map(pair);
      const {fit}=calibrate(sources);
      assert(fit.memory);
      const results=Object.fromEntries(Object.entries(variants(fit.memory)).map(([arm,options])=>{
        const wins=pair({...x,budget:x.places?5:9}).map(t=>play(t,options,true));
        return [arm,wins.map(t=>Number(t.credit)).join('')];
      }));
      result.push({i,polarity,learned:fit.memory.direction,...results});
    }
  }
  return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.table(illustrate());
