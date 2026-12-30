// An unchanged observation can conceal a transition. A learner may split
// the context of an operation only after seeing different replies at the
// same public observation. It keeps the inert alternative until then.
import {requirements,testRequirements} from './requirements.mjs';
import {valueOfTests} from './decision-value.mjs';
import {opKey} from './effects.mjs';
import {channel} from './case-evidence.mjs';

export const historyLimits=Object.freeze({entries:32,prior:8,operands:8,probes:8,terms:32,attempts:64,variants:32});
const token=c=>({id:opKey(c),kind:channel(c)});
const same=(a,b)=>a.id===b.id;
const unique=a=>[...new Set(a)];
const count=(axis,history,target)=>{
  let n=0;
  for(const x of history){
    if(axis.scope==='all'||axis.scope==='mode'&&x.kind===target.kind||
      axis.scope==='same'&&same(x,target)||axis.scope==='other'&&!same(x,target)||
      axis.scope==='member'&&x.id===axis.id)n++;
  }
  return n;
};
const describe=(terms,history,target)=>terms.map(t=>count(t,history,target)>=t.minimum);
const bounded=r=>r.length<=historyLimits.prior;

// Discover how many earlier interventions of which kind could be
// relevant. A constant operation name can only come from this episode.
// A projected count threshold must separate two observed cardinalities.
export function deriveContext(samples,target,{width=2,attempts=historyLimits.attempts}={}){
  const seen=new Set(),rows=[];
  for(let i=samples.length-1;i>=0&&rows.length<historyLimits.entries;i--){
    const r=samples[i];
    if(!same(r.action,target)||seen.has(r.ref)||!bounded(r.prior))continue;
    seen.add(r.ref);rows.push(r);
  }
  const support=rows.map(t=>t.ref).reverse();
  if(unique(rows.map(t=>t.response)).length<2)return {status:'no-contrast',support};
  const others=unique(rows.flatMap(r=>r.prior.filter(t=>!same(t,target)).map(t=>t.id)));
  if(others.length>historyLimits.operands)return {status:'limited',support};
  const axes=['all','mode','same','other'].map(scope=>({scope}));
  for(const id of others)axes.push({scope:'member',id});
  const terms=[];
  for(const axis of axes){
    const levels=unique(rows.map(t=>count(axis,t.prior,target))).sort((a,b)=>a-b);
    for(const minimum of levels.slice(1))terms.push({...axis,minimum});
  }
  if(terms.length>historyLimits.terms)return {status:'limited',support};
  const cases=rows.map(r=>({ref:r.ref,accepted:r.response,facts:describe(terms,r.prior,target)}));
  const rule=requirements(cases,{width,limit:Math.min(historyLimits.attempts,attempts)});
  if(rule.status!=='proposed')return {status:rule.status==='unfinished'?'limited':'unexplained',
    support,attempts:rule.attempts??0};
  return {status:'split',support,terms,target,rule,attempts:rule.attempts};
}

export function predictContext(model,prior){
  if(model?.status!=='split'||!bounded(prior))return;
  return testRequirements(model.rule,describe(model.terms,prior,model.target));
}

// Expand a finite set of explanations only for the nominated probes.
// Do not let the first few members vote when the budget was exhausted.
function answers(model,queries){
  const rows=queries.map(t=>describe(model.terms,t.prior,model.target));
  const table=[];
  let limited=false;
  function visit(conditions,i,values){
    if(limited)return;
    if(i===conditions.length){
      if(table.length>=historyLimits.variants){limited=true;return}
      table.push(values);return;
    }
    for(const {j,expected}of conditions[i].terms){
      visit(conditions,i+1,values.map((ok,k)=>ok&&rows[k][j]===expected));
      if(limited)return;
    }
  }
  for(const alt of model.rule.alternatives)visit(alt,0,rows.map(()=>true));
  return limited?undefined:table;
}

// Target actions must be supplied by a current reasoning need. A
// contrast is useful only if it can change the answer to that need.
// Each probe includes the cost of making and undoing its prefix.
export function askContext(model,probes,{left,reserve=1,requests}){
  if(model?.status!=='split')return {status:'unidentified'};
  if(!Number.isSafeInteger(left)||left<0)throw Error('Missing decision budget');
  if(probes.length>historyLimits.probes||(requests?.length??0)>historyLimits.probes)
    return {status:'limited'};
  if(!probes.length||!requests?.length)return {status:'unneeded'};
  const all=[...probes,...requests];
  if(all.some(t=>!bounded(t.prior)))return {status:'limited'};
  const hypotheses=answers(model,all);
  if(!hypotheses)return {status:'limited'};
  const experiments=probes.map((p,i)=>({i,cost:p.prior.length+1,restore:p.restore??0,
    risk:p.risk??0,available:p.available!==false}));
  const targets=requests.flatMap((t,i)=>t.irrelevant?[]:
    [[true,false].map(b=>({j:i+probes.length,b}))]);
  const result=valueOfTests({hypotheses,targets,probes:experiments,
    observe:(r,p)=>r[p.i],achieves:(r,a)=>r[a.j]===a.b,remaining:left,reserve});
  const {best,classes}=result;
  if(!best)return {status:'defer',classes};
  const {probe:{i},cost,gain}=best;
  return {status:'probe',index:i,cost,gain,classes,
    predictions:unique(hypotheses.map(r=>r[i])),support:model.support.slice()};
}

// Only public observation equivalence, the issued control, and its public
// result can enter this ledger. No timestamp, panel label or level number.
export class HistoryContrast{
  constructor(){this.clear()}
  clear(){this.entries=[];this.restart()}
  restart(){this.key=undefined;this.prior=[];this.over=false}
  context(key){
    if(this.key!==key)return [];
    if(this.over)return;
    return this.prior.slice();
  }
  model(key,command,options){
    return deriveContext(this.entries.filter(r=>r.key===key),token(command),options);
  }
  forecast(key,command){
    const history=this.context(key);
    if(!history)return {status:'limited'};
    const model=this.model(key,command);
    return {status:model.status,prediction:predictContext(model,history),support:model.support};
  }
  observe(before,c,after,ref){
    if(before==null||after==null||ref==null)throw Error('Missing observation');
    const prior=this.context(before);
    const action=token(c),response=before!==after;
    if(prior){
      const old=this.entries.find(t=>t.ref===ref);
      if(old)throw Error('Reused transition');
      this.entries.push({key:before,action,prior,response,ref});
      if(this.entries.length>historyLimits.entries)this.entries.shift();
    }
    if(response)this.restart();
    else{
      this.key=before;
      this.over=!prior||prior.length>=historyLimits.prior;
      this.prior=this.over?[]:[...prior,action];
    }
    if(!prior)return {status:'limited'};
    return this.model(before,c);
  }
}
export const historyOf=commands=>commands.map(token);
