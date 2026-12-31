// Finite symbolic observation adapter. The acquisition and application
// phases use the same interface. Only the evaluator chooses the next
// public opening. It never supplies a diagnosis, method, label or plan.
import { account } from './consult.mjs';
import { directAccount } from './direct.mjs';
import { compileAtlas } from './catalogue.mjs';
import { buildInvestigation } from './episode-readings.mjs';

const encode=JSON.stringify;
const fields=(x,keys)=>x&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const isVector=x=>Array.isArray(x)&&x.length>0&&x.length<=12&&x.every(t=>t===null||Number.isSafeInteger(t));
const isMenu=x=>Array.isArray(x)&&x.length<=24&&x.every(t=>Number.isSafeInteger(t))&&new Set(x).size===x.length;
const same=(a,b)=>a.length===b.length&&a.every(v=>b.includes(v));
const consistent=(r,x)=>r.length===x.length&&x.every((v,i)=>v==null||v===r[i]);
const stable=({credit,frame,menu})=>encode([credit,frame,menu.slice().sort((a,b)=>a-b)]);

// Bind one-step records to a public opening at the learned precision. If
// duplicates disagree, stop treating that record as a deterministic law.
export function createEpisodeReader(options={}) {
  const library=options.direct?undefined:options.library??compileAtlas();
  const rows=[],index=new Map();
  let pending,current,prior,live,received,stale;
  function boundary(){
    pending=current=prior=live=received=stale=undefined;
  }
  function consider(input){
    if(current||pending||!fields(input,['frame','menu','remaining'])||
       !isVector(input.frame)||!isMenu(input.menu)||!Number.isInteger(input.remaining)||input.remaining<1)
      throw Error('Unpaired or invalid symbolic observation');
    const {frame,menu,remaining}=input;
    if(received&&(encode(received.frame)!==encode(frame)||!same(received.menu,menu)))
      throw Error('Missing episode boundary');
    if(!live)live=rows.filter(t=>consistent(t.opening,frame));
    // At the first encounter a blank may be an unoccupied channel.
    // Once a channel has carried a value, hiding it cannot turn the
    // coarser view into a new, fully identified training context.
    const grounded=frame.some(v=>v!=null)&&rows.every(r=>
      r.opening.length===frame.length&&r.opening.every((v,i)=>v==null||frame[i]!=null));
    const origin=!received&&grounded;
    const known=origin&&index.get(encode(frame));
    const unknown=origin&&menu.find(op=>!known?.tried.has(op));
    if(stale)prior={status:'unanticipated-return',reason:stale};
    else if(origin&&unknown!==undefined&&rows.length<=16&&(known||rows.length<16)){
      prior={status:'new-pair',tree:{action:unknown},retained:live.map(w=>w.id)};
    }else{
      const limit=options.limit??32;
      const q=options.direct?directAccount({limit}):account(library,{limit,withdraw:options.withdraw??[]});
      prior=buildInvestigation(live,menu,remaining,q,options);
    }
    if(!prior.tree)return;
    current={origin,frame:frame.slice(),menu:menu.slice()};
    return {command:prior.tree.action,proof:structuredClone(prior)};
  }
  function commit(command){
    if(!current||pending||!current.menu.includes(command))throw Error('Unavailable action');
    const match=prior.tree?.action===command;
    const visible=match?prior.tree.fields:undefined;
    // Do not borrow the expected interpretation of another choice.
    pending={...current,command,match,visible};
    current=undefined;
    return {command,match,fields:visible?.slice()};
  }
  function receive(result){
    if(!pending||!fields(result,['frame','menu','credit'])||!isVector(result.frame)||
        !isMenu(result.menu)||typeof result.credit!=='boolean')throw Error('Missing or invalid return');
    const before=pending;
    pending=undefined;
    received=structuredClone(result);
    const {command,origin,visible}=before;
    if(origin){
      const k=encode(before.frame);
      let r=index.get(k);
      if(!r&&rows.length<16){
        r={id:rows.length,opening:before.frame,effects:new Map(),tried:new Set()};
        rows.push(r);index.set(k,r);
      }
      if(!r)return {status:'capacity'};
      if(!r.tried.has(command)){
        if(r.tried.size>=24)return {status:'capacity'};
        r.tried.add(command);
        r.effects.set(command,received);
        live=[r];
        return {status:'registered',id:r.id,command};
      }
      const old=r.effects.get(command);
      if(!old||stable(old)!==stable(received)){
        r.effects.delete(command);
        return {status:'conflict',id:r.id,command};
      }
    }
    if(result.credit)return {status:'credit'};
    if(!before.match||!visible?.length)return {status:'no-measurement'};
    if(visible.some(i=>result.frame[i]==null)){
      stale='unknown-field';
      return {status:'unmeasured'};
    }
    const reading=encode(visible.map(i=>result.frame[i]));
    const beforeIds=live.map(w=>w.id);
    const after=live.filter(r=>{
      const forecast=r.effects.get(command);
      if(!forecast||forecast.credit)return false;
      return visible.every(i=>forecast.frame[i]===result.frame[i]);
    });
    if(!after.length){
      stale='unexpected-observation';
      return {status:'contradiction',reading,before:beforeIds};
    }
    live=after;
    const availability=live.every(w=>same(before.menu.filter(a=>w.effects.get(command).menu.includes(a)),result.menu));
    return {status:'measured',reading,availability,before:beforeIds,after:live.map(w=>w.id)};
  }
  return Object.freeze({consider,commit,receive,boundary,proof:()=>structuredClone(prior),
    coverage:()=>({contexts:rows.length,effects:rows.reduce((n,r)=>n+r.effects.size,0)})});
}
