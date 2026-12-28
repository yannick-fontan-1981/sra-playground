// Enumerate programs, not a list of named manoeuvres. Repeated execution
// of one program is cheap even if its individual displacements are not.
// Keep shortcuts through another editable state as separate subproblems.
import {initialState,issue,responses,stamp,tick,copy,success} from './instructions.mjs';
import {backwardSupports} from './backward-supports.mjs';

export function editWord(old,target){
  const keep=new Set();
  let j=0;
  for(let i=0;i<old.length&&j<target.length;i++)if(old[i]===target[j]){keep.add(i);j++}
  const edits=[];
  for(let i=old.length-1;i>=0;i--)if(!keep.has(i))edits.push({remove:i});
  for(;j<target.length;j++)edits.push({add:target[j]});
  return edits;
}
export function* permutations(list){
  if(!list.length){yield [];return}
  for(const i of list)for(const rest of permutations(list.filter(t=>t!==i)))yield [i,...rest];
}
export function stable(field,stages,limit=120){
  let s=initialState(field),orders=0;
  for(const {word,calls}of stages){
    if(!field.pads.has(s.p[0])||word.length>field.capacity)return;
    s.word=word;s.h[0]=word.length;
    for(let j=0;j<calls;j++){
      const actors=s.p.flatMap((p,i)=>i&&p>=0?[i]:[]);
      let next,count=0;
      for(const order of permutations(actors)){
        if(++count>limit)return;
        const n=tick(field,s,order);
        if(next&&stamp(n)!==stamp(next)&&!(success(n)&&success(next)))return;
        next=n;orders++;
      }
      s=next;
    }
  }
  return success(s)?{orders}:undefined;
}
const cost=stages=>stages.reduce((n,t)=>n+t.edits.length+t.calls,0);
const live=s=>s.word.slice(0,s.h[0]);

// Try small alphabets of words first. The continuation table favours
// compact prefixes at the same physical junction. This is a search
// preference, not a proof that a forgotten word has no further value.
export function synthesize(field,left,options={}){
  const {limit=120000,maxCalls=left,maxStages=3}=options;
  let best,ceiling=left+1,examined=0,trials=0,branches=0,rejected=0,cut=false;
  const start=initialState(field),todo=new Map();
  const initial={state:start,stages:[],paid:0};
  function accept(stages){
    const total=cost(stages);
    if(total>=ceiling)return;
    const robust=stable(field,stages);
    if(!robust){rejected++;return}
    best={stages,cost:total,...robust};ceiling=total;
  }
  function explore(node,depth,waiting,expand){
    const {state,stages,paid}=node,prior=live(state);
    if(paid+1>=ceiling||stages.length>=maxStages)return;
    const buffer=[];
    const slot=(word,calls)=>{
      const w=word.slice();
      return {word:w,calls,edits:editWord(prior,w)};
    };
    function evaluate(q,edits){
      const budget=Math.min(maxCalls,ceiling-1-paid-edits);
      if(!budget)return;
      let s=copy(q);
      s.word=buffer;
      s.h[0]=buffer.length;
      responses(field,s);
      for(let i=1;i<=budget&&paid+edits+i<ceiling;i++){
        trials++;
        if(s.p[0]<0)break;
        if(success(s)){
          accept([...stages,slot(buffer,i)]);
          break;
        }
        if(expand&&paid+edits+i+1<ceiling&&field.pads.has(s.p[0])){
          const id=s.p.join()+'/'+s.h.slice(1).join();
          const score=paid+edits+i+s.h[0];
          const other=waiting.get(id);
          if(!other||score<other.score){
            const step=slot(buffer,i);
            const reduced={p:s.p.slice(),h:s.h.slice(),word:step.word};
            waiting.set(id,{state:reduced,stages:[...stages,step],paid:paid+edits+i,score});
          }
        }
        if(i>=budget||paid+edits+i+1>=ceiling)break;
        const n=tick(field,s);
        if(n.p.every((p,k)=>p===s.p[k]&&n.h[k]===s.h[k]))break;
        s=n;
      }
    }
    function visit(prefix,source,retained,appending){
      for(const c of field.alphabet){
        if(examined>=limit){cut=true;return}
        const k=appending?-1:prior.indexOf(c,source);
        const found=k>=0;
        const kept=retained+Number(found);
        const len=buffer.length+1;
        const edits=prior.length+len-2*kept;
        const bound=found?k+1-kept:edits;
        if(bound+paid+1>=ceiling)continue;
        examined++;
        const q=copy(prefix);
        issue(field,q,0,c);
        if(q.p[0]<0)continue;
        buffer.push(c);
        if(edits+paid+1<ceiling)evaluate(q,edits);
        if(len<depth&&bound+paid+1<ceiling)visit(q,k+1,kept,!found);
        buffer.pop();
      }
    }
    visit(state,0,0,false);
  }
  // A constructive upper bound may solve a long word even if the
  // enumeration runs out. Its terminal suffix must pass the same
  // response-order and editing checks as any enumerated candidate.
  if(options.backwardPush&&maxStages>=1&&maxCalls>=1){
    const path=backwardSupports(field,start,field.capacity,options.supportLimit);
    if(path){
      const edits=editWord(live(start),path.word);
      accept([{word:path.word,calls:1,edits}]);
      if(best)best.supports=path;
    }
  }
  const quick=Math.min(field.capacity,5);
  explore(initial,quick,todo,true);
  let pending=todo;
  for(let n=1;n<maxStages&&!best&&!cut;n++){
    const next=new Map();
    const ranking=[...pending.values()].sort((a,b)=>a.score-b.score);
    for(const node of ranking.slice(0,32)){
      branches++;
      explore(node,Math.min(quick+1,field.capacity),next,n+1<maxStages);
      if(cut||best)break;
    }
    pending=next;
  }
  if(!best&&!cut&&quick<field.capacity)
    explore(initial,Math.min(field.capacity,left),todo,false);
  return {best,examined,trials,branches,rejected,cut};
}
