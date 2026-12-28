import {validTape,synthesize,execute,replay} from './observer-program.mjs';
import {inverse} from './identity-inquiry.mjs';

const ref=s=>typeof s==='string'&&s.length>0&&s.length<=256;
function validate(path,source,kind){
  const local=kind==='local';
  const pass=local?'local-response-supported':'follow-supported';
  if(!Array.isArray(path)||![1,2].includes(path.length)||path[0].source!==source||
     path.some(s=>!ref(s.source)||!/^ACTION[1-4]$/.test(s.command))||
     path.length===2&&(path[1].source===source||path[0].status!==kind+'-testing'||
       path[1].command!==inverse(path[0].command))||
     ![kind+'-unverified',...(local?['origin-changed']:[]),...(path.length===2?[pass]:[])].includes(path.at(-1).status))
    throw Error('incomplete or unmatched procedure');
  return path.at(-1).status===pass;
}
export function evidence({source,tape,old,usual,alternative}){
  if(!ref(source)||!validTape(tape)||!Array.isArray(old)||old.length!==2||
      old.some(v=>typeof v!=='boolean'&&v!==null))throw Error('invalid public measurement');
  const a=validate(usual,source,'local'),b=validate(alternative,source,'follow');
  if([usual[0].command,inverse(usual[0].command)].includes(alternative[0].command))
    throw Error('not a contrast');
  const clean=trace=>trace.map(({source,status,command})=>({source,status,command}));
  return {source,tape:structuredClone(tape),old:[...old],usual:clean(usual),alternative:clean(alternative),
    gain:!a&&b,loss:a&&!b};
}

export function diagnose(events){
  const bins=new Map();
  for(const e of events){
    const key=JSON.stringify(e.old);
    if(!bins.has(key))bins.set(key,{reading:e.old,misses:[],protected:[],other:[]});
    const cell=bins.get(key);
    if(e.gain)cell.misses.push({source:e.source,failedAt:e.usual.length});
    else if(e.loss)cell.protected.push(e.source);
    else cell.other.push(e.source);
  }
  const conflicts=[...bins.values()].filter(c=>c.misses.length&&c.protected.length);
  return {cases:events.length,missed:events.filter(e=>e.gain).length,
    protected:events.filter(e=>e.loss).length,conflicts};
}
export function design(inputs){
  const events=inputs.map(evidence);
  if(new Set(events.map(e=>e.source)).size!==events.length)throw Error('duplicate experience');
  const diagnosis=diagnose(events);
  if(!diagnosis.conflicts.length)return {diagnosis,phase:'sufficient'};
  const search=synthesize(events);
  return {diagnosis,search,phase:search.winner.gains?'trial':'undetermined'};
}
export function choose(menu,options){
  const ranked=menu.map(({source,tape})=>{
    const votes=options.map(o=>execute(o.program,replay(tape)).switchRoute);
    const agree=votes.filter(Boolean).length;
    return {source,votes,split:Math.min(agree,votes.length-agree)};
  });
  return ranked.sort((a,b)=>b.split-a.split||Number(b.votes[0])-Number(a.votes[0]))[0];
}
