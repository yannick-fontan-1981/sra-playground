// A gesture can address one site and act at another. Construct this as
// an alternative before any outcome. Shared appearance alone never
// changes a route. Later evidence can revoke one direction independently.
import {project,settle} from '../atlas/address-reader.mjs';
import {canonical} from './knowledge.mjs';

function sign(scene,field,i,cost){
  const target=field.points[i];
  const [x,y,u,v]=target.bbox;
  if(!cost.assess(0,(u-x+1)*(v-y+1)))return null;
  const body=[];
  for(let r=y;r<=v;r++)for(let a=x;a<=u;a++){
    const color=scene.rows[r][a];
    if(color!==field.base&&color!==field.condition.tone&&color!==target.base)
      body.push([a-x,r-y,color]);
  }
  if(!body.length)return '';
  return canonical([u-x,v-y,body]);
}
export function peer(x,scene,target,cost){
  const {field}=x;
  const symbol=sign(scene,field,target,cost);
  if(symbol==null)return {status:'capacity'};
  if(!symbol)return {status:'unmarked'};
  let site;
  for(let k=0;k<field.points.length;k++){
    if(k===target)continue;
    const other=sign(scene,field,k,cost);
    if(other==null)return {status:'capacity'};
    if(other!==symbol)continue;
    if(site!=null)return {status:'ambiguous'};
    site=k;
  }
  if(site==null)return {status:'no-correspondence'};
  if(site===x.where)return {status:'already-there'};
  return {status:'candidate',site,symbol};
}

export function predictElsewhere(x,scene,facts,cost){
  if(!x.distributed||cost.available<7)return;
  const {target}=facts;
  const found=peer(x,scene,target,cost);
  if(found.status!=='candidate')return;
  const {site,symbol}=found;
  const there=project(x,scene,site,cost);
  if(!there||cost.available<3)return;
  // A shared witness must be capable of discriminating the two sites.
  const common=there.claims.flatMap(t=>facts.claims.some(v=>v.id===t.id)?[t.id]:[]);
  if(!common.length)return;
  const expected=x.redirects?.some(([a,b])=>a===target&&b===site)?site:target;
  return {there,symbol,common,expected,view:{address:target,alternative:site,
    position:there.p,expected,carriers:common,
    predictions:there.claims.filter(t=>common.includes(t.id)).map(t=>({
      id:t.id,changes:t.h.changes,destination:t.h.destination
    }))}};
}

export function recordArrival(x,address,site,symbol){
  if(!x.distributed.bind)return;
  const map=x.routes??=new Map();
  if(address===site){
    map.delete(address);
    (x.exceptions??=new Map()).set(address,symbol);
    // Retract an inferred reverse, never an independently observed one.
    for(const [key,t]of map)if(t.basedOn===address&&!t.observed)map.delete(key);
    return;
  }
  x.exceptions?.delete(address);
  map.set(address,{site,symbol,observed:true});
  if(x.distributed.inverse&&!map.has(site)&&x.exceptions?.get(site)!==symbol)
    map.set(site,{site:address,symbol,observed:false,basedOn:address});
}
export function resolveElsewhere(x,before,after,facts,rival,local,cost){
  const {there,symbol,common,expected}=rival;
  const candidates=there.claims.filter(t=>common.includes(t.id));
  const receipt=settle(x,candidates,before,after,cost);
  const atTarget=!!local.displaced;
  const atPeer=!!receipt.displaced;
  const record={address:facts.target,alternative:there.target,expected,atTarget,atPeer,
    current:receipt.values.map(t=>({id:t.id,pixels:t.pixels,released:t.released,arrival:t.arrival}))};
  if(receipt.lack)return {record:{...record,status:'unmeasured'},stop:receipt.lack};
  if(atTarget&&atPeer)return {record:{...record,status:'ambiguous'},stop:'multiple-positions'};
  if(!atTarget&&!atPeer)return {record:{...record,status:'unmeasured'}};
  const actual=atTarget?facts.target:there.target;
  const status=actual===expected?'confirmed':'contradicted';
  const result={record:{...record,status,actual}};
  if(x.distributed.observe)return result;
  recordArrival(x,facts.target,actual,symbol);
  if(atPeer)result.relocate={target:actual,claims:candidates,retained:receipt.retained};
  return result;
}

// A correspondence used for planning must still hold at both ends.
// Losing the visible sign under the actor withholds, but does not
// disprove, the relation. A future contradictory arrival does disprove it.
export function renewRoutes(x,scene,cost){
  delete x.redirects;
  if(!x.routes?.size)return;
  const active=[];
  for(const [address,v]of x.routes){
    const {site,symbol,observed}=v;
    if(address===x.where||site===x.where)continue;
    const other=peer(x,scene,address,cost);
    if(other.site===site&&other.symbol===symbol)active.push([address,site,observed]);
  }
  if(active.length)x.redirects=active.sort((a,b)=>a[0]-b[0]);
}
