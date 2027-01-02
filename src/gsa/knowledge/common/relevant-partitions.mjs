// Two laws can disagree on many facts without disagreeing on the
// decision. A probe is worth its price only for the pairs it separates.
import {generation} from './generation.mjs';
import {profile} from './service-properties.mjs';
import {induce} from './induce-services.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
const key=q=>JSON.stringify(q);
const homologous=(a,b)=>Object.keys(a).every(k=>k==='handover'||a[k]===b[k]);

export function partition(memory,sample,cost){
  // A forecast is not a receipt. Never install the imaginary posterior.
  const q=induce(memory,{...sample,received:'yes'},cost);
  if(!q.memory)return;
  const live=new Set(q.memory.maintain);
  return memory.maintain.map(m=>live.has(m));
}

export function separation(a,b){
  let potential=0,relevant=0,gain=0;
  for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){
    const contested=a[i]!==a[j],split=b[i]!==b[j];
    potential+=Number(contested);
    relevant+=Number(contested&&split);
    gain+=Number(split);
  }
  return {potential,relevant,gain};
}

// Enumerate representatives of counts, not named people. If the only
// contested dimension is handover, the same active witness makes every
// proposal equivalent. A disjoint pair of minimal sets is sufficient to
// test each of the possible policies. Renaming leaves all of them invariant.
function placements(terms,limits,g,options){
  const [t]=terms;
  const n=limits.people;
  if(!Number.isInteger(n)||n>16||n<1||typeof limits.links!=='boolean')return;
  if(!terms.every(v=>homologous(v,t)))return;
  if(!g.spend('inspected',terms.length*32))return;
  const claims=terms.map(v=>profile('maintain',v,{inherited:options.inherited}));
  const props=claims.map(c=>c.precise.map(p=>p.condition));
  const size=options.direct?(t.strength==='joint'?2:1):
    props.every(p=>p.includes('two-required'))?2:props.every(p=>p.includes('one-suffices'))?1:undefined;
  const cover=options.direct||props.every(p=>p.some(k=>
    ['no-handover-duty','shared-member-required','directed-authority-known'].includes(k)));
  const authorized=options.direct?terms.some(v=>v.handover==='delegated'):
    claims.some(v=>v.requires.some(q=>q.kind==='authorization'));
  const reduced=size&&cover&&!options.enumerate;
  const counts=size?[size]:range(n).map(v=>v+1);
  const pool=[];
  let excluded=0;
  for(const width of counts){
    if(width>n)continue;
    for(let delta=0;delta<=Math.min(width,n-width);delta++){
      const arcs=[[]];
      if(delta&&limits.links)arcs.push([[0,width]],[[width,0]]);
      if(!g.spend('constraints',arcs.length+1))return;
      for(const edges of arcs){
        if(reduced&&(delta<width||edges.length&&(!authorized||edges[0][0]>=width))){
          excluded++;continue;
        }
        if(!g.spend('formed',2*n+3+edges.length*2,1))return;
        const before=range(n).map(i=>Number(i<width));
        const after=range(n).map(i=>Number(i>=delta&&i<delta+width));
        pool.push({original:0,frames:[before,after],authority:edges});
      }
    }
  }
  return {props,pool,excluded};
}

export function seekContrast(memory,need,limits,cost,options={},seen=new Set()){
  const g=generation(cost,'resolve-actionable-disagreement');
  const trace={work:g.stats,wanted:need,cases:[]};
  const refuse=stop=>({trace,stop});
  const candidates=placements(memory.maintain,limits,g,options);
  if(!candidates)return refuse(g.stats.cuts.length?'budget':'unproved-family');
  const {pool,props,excluded}=candidates;
  trace.excluded=excluded;
  trace.inspected=props;
  if(options.reverse)pool.reverse();
  let best;
  for(const sample of pool){
    const id=key(sample);
    if(seen.has(id))continue;
    const forecast=partition(memory,sample,cost);
    if(!forecast||!g.spend('comparisons',need.length**2+1))return refuse('budget');
    const score=separation(need,forecast);
    trace.cases.push({sample,forecast,...score});
    const gain=options.unfocused?score.gain:score.relevant;
    if(!gain)continue;
    if(!best||gain>best.gain||gain===best.gain&&(sample.authority.length<best.sample.authority.length||
      sample.authority.length===best.sample.authority.length&&id<best.id))best={sample,gain,id};
  }
  if(!best)return refuse('no-discriminator');
  if(!cost.budget.investigations||!cost.budget.probes||!g.spend('links',limits.people*2+4))
    return refuse('budget');
  cost.budget.investigations--;cost.budget.probes--;
  return {trace,proposal:best.sample};
}
