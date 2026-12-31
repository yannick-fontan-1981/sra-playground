import {contains} from '../../factors/scene.mjs';
import {compileAtlas} from './catalogue.mjs';
import {account} from './consult.mjs';
import {initialEffort} from './projects.mjs';
import {readQuantities,featuresAt,distanceTo} from './quantity-links.mjs';
import {quantitativeHypotheses,key,view} from './quantity-effects.mjs';
import {projectQuantities,quantityWindow,reopenQuantities} from './quantity-projection.mjs';
import {adoptCondition,discriminate,inferCondition,permits,reclassify} from './condition-induction.mjs';

import {reverseOpportunity} from './opposed-condition.mjs';
import {scopeCondition} from './condition-scope.mjs';

let atlas;
const meter=()=>({total:0,perception:0,search:0});
const readCommand=(s,act)=>act<0?{d:5}:{d:6,p:s.points[act].slice()};
const initial=()=>({trials:0,search:0,edges:0,branches:0,tests:0});
const ids=models=>models.map(m=>m.id);
const stateAt=s=>key(s.reading);

// A learner is disposable. Between worlds only a validated condition can
// be proposed. Its binding and all the laws of response are inferred again.
export function createQuantityReader(memory,options={}){
  const prior=adoptCondition(memory),study=!!options.study;
  if(!options.direct)atlas??=compileAtlas();
  let current,scene,used,history,closed,models,goals,records,confirmed,seen,local,carried;
  let q,proposal,prepared,pending;
  const journal=[];
  function boundary(change){
    if(!change?.host||!used)used=initial();
    current=scene=closed=models=goals=proposal=prepared=pending=local=q=undefined;
    carried=prior;
    history=[];
    records=[];
    confirmed=[];
    seen=new Map();
  }
  boundary();
  const measure=(k,fn)=>{
    const t=performance.now();
    try{return fn()}
    finally{current.time[k]+=performance.now()-t}
  };
  function accountFor(){
    current.branches=current.width+(q?.cost.branches??0);
    if(current.branches>32)throw Error('Decision branch limit');
    current.calls=q?.records.map(({term,used,status})=>({term,used,status}))??[];
    used.branches+=current.branches-(current.booked??0);
    current.booked=current.branches;
    current.total={...used};
  }
  const run=fn=>measure('total',()=>{
    try{return fn()}
    finally{accountFor()}
  });
  const perceive=frame=>measure('perception',()=>readQuantities(frame,scene));
  const stop=reason=>{current.reason=reason};
  const from=s=>s===carried&&carried?'transferred':s?'local':'unconditional-prior';
  const link=()=>carried??local;
  const limits=()=>{
    const start=initialEffort();
    return {search:Math.max(0,Math.min(options.tight?750:6000,(options.tight?7500:start.search)-used.search)),
      edges:Math.max(0,Math.min(options.tight?3750:30000,(options.tight?37500:start.edges)-used.edges))};
  };
  function consider({frame,menu,remaining}){
    if(pending)throw Error('Return expected');
    prepared=proposal=undefined;
    current={at:journal.length+1,remaining,time:meter(),width:0};
    journal.push(current);
    q=undefined;
    return run(()=>{
      if(closed)return stop(closed);
      if(!Number.isSafeInteger(remaining)||remaining<1||used.trials>=32)return stop('action-budget');
      if(!menu.includes(6))return stop('no-contact');
      if(!scene)scene=perceive(frame);
      if(scene.lack)return stop(scene.lack);
      goals??=scene.goals;
      models??=quantitativeHypotheses(scene).map((law,id)=>({law,id,queue:-1}));
      if(!models.length)return stop('no-compatible-effect');
      if(!goals.length)return stop('unsupported-purpose');
      const acts=scene.points.map((_,i)=>i);
      if(menu.includes(5))acts.push(-1);
      current.width=models.length;
      q=options.direct?undefined:account(atlas,{limit:32-current.width,withdraw:options.withdraw??[]});
      const relation=link(),avoid=seen.get(stateAt(scene))??[];
      const partial={scene,goals,models,acts,remaining,relation,limits:limits(),options,avoid,study};
      proposal=measure('search',()=>{
        let plan=projectQuantities(partial,q);
        if(options.opposite)plan=reverseOpportunity(partial,plan);
        return options.reopen?reopenQuantities(partial,plan,q):plan;
      });
      if(relation&&proposal.act!=null&&!proposal.relaxation?.tests)
        proposal.window=measure('search',()=>quantityWindow(partial,proposal));
      used.search+=proposal.used.search;
      used.edges+=proposal.used.edges;
      const {links,capacity,start,reading,points,looseParts}=scene;
      current.proof={facts:{links,capacity,start,reading,points,looseParts},goals,relation,
        source:from(relation),models,avoid:[...avoid],binding:confirmed.slice(),
        need:goals.map(g=>distanceTo(g,reading.values)),
        question:study?'distinguish-change-from-background':'which-first-act-preserves-access',
        projection:proposal};
      prepared=true;
      if(proposal.lack)return stop(proposal.lack);
      current.chosen=readCommand(scene,proposal.act);
      return {command:structuredClone(current.chosen),proof:structuredClone(current.proof)};
    });
  }
  function commit({command}){
    if(!prepared||pending)throw Error('No open observation');
    return run(()=>{
      prepared=false;
      const op=command.d===5?-1:command.d===6&&command.p?
        scene.boxes.findIndex(b=>contains(b,command.p)):-1;
      const act=op<0&&command.d!==5?null:op;
      const actual=proposal.choices?.find(t=>t.act===act);
      used.trials++;
      pending={act,actual};
      if(!actual)return {status:'unmeasured'};
      current.issued={act,own:act===proposal.act,branches:actual.branches};
      return structuredClone(current.issued);
    });
  }

  function update({frame,credit}){
    const {act,actual}=pending;
    pending=undefined;
    if(credit){
      closed='credit';
      return {status:'credit',measured:false};
    }
    const next=perceive(frame);
    if(!actual||next.lack){
      closed=next.lack??'outside-projection';
      return {status:'unmeasured',reason:closed};
    }
    const reading=view(next.reading);
    const verdict=discriminate(actual.branches,reading,q);
    if(!verdict){
      closed='unavailable-contrasts';
      return {status:closed};
    }
    const outcomes={},before=ids(models),predicted=[];
    for(const [i,b]of actual.branches.entries()){
      outcomes[b.model]=verdict[i];
      if(b.expected.every((x,j)=>x===reading[j]))predicted.push(b.model);
    }
    models=models.flatMap((m,i)=>{
      if(verdict[i]==='refuted')return [];
      return [{...m,queue:verdict[i]==='pass'?actual.branches[i].queue:-1}];
    });
    const after=ids(models),state=stateAt(scene),still=stateAt(next)===state;
    if(!models.length)closed='disproved-representation';
    if(act>=0){
      history.push({at:current.at,inputs:featuresAt(scene,scene.reading,act,options.ignoreFree),outcomes});
    }
    // At most one record per command. A late refutation can reclassify a
    // previous silence without rewriting any of its stored predictions.
    const earlier=records;
    records=reclassify(history,after);
    const revised=records.filter((r,j)=>earlier[j]&&r.label!==earlier[j].label).map(r=>r.at);
    const refuted=carried&&records.find(r=>r.label!=null&&
      permits(carried,r.inputs)!==Boolean(r.label));
    const partial=options.perLaw&&carried&&scopeCondition(history,after,carried,q,options);
    if(partial?.versions){
      models=models.map((m,i)=>({...m,scope:partial.versions[i]}));
      used.tests+=partial.comparisons;
    }else if(refuted&&!options.frozen)carried=undefined;
    const fit=options.noLocal||study?undefined:inferCondition(records,q);
    local=fit?.relation;
    const replaced=!!(options.rebind&&partial?.versions?.length&&local&&
      partial.versions.every(v=>!v.needs&&!v.enough));
    if(replaced){
      carried=undefined;
      models=models.map(({scope,...m})=>m);
    }
    confirmed=records.flatMap(t=>t.label==null?[]:[{at:t.at,enabled:t.label}]);
    used.tests+=actual.branches.length*2+(fit?.candidates?10*records.length:0);
    if(used.tests>initialEffort().tests)closed='comparison-budget';
    const pendingPulse=models.some(m=>m.queue>=0);
    if(study||still&&!pendingPulse){
      const previous=seen.get(state)??[];
      if(!previous.includes(act))seen.set(state,[...previous,act]);
    }
    const priorGoals=goals;
    if(!study)goals=goals.filter(g=>distanceTo(g,next.reading.values)>0);
    if(!goals.length)closed='purpose-disproved';
    const review={status:closed??'measured',before,after,predicted,reading,
      outcomes,retired:before.filter(h=>!after.includes(h)),unchanged:still,
      records:confirmed,revised,disagreesAt:refuted?.at,
      condition:link(),source:from(link()),fit,
      ...(partial&&{byLaw:partial}),...(replaced&&{replaced:true}),
      goalLoss:priorGoals.length-goals.length};
    scene=next;
    return review;
  }
  function receive(event){
    if(!pending)throw Error('No committed command');
    return run(()=>{
      current.review=update(event);
      return structuredClone(current.review);
    });
  }
  function samples(){return structuredClone(records)}
  return {consider,commit,receive,boundary,samples,journal};
}
