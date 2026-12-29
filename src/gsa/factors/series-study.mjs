import {distinct} from './collections.mjs';
import {timings,clocks,nextChange} from './clock-trials.mjs';
import {placements,suffixChecks,contourGrowth,axes,recombine,balances,redistribute,images,preimages,
  collision,returned} from './sequence-trials.mjs';

function occupancy(xs,choices,gap){
  const first=xs.find(Boolean).patch,{a,b}=first;
  if(a*b>512||![...xs.filter(Boolean),...choices].every(t=>t.patch.a===a&&t.patch.b===b))return;
  const mask=t=>t?.patch.tokens.map(v=>Number(!!v));
  return contourGrowth(xs.map(mask),choices.map(mask),gap,a);
}
function readColumn({field,meta,values,read},choices,gap){
  const offered=choices.map(read),known=values.filter(v=>v!=null);
  const domain=distinct(known.concat(offered).filter(v=>v!=null));
  if(domain.length>24||known.length!==values.length-1||new Set(known).size<2)return;
  const graph=images(values,domain);
  const {forward,back,possible}=preimages(values,gap,graph);
  const local=placements(values,offered,gap,()=>forward);
  const tests=suffixChecks(local,gap,(word,j)=>graph.next(word[j-1]));
  const fits=tests.filter(t=>t.accepted&&possible.includes(offered[t.i])).map(t=>t.i);
  const timing=meta.numeric?timings(values,domain,gap,meta.modulus):undefined;
  const runs=nextChange(clocks(values),gap);
  const support=known.length-1-Array.from(graph.edges.values(),s=>s.size).reduce((n,v)=>n+v,0)-Number(gap>0&&gap<values.length-1);
  return {field,meta,forward,back,possible,tests,fits,support,timing,runs,offered};
}
export function studySeries(xs,choices,gap,parts,contacts){
  if(xs.length>64||choices.length>40)return;
  const columns=[],inputs=[],offers=[];
  function offer(rule,field,allowed,checks){
    if(!allowed.length||allowed.length===choices.length||checks<1)return;
    offers.push({field,rule,allowed,checks,cost:4,strength:checks-4/xs.length,confidence:.5});
  }
  const growth=occupancy(xs,choices,gap);
  if(growth)offer('contour','occupancy',growth.allowed,growth.checks);
  for(const part of parts){
    if(columns.length>=14)break;
    const trial=readColumn(part,choices,gap);
    if(!trial)continue;
    columns.push(trial);inputs.push(part);
    const {timing:t,offered,field,support,fits}=trial;
    if(support>=2&&trial.forward.length>1&&trial.back.length>0&&gap>0&&gap<xs.length-1)
      offer('twoSided',field,fits,support);
    if(!t)continue;
    const choose=(rule,values,checks)=>{
      const set=distinct(values);
      if(set.length===1)offer(rule,field,offered.flatMap((x,i)=>x===set[0]?[i]:[]),checks);
    };
    // An inferred domain is only a test. Modular extrapolation uses a
    // measured period of the support, never the greatest offered number.
    if(part.meta.modulus)choose('finiteDifference',t.rates.map(t=>t.value),xs.length-4);
    const lanes=t.contrasts.filter(t=>t.trial&&t.trial.observed!=null&&distinct(t.rates).length>1);
    if(lanes.length)choose('differentRates',lanes.map(t=>t.wanted),
      xs.length-1-2*Math.max(...lanes.map(t=>t.period)));
  }
  const products=[];
  for(let i=0;i<inputs.length&&products.length<12;i++)for(let j=0;j<i&&products.length<12;j++){
    if(inputs[i].field===inputs[j].field)continue;
    const axis=axes(inputs[i].values,inputs[j].values);
    const combinations=recombine(axis,choices.map((_,k)=>[columns[i].offered[k],columns[j].offered[k]]));
    if(combinations.some(t=>t.novel))products.push({i,j,combinations});
  }
  const stocks=parts.filter(t=>t.field==='count');
  let distribution;
  if(stocks.length>=2){
    const rows=xs.map((x,i)=>x&&stocks.map(t=>t.values[i]));
    const law=balances(rows);
    if(law){
      const capacity=stocks.map(()=>xs.find(Boolean).patch.tokens.length);
      const trials=choices.map(x=>redistribute(law,stocks.map(t=>t.read(x)),capacity));
      const wanted=law.base.map((v,i)=>v+law.rate[i]*(gap-law.start));
      const allowed=choices.flatMap((x,k)=>stocks.every((t,i)=>t.read(x)===wanted[i])?[k]:[]);
      distribution={law,trials,wanted};offer('coupledRates','count',allowed,xs.length-3);
    }
  }
  const returns=contacts.slice(0,8).map(c=>{
    const views=collision(c.a,c.b,c.at,c.size,gap-c.contact);
    return c.options.map(o=>({law:o.law,choices:o.choices,...returned(views,o.value)}));
  });
  return {columns,products,growth,distribution,returns,offers};
}
export function commonContinuation(study){
  if(!study?.offers.length)return;
  const allowed=study.offers[0].allowed.filter(i=>study.offers.every(t=>t.allowed.includes(i)));
  if(allowed.length!==1)return;
  return {index:allowed[0],answers:study.offers,rivals:[],score:Math.min(...study.offers.map(t=>t.strength)),extended:true,study};
}
