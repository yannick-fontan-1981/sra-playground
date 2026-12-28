// Learn an action-indexed permutation from a failed translation. The slots
// are samples, not colours. Only a centre is reserved for registration.
export const roles=['advance','probe','across','back'];
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const ids=[1,2,3,4,5,6,7,8];
const exchange=(row,i,j)=>{
  const result=[...row];
  [result[i],result[j]]=[result[j],result[i]];
  return result;
};
export const validPatch=row=>Array.isArray(row)&&row.length===9&&
  row.every(n=>Number.isSafeInteger(n)&&n>=0&&n<64);
export const symbol=t=>JSON.stringify(t);
function* assign(open,n,prefix=[]){
  if(!n){yield prefix;return;}
  for(const i of open)yield* assign(open.filter(j=>j!==i),n-1,[...prefix,i]);
}
export function generate(a,b){
  if(!validPatch(a)||!validPatch(b)||a[0]!==b[0]||eq(a,b))return [];
  const candidates=[];
  for(const i of ids)for(const j of ids){
    if(i===j||!eq(exchange(a,i,j),b))continue;
    // Recombine the observed exchange with unused slots. The roles of
    // the remaining commands are not supplied by the host.
    const free=ids.filter(k=>k!==i&&k!==j&&a[k]===a[j]);
    for(const rest of assign(free,2))
      candidates.push({op:'exchange',slots:[i,j,...rest]});
  }
  if(!candidates.length)return [];
  return [...candidates,{op:'fixed'},{op:'alternating'},{op:'toggle-on-change'}];
}
export function predict(program,history,action){
  const last=history.at(-1);
  if(program.op==='fixed'||program.op==='toggle-on-change'&&action===last.role)return last.patch;
  if(program.op==='alternating'||program.op==='toggle-on-change'){
    const [a,b]=history;
    return eq(last.patch,b.patch)?a.patch:b.patch;
  }
  if(program.op!=='exchange'||!roles.includes(action))throw Error('unknown response operator');
  return exchange(last.patch,program.slots[roles.indexOf(last.role)],program.slots[roles.indexOf(action)]);
}
export function remaining(history){
  const [a,b]=history;
  let viable=generate(a.patch,b.patch);
  for(let i=2;i<history.length;i++){
    const {role,patch}=history[i];
    viable=viable.filter(p=>eq(predict(p,history.slice(0,i),role),patch));
  }
  return viable;
}
function checks(history){
  const distinct=new Set(history.map(s=>symbol(s.patch))).size;
  const held=history.some((s,i)=>i>1&&s.role===history[i-1].role&&eq(s.patch,history[i-1].patch));
  const restored=history.some((s,i)=>i>1&&s.role!==history[i-1].role&&
    history.slice(0,i-1).some(t=>t.role===s.role&&eq(t.patch,s.patch)));
  return {distinct,held,restored};
}
export function complete(history){
  const {distinct,held,restored}=checks(history);
  const live=remaining(history);
  return distinct>=3&&held&&restored&&live.length===1&&live[0].op==='exchange';
}

// Compare competing predictions before choosing a command. Once the
// mapping is unique, request the missing negative and restoration controls.
export function agenda(history,available,excluded=[]){
  const programs=remaining(history);
  const pending=checks(history);
  const options=[];
  for(const role of roles){
    if(!available.includes(role)||excluded.includes(role))continue;
    const predictions=programs.map(p=>predict(p,history,role));
    const counts=new Map();
    for(const patch of predictions)counts.set(symbol(patch),(counts.get(symbol(patch))??0)+1);
    const split=programs.length**2-[...counts.values()].reduce((n,c)=>n+c*c,0);
    const repeat=history.at(-1).role===role;
    // Only commands already tested at this site can certify restoration.
    const returnable=!repeat&&history.slice(1,-1).some(t=>t.role===role);
    const control=(!pending.held&&repeat)?2:(!pending.restored&&returnable)?1:0;
    if(split||control)options.push({role,split,control,predictions});
  }
  return options.sort((a,b)=>b.split-a.split||b.control-a.control);
}

const ref=v=>typeof v==='string'&&v.length>0&&v.length<=256;
export function verifyRow(row){
  if(!row||!ref(row.source)||!Array.isArray(row.history)||row.history.length<2||row.history.length>5||
      row.history[0].role!=='advance'||row.history[1].role!=='probe'||row.history[0].ref!==row.source||
      !row.history.every(t=>roles.includes(t.role)&&validPatch(t.patch)&&ref(t.ref))||
      !generate(row.history[0].patch,row.history[1].patch).length)
    throw Error('invalid response history');
  const seen=new Map();
  for(const entry of row.history){
    if(seen.has(entry.ref)&&!eq(seen.get(entry.ref),entry.patch))throw Error('conflicting public frame');
    seen.set(entry.ref,entry.patch);
  }
  return {source:row.source,history:row.history.map(({role,ref,patch})=>({role,ref,patch:[...patch]}))};
}
export function derive(rows){
  if(!Array.isArray(rows)||rows.length>32)throw Error('invalid response archive');
  const blocked=[],proofs=[],programs=new Map(),starts=new Map();
  for(const input of rows){
    const row=verifyRow(input),{history,source}=row;
    if(starts.has(source)&&starts.get(source)!==symbol(history.slice(0,2)))throw Error('different reset');
    starts.set(source,symbol(history.slice(0,2)));
    if(history.length<3)throw Error('empty intervention');
    const options=agenda(history.slice(0,2),roles,blocked);
    if(options[0]?.role!==history[2].role)throw Error('unrequested experiment');
    for(let i=3;i<history.length;i++){
      const next=agenda(history.slice(0,i),roles);
      if(next[0]?.role!==history[i].role)throw Error('unrequested control');
    }
    if(complete(history)){
      if(proofs.includes(source))throw Error('duplicate response proof');
      proofs.push(source);
      const [program]=remaining(history);
      programs.set(symbol(program),program);
    }else if(!remaining(history).length){
      blocked.push(history[2].role);
    }else throw Error('incomplete response proof');
  }
  const program=programs.size===1?[...programs.values()][0]:undefined;
  const phase=programs.size>1?'conflict':!program?'explore':proofs.length<2?'trial':'adopted';
  return {phase,program,blocked,proofs};
}

// Compose another ordering of the same diagnostic operations. Simulate
// the planned observations, then select the earliest possible disagreement
// with a clock replaying the original sequence.
export function challengeOrder(history,policy){
  if(!policy.program||history.length!==2)return;
  const schedules=[];
  function explore(trace,path){
    if(trace.length===5){
      if(complete(trace))schedules.push(path);
      return;
    }
    for(const option of agenda(trace,roles,policy.blocked)){
      const role=option.role;
      if(role==='advance')continue; // no test at this site in that direction
      const patch=predict(policy.program,trace,role);
      explore([...trace,{role,patch}],[...path,role]);
    }
  }
  explore(history,[]);
  const [original,...others]=schedules;
  const divergence=path=>path.findIndex((r,i)=>r!==original[i]);
  const alternate=others.sort((a,b)=>divergence(a)-divergence(b))[0];
  return {original,alternate,options:schedules};
}
