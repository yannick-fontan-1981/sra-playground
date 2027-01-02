// A proposed assignment and a vector of local observations constrain an
// unknown relation. A display can acknowledge the position, acknowledge
// the resource elsewhere, or have no such resource left. A silence is
// not a negative reading.
import {enumerateAllocations} from './finite-allocations.mjs';
import {prepareContrast} from './prepared-contrast.mjs';

const count=(m,v)=>(m.get(v)??0);
const add=(m,v,n=1)=>m.set(v,count(m,v)+n);

export function counts(proposal,world){
  const free=new Map();
  for(const [i,v]of world.entries())if(proposal[i]!==v)add(free,v);
  return proposal.map((v,i)=>{
    if(world[i]===v)return 'here';
    if(!count(free,v))return 'absent';
    add(free,v,-1);return 'elsewhere';
  });
}

function bounds(symbols,width,renewable,evidence,account,options){
  const least=new Map(),most=new Map(),fixed=new Map(),ban=new Map();
  for(const v of symbols)most.set(v,renewable?width:1);
  for(let i=0;i<width;i++)ban.set(i,new Set());
  const observations=options.latestOnly?evidence.slice(-1):evidence;
  for(const {proposal,readings}of observations){
    if(!account(8*width+2*symbols.length))return;
    const seen=new Map(),missing=new Set(),unclear=new Map();
    for(const [i,mark]of readings.entries()){
      const v=proposal[i];
      if(mark==null){add(unclear,v);continue}
      if(!options.withoutPlace){
        if(mark==='here'){
          if(fixed.has(i)&&fixed.get(i)!==v)return;
          fixed.set(i,v);
        }else ban.get(i).add(v);
      }
      if(mark==='here'||mark==='elsewhere')add(seen,v);
      else if(mark==='absent')missing.add(v);
    }
    if(!options.withoutQuantity){
      for(const [v,k]of seen)least.set(v,Math.max(k,count(least,v)));
      for(const v of missing)most.set(v,Math.min(count(most,v),count(seen,v)+count(unclear,v)));
    }
  }
  if(symbols.some(v=>count(least,v)>count(most,v)))return;
  const fields=[];
  if(!account(width*(symbols.length+2)))return;
  for(let i=0;i<width;i++){
    const permitted=symbols.filter(v=>count(most,v)>0&&!ban.get(i).has(v)&&
      (!fixed.has(i)||fixed.get(i)===v));
    if(!permitted.length)return;
    fields.push({i,permitted});
  }
  return {least,most,fields};
}
const key=v=>v.join('/');
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function valid(proposal,width,symbols){
  return proposal.length===width&&proposal.every(v=>symbols.includes(v));
}

// Compile a pair of experiments before making the first one. The
// second offer, its possible receipts and its cost are committed.
// Keeping or changing the meaning of a role invalidates different
// parts of the proof. Never improvise a second "free" question.
function precommit(first,rows,g,step,stats,options){
  let failed=false,firstUseful,weakest;
  const pair=prepareContrast({
    starts:[first],
    project(start){
      const others=rows.filter(t=>t!==first);
      return {start,continuations:options.nextOnly?others.slice(0,1):others};
    },
    forecast:(stage,next)=>{
      if(!step(7*first.effects.length+4)||!g.spend('formed',1,1)){
        failed=true;return;
      }
      const possibility=first.effects.map((v,i)=>v+'|'+next.effects[i]);
      const n=new Map();
      for(const v of possibility)add(n,v);
      const unique=possibility.filter(v=>n.get(v)===1).length;
      stats.joint++;
      const report={first:first.proposal,second:next.proposal,advantage:unique-first.resolved,
        common:unique,risk:Math.max(...n.values()),switches:0,possibility};
      if(options.measureRank){
        if(!g.spend('comparisons',7)){failed=true;return}
        if(n.size>1&&report.advantage>0){
          const eligible={...report,distinct:n.size};
          firstUseful??=eligible;
          if(!weakest||weakest.advantage>eligible.advantage)weakest=eligible;
        }
      }
      return report;
    }
  });
  if(failed)return;
  if(!pair)return null;
  const picked=options.firstInformative&&firstUseful?firstUseful:
    options.lowestInformative&&weakest?weakest:pair.best;
  if(options.measureRank){
    const take=q=>[q.second,q.common,q.distinct];
    stats.ranking={first:take(firstUseful),lowest:take(weakest),best:take(pair.best),
      ordered:take(picked),charged:{...g.stats,cuts:g.stats.cuts.slice()}};
  }
  const {first:a,second:b,advantage,distinct,common,risk,possibility}=picked;
  return {first:a,second:b,advantage,distinct,resolved:common,worst:risk,
    pairs:[...new Set(possibility)]};
}

export function continuation(plan,reading,g){
  if(!plan||reading.includes(null)||!g.spend('links',plan.pairs.length*(reading.length+2)))return;
  const k=key(reading)+'|';
  const forecast=plan.pairs.filter(p=>p.startsWith(k)).map(v=>v.slice(k.length));
  if(forecast.length>=2)return {proposal:plan.second,forecast,prefix:reading.slice()};
}

// Nodes are search states. Only fully scored offers become live branches.
// Abort on incomplete evidence or budget exhaustion, never certify a
// unique answer from a truncated search.
export function allocation({symbols,width,renewable,evidence},cost,g,options={},remaining=0){
  const stats={joint:0,nodes:0,worlds:0,forecasts:0,considered:0};
  const none=stop=>({stats,stop});
  const room=n=>cost.budget.edges>=n+128&&g.spend('constraints',n);
  const step=n=>{
    if(!cost.budget.search||!room(n))return false;
    stats.nodes++;cost.budget.search--;return true;
  };
  if(!Number.isSafeInteger(width)||width<1||symbols.length<1||
    symbols.length>32||width>32||symbols.some(t=>!Number.isSafeInteger(t))||
    new Set(symbols).size!==symbols.length||
    !room(6+symbols.length+width*evidence.length*(symbols.length+2))||
    evidence.some(t=>!valid(t.proposal,width,symbols)||t.readings.length!==width||
      t.readings.some(m=>m!=null&&!['here','elsewhere','absent'].includes(m))))
    return none('incomplete-domains');
  if(!cost.budget.walks)return none('walk-limit');
  cost.budget.walks--;
  if(!evidence.length){
    // Cover different values before probing the same one twice.
    if(symbols.length<width||!step(width)||!g.spend('formed',width,1))
      return none('competing-availability');
    const proposal=symbols.slice(0,width);
    stats.considered++;
    return {proposal,stats,opening:true};
  }
  const b=bounds(symbols,width,renewable,evidence,room,options);
  if(!b)return none('opposed-reports');
  const limits=symbols.map(v=>[v,count(b.least,v),count(b.most,v)]);
  const fields=b.fields.toSorted((x,y)=>x.permitted.length-y.permitted.length);
  const left=new Set(evidence.map(t=>key(t.proposal)));
  const {possible,incomplete}=enumerateAllocations({fields,least:b.least,most:b.most,step,room,
    retain:state=>room(width*(1+evidence.length))?!left.has(key(state)):undefined});
  stats.worlds=possible.length;
  if(incomplete)return none('incomplete-search');
  if(!possible.length)return none('no-compatible-assignment');
  const finalQuestion=cost.budget.investigations===1&&!options.noHorizon;
  const pair=finalQuestion&&!options.noPairedProbe&&!options.firstPossible&&
    remaining>=3*(width+1)&&cost.budget.probes>=2&&possible.length>2;
  const rows=[],capacity=cost.available-4;
  const cap=Math.min(pair?Math.floor((capacity+1)/2):capacity,possible.length);
  if(cap<1)return none('comparison-reserve');
  const score=n=>n.reduce((s,t)=>s+t*t,0);
  for(const proposal of possible.slice(0,options.firstPossible?1:cap)){
    if(!step(3*width+2)||!g.spend('formed',width,1))return none('ranking-budget');
    const groups=new Map(),effects=[];
    for(const world of possible){
      if(!room(6*width+3))return none('forecast-budget');
      const reading=counts(proposal,world);
      effects.push(key(reading));add(groups,key(reading));stats.forecasts++;
    }
    const n=[...groups.values()];
    if(!room(4*n.length))return none('value-budget');
    rows.push({proposal,effects,worst:Math.max(...n),mass:score(n),groups:n.length,
      resolved:n.filter(v=>v===1).length});
  }
  stats.considered=rows.length;
  // A last paid comparison must leave a unique conclusion to be
  // followed by a guaranteed application. Compare the number of
  // identifiable states first. A small unresolved group still costs.
  const best=rows.toSorted((a,b)=>(finalQuestion?b.resolved-a.resolved:0)||
    a.worst-b.worst||a.mass-b.mass)[0];
  const selected=options.withholdRanking?rows[0]:best;
  let coupled;
  if(pair&&selected.worst>1){
    coupled=precommit(selected,rows,g,step,stats,options);
    if(coupled===undefined)return none('pair-budget');
  }
  if(!room(2*possible.length))return none('forecast-reserve');
  const {effects,...ranked}=best;
  return {stats,limits,fields:b.fields.map(t=>t.permitted),proposal:selected.proposal,
    forecast:[...new Set(selected.effects)],finalQuestion,ranked,
    proposed:!same(best.proposal,rows[0].proposal),unique:possible.length===1,
    ...coupled&&{coupled}};
}
