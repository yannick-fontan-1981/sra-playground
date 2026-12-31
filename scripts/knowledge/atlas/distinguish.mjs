// Audit outside the pilot. A counterexample is a witness on shared inputs,
// not a proof of semantic independence on all possible encodings.
import {fileURLToPath} from 'node:url';
import {applyForm,domains,equal,normalize} from '../../../src/gsa/knowledge/atlas/contracts.mjs';
import {readAtlas} from './files.mjs';

export const shape={b:'truth',z:'number',n:'number',r:'number',i:'pair',p:'pair',
  bits:'vector',seq:'vector',set:'vector',line:'vector',path:'pairs',cells:'pairs',windows:'pairs',
  edges:'pairs',rows:'table',sets:'table',matrix:'table',grid:'table',arcs:'triples'};
const basic=[0,1,2,-1,3,-2,4,5,7,9,10,0.5,-0.5,0.25,0.75];
const pairs=[[0,0],[1,1],[0,1],[1,0],[1,2],[0,2],[2,3],[2,0],[2,1],[1,-1],[-1,0],
  [-1,1],[0,-1],[3,5],[2,2],[3,0],[3,3],[-1,-1],[-2,3]];
const vec=[[],[0],[1],[2],[-1],[0,0],[0,1],[1,0],[1,1],[0,2],[1,2],[2,1],[1,3],[0,1,2],
  [1,0,1],[1,1,0],[0,0,1],[0,2,1],[1,2,3],[1,2,1],[0,1,0,1],[0,1,2,3],[1,-1],[-1,0,1],
  [2,3,5],[1,1,1],[3,1,1,2],[1,3,2,4],[2,0,3,1],[4,3,2,1],[3,2,1],[0.25,0.75],[0,0,0,0],[0,0,1,1],[1,1,0,0],[1,0,1,0],[0,1,1,0],[1,0,0,1],[0,0,0,0,0],[0,1,2,3,4]];
const pairSeq=[[],...pairs.slice(0,8).map(p=>[p]),[[0,0],[1,1]],[[0,1],[1,0]],[[0,1],[1,2]],[[0,0],[0,1]],
  [[0,0],[1,0]],[[0,0],[2,0]],[[0,1],[2,3]],[[1,2],[3,5]],[[0,2],[1,3]],[[0,2],[0,1]],
  [[0,0],[1,0],[0,1]],[[0,1],[1,2],[2,0]],[[0,1],[0,2],[1,2]],[[0,1],[1,2],[2,3]],
  [[0,0],[1,0],[1,1],[0,1]],[[1,1],[1,2],[2,3],[0,1]],[[0,1],[0,2],[1,3],[2,3]]];
const table=[...pairSeq,[[0,1,2,3]],[[0,1,1,1],[0,1,1,2]],[[0,1,2],[1,2,3]],[[0,0,1],[1,0,0]],[[0,1,2,3],[1,1,2,3]],[[0,0],[1,0],[0,1],[1,1]],[[0,1],[0,0],[1,0],[1,1]],[[]],[[0]],[[1]],[[0],[1]],[[1],[1]],[[0],[]],[[0,1],[1]],
  [[0],[0,1]],[[1,2],[0],[0]],[[1,0,0],[0,1,0],[0,0,1]],[[1,2,3],[3,2,1]],[[0,1,0],[0,0,1],[0,0,0]],
  [[0,1,0],[1,0,1],[0,1,0]],[[1,2,0],[2,0,1],[0,1,2]]];
const samples={truth:[false,true],number:basic,pair:pairs,vector:vec,pairs:pairSeq,table,
  triples:[[],[[0,1,1]],[[0,1,2],[1,2,1]],[[0,1,1],[1,0,2]],[[0,1,2],[0,2,1],[2,1,0]]]};
export const banks=Object.fromEntries(Object.keys(domains).map(k=>[k,samples[shape[k]].filter(domains[k])]));
export const units=xs=>xs.map(t=>shape[t.type]);
const signature=f=>units(f.roles).sort().join(',')+'->'+shape[f.effect.type];
export function* permutations(left,right,prefix=[]){
  if(prefix.length===right.length){yield prefix;return}
  for(let i=0;i<left.length;i++)if(!prefix.includes(i)&&left[i]===right[prefix.length])
    yield* permutations(left,right,[...prefix,i]);
}
export function* common(f,g,order,fixtures){
  const toOther=row=>order.map(i=>row[i]);
  const good=(items,row)=>items.every(({type},i)=>domains[type](row[i]));
  for(const [form,other] of [[f,g],[g,f]])for(const example of fixtures.get(form.id)){
    const args=example.slice(0,-1);
    const mapped=form===f?toOther(args):args.map((_,j)=>args[order.indexOf(j)]);
    if(good(other.roles,mapped))yield form===f?args:mapped;
  }
  const choices=f.roles.map(({type},i)=>banks[type].filter(domains[g.roles[order.indexOf(i)].type]));
  const count=choices.reduce((n,t)=>n*t.length,1);
  // Enumerate the smallest tuples as well as a deterministic dispersed sample.
  for(let i=0;i<Math.min(32,count);i++){
    let k=i;
    yield choices.map(bank=>{const v=bank[k%bank.length];k=Math.floor(k/bank.length);return v});
  }
  let seed=4021;
  for(let i=0;i<180&&count>32;i++)yield choices.map(bank=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return bank[Math.floor(seed/4294967296*bank.length)];
  });
}

// Constant and spelling changes require a manual review, even when
// their current thresholds split the finite examples.
export function skeleton(f){
  return f.compute.toString().replace(/\s+/g,' ').replace(/\b\d+(?:\.\d+)?\b/g,'#')
    .replace(/\b[a-zA-Z_$][\w$]*\b/g,(id,i,s)=>s[i-1]==='.'||
      ['if','return','else','for','while','const','let','true','false','undefined','new','of'].includes(id)?id:'_')
    .replace(/\s+/g,'');
}

export function compare(f,g,fixtures){
  let n=0,nearest;
  for(const order of permutations(units(f.roles),units(g.roles))){
    let different,commonResult,overlap=0;
    for(const args of common(f,g,order,fixtures)){
      const a=applyForm(f,args),b=applyForm(g,order.map(i=>args[i]));
      if(a.status!=='found'||b.status!=='found')continue;
      overlap++;
      if(!equal(a.value,b.value))different??={args,order,a:a.value,b:b.value};
      else commonResult=true;
      if(different&&(f.effect.type!=='b'||commonResult))break;
    }
    n++;
    if(!different||f.effect.type==='b'&&!commonResult)
      return {n,issue:!overlap?'no common sample':!different?'unseparated':'possible complement',order};
    nearest??=different;
  }
  return {n,witness:nearest};
}
export function audit(forms,probes){
  const seen=new Map(),structure=new Map(),flags=[],examples=new Map(),untested=[],faults=[];
  let comparisons=0,alignments=0;
  const influences=new Map(),coverage=new Map();
  for(const f of forms){
    const sig=signature(f),code=skeleton(f);
    const checked=new Map();
    coverage.set(f.id,0);
    for(const ex of probes.get(f.id)){
      const a=ex.slice(0,-1),expected=ex.at(-1);
      let predicted;
      try{
        predicted=applyForm(f,a);
        if(expected===null?predicted.status!=='inapplicable':
          predicted.status!=='found'||!equal(normalize(f.effect.type,expected),predicted.value))
          faults.push({id:f.id,ex,predicted});
      }catch(e){faults.push({id:f.id,ex,error:e.message});continue}
      if(predicted.status!=='found')continue;
      // Is a declared role ever relevant, holding the others fixed?
      for(const [i,role] of f.roles.entries()){
        if(checked.has(i))continue;
        for(const value of [...probes.get(f.id).map(ex=>ex[i]),...banks[role.type]]){
          const args=a.slice();args[i]=value;
          try{
            const b=applyForm(f,args);
            if(b.status==='found'&&!equal(b.value,predicted.value)){
              checked.set(i,{role:role.role,args:a,replacement:value,first:predicted.value,second:b.value});
              break;
            }
          }catch(e){faults.push({id:f.id,args,error:e.message});break}
        }
      }
    }
    influences.set(f.id,[...checked.entries()].sort(([a],[b])=>a-b).map(([,v])=>v));
    for(const [i,r] of f.roles.entries())if(!checked.has(i))untested.push(f.id+' '+r.role);
    for(const g of structure.get(code)??[])flags.push({a:f.id,b:g.id,issue:'anonymized structure'});
    if(!structure.has(code))structure.set(code,[]);
    structure.get(code).push(f);
    for(const g of seen.get(sig)??[]){
      comparisons++;
      try{
        const c=compare(f,g,probes);
        alignments+=c.n;
        if(c.issue)flags.push({a:f.id,b:g.id,issue:c.issue,order:c.order});
        else {
          const {args,order,a,b}=c.witness;
          for(const x of [f,g])coverage.set(x.id,coverage.get(x.id)+1);
          const reverse=order.map((_,i)=>order.indexOf(i));
          // Store a directly replayable comparison in the subject's argument order.
          for(const [subject,opponent,witness] of [
            [f,g,{args,order,a,b}],
            [g,f,{args:order.map(i=>args[i]),order:reverse,a:b,b:a}]
          ]){
            const old=examples.get(subject.id);
            const rank=(subject.topic===opponent.topic?2:0)+(subject.family===opponent.family?1:0);
            if(!old||old.rank<rank)examples.set(subject.id,{other:opponent.id,rank,...witness});
          }
        }
      }catch(e){faults.push({id:f.id,other:g.id,error:e.stack.slice(0,300)})}
    }
    if(!seen.has(sig))seen.set(sig,[]);
    seen.get(sig).push(f);
  }
  const counts={forms:forms.length,shapes:seen.size,comparisons,alignments,paired:examples.size,
    flags:flags.length,unused:untested.length,faults:faults.length};
  return {counts,flags,untested,faults,examples,influences,coverage};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const {forms,probes}=await readAtlas(process.argv[2]);
  const report=audit(forms,probes);
  console.log(report.counts,report.flags.slice(0,40),report.untested.slice(0,30),report.faults.slice(0,10));
  if(report.faults.length||report.flags.length||report.untested.length)process.exitCode=1;
}
