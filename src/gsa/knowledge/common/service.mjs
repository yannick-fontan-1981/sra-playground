// A service relates a beneficiary and a finite set of eligible witnesses.
// The provider of a service need not be the subject who uses it. A claim
// about a whole interval cannot be inferred from a single end observation.
export const contracts=Object.freeze(['point','continuous','personal']);

export function startService(){
  return {checks:0,missing:null,unknown:null,broken:null,common:null,now:null};
}
const distinct=xs=>Array.from(new Set(xs)).sort();
export function sampleService(state,available,at=state.checks){
  if(available!=null&&(!Array.isArray(available)||available.some(t=>typeof t!=='string'||!t.length)))
    throw Error('A witness must have a stable local identity');
  const next={...state,checks:state.checks+1};
  if(available==null){
    next.now=null;
    next.unknown??=at;
  }else{
    const now=distinct(available);
    next.now=now;
    if(!now.length)next.missing??=at;
    next.common=state.common===null?now:state.common.filter(k=>now.includes(k));
    if(!next.common.length)next.broken??=at;
  }
  return next;
}

// At a nonterminal prefix, a point condition has no current requirement.
// A negative observation is decisive even when other readings are absent.
export function statusOf(x,mode,due=true){
  if(mode==='point'){
    if(!due)return 'pending';
    return x.now===null?'unknown':x.now.length?'covered':'gap';
  }
  if(mode!=='continuous'&&mode!=='personal')throw Error('Unknown time condition');
  if(x.missing!==null)return 'gap';
  if(mode==='personal'&&x.broken!==null)return 'replaced';
  return x.unknown!==null||!x.checks?'unknown':'covered';
}
export function service(samples,mode,due=true){
  let x=startService();
  for(const xs of samples)x=sampleService(x,xs);
  return {status:statusOf(x,mode,due),...x};
}

// Standalone reference. Test an existential witness over the whole
// interval, not merely an intersection between successive observations.
export function directService(samples,mode,due=true){
  if(mode==='point'){
    if(!due)return 'pending';
    return samples.at(-1)==null?'unknown':samples.at(-1).length?'covered':'gap';
  }
  if(!['continuous','personal'].includes(mode))throw Error('Unknown time condition');
  const measured=samples.filter(xs=>xs!=null);
  if(measured.some(xs=>xs.length===0))return 'gap';
  if(mode==='personal'&&measured.length&&!measured[0].some(k=>measured.every(xs=>xs.includes(k))))return 'replaced';
  if(measured.length!==samples.length||!samples.length)return 'unknown';
  return 'covered';
}
