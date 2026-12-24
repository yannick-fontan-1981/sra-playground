// A hypothesis is a small expression over measurements on a sequence.
// Its spelling records its scope. Equal predictions on the training rows
// are not a reason to merge predicates on unseen words.
export function summarize(word){
  const counts=new Map(),blocks=[];
  for(const item of word){
    counts.set(item,(counts.get(item)??0)+1);
    if(blocks.at(-1)!==item)blocks.push(item);
  }
  return {word,counts,blocks,first:word[0],last:word.at(-1),length:word.length,
    distinct:counts.size,runs:blocks.length};
}
function grammar(alphabet,bound){
  const atoms=[];
  function add(name,family,price,check){
    atoms.push({name,family,price,check});
  }
  add('first = last','ends',1.5,w=>w.first===w.last);
  add('no equal neighbors','neighbors',2,w=>w.runs===w.length);
  add('no repeated block label','blocks',2.5,w=>w.runs===w.distinct);
  add('no repeated item','distinct',2,w=>w.distinct===w.length);
  add('palindrome','symmetry',2.5,w=>w.word.every((v,i)=>v===w.word.at(-1-i)));
  function quantities(name,family,limit,measure){
    for(let n=1;n<=limit;n++){
      add(name+' = '+n,family,2.7,word=>measure(word)===n);
      if(n<limit)add(name+' >= '+n,family,2.8,word=>measure(word)>=n);
    }
  }
  for(const c of alphabet){
    const n=w=>w.counts.get(c)??0;
    add('contains '+c,'contains',1.8,w=>n(w)>0);
    add('first = '+c,'first',2,w=>w.first===c);
    add('last = '+c,'last',2,w=>w.last===c);
    add('pair of '+c,'pair',2.6,w=>w.word.some((t,i)=>t===c&&w.word[i+1]===c));
    quantities('count('+c+')','count',bound,n);
    for(const v of alphabet)if(v!==c){
      add(c+' before '+v,'order',3,w=>w.word.indexOf(c)>=0&&w.word.indexOf(c)<w.word.lastIndexOf(v));
    }
  }
  quantities('length','length',bound,w=>w.length);
  quantities('distinct','diversity',alphabet.length,w=>w.distinct);
  quantities('blocks','runs',bound,w=>w.runs);
  return atoms;
}

function* words(domain,limit){
  const queue=[[]];
  for(const prefix of queue)for(const v of domain){
    const word=[...prefix,v];
    yield word;
    if(word.length<limit)queue.push(word);
  }
}
const verdict=(w,t)=>{
  const {a,b,op,invert}=t;
  const result=!b?a.check(w):op==='and'?a.check(w)&&b.check(w):op==='or'?a.check(w)||b.check(w):
    op==='iff'?a.check(w)===b.check(w):a.check(w)&&!b.check(w);
  return result!==invert?0:1;
};
function counterexample(accepted,evaluators,domain,limit){
  if(accepted.length<2)return;
  const first=evaluators.get(accepted[0]);
  let cost=0;
  for(const query of words(domain,limit)){
    if(++cost>1024)return;
    const w=summarize(query),choice=verdict(w,first);
    const rival=accepted.find((t,i)=>i&&choice!==verdict(w,evaluators.get(t)));
    if(rival)return {query,choice,opponent:rival.expression,other:1-choice};
  }
}
export function classify(examples,query,known=new Map()){
  if(!examples.length||!query.length||examples.length>60)return;
  const words=examples.map(t=>summarize(t.word));
  const y=summarize(query);
  const domain=[...new Set([...examples.flatMap(t=>t.word),...query])];
  const atoms=grammar(domain,Math.max(...words.map(t=>t.length),query.length));
  const all=(1n<<BigInt(words.length))-1n;
  const mask=test=>words.reduce((v,w,i)=>test(w,i)?v|(1n<<BigInt(i)):v,0n);
  const target=mask((_,i)=>examples[i].label===0);
  const accepted=[],evaluators=new Map();
  const attempt=(bits,left,op,right,predict,price)=>{
    if(bits!==target&&(bits^all)!==target)return;
    const invert=bits!==target;
    const priors=[left,right].filter(Boolean).map(t=>known.get(t.family)).filter(Boolean);
    accepted.push({expression:left.name+(op?' '+op+' '+right.name:''),left:left.family,
      right:right?.family,op,priors,price:price-0.1*priors.length,
      truth:[left.vote,right?.vote].filter(t=>t!=null),yes:invert?1:0,label:predict!==invert?0:1});
    evaluators.set(accepted.at(-1),{a:left,b:right,op,invert});
  };
  for(const a of atoms){
    a.bits=mask(a.check);a.vote=a.check(y);
    attempt(a.bits,a,undefined,undefined,a.vote,a.price);
  }
  const active=atoms.filter(t=>t.bits!==0n&&t.bits!==all);
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
    const a=active[i],b=active[j],price=a.price+b.price+1;
    if(a.bits===b.bits)continue;
    attempt(a.bits&b.bits,a,'and',b,a.vote&&b.vote,price);
    attempt(a.bits|b.bits,a,'or',b,a.vote||b.vote,price+0.1);
    attempt((a.bits^b.bits)^all,a,'iff',b,a.vote===b.vote,price+0.8);
    attempt(a.bits&(~b.bits&all),a,'without',b,a.vote&&!b.vote,price+0.5);
    attempt(b.bits&(~a.bits&all),b,'without',a,b.vote&&!a.vote,price+0.5);
  }
  if(!accepted.length)return;
  accepted.sort((a,b)=>a.price-b.price);
  const best=accepted[0],rival=accepted.find(t=>t.label!==best.label);
  const tied=accepted.filter(t=>t.price===best.price);
  const measured={counts:[...y.counts],blocks:y.blocks,ends:[y.first,y.last]};
  const contrast=counterexample(accepted,evaluators,domain,Math.max(...words.map(t=>t.length),query.length));
  return {best,rival,contrast,measured,compatible:accepted.length,ties:tied.length,
    dissent:accepted.filter(t=>t.label!==best.label).length};
}
