// Offline, independently executable experiments using ordinary GSA
// primitives. No response table from the catalogue is available here.
import {remembered,retentionKeys} from '../field-laws.mjs';
import {quota,fluents,transition,permits} from '../completion.mjs';
import {stagedOrder} from '../collective-goals.mjs';
import {reversedPart} from '../restoration.mjs';

// A provisional reservation lasts until the following tick. Confirmation
// must precede expiry. Confirmation of a previous reservation extends the
// hold by one tick. The second client always acts at the same final tick.
export function reservation(late,early,{hold=2,extension=1}={}){
  const log=[],objects=[{i:0},{i:1}];
  let s={objects,claims:[]};
  const active=()=>s.claims.some(([id])=>id===0);
  function tick(name,id,span=hold){
    s={objects,claims:remembered(s,objects,{unit:'site',span},t=>t.i===id)};
    log.push({name,identity:retentionKeys(s),claims:s.claims});
  }
  tick('opening',early?0:null);
  if(!late)tick('pause');
  const renewal=active()&&s.claims[0][1]!==1;
  tick('prepare',!early||renewal?0:null,hold+(renewal?extension:0));
  if(late)tick('pause');
  tick('recipient',1);
  return {value:+active(),duration:log.length,log};
}

// A first support provides the credential. If the request is restricted,
// both supports have to survive the preparation in either order.
export function jointRequest(provided,restricted,{available=true,disturb=false}={}){
  if(!available)return {access:false};
  const opening=restricted?[[0],[2]]:[[2]],needed=restricted?[[1],[3]]:[[3]];
  const first=provided?[1,0,2,3]:[0,1,2,3],second=disturb?[1,0,3,2]:[0,1,3,2];
  const commands=[{source:'first',when:0,next:0,p:first},{source:'second',when:0,next:0,p:second}];
  const order=stagedOrder(opening,needed,commands,commands);
  const reverse=stagedOrder(opening,needed,commands.slice().reverse(),commands);
  return {value:Number(!!order),swapped:Number(!!reverse),opening,needed,
    comparisons:order?.comparisons??[]};
}

// A role changes hands either atomically or across an empty interval.
// The right to cross can require continuous occupation or a remembered
// activation. Detect a gap at the first step, before the final handover.
export function handover(simultaneous,maintain,{memory=false}={}){
  const laws=new Map(),pool=fluents();
  quota(pool,laws,['a','b'],'cross',{mode:maintain&&!memory?'present':'event',op:'some'});
  let state={at:'outside',flags:0n};
  const log=[];
  const occupied=()=>{
    const ok=permits(state.flags,laws.get('cross'));
    log.push({occupants:pool.list(state.flags),right:ok});
  };
  function advance(edge){
    state=transition(state,edge,laws).state;
    occupied();
  }
  advance({to:'a'});
  advance({to:'between',take:simultaneous?['b']:[]});
  advance({to:'b'});
  const atEnd=!!transition(state,{to:'cross'},laws);
  return {value:Number(atEnd&&log.every(t=>t.right)),atEnd,log,duration:log.length};
}

// Two independent coordinates changed in one action. Inverting the
// temporary setting may affect only it. Undo restores the entire snapshot.
export function repair(undo,useful,{accessible=true,dependent=false}={}){
  if(!accessible)return {access:false};
  const opening=[0,0],applied=[1,Number(useful)];
  const restored=undo||dependent?opening.slice():[opening[0],applied[1]];
  const difference=(a,b)=>({w:2,h:1,changes:new Map(a.flatMap((v,i)=>v===b[i]?[]:[[i,[v,b[i]]]]))});
  const reversed=reversedPart(difference(opening,applied),difference(applied,restored));
  const ready=restored[0]===opening[0],retained=restored[1]===applied[1];
  return {value:Number(ready&&retained),opening,applied,restored,reversed};
}
