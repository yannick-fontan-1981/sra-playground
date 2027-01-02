// Reconstruct a contract from public receipts on other tasks. The
// grammar is supplied, as are the semantics of its primitive tests.
// Neither a target route nor a preferred profile is an observation.
import {coherent,domains} from './service-domains.mjs';
import {generation} from './generation.mjs';

const natural=n=>Number.isSafeInteger(n)&&n>=0;
const vector=(v,seen)=>Array.isArray(v)&&v.length>0&&v.length<=16&&v.every(seen);
const verdict=b=>b?'yes':'no';
function quantity(event,t){
  const {offers,origins,need,chosen}=event;
  const credit=need.map(()=>[]),spent=new Map();
  for(const [i,targets]of offers.entries()){
    const mask=chosen[i];
    if(!mask)continue;
    const available=targets.reduce((v,k)=>v|(1<<k),0);
    if((mask&available)!==mask)return false;
    if(t.distribution==='joint'?available!==mask:!!(mask&(mask-1)))return false;
    const holder=origins[i],all=(spent.get(holder)??0)|mask;
    if(t.sharing==='single'&&(all&(all-1)))return false;
    spent.set(holder,all);
    for(const k of targets)if(mask&(1<<k))credit[k].push(t.count==='origins'?holder:i);
  }
  return credit.every((v,i)=>{
    const q=t.count==='occurrences'?v.length:new Set(v).size;
    return t.quota==='minimum'?q>=need[i]:q===need[i];
  });
}
function custody(event,t){
  let before,missing=false;
  const {frames,original,authority}=event;
  for(const [i,row] of frames.entries()){
    const end=i===frames.length-1;
    if(!end&&t.interval==='use')continue;
    const on=row.flatMap((v,j)=>v?[j]:[]);
    if(on.length<(t.strength==='single'?1:2)||t.identity==='initial'&&!row[original]){
      if(!i||end||t.interval!=='bounded'||missing)return false;
      missing=true;
      continue;
    }
    if(before&&t.handover!=='open'&&!before.some(k=>row[k])){
      if(t.handover!=='delegated'||!authority.some(([a,b])=>before.includes(a)&&row[b]))return false;
    }
    before=on;
    missing=false;
  }
  return true;
}

const spaces={
  allocate:{
    supported(e){
      return vector(e.need,natural)&&vector(e.origins,natural)&&vector(e.chosen,v=>natural(v)&&v<2**e.need.length)&&
        vector(e.offers,q=>vector(q,k=>natural(k)&&k<e.need.length))&&
        e.chosen.length===e.offers.length&&e.origins.length===e.offers.length;
    },
    weight:e=>4*e.offers.length+e.offers.reduce((n,t)=>n+t.length,0)+e.need.length,
    fits:quantity
  },
  maintain:{
    supported(e){
      return vector(e.frames,row=>vector(row,x=>x===0||x===1)&&row.length===e.frames[0].length)&&
        e.frames.length>=2&&natural(e.original)&&e.frames[0][e.original]===1&&
        Array.isArray(e.authority)&&e.authority.length<=256&&e.authority.every(t=>
          Array.isArray(t)&&t.length===2&&t.every(k=>natural(k)&&k<e.frames[0].length));
    },
    weight:e=>e.frames.length*(2*e.frames[0].length+e.authority.length+1),
    fits:custody
  }
};

// One new observation, one consultation. Until a source is present no
// domain is instantiated. No products between families are formed.
export function induce(prior,event,cost){
  const g=generation(cost,'interpret-receipt');
  const ground=Object.keys(spaces).filter(k=>spaces[k].supported(event));
  if(ground.length!==1||!['yes','no'].includes(event.received)||!g.spend('inspected',3))
    return {state:'unbound'};
  const [domain]=ground;
  const rule=spaces[domain],weight=rule.weight(event);
  const accepted=[];
  let tested=0;
  function compare(terms){
    if(!coherent(domain,terms))return true;
    if(!cost.test()||!g.spend('comparisons',weight,1))return false;
    tested++;
    if(verdict(rule.fits(event,terms))===event.received)accepted.push(terms);
    return true;
  }
  const axes=Object.entries(domains[domain].axes);
  function tryAxis(t,i){
    if(!g.spend('constraints'))return false;
    if(i===axes.length)return compare(t);
    const [k,values]=axes[i];
    for(const v of values)if(!tryAxis({...t,[k]:v},i+1))return false;
    return true;
  }
  const known=prior[domain];
  if(!(known?known.every(compare):tryAxis({},0)))return {state:'budget'};
  return {state:accepted.length?'consistent':'contradicted',domain,tested,retained:accepted.length,
    memory:{...prior,[domain]:accepted},work:g.stats};
}

const sameKeys=(a,b)=>a.length===b.length&&a.every(k=>b.includes(k));
export function recall(memory){
  if(!memory||Object.getPrototypeOf(memory)!==Object.prototype)throw Error('Invalid retention');
  const record={};
  for(const [domain,entries] of Object.entries(memory)){
    if(!Object.hasOwn(spaces,domain)||!Array.isArray(entries)||entries.length>32)
      throw Error('Unsupported retention');
    const unique=new Set();
    record[domain]=entries.map(terms=>{
      if(!coherent(domain,terms)||!sameKeys(Object.keys(terms),Object.keys(domains[domain].axes)))
        throw Error('Unknown restriction');
      const parsed=Object.fromEntries(Object.keys(domains[domain].axes).map(k=>[k,terms[k]]));
      const id=JSON.stringify(parsed);
      if(unique.has(id))throw Error('Duplicate restriction');
      unique.add(id);
      return parsed;
    });
  }
  return record;
}
