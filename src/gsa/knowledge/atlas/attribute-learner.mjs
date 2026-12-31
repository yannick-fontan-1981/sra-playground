// One-level U617 consumer. Goals, scopes and bindings are local. No
// reference solution, episode key or native truth is available here.
import {account} from './consult.mjs';
import {compileAtlas} from './catalogue.mjs';
import {directAccount} from './direct.mjs';
import {readAttributes,sameBinding} from './attribute-reading.mjs';
import {interpretations,projectAttribute} from './attribute-possibilities.mjs';

let catalogue;
export function attributeLearner(options={}){
  const {direct=false,withdraw=[],assistance,compute=1}=options;
  if(!direct)catalogue??=compileAtlas();
  let left,reading,history,prior,pending,tick,held,closed;
  const journal=[];
  function boundary(change){
    if(!change?.host||!left)left={checks:12288,expansions:6000*compute,transitions:30000*compute,walks:8};
    tick=0;
    reading=history=prior=pending=held=closed=undefined;
  }
  boundary();
  function measured(k,fn){
    const nested=tick.consultation,now=performance.now(),v=fn();
    tick[k]+=Math.max(0,performance.now()-now-(tick.consultation-nested));
    return v;
  }
  const meter=()=>({sensors:0,search:0,consultation:0,total:0});
  function tally(){
    tick.branches=prior.cost.branches+Math.max(tick.proof?.hypotheses.length??0,history?.length??0);
    if(tick.branches>32)throw Error('Exceeded branch cap');
    tick.left={...left};
    tick.calls=prior.records.map(({term,used,status})=>({term,used,status}));
  }
  function invoke(fn){
    const t=performance.now();
    try{return fn()}
    finally{tally();tick.total+=performance.now()-t}
  }
  function perceive(frame){
    return measured('sensors',()=>readAttributes(frame,prior,left,assistance,options.forget?undefined:reading,options));
  }
  function admit(r,known){
    let live=known??interpretations(r,options);
    // Tiny matching examples are a prior about a common relation, never
    // an assertion that a geometrically reachable outcome awards credit.
    const condition=assistance?.goal??(!options.ignorePurpose&&r.illustration);
    if(condition)live=live.filter(t=>t.target===condition);
    if(assistance?.law)live=live.filter(t=>t.scope===assistance.law&&
      t.relation.every(([x,y])=>assistance.successors.some(([u,v])=>x===u&&y===v)));
    return live;
  }
  function consider({frame,menu,remaining}){
    tick=meter();
    journal.push(tick);
    const active=direct?directAccount({limit:20}):account(catalogue,{limit:20,withdraw});
    prior={...active,ask:(...args)=>measured('consultation',()=>active.ask(...args))};
    return invoke(()=>{
      if(!menu.includes(6))return stop('no-direct-contact');
      if(closed)return stop(closed);
      reading=held??perceive(frame);
      held=undefined;
      if(reading.lack)return stop(reading.lack);
      history=admit(reading,options.forget?undefined:history);
      if(!history.length)return stop('incompatible-interpretations');
      const proposal=measured('search',()=>projectAttribute(reading,history,prior,left,remaining,options));
      const proof={at:journal.length,origin:'state-of-bound-objects',positions:reading.pivots,
        state:reading.contents,targets:reading.targets,residual:reading.residual,
        relation:reading.illustration,examples:reading.examples,hypotheses:history,
        repairs:reading.repairs,inferred:reading.inferred,
        question:'scope-and-remaining-possibility',proposal,remaining,left:{...left}};
      tick.proof=proof;
      if(proposal.lack)return stop(proposal.lack);
      const command={d:6,p:reading.pivots[proposal.index].at};
      return {command,terminal:proposal.candidates[proposal.index].wins===history.length,proof};
    });
  }
  function stop(reason){
    tick.reason=reason;
  }
  function commit({command}){
    return invoke(()=>{
      const j=reading?.pivots?.findIndex(t=>command.d===6&&
        t.at[0]===command.p[0]&&t.at[1]===command.p[1])??-1;
      if(!history||j<0||!tick.proof)return {status:'unmeasured'};
      const actions=tick.proof.proposal.candidates?.[j]?.branches;
      if(!actions||actions.length!==history.length)return {status:'unmeasured'};
      pending={index:j,actions};
      return {index:j,alternatives:actions.map(t=>({values:t.next,credit:t.credit})),
        unknown:'no-visible-effect'};
    });
  }
  function receive({frame,credit}){
    return invoke(()=>{
      if(credit)return {status:'credit'};
      const observed=perceive(frame),current=pending;
      pending=undefined;
      held=observed;
      if(!current||observed.lack||!sameBinding(reading,observed)){
        history=undefined;
        return {status:'unmeasured',lack:observed.lack};
      }
      const old=history;
      const measuredState=[...observed.contents,0];
      const checked=prior.ask('binding.compatible',{
        'binding.signs':measuredState,'binding.unknown':-1,
        'binding.roles':current.actions.map(({next,credit})=>[...next,Number(credit)])
      },'test-selected-occurrence-and-effect-extent');
      const matches=checked.value;
      if(!matches){
        closed=checked.status==='budget'?'consultation-limit':'missing-contrast';
        return {status:closed};
      }
      // The absent effect is still a possible explanation. We decline to
      // assign a global law to a button from a single silent gesture.
      if(!matches.length){
        closed=observed.contents.every((v,i)=>v===reading.contents[i])?
          'unexplained-silence':'projection-contradicted';
        return {status:closed,values:observed.contents,prior:old.length};
      }
      const kept=matches.map(j=>old[j]);
      if(!options.fixed)history=admit(observed,kept);
      const effects=[...new Set(kept.map(t=>t.scope))];
      const purposes=[...new Set(history.map(t=>t.target))];
      return {status:'compared',values:observed.contents,prior:old.length,accepted:matches,
        left:history.length,effects,purposes,illustration:observed.illustration};
    });
  }
  return {consider,commit,receive,boundary,report:()=>structuredClone(journal)};
}
