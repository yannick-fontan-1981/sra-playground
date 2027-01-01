// Temporal claims shared by demonstration, recall and verification.
// No speaker, action source or future frame is available here.
import {extract} from '../../factors/tiling.mjs';

const occupied=(s,i)=>s.agents.includes(i)||s.crates.includes(i);
const only=items=>items.length===1?items[0]:undefined;
function pattern(g,frame,i){
  const p=g.m.cells[i];
  return extract(frame,p.x,p.y,g.m.stride).code;
}
export const step=(g,i,j)=>Math.abs(g.m.cells[i].p[0]-g.m.cells[j].p[0])+Math.abs(g.m.cells[i].p[1]-g.m.cells[j].p[1])===1;
// An isolated translation can distinguish a push, a pull and an exchange.
// Do not identify a long shift of a chain with the jump of a single object.
export function axial(g,a,b){
  const x=a.agents[0],y=b.agents[0];
  if(!step(g,x,y)||a.crates.length!==b.crates.length)return;
  const lost=only(a.crates.filter(i=>!b.crates.includes(i)));
  const added=only(b.crates.filter(i=>!a.crates.includes(i)));
  if(lost==null||added==null)return;
  const stride=y-x;
  const initial=(lost-x)/stride,final=(added-x)/stride;
  if(!step(g,x,lost)||![-1,1].includes(initial)||!(final===0||final===initial+1)||
    final===2&&!step(g,y,added))return;
  return {initial,final};
}
// Require a measured disappearance paired with K's support reading,
// subsequent entry and departure, then the visible persistence of the
// substitute. Once observed, a later unoccluded reversal cancels the claim.
export function conversion(g,history){
  const candidates=[];
  for(const [j,t]of history.entries()){
    const {before,after,a,b}=t;
    for(const c of candidates){
      if(c.rejected)continue;
      if(b.agents.includes(c.site)&&a.agents[0]!==b.agents[0]&&c.enter==null)c.enter=j+1;
      if(occupied(b,c.site))continue;
      if(!b.bridges.includes(c.site)||pattern(g,after,c.site)!==c.after)c.rejected=true;
      else if(c.enter&&a.agents.includes(c.site)&&!c.leave)c.leave=j+1;
    }
    if(b.crates.length+1!==a.crates.length)continue;
    const i=only(b.bridges.filter(z=>!a.bridges.includes(z)));
    if(i==null||!t.supports.includes(i)||!g.water[i]||occupied(a,i)||occupied(b,i))continue;
    const old=pattern(g,before,i),now=pattern(g,after,i);
    if(old!==now&&g.m.cells[i].code===old)candidates.push({site:i,before:old,after:now,changed:j+1});
  }
  const live=candidates.filter(c=>!c.rejected&&c.leave);
  return {candidates,live:live.length&&live.every(c=>c.before===live[0].before&&c.after===live[0].after)?live[0]:null};
}

// Test the same transition against empty, partly and fully occupied
// marks. Only an unoccluded change followed by actual entry qualifies.
// Covariation does not prove every mark necessary or the actor ineligible.
export function access(g,history,sites,i,actor=false){
  const full=s=>sites.every(x=>s.crates.includes(x)||actor&&s.agents.includes(x));
  const old=g.m.cells[i].code;
  let change,entered;
  for(const [j,{before,after,a,b}]of history.entries()){
    if(!full(a)&&full(b)&&!occupied(a,i)&&!occupied(b,i)){
      const was=pattern(g,before,i),now=pattern(g,after,i);
      if(was!==old||now===old)return;
      if(change&&change.after!==now)return;
      change={before:was,after:now,changed:j+1};
      entered=undefined;
    }
    if(!occupied(b,i)){
      const actual=pattern(g,after,i);
      if(actual!==(change&&full(b)?change.after:old))return;
    }
    if(!change||entered||!full(a)||!full(b)||occupied(a,i)||b.agents[0]!==i)continue;
    if(step(g,a.agents[0],i)&&pattern(g,before,i)===change.after)entered=j+1;
  }
  if(entered)return {...change,entered};
}
