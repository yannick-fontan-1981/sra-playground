// A printed pair suggests a local rewrite, a lone input a sink,
// a choice among locations a transport. All remain predictions until
// the board, not just the local selector, has changed as expected.
import {sorted as order,sameEncoding as same} from './collections.mjs';
import {batch} from './material-flow.mjs';
import {assessDetour} from './scope-study.mjs';

export {order};
export function stateOf(scene){
  return {places:scene.controls.map(c=>c.home),bags:scene.stock.map(t=>order(t.items))};
}
export function rulesOf(scene){
  const {symbols,zones}=scene.memory;
  const sites=zones.map(z=>z.ink);
  const outputs=[];
  for(const t of symbols){
    const sign=t.row;
    if(!t.arity){
      for(const at of sites)for(const dest of sites)if(at!==dest)
        outputs.push({sign,at,dest,kind:'carry'});
    }else for(const r of t.records){
      const at=r.ink,keys=r.neighbors.map(n=>n.ink);
      if(keys.length===1)outputs.push({sign,at,item:keys[0],kind:'use'});
      else outputs.push({sign,at,item:keys[t.from],yields:keys[1-t.from],kind:'convert'});
    }
  }
  const capacity=scene.stock.map(t=>t.places.length);
  return {sites,outputs,capacity};
}
export const destination=r=>r.dest??r.at;
export const argument=r=>r.dest??r.yields;
export function actions(model,site,item){
  return model.outputs.flatMap(r=>r.at===site&&(r.item==null||r.item===item)?[{...r,item}]:[]);
}
export function chosen(scene,model=rulesOf(scene)){
  return scene.controls.map(c=>{
    const t=c.marks.find(t=>t.row===c.mark);
    if(!t||c.item==null)return null;
    return actions(model,c.home,c.item).find(r=>r.sign===c.mark&&
      (r.kind==='use'||argument(r)===t.target))??null;
  });
}
export const target=state=>!state.pending?.length&&state.bags.every(t=>!t.length);
export function transition(model,state,commands,unavailable=[],delay){
  const {places,bags}=state;
  if(commands.length!==places.length)return;
  const next=places.slice(),out=bags.map(()=>[]),add=bags.map(()=>[]),used=[];
  // Withdrawals use the balances of the opening. A deposit due at
  // this boundary can occupy a just released slot, never pay for it.
  const pending=[];
  for(const event of state.pending??[]){
    const {site,item,left}=event;
    if(!Number.isSafeInteger(site)||!add[site]||!Number.isSafeInteger(left)||left<1||item==null)return;
    if(left===1)add[site].push(item);
    else pending.push({...event,left:left-1});
  }
  for(const [i,c]of commands.entries()){
    if(!c)continue;
    const a=model.sites.indexOf(c.at),b=model.sites.indexOf(destination(c));
    if(c.at!==places[i]||a<0||b<0||c.item==null)return;
    if(!model.outputs.some(r=>r.at===c.at&&r.sign===c.sign&&r.kind===c.kind&&
      (r.item==null||r.item===c.item)&&r.yields===c.yields&&r.dest===c.dest))return;
    out[a].push(c.item);
    if(c.kind==='use'){
      if(used.includes(c.at)||unavailable.includes(c.at))return;
      used.push(c.at);
    }else{
      next[i]=destination(c);
      const left=delay?.(c,i)??0,item=c.yields??c.item;
      if(!Number.isSafeInteger(left)||left<0)return;
      if(left)pending.push({site:b,item,left});
      else add[b].push(item);
    }
  }
  const balances=batch(bags.map((_,i)=>({site:i,from:out[i],to:add[i]})),
    i=>bags[i],i=>model.capacity[i]);
  if(!balances)return;
  const after=bags.map((_,i)=>order(balances.get(i)));
  return {state:{places:next,bags:after,...pending.length&&{pending}},used};
}

export function forecast(scene){
  const state=stateOf(scene),model=rulesOf(scene);
  const commands=chosen(scene,model);
  const batch=transition(model,state,commands);
  if(!batch)return;
  return {state,commands,after:batch.state,used:batch.used,terminal:target(batch.state)};
}
export function testForecast(trial,after,credit){
  if(!trial||credit!==trial.terminal)return false;
  return credit||!!after&&same(trial.after,stateOf(after));
}

// A batch can already have active inputs before the first edit.
// Compare a repeated visit with leaving them untouched, including
// the common trigger. The response of the button is still a hypothesis.
export function repeatedInput(model,state,batch,i,blocked=[],remaining=Infinity){
  const command=batch[i],base=transition(model,state,batch,blocked);
  if(!command||!base)return;
  const hypotheses=['alternating','persistent'].map(name=>({name,apply(s,op){
    if(op==='trigger'){
      const q=transition(model,s.state,s.batch,blocked);
      if(!q)return;
      return {state:{state:q.state,batch:s.batch}};
    }
    const next=s.batch.slice();
    if(name==='alternating')next[i]=next[i]?null:command;
    return {state:{state:s.state,batch:next}};
  }}));
  return assessDetour({state,batch},[i,i],['trigger'],hypotheses,{
    satisfied:s=>same(s.state,base.state),
    identify:s=>({active:!!s.batch[i],credit:target(s.state),state:s.state}),remaining
  });
}

// Compare the default settlement with delayed arrivals from the exact
// same observed stock. Only alternatives with a different first image
// can be tested on this observation. No presumed delivery is booked.
export function compareSettlement(model,state,commands,blocked,expected,after){
  if(!expected||!after||commands.every(t=>!t||t.kind==='use'))return;
  const alternatives=[];
  for(const kind of ['convert','carry','both']){
    const r=transition(model,state,commands,blocked,c=>+(kind==='both'||c.kind===kind));
    if(!r?.state.pending?.length)continue;
    const {pending,...visible}=r.state;
    if(same(visible,expected)||alternatives.some(t=>same(t.visible,visible)))continue;
    alternatives.push({visible,pending,agrees:same(visible,after)});
  }
  if(!alternatives.length)return;
  return {ordinary:same(expected,after),alternatives};
}
