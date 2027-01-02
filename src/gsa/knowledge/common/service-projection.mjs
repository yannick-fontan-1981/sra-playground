// Forward search after the contract ranking has already been sealed.
// A proposed order has no right to act until it survives the feasibility
// checks. Only the current prefix and contract envelopes are available.
import {measure} from '../atlas/address-effort.mjs';
import {generation} from './generation.mjs';

const same=(a,p)=>a.kind===p.kind&&a.subject===p.subject&&a.scope===p.scope&&
  a.role===p.role&&a.unit===p.unit;
const matches=(v,p)=>same(v,p)&&v.power>=p.power&&(p.origin==null||p.origin===v.origin);
const satisfied=(xs,all)=>xs.every(t=>all.some(v=>matches(v,t)));
const alive=(f,t)=>f.until==null||f.until>=t;
const material=(v,time)=>{
  const {ttl,possible,...fixed}=v;
  return ttl==null?fixed:{...fixed,until:time+ttl};
};
const end=(ok,reason)=>({solved:ok,reason,guarantee:ok,possible:ok,reserve:0,depth:0});

// An atomic experiment may need a new conclusion, an independent
// witness or both. Information at risk must survive the destruction
// itself and the wait preceding reception of the next contribution.
function examine(frame,current,order,meter,g,options){
  if(!g.spend('constraints',1+current.stock.length*(frame.goal.length+frame.preserve.length)))return;
  if(!satisfied(frame.preserve,current.stock))return end(false,'lost');
  if(satisfied(frame.goal,current.stock))return end(true,'already-complete');
  if(!order.length)return end(false,'no-continuation');
  const m=frame.catalog.find(x=>x.id===order[0]);
  if(!m||current.tried.includes(m.id))return end(false,'unavailable');
  if(!meter.budget.search||!g.spend('formed',1,1))return;
  meter.budget.search--;
  const {stock,at}=current;
  if(!g.spend('comparisons',stock.length*(m.needs.length+m.removes.length+frame.preserve.length)+
      1+frame.catalog.length))return;
  if(!satisfied(m.needs,stock))return end(false,'prerequisite');
  const left=stock.filter(v=>!m.removes.some(p=>same(v,p)&&v.origin===p.origin));
  if(!satisfied(frame.preserve,left))return end(false,'withdrawal');
  const expense=m.duration+1+m.lag[1];
  if(at+expense>frame.deadline)return end(false,'late-receipt');
  const uncertain=m.gives.some(v=>v.possible);
  const arms=[];
  for(let lag=m.lag[0];lag<=m.lag[1];lag++){
    for(const success of uncertain?[false,true]:[true]){
      const arrived=at+m.duration+lag+1;
      if(!g.spend('links',1+left.length*(frame.preserve.length+1)+m.gives.length,1))return;
      const rest=left.filter(v=>alive(v,arrived));
      if(!satisfied(frame.preserve,rest))return end(false,'lapse-during-read');
      const delivered=m.gives.filter(v=>success||!v.possible).map(v=>material(v,arrived));
      const next={stock:rest.concat(delivered),at:arrived,tried:current.tried.concat(m.id)};
      // A cut never establishes the absence of a possible continuation.
      let future=examine(frame,next,order.slice(1),meter,g,options);
      if(!future)return;
      let alternate=false;
      if(!future.possible&&!options.noAlternative&&uncertain&&!success&&!options.changed){
        // A rescue is a final one-operation repair, never a free restart.
        // Filter by a missing result and by the remaining end-to-end fee.
        if(!g.spend('inspected',frame.catalog.reduce((s,z)=>s+1+z.gives.length*frame.goal.length,0)))return;
        const candidates=frame.catalog.filter(z=>!next.tried.includes(z.id)&&
          z.duration+z.lag[1]+1<=frame.deadline-next.at&&
          z.gives.some(a=>frame.goal.some(t=>matches(a,t)&&!satisfied([t],next.stock))));
        for(const c of candidates){
          const reserve=examine(frame,next,[c.id],meter,g,{...options,changed:true});
          if(!reserve)return;
          if(reserve.guarantee){
            alternate=true;future=reserve;break;
          }
        }
      }
      arms.push({arrival:arrived,delivered,available:rest,alternate,future});
    }
  }
  const viable=arms.filter(t=>t.future.possible);
  const validation=1+arms.reduce((s,t)=>s+1+t.delivered.length+t.available.length,0);
  if(!viable.length)return end(false,'no-live-branch');
  return {emit:m.id,arms,guarantee:viable.length===arms.length&&arms.every(t=>t.future.guarantee),
    possible:true,depth:1+Math.max(...arms.map(t=>t.future.depth)),validation,
    reserve:validation+Math.max(...arms.map(t=>t.future.reserve))};
}

const signature=path=>path.join(',');
export function projectOrders(frame,invoice,orders,options={}){
  const capacity=32-invoice.branches;
  const cost=measure({...invoice.left},{direct:true},{capacity});
  const g=generation(cost,'bounded-forward-check'),log=[];
  const finish=(why,value=null)=>({why,value,log,charge:cost.report(),effort:g.stats});
  const initial={stock:frame.stock.filter(a=>alive(a,frame.now)),at:frame.now,tried:[]};
  if(!g.spend('inspected',frame.stock.length+frame.goal.length+frame.preserve.length))
    return finish('capacity');
  const used=new Set();
  let conditional,spent=0;
  for(const path of orders){
    const key=signature(path);
    if(used.has(key))continue;
    used.add(key);
    if(++spent>(options.slots??1))break;
    if(!cost.budget.walks||!g.spend('inspected',1+path.length))return finish('capacity');
    cost.budget.walks--;
    const tree=examine(frame,initial,path,cost,g,options);
    if(!tree){g.cut('projection');return finish('capacity')}
    const funded=tree.reserve<=cost.budget.edges&&tree.depth<=cost.budget.probes&&
      tree.depth<=cost.budget.investigations&&tree.depth<=cost.budget.tests;
    log.push({path,reason:funded?tree.reason??null:'reception-cost',
      guaranteed:tree.guarantee,possible:tree.possible,reserve:tree.reserve});
    if(!funded||!tree.possible)continue;
    if(tree.guarantee)return finish('covered',{path,tree});
    conditional??={path,tree};
  }
  if(conditional&&conditional.tree.reserve<=cost.budget.edges&&
      conditional.tree.depth<=cost.budget.tests&&!options.guaranteedOnly)
    return finish('partial',conditional);
  return finish(log.length?'unconfirmed':'no-request');
}

// Revalidate the actual public effect, including retained identities.
// No answers for alternative histories are visible at this boundary.
export function observeReceipt(tree,receipt,remaining){
  if(tree.emit==null)return {why:'terminal'};
  const price=tree.validation;
  if(remaining.edges<price||remaining.tests<1||remaining.probes<1||remaining.investigations<1)
    return {why:'unfunded'};
  remaining.edges-=price;remaining.tests--;remaining.probes--;remaining.investigations--;
  const set=xs=>xs.map(v=>JSON.stringify([v.kind,v.subject,v.scope,v.unit,v.role,
    v.origin,v.power,v.until??null])).sort();
  const expected=tree.arms.filter(a=>a.arrival===receipt.at&&
    JSON.stringify(set(a.available.concat(a.delivered)))===JSON.stringify(set(receipt.stock)));
  if(expected.length!==1)return {why:expected.length?'ambiguous':'contradiction',spent:price};
  const chosen=expected[0],plan=chosen.future;
  return {why:plan.solved?'complete':plan.emit!=null?chosen.alternate?'rescue':'continue':'insufficient',
    spent:price,emit:plan.emit??null,branch:tree.arms.indexOf(chosen)};
}
