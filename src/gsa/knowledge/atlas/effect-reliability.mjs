// Re-evaluate propositions as measurements, without access to their
// future outcomes. Learn a condition only when it predicts prior trials
// better out of sample than pooling all trials of the same operation.
import {account} from './consult.mjs';
import {compileAtlas} from './catalogue.mjs';

const split='reasoning.induction.decision';
let atlas;
const dim=n=>n>0?Math.floor(Math.log2(n))+1:0;
const bucket=(samples,j)=>Map.groupBy(samples,s=>s.x[j]);
const count=samples=>samples.reduce((n,r)=>n+Number(r.y),0);
function directSplit(samples){
  function purity(rows){
    const p=count(rows);
    return (p*p+(rows.length-p)**2)/rows.length;
  }
  let best=purity(samples),chosen=-1;
  for(let j=0;j<samples[0].x.length;j++){
    let total=0;
    for(const a of bucket(samples,j).values())total+=purity(a);
    if(total>best+1e-10){best=total;chosen=j}
  }
  return chosen;
}

// Log likelihood of each observation given only the others. A solitary
// indicator cannot give itself a probability of one.
function heldOut(examples){
  if(!examples.length)return 0;
  const n=examples.length,p=count(examples);
  return (p?p*Math.log(p/(n+1)):0)+(p<n?(n-p)*Math.log((n-p)/(n+1)):0);
}
function context(samples,q,options){
  let j=-1;
  if(!options.pooled&&samples.length>1){
    if(q){
      const query=q.ask(split,{
        [split+'#features']:samples.map(t=>t.x),
        [split+'#labels']:samples.map(t=>Number(t.y))
      },'recurring-effect');
      j=query.value??-1;
    }else j=directSplit(samples);
  }
  if(j<0)return {j:-1};
  const parts=bucket(samples,j);
  const gain=Array.from(parts.values()).reduce((n,t)=>n+heldOut(t),0)-heldOut(samples);
  return gain>1e-9||options.gini?{j,parts,gain}:{j:-1,rejected:j,gain};
}

function attributes(p,command){
  const {body,changes,separate,same,origin,destination}=p.hypothesis;
  const {confirmed=0,rejected=0,known=0}=p.source;
  const vertical=origin&&origin[0]===destination[0],horizontal=origin&&origin[1]===destination[1];
  return [command.p?0:command.d,dim(changes.length),Number(!!body),Number(!!separate),
    Number(!!same),Math.sign(confirmed-rejected),Number(known>1),Number(!!vertical)+2*Number(!!horizontal),
    Number(!!command.p&&changes.some(([x,y])=>x===command.p[0]&&y===command.p[1]))];
}
const eventKey=(c,y)=>JSON.stringify([c.family,c.x,y]);
function makeRows({claims,command}){
  return claims.map(({hypothesis,source,origin,index,preferred},id)=>{
    const family=origin+'/'+source.type;
    const x=attributes({hypothesis,source},command);
    return {id,index,family,x,preferred,origin,weight:hypothesis.changes.length};
  });
}
function prefer(a,b){
  return b.reliability-a.reliability||Number(b.preferred)-Number(a.preferred)||
    Number(b.origin==='fragment')-Number(a.origin==='fragment')||b.weight-a.weight;
}

export function createReliability(options={}){
  if(!options.direct)atlas??=compileAtlas();
  const history=new Map();
  let pending;
  function boundary(){
    history.clear();pending=undefined;
  }
  function predict(input){
    if(pending)throw Error('Missing return');
    const claims=makeRows(input);
    if(claims.length>32)throw Error('Too many alternatives');
    const q=options.direct?undefined:account(atlas,{limit:32,withdraw:options.withdraw??[]});
    const calculated=new Map(),estimates=[];
    for(const c of claims){
      if(options.nominees&&!c.preferred)continue;
      if(options.isolated&&c.origin==='fragment')continue;
      const samples=history.get(c.family)??[];
      if(!calculated.has(c.family))
        calculated.set(c.family,context(samples,q,options));
      const {j,parts,gain,rejected}=calculated.get(c.family);
      const examples=parts?.get(c.x[j])??samples;
      const good=count(examples),n=examples.length;
      const reliability=(good+1)/(n+2);
      estimates.push({...c,j,gain,rejected,good,n,reliability});
    }
    const sorted=estimates.filter(t=>options.obligate||t.reliability>=0.5).sort(prefer);
    const [best,next]=sorted;
    const undecided=!!(best&&next&&!prefer(best,next)&&!best.preferred);
    const selected=undecided||!best?-1:best.id;
    pending={claims,selected};
    return {selected,estimates,reason:undecided?'rivals':!best?claims.length?'unsupported':'empty':
      best.n?'tested':'provisional',branches:q?.cost.branches??0};
  }
  function observe(results){
    if(!pending||results.length!==pending.claims.length)throw Error('Invalid measurement');
    const {claims,selected}=pending;
    pending=undefined;
    const seen=new Set();
    for(const c of claims){
      if(options.selectedOnly&&selected!==c.id||options.nominees&&!c.preferred||
        options.isolated&&c.origin==='fragment')continue;
      const y=results[c.id];
      if(typeof y!=='boolean')continue;
      const id=eventKey(c,y);
      if(seen.has(id))continue;
      seen.add(id);
      let list=history.get(c.family);
      if(!list){list=[];history.set(c.family,list)}
      list.push({x:c.x,y});
      if(list.length>64)list.shift();
    }
  }
  return {predict,observe,boundary};
}
