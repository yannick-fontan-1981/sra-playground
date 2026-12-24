import { row,join } from '../sic/algebra/relations.ts';

// A rewrite is a relation between words in two alphabets. Keep witnesses
// for alternative segmentations rather than assuming one sign per rule.
const key=a=>JSON.stringify(a);
const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const prefix=(a,b,i)=>b.every((t,j)=>t===a[i+j]);
const mod=(i,n)=>(i%n+n)%n;
function channels({rules,from,to},single) {
  const results=[];
  const walk=(c,seen,path)=>{
    if(c===to.c&&path.length){results.push(path);return}
    if(seen.includes(c)||single&&path.length)return;
    const next=new Map();
    for(const [i,r]of rules.entries()){
      if(r.from.c!==c)continue;
      if(!next.has(r.to.c))next.set(r.to.c,[]);
      next.get(r.to.c).push(i);
    }
    for(const [dest,ids]of next)walk(dest,[...seen,c],[...path,ids]);
  };
  walk(from.c,[],[]);
  return results;
}

function forward(words,ids,rules,limit) {
  const left=[],right=[];
  for(const i of ids)right.push(row({rule:i,chunk:key(rules[i].from.tokens)},'rule/'+i));
  for(const size of new Set(ids.map(i=>rules[i].from.tokens.length))){
    for(let i=0;i<=words.length-size;i++){
      left.push(row({offset:i,chunk:key(words.slice(i,i+size))},'observation/'+i));
    }
  }
  const matches=join(left,right,['chunk'],limit);
  if(matches.status!=='complete')return;
  const at=new Map();
  for(const {values:{offset,rule}} of matches.rows){
    if(!at.has(offset))at.set(offset,[]);
    at.get(offset).push(rule);
  }
  return at;
}

export function translate(scene,options={}) {
  let work=0;
  const {limit=10000,single=false}=options;
  const {from,to,rules}=scene;
  const answers=[];
  for(const path of channels(scene,single)){
    let layer=[{out:from.tokens,chain:[]}];
    for(const ids of path){
      const next=[];
      for(const {out:words,chain} of layer){
        const at=forward(words,ids,rules,limit-work);
        if(!at)return;
        const walk=(pos,out,taken)=>{
          if(++work>limit)return;
          if(pos===words.length){
            next.push({out,chain:[...chain,{out,taken}]});
            return;
          }
          for(const i of at.get(pos)??[]){
            const rule=rules[i];
            walk(pos+rule.from.tokens.length,out.concat(rule.to.tokens),[...taken,i]);
          }
        };
        walk(0,[],[]);
        if(work>limit)return;
      }
      layer=next;
    }
    for(const a of layer)if(a.out.length===to.tokens.length)answers.push(a);
  }
  return {work,answers};
}

export function shift(tokens,cycle,n) {
  if(!cycle?.length||!tokens.every(x=>cycle.includes(x)))return;
  return tokens.map(x=>cycle[mod(cycle.indexOf(x)+n,cycle.length)]);
}
const signed=(v,n)=>2*v>n?v-n:v;

export function offsets(items,cycles,targets) {
  const edits=[];
  for(let i=0;i<items.length;i++){
    const {tokens,c}=items[i],cycle=cycles.get(c);
    const want=targets[i];
    if(!want||same(tokens,want)){edits.push(0);continue}
    const k=cycle?.findIndex((_,v)=>same(shift(tokens,cycle,v)??[],want));
    if(k==null||k<0)return;
    edits.push(signed(k,cycle.length));
  }
  return edits;
}

// An optimal open walk on a ring can turn once at a visited endpoint.
// A removed arc cuts the ring into a line. Try each possible cut.
export function editWalk(offsets,start) {
  const n=offsets.length,active=offsets.flatMap((v,i)=>v?[i]:[]);
  let best;
  for(const dir of [1,-1]){
    const dist=active.map(i=>mod(dir*(i-start),n));
    for(const first of [0,...dist]){
      const remaining=dist.filter(d=>d>first);
      const back=remaining.length?first+n-Math.min(...remaining):0;
      if(best&&first+back>=best.length)continue;
      best=Array(first).fill(dir).concat(Array(back).fill(-dir));
    }
  }
  const input=[],edits=offsets.slice();
  let i=start;
  for(let j=0;j<=best.length;j++){
    for(let k=0;k<Math.abs(edits[i]);k++)input.push(edits[i]>0?1:2);
    edits[i]=0;
    if(j===best.length)break;
    const d=best[j];
    input.push(d>0?4:3);
    i=mod(i+d,n);
  }
  return input;
}

// Equal inputs in the same channel must agree under a functional
// interpretation. Constraints include rows that the chosen parse did not
// need. Changing a visible rule changes the entire proposed grammar.
export function consistentBindings(rules,bound) {
  const observed=new Map();
  for(const [i,{from,to}] of rules.entries()){
    const input=bound.get(2*i)?.word??from.tokens;
    const output=bound.get(2*i+1)?.word??to.tokens;
    const id=key([from.c,to.c,input]);
    if(observed.has(id)&&!same(observed.get(id),output))return false;
    observed.set(id,output);
  }
  return true;
}

// Reverse the question. Both the source and destination phrase are now
// fixed. Search for consistent edits to the rules. Reusing a rule requires
// reusing its bindings. Intermediate words are shared across stages.
export function induceRules(scene,cycles,options={}) {
  const {from,to,items,cursor}=scene;
  const {single=false,limit=250000}=options;
  const choices=items.map(({tokens,c})=>{
    const order=cycles.get(c);
    return order?.map((_,i)=>({word:shift(tokens,order,i),n:signed(i,order.length)}))
      .filter(t=>t.word).sort((a,b)=>Math.abs(a.n)-Math.abs(b.n))??[];
  });
  const bound=new Map(),unique=new Set();
  let best,work=0;
  const values=i=>bound.has(i)?[bound.get(i)]:choices[i];

  for(const path of channels(scene,single)){
    const solve=(j,input,left,out,taken,chain,price)=>{
      if(++work>limit||best&&price>best.actions.length)return;
      const last=j===path.length-1;
      if(left===input.length){
        const stages=[...chain,{out,taken}];
        if(!last)return solve(j+1,out,0,[],[],stages,price);
        if(!same(out,to.tokens)||options.functional&&!consistentBindings(scene.rules,bound))return;
        const edits=items.map((_,k)=>bound.get(k)?.n??0);
        const code=key(edits);
        if(unique.has(code))return;
        unique.add(code);
        const actions=editWalk(edits,cursor);
        if(!best||actions.length<best.actions.length)best={actions,edits,stages};
        return;
      }
      for(const i of path[j]){
        const x=i*2,y=x+1;
        for(const a of values(x)){
          if(!prefix(input,a.word,left))continue;
          for(const b of values(y)){
            if(last&&!prefix(to.tokens,b.word,out.length))continue;
            const newBinding=!bound.has(x);
            if(newBinding){
              bound.set(x,a);
              bound.set(y,b);
            }
            const cost=newBinding?Math.abs(a.n)+Math.abs(b.n):0;
            solve(j,input,left+a.word.length,out.concat(b.word),[...taken,i],chain,price+cost);
            if(newBinding){
              bound.delete(x);
              bound.delete(y);
            }
            if(work>limit)return;
          }
        }
      }
    };
    solve(0,from.tokens,0,[],[],[],0);
    if(work>limit)return;
  }
  return {work,best,feasible:unique.size};
}

export function chooseEdits(scene,cycles,options={}) {
  if(scene.edit==='rules'){
    if(options.frozen)return;
    const result=induceRules(scene,cycles,options);
    if(result?.best)return {...result.best,work:result.work,feasible:result.feasible};
    return;
  }
  const answers=translate(scene,options);
  if(!answers)return;
  const feasible=new Set();
  let best;
  for(const {out,chain}of answers.answers){
    const edits=offsets(scene.items,cycles,out.map(t=>[t]));
    if(!edits)continue;
    feasible.add(key(edits));
    const actions=editWalk(edits,scene.cursor);
    if(!best||actions.length<best.actions.length)best={actions,edits,stages:chain};
  }
  if(best)return {...best,work:answers.work,feasible:feasible.size};
}
