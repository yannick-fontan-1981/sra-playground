// Independent verification of C, starting from the original specification.
// Match runs of letters by a recursive cut search, without reading the
// host's partial results, pixels or selected interpretation.
import assert from 'node:assert/strict';
import {checksum} from './continuity-seals.mjs';

function project(word,pairs){
  const next=new Set();
  function append(rest,prefix){
    if(rest===''){next.add(prefix);return}
    for(const [a,b]of pairs)if(rest.startsWith(a))append(rest.slice(a.length),prefix+b);
  }
  append(word,'');
  return [...next];
}
function verified({edges,input,output,modifies}){
  let current=[input.join('')];
  for(let i=0;i<=Math.max(...edges.map(t=>t[0]));i++){
    const transforms=edges.filter(t=>t[0]===i).map(([,a,b])=>[a.join(''),b.join('')]);
    if(modifies==='examples'&&new Set(transforms.map(([a])=>a)).size!==new Set(transforms.map(t=>t.join('|'))).size)
      return false;
    current=[...new Set(current.flatMap(w=>project(w,transforms)))];
  }
  const valid=current.filter(w=>w.length===output.length);
  return valid.length===1&&valid[0]===output.join('');
}
export function verifyRun(spec,view,r){
  const s=JSON.parse(JSON.stringify(spec));
  const fixed=s.modifies==='examples',n=fixed?s.edges.length*2:s.output.length;
  const pick=i=>fixed?s.edges[Math.floor(i/2)][1+i%2]:s.output;
  let held,times=0,active=s.active??0;
  const size=s.cycle??3;
  const quiet=[];
  for(const [i,d]of r.actions.entries()){
    assert(!verified(s));
    const physical=view==='vertical'?[3,4,1,2][d-1]:d;
    if(physical>=3){
      const prior=active;
      const positive=(physical===4)!==!!s.reverse;
      active=(active+n+(positive?1:-1))%n;
      held=null;times=0;
      if(prior===active)quiet.push(i+1);
      continue;
    }
    const row=pick(active),j=fixed?0:active;
    const wait=s.control==='lag'||s.control==='mixed'&&active%2===1||
      ['value','tide'].includes(s.control)&&row[j]===1||
      s.control==='compound'&&(row[j]%2!==active%2);
    const duration=s.control==='long'?3:wait?2:1;
    times=held===d?times+1:1;
    if(s.control==='frozen'||times<duration){
      quiet.push(i+1);held=d;continue;
    }
    held=null;times=0;
    const initial=row.join('');
    for(let k=0;k<row.length;k++)if(fixed||k===active){
      const backwards=(s.control==='opposed'||s.control==='compound')&&active%2!==0;
      const adding=(s.control==='same'||physical===1)!==backwards;
      const v=row[k]+(adding?1:-1);
      if(!['halt','tide'].includes(s.control)||v>=0&&v<size)row[k]=(v+size)%size;
    }
    if(row.join('')===initial)quiet.push(i+1);
  }
  assert.deepEqual(quiet,r.quiet);
  assert.equal(verified(s),r.credit);
}

// Quotient out the order of facts, placement, traversal direction,
// assignment of colors and renaming of letters inside each type.
// Keep lengths, equality of occurrences, inputs and controllability.
function orders(t){
  if(!t.length)return [[]];
  return t.flatMap((a,i)=>orders(t.filter((_,j)=>i!==j)).map(v=>[a,...v]));
}
export function signature(spec){
  const n=1+Math.max(...spec.edges.map(x=>x[0]));
  let lists=[[]];
  for(let k=0;k<n;k++){
    const options=orders(spec.edges.filter(x=>x[0]===k));
    lists=lists.flatMap(v=>options.map(block=>v.concat(block)));
  }
  const code=edges=>{
    const maps=new Map();
    const name=(i,a)=>a.map(v=>{
      if(!maps.has(i))maps.set(i,new Map());
      const dict=maps.get(i);
      if(!dict.has(v))dict.set(v,dict.size);
      return dict.get(v);
    });
    return JSON.stringify([spec.modifies??'output',name(0,spec.input),name(n,spec.output),
      edges.map(([k,x,y])=>[k,name(k,x),name(k+1,y)])]);
  };
  return checksum(lists.map(code).sort()[0]);
}
