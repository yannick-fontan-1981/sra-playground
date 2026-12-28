// An offline space of possible conditions. No observations, examples,
// answers or goals enter the constructor. Each anonymous letter denotes
// a distinction that a law *could* produce. A formula may condition a
// result, be an end in its own right, or become an operand again.
// Equivalence is always relative to the explicit finite horizon.
import {indices} from './collections.mjs';

const complexity=items=>1+items.reduce((t,v)=>t+v.size,0);
const unary=['not','before'];
const binary=['all','any'];
function parse(settings){
  const {width=2,memory=1,weight=5,limit=10000}=settings;
  if(![width,memory,weight,limit].every(Number.isSafeInteger)||width<1||memory<0||
    width*(memory+1)>10||weight<1||weight>18||limit<1)throw Error('Invalid imagination budget');
  return {width,memory,weight,limit};
}
// Histories are newest first. t=0 means now. No past value is silently
// filled in from the current state, or from a trace that has yet to exist.
export function patterns(width,memory){
  const n=width*(memory+1);
  if(!Number.isSafeInteger(n)||n<1||n>10||width<1||!Number.isInteger(width)||!Number.isInteger(memory)||memory<0)
    throw Error('Invalid finite domain');
  return indices(2**n).map(k=>indices(memory+1).map(i=>indices(width).map(j=>Boolean(k&(1<<(i*width+j))))));
}
export function readPossibility(term,history,offset=0){
  if(term.op==='event'){
    const q=history[offset]?.[term.letter];return typeof q==='boolean'?q:null;
  }
  if(term.op==='before')return readPossibility(term.parts[0],history,offset+1);
  const p=readPossibility(term.parts[0],history,offset);
  if(term.op==='not')return p===null?null:!p;
  const q=readPossibility(term.parts[1],history,offset);
  if(term.op==='all')return p===false||q===false?false:p===true&&q===true?true:null;
  if(term.op==='any')return p===true||q===true?true:p===false&&q===false?false:null;
  throw Error('Unknown operator');
}
export function namePossibility(t){
  if(t.op==='event')return 'x'+t.letter;
  return t.op+'('+t.parts.map(namePossibility).join(',')+')';
}
// On shorter prefixes unknown differs from false, so the equivalence key
// includes *all* history lengths. Do not reuse a quotient at a new horizon.
export function imagine(settings={}){
  const {width,memory,weight,limit}=parse(settings);
  const universe=indices(memory+1).flatMap(m=>patterns(width,m));
  const full=2**(width*(memory+1));
  const book=[],byWeight=indices(weight+1).map(()=>[]),seen=new Map();
  let duplicates=0,tested=0,cut=false;
  function add(t){
    if(cut)return;
    tested++;
    const signature=universe.map(u=>readPossibility(t,u));
    const key=signature.map(v=>v==null?'?':Number(v)).join('');
    if(seen.has(key)){duplicates++;return}
    if(book.length>=limit){cut=true;return}
    const truth=key.slice(-full);
    const item={t,id:book.length,signature:key,truth,variable:truth.includes('0')&&truth.includes('1')};
    book.push(item);seen.set(key,item);byWeight[t.size].push(item);
  }
  for(const letter of indices(width))add({op:'event',letter,size:1,lag:0});
  const combine=(op,...a)=>{
    const parts=a.map(v=>v.t),lag=Math.max(...parts.map(v=>v.lag))+Number(op==='before');
    if(lag<=memory)add({op,parts,lag,size:complexity(parts)});
  };
  for(let size=2;size<=weight&&!cut;size++){
    for(const v of byWeight[size-1])for(const op of unary)combine(op,v);
    for(let i=1;i<=(size-1)/2&&!cut;i++){
      const j=size-1-i;
      for(const a of byWeight[i]){
        if(cut)break;
        for(const b of byWeight[j]){
          if(cut)break;
          if(i===j&&a.id>=b.id)continue;
          for(const op of binary)combine(op,a,b);
        }
      }
    }
  }
  return {width,memory,weight,cut,tested,duplicates,book};
}
// Alternatives are not selected by their syntax. For this finite horizon
// group exactly equal predictions while retaining their provenance.
export function alternatives(space){
  const options=new Map();
  for(const q of space.book){
    if(!q.variable)continue;
    if(!options.has(q.truth))options.set(q.truth,{truth:q.truth,t:q.t,aliases:[]});
    options.get(q.truth).aliases.push(q.id);
  }
  return [...options.values()];
}
export function contrasting(terms,contexts,{remaining=Infinity,charge=()=>1}={}){
  // For two proposed ends, find a pair of situations where the preference
  // really reverses. A missing observation confers no preference.
  if(terms.length!==2)throw Error('Expect two rivals');
  const only=[null,null];
  for(const [j,h] of contexts.entries()){
    const p=terms.map(t=>readPossibility(t,h));
    if(p.includes(null)||p[0]===p[1])continue;
    const i=p[0]?0:1,cost=charge(h);
    if(!(cost>=0)||!Number.isFinite(cost)||cost>remaining)continue;
    if(!only[i]||only[i].cost>cost)only[i]={j,cost};
  }
  if(only.some(t=>!t))return;
  return only;
}
// Imagine that what changes is not a material result, but another rule.
// The two laws are functions, never the indexes of desired answers.
export function governed(term,history,alternatives,input){
  if(alternatives.length!==2)throw Error('Two possible dynamics required');
  const k=readPossibility(term,history);
  if(k==null)return;
  return alternatives[Number(k)](input);
}

// Structural regression of an imagined condition. Expand positive and
// negative alternatives symbolically, without any event sample or trace.
// A clause is a signed set of obligations over time. Resolve complements
// so that an incidental choice in a derivation need not become compulsory.
const subsumes=(a,b)=>a.every(x=>b.includes(x));
const normalize=a=>[...new Set(a)].sort((u,v)=>Math.abs(u)-Math.abs(v)||u-v);
function reduce(candidates,limit){
  const out=[];
  for(const c of candidates){
    const q=normalize(c);
    if(q.some(x=>q.includes(-x))||out.some(t=>subsumes(t,q)))continue;
    for(let k=out.length-1;k>=0;k--)if(subsumes(q,out[k]))out.splice(k,1);
    out.push(q);
    if(out.length>limit)return;
  }
  return out;
}
function close(xs,limit){
  let a=reduce(xs,limit);
  while(a){
    const next=a.slice();
    for(const [i,u] of a.entries())for(let j=0;j<i;j++){
      const v=a[j],except=u.filter(x=>v.includes(-x));
      if(except.length!==1)continue;
      const both=u.concat(v).filter(x=>Math.abs(x)!==Math.abs(except[0]));
      if(!a.some(t=>subsumes(t,both)))next.push(both);
    }
    if(next.length===a.length)return a;
    a=reduce(next,limit);
  }
}
// This is a deduction in a hypothetical universe. Simultaneous literal
// requests may be physically incompatible. No command is licensed here.
export function obligations(term,width,{positive=true,limit=192}={}){
  if(!Number.isInteger(width)||width<1||!Number.isInteger(limit)||limit<1)throw Error('Invalid clause budget');
  const solve=(v,wanted,lag)=>{
    if(v.op==='event'){
      if(!Number.isInteger(v.letter)||v.letter<0||v.letter>=width)throw Error('Unbound event');
      return [[(wanted?1:-1)*(lag*width+v.letter+1)]];
    }
    if(v.op==='not')return solve(v.parts[0],!wanted,lag);
    if(v.op==='before')return solve(v.parts[0],wanted,lag+1);
    if(!binary.includes(v.op))throw Error('Unknown connective');
    const a=solve(v.parts[0],wanted,lag),b=solve(v.parts[1],wanted,lag);
    if(!a||!b)return;
    return close((v.op==='all')===wanted?a.flatMap(x=>b.map(y=>x.concat(y))):a.concat(b),limit);
  };
  const clauses=solve(term,positive,0);
  if(!clauses)return {status:'budget'};
  const options=clauses.map(row=>row.map(v=>({
    letter:(Math.abs(v)-1)%width,ago:Math.floor((Math.abs(v)-1)/width),holds:v>0
  })).sort((a,b)=>b.ago-a.ago||a.letter-b.letter));
  return {status:!options.length?'contradiction':options[0].length?'conditional':'tautology',options};
}
