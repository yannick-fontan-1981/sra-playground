// An unchanged intermediate cell may carry an influence. Reapplying a
// selected operation can require a new selection even at the same target.
import {extend,influences,different,success} from './interventions.mjs';
import {distinct,sameEncoding} from './collections.mjs';

export function scopeMasks(spec,state,index,cut=[]){
  const {neighbors,needs}=spec;
  const blocked=new Set(cut);
  if(blocked.has(index))return {};
  const base=blocked.size?neighbors.map(g=>g.filter(j=>!blocked.has(j))):neighbors;
  const ops=influences(base,state.values,needs,index).predictions;
  const same=i=>state.values[i]===state.values[index];
  const recipient=i=>needs[i]===needs[index];
  // A medium of another role may be traversable even when its own
  // property is different. A rival propagation stops at any such medium.
  const pass=extend(index,base,i=>!recipient(i)||same(i),i=>recipient(i)&&same(i));
  const chain=extend(index,base,i=>same(i)||needs[i]==null,recipient);
  return {...ops,pass,chain};
}
export function confirmScope(log,spec,state,step,now,ref){
  if(!step||step.variable==null||state.active==null||state.values.length!==now?.values?.length||
      now.values.some(x=>x==null)||log.refs?.has(ref))return;
  const masks=scopeMasks(spec,state,step.variable),changed=different(state.values,now.values);
  const old=log.laws??Object.keys(masks);
  const kept=old.filter(key=>{
    const mask=masks[key];
    const expected=state.values.map((v,i)=>mask.includes(i)?state.active:v);
    return sameEncoding(expected,now.values);
  });
  (log.refs??=new Set()).add(ref);
  log.laws=kept;
  return {changed,old,kept};
}

// A complete use sequence begins only at a witnessed selection. An
// interrupted sequence can neither confirm nor refute the length.
export function observeDuration(log,state,step,now,ref){
  if(!step||!now||log.samples?.has(ref))return;
  (log.samples??=new Set()).add(ref);
  if(step.select!=null){
    log.run=now.active===step.select?{setting:step.select,uses:0}:undefined;
    return;
  }
  const run=log.run;
  if(!run||run.setting!==state.active||state.active!==step.value||step.variable==null||
    state.values[step.variable]===now.values[step.variable]){
    log.run=undefined;return;
  }
  run.uses++;
  if(now.active===state.active){
    log.longest=Math.max(log.longest??0,run.uses);
    if(log.period&&run.uses>=log.period.limit)log.contradicted=true;
    return {survived:run.uses};
  }
  log.run=undefined;
  if(now.active==null)return;
  if(log.longest>=run.uses||log.period&&(log.period.limit!==run.uses||log.period.fallback!==now.active))
    log.contradicted=true;
  if(!log.period)log.period={limit:run.uses,fallback:now.active,seen:0};
  if(!log.contradicted)log.period.seen++;
  return {expired:run.uses,changedTo:now.active,contradicted:!!log.contradicted};
}
export function applySetting(state,period,step){
  if(step.select!=null)return {...state,active:step.select,uses:0};
  if(step.variable==null||state.active!==step.value||!step.mask?.includes(step.variable))return;
  const values=state.values.slice();
  for(const i of step.mask)values[i]=state.active;
  if(sameEncoding(values,state.values))return;
  const used=(state.uses??0)+1,release=period&&used>=period.limit;
  return {values,active:release?period.fallback:state.active,uses:release||!period?0:used};
}
export function retime(state,path,period){
  let q=state;const actions=[];
  for(const t of path){
    if(t.select!=null)continue;
    if(q.active!==t.value){
      actions.push({select:t.value});
      q=applySetting(q,period,actions.at(-1));
    }
    q=applySetting(q,period,t);
    if(!q)return;
    actions.push(t);
  }
  return {actions,final:q};
}
function next(spec,q,law,i,x,period){
  const mask=scopeMasks(spec,q,i)[law];
  if(!mask||q.values[i]===x)return;
  const step={variable:i,value:x,mask};
  return retime(q,[step],period);
}
const code=q=>JSON.stringify([q.active,q.uses??0,q.values]);

// Cost is the number of physical inputs, including selections and
// restoration. A temporary change is legal only along a complete path.
export function crossingPlan(spec,state,law,{period,limit=1536,horizon=Infinity,temporary=true}={}){
  const {needs,alphabet}=spec;
  const required=distinct(needs.filter(v=>v!=null));
  if(state.values.length!==needs.length||needs.some((x,i)=>x!=null&&state.values[i]!==x&&!alphabet.includes(x)))return;
  const open=new Map([[0,[{state,path:[]}]]]);
  const best=new Map([[code(state),0]]);
  let explored=0;
  for(let cost=0;open.size&&cost<=horizon;cost++){
    const front=open.get(cost)??[];
    open.delete(cost);
    for(const {state:q,path}of front){
      if(best.get(code(q))!==cost)continue;
      if(success(needs,q.values)){
        const borrowed=path.filter(t=>t.mask?.some(i=>needs[i]!=null&&needs[i]!==t.value));
        return {law,path,final:q,borrowed,explored,cut:false};
      }
      if(++explored>limit)return {cut:true,explored:explored-1};
      if(cost===horizon)continue;
      const targets=temporary?distinct(required.concat(q.values)).filter(v=>alphabet.includes(v)):required;
      for(let i=0;i<needs.length;i++)for(const v of targets){
        if(!alphabet.includes(v)||!temporary&&v!==needs[i])continue;
        const r=next(spec,q,law,i,v,period);
        if(!r||!temporary&&r.final.values.some((x,j)=>x!==needs[j]&&q.values[j]===needs[j]))continue;
        const price=cost+r.actions.length;
        if(price>horizon)continue;
        const key=code(r.final);
        if((best.get(key)??Infinity)<=price)continue;
        best.set(key,price);
        if(!open.has(price))open.set(price,[]);
        open.get(price).push({state:r.final,path:path.concat(r.actions)});
      }
    }
  }
  return {cut:false,explored};
}

export function reconsiderRoute(spec,state,log,prior,options={}){
  const period=!log.contradicted&&log.period?.seen>=2?log.period:undefined;
  const uses=period&&log.run?.setting===state.active?log.run.uses:0;
  const begin={...state,uses};
  let current=prior;
  const first=q=>({active:q.active,values:q.values});
  const horizon=options.horizon??Infinity;
  const issue=(plan,steps,detail)=>{
    if(!steps.length||steps.length>horizon)return;
    const next=applySetting(begin,period,steps[0]);
    if(!next)return;
    const root=steps[0];
    return {...plan,path:steps,next:first(next),done:success(spec.needs,next.values),
      op:root.variable==null?undefined:influences(spec.neighbors,state.values,spec.needs,root.variable),
      forecast:{duration:period?.limit??null,uses,...detail}};
  };
  if(period&&current){
    const r=retime(begin,current.path,period);
    current=r&&r.actions.length&&success(spec.needs,r.final.values)?
      issue(current,r.actions,{rearmed:true,previous:current.path.length}):undefined;
  }
  const choices=log.laws;
  if(!choices?.length||choices.length>1||options.noBridge||options.noSpread)return current;
  const [law]=choices;
  if(law==='direct'||law==='equivalent'||current&&current.form!==law)return current;
  if(spec.needs.length*spec.alphabet.length>220)return current;
  // A confirmed nonlocal domain permits temporary operations while a
  // shorter cost still has to be demonstrated at the full horizon.
  const cap=Math.min(horizon,(current?.path.length??Infinity)-1);
  if(cap<1)return current;
  const result=crossingPlan(spec,begin,law,{period,horizon:cap,limit:options.costLimit??800});
  if(!result?.path?.length)return current;
  const {path,explored,borrowed}=result;
  return issue({form:law,forms:choices,borrowed},path,{explored,previous:current?.path.length??null,
    repairs:borrowed.length,rearmed:!!period});
}
