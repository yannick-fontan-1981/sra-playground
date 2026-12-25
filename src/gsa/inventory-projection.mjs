import {orientations} from './visual-axes.mjs';
import {inventoryPatch as patch} from './resource-lab.mjs';
import {frame,inner,outside,stencil} from './inventory-roles.mjs';
const local=(m,r)=>orientations(r,m.basis).next().value.local;
const eq=(u,v)=>u.length===v.length&&u.every((t,i)=>t===v[i]);
const sorted=a=>a.slice().sort();
export function meter(g,r){
  const {x,y,ink,space}=g.meter;
  let i=0;
  while(i<space&&r[y][x+i]===ink)i++;
  return i;
}
function contents(g,r){
  return g.slots.flatMap(t=>{
    const a=patch(r,t,g.pitch),v=a.filter(c=>c!==t.rim&&c!==t.off);
    if(!v.length)return [];
    const ranks=Object.entries(Object.groupBy(v,String)).sort((a,b)=>b[1].length-a[1].length);
    const ink=Number(ranks[0][0]);
    // The centre of an opaque slot gives only presence, with a
    // possible independent corner ornament. No masked type is read.
    const mask=stencil(a,ink);
    const core=inner(a,g.pitch),hidden=core.every(c=>c===ink)&&!outside(a,g.pitch).includes(ink);
    return [{mask:hidden?null:mask,decorated:ranks.length>1}];
  });
}
export function viewStock(g,r){
  const body=[],tools=[],locks=[],stations=[];
  for(const k of g.nodes.keys()){
    const p=frame(g,r,k),u=inner(p,g.pitch);
    const actor=eq(u,g.body);
    if(actor)body.push(k);
    if(g.targets.includes(k))continue;
    const d=g.doors.find(t=>t.k===k);
    if(d&&eq(p,frame(g,g.rows,k))){locks.push(k);continue}
    if(g.stations.includes(k)&&eq(p,frame(g,g.rows,k))){stations.push(k);continue}
    // Under the carrier the rim is the only visible part of a key.
    // Its full type will be checked upon leaving the site.
    if(outside(p,g.pitch).some(c=>c!==g.wall))tools.push(k);
  }
  if(body.length!==1)return;
  const [at]=body;
  const exposed=tools.filter(k=>k!==at).map(k=>{
    const v=frame(g,r,k);
    const inks=[...new Set(v)].filter(c=>c!==g.wall&&c!==g.floor);
    // Decode by measured paint area, independently of the assumed tool.
    const primary=inks.sort((x,y)=>v.filter(c=>c===y).length-v.filter(c=>c===x).length)[0];
    const mask=stencil(v,primary);
    return k+'='+mask;
  });
  return {at,exposed:sorted(exposed),tools:sorted(tools),locks:sorted(locks),
    stations:sorted(stations),hand:contents(g,r),energy:meter(g,r)};
}
export function readTransaction(m,n,w,d){
  const end=local(m,n.rows),g=m.g,film=n.film??[];
  const reset=d===7;
  const before=!w&&!reset&&film.length>1?local(m,film.at(-2)):null;
  const restored=!!before&&meter(g,end)===g.meter.shown&&meter(g,before)===0;
  const rows=w?film[0]&&local(m,film[0]):restored?before:end;
  const v=rows&&viewStock(g,rows),final=restored?viewStock(g,end):v;
  const touched=restored&&film.length>2?viewStock(g,local(m,film.at(-3))):undefined;
  return {v:v??touched,final,restored};
}
const possession={laws:['transmission'],coherences:['C01','C04','C10','C24'],onCredit:true};
const space={laws:['reservation'],coherences:['C06','C21','C25','C28'],onCredit:true};
const use={laws:['substitution'],coherences:['C01','C10','C13','C20'],onCredit:true};
const value={laws:['residual'],coherences:['C06','C10','C21','C25'],onCredit:true};
export function stockFacts(m,e){
  const {g,state:s}=m;
  const u=e.beforeReset??e.s,carried=u.hand.map(i=>g.tools[i]);
  const sites=sorted(u.where.filter(k=>k!=null));
  const exposed=sorted(u.where.flatMap((k,i)=>k==null||k===u.at?[]:[k+'='+g.tools[i].mask]));
  const checks=[
    {...use,relation:'actual-carrier',expect:u.at,read:o=>o?.v?.at,
      rival:'contact unlocks a gate without entering it, or an incompatible tool also works'},
    {...space,relation:'inventory-size',expect:carried.length,read:o=>o?.v?.hand.length,
      rival:'a full slot exchanges its content or acquisition is automatic'},
    {...possession,relation:'inventory-display',expect:carried.map(t=>({mask:g.masked?null:t.mask,decorated:t.decorated})),
      read:o=>o?.v?.hand,rival:'order is irrelevant or the inherited object is lost at the boundary'},
    {...space,relation:'deposit-sites',expect:sites,read:o=>o?.v?.tools,
      rival:'a deposit is discarded, relocates to the original site or remains in the hand'},
    {...value,relation:'uncovered-types',expect:exposed,read:o=>o?.v?.exposed,
      rival:'a later encounter with a deposited tool need not preserve its signature'},
    {...use,relation:'remaining-locks',expect:sorted(g.doors.flatMap((t,i)=>u.open&(1<<i)?[]:[t.k])),
      read:o=>o?.v?.locks,rival:'the access closes as soon as the tool leaves the opening'},
    {...value,relation:'remaining-recharges',expect:sorted(g.stations.filter((_,i)=>!(u.used&(1<<i)))),
      read:o=>o?.v?.stations,rival:'the supply remains available for another visit'},
    {...possession,relation:'restore-at-depletion',expect:!!e.exhausted,read:o=>o?.restored,
      rival:'the debit checks exhaustion before a recharge or a successful arrival'},
    {...possession,relation:'admitted-arrival',expect:e.won,read:(_o,_n,w)=>w,
      rival:'a marked receiver admits an empty carrier or any opened lock ends the task'}
  ];
  if(e.kind==='refill'){
    checks.push({...value,relation:'positive-resupply',expect:true,
      read:o=>o?.v&&o.v.energy>s.energy-1,rival:'the cross is decorative or replenishes a different stock'});
    if(m.prior!=null)checks.push({...value,relation:'same-refill-amount',expect:m.prior,
      read:o=>o?.v&&o.v.energy-s.energy+1,rival:'the amount is local to this deposit'});
  }else checks.push({...value,relation:'transaction-balance',expect:Math.max(0,u.energy),
    read:o=>o?.v?.energy,rival:'a refusal, empty action or deposit does not debit the visible reserve'});
  if(e.exhausted||e.d===7)checks.push({...space,relation:'entry-inventory-restored',expect:viewStock(g,g.rows),
    read:o=>o?.final,rival:'a restart loses the inherited inventory or preserves open locks'});
  return checks;
}
