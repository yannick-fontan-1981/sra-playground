// The same derivation can be read in both directions. A premise may
// itself contain the variables when both sides of a consequence are
// known. Domains are reachable whole values, so a coupled change never
// turns into several fictitious independent choices.
import {indices} from './collections.mjs';
import {paths,transduce,routeStudy} from './equations.mjs';
import {witness,priceWitness} from './table-trials.mjs';

function propagate(domains,constraints){
  let changed;
  const narrow=([i,x],[j,y])=>{
    const own=domains[i],other=domains[j];
    if(!own.length||!other.length)return false;
    const left=own.filter(a=>i===j?a.word[x]===a.word[y]:other.some(b=>b.word[y]===a.word[x]));
    if(!left.length)return false;
    if(left.length<own.length){domains[i]=left;changed=true}
    return true;
  };
  do {
    changed=false;
    for(const [x,y]of constraints)if(!narrow(x,y)||!narrow(y,x))return;
  }while(changed);
  return {domains,constraints};
}
export function constrain(state,as,bs){
  if(as.length!==bs.length)return;
  const constraints=state.constraints.concat(as.map((k,i)=>[k,bs[i]]));
  return propagate(state.domains.slice(),constraints);
}

function candidates(state,stats,keep){
  if(++stats.combinations>stats.limit){stats.cut=true;return}
  const {domains,constraints}=state;
  const participating=new Set(constraints.flatMap(([a,b])=>[a[0],b[0]]));
  const open=[...participating].filter(i=>domains[i].length>1);
  if(!open.length){keep(domains.map(d=>d[0]));return}
  const i=open.sort((a,b)=>domains[a].length-domains[b].length)[0];
  for(const x of domains[i]){
    if(stats.cut)return;
    const less=domains.slice();
    less[i]=[x];
    const reduced=propagate(less,constraints);
    if(reduced)candidates(reduced,stats,keep);
  }
}
function deterministic(route,read){
  return route.every(({edges})=>{
    const seen=new Map();
    for(const [i,j]of edges){
      const key=JSON.stringify(read(i)),value=JSON.stringify(read(j));
      if(seen.has(key)&&seen.get(key)!==value)return false;
      seen.set(key,value);
    }
    return true;
  });
}
export function complete(data,domains,options={}){
  const {words,links,question:[from,to]}=data;
  if(domains.length!==words.length||domains.some((d,i)=>!d.length||d.some(t=>t.word.length!==words[i].members.length)))return;
  const slots=words.map((w,i)=>indices(w.members.length).map(j=>[i,j]));
  const read=i=>slots[i];
  const routes=paths(links,words,words[from].kind,words[to].kind,options.noCompose?1:4);
  const stats={work:0,combinations:0,feasible:0,cut:false,limit:options.limit??30000};
  let best,score=Infinity,selected;
  const alternatives=[],reverseChecks=[],seen=new Set();
  let sampled=0;
  for(const route of routes){
    if(best&&best.visits.length<route.length)break;
    const accept=(state,output,visits)=>{
      if(stats.cut)return;
      const reduced=constrain(state,output,slots[to]);
      if(!reduced)return;
      candidates(reduced,stats,assignments=>{
        const read=i=>assignments[i].word;
        if(!deterministic(route,read))return;
        // With no evidence orienting a relation, prefer an explanation
        // whose converse also accounts for the visible pair.
        const reverse=route.slice().reverse().map(t=>({edges:t.edges.map(([i,j])=>[j,i])}));
        const converse=!options.noReciprocity&&deterministic(reverse,read)?transduce(read(to),reverse,read):undefined;
        const consistent=(proof,index)=>!!proof&&!proof.cut&&!!proof.answers.length&&
          proof.answers.every(t=>JSON.stringify(t.word)===JSON.stringify(read(index)));
        const reciprocal=consistent(converse,from);
        const record=options.tableTrials&&sampled++<64&&alternatives.length<24;
        const inferior=!reciprocal&&best?.reciprocal;
        if(!record&&inferior)return;
        const edits=assignments.reduce((n,t)=>n+t.cost,0);
        const travel=options.price?.(assignments)??0;
        const cost=edits+travel;
        const expensive=cost>score&&!!best?.reciprocal===reciprocal;
        if(!Number.isFinite(cost)||!record&&expensive)return;
        // Check competing parses, including rules unused in this proof.
        const proof=transduce(read(from),route,read);
        if(!consistent(proof,to))return;
        if(options.excluded?.has(JSON.stringify(assignments.map(t=>t.word))))return;
        if(record){
          const code=JSON.stringify(assignments.map(t=>t.word));
          if(!seen.has(code)){
            alternatives.push(assignments);reverseChecks.push(reciprocal);seen.add(code);
          }
        }
        if(inferior||expensive)return;
        stats.feasible++;
        if(cost>=score&&!!best?.reciprocal===reciprocal)return;
        selected=route;
        score=cost;
        best={assignments,visits,cost,reciprocal,...options.price&&{edits,travel}};
      });
    };
    const r=transduce(slots[from],route,read,{initial:{domains,constraints:[]},match:constrain,accept,limit:stats.limit-stats.work});
    stats.work+=r.work;
    if(r.cut||stats.cut)return;
  }
  if(best&&options.tableTrials){
    const read=i=>best.assignments[i].word;
    best.study={...routeStudy(read(from),selected,read,read(to)),
      contrast:witness(alternatives.map(a=>a.map(t=>t.word)),reverseChecks),
      offers:priceWitness(alternatives,domains,options.price),
      bounded:sampled>64||alternatives.length===24};
  }
  if(best)return {...best,stats};
}
