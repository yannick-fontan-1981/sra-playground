// A classification of opportunities shares its hypothesis language with
// a classification of observations. Conflicts in a description are real
// evidence, not data to overwrite. Learn whether a witnessed result ever
// occurred and whether an attempt has also remained inconclusive.
import {induceClasses,classify} from './descriptive-classes.mjs';

function direct(examples,g){
  const model=induceClasses(examples,g);
  return model&&{law:'joint',model};
}
function condition(examples,g,restricted,withoutClassifier){
  if(!examples.length)return;
  if(!g.spend('comparisons',examples.length))return;
  if(examples.every(e=>e.label===examples[0].label)){
    if(!g.spend('formed',1,1))return;
    return {law:'constant',label:examples[0].label};
  }
  const homogeneous=withoutClassifier?undefined:direct(examples,g);
  if(homogeneous||restricted||g.stats.cuts.length)return homogeneous;
  // One level of conditioning. Select a possible discriminator on the
  // training observations only. Preserve uncertainty for an unseen part.
  const pivots=[];
  for(const key of Object.keys(examples[0].fields)){
    if(!g.spend('comparisons',examples.length*3))return;
    const cells=Map.groupBy(examples,t=>t.fields[key]);
    if(cells.size<2||cells.size>4||[...cells.keys()].some(v=>!Number.isSafeInteger(v)))continue;
    let discord=0;
    for(const row of cells.values()){
      const n=row.filter(t=>t.label).length;
      discord+=n*(row.length-n)/row.length;
    }
    if(!g.spend('formed',1,1))return;
    pivots.push({key,discord,cells});
  }
  const [pivot]=pivots.sort((a,b)=>a.discord-b.discord||a.cells.size-b.cells.size||
    (a.key<b.key?-1:a.key>b.key?1:0));
  if(!pivot)return;
  const children=[];
  for(const [at,cases]of pivot.cells){
    const result=condition(cases,g,true,withoutClassifier);
    if(!result)return;
    children.push({at,result});
  }
  if(!g.spend('formed',1,1))return;
  return {law:'conditional',key:pivot.key,children};
}
function apply(model,fields,g){
  if(!model||!g.spend('links'))return;
  if(model.law==='joint')return classify(model.model,fields,g)?.label;
  if(model.law==='constant')return model.label;
  if(model.law!=='conditional'||!g.spend('links',model.children.length))return;
  const chosen=model.children.find(c=>c.at===fields[model.key]);
  if(chosen&&chosen.result.law!=='conditional')return apply(chosen.result,fields,g);
}

// Only paid, observed attempts count. A refusal or an unavailable trial
// does not tell us the outcome that would have occurred.
export function distinguish(opportunities,g,options={}){
  if(!Array.isArray(opportunities)||!opportunities.length||opportunities.length>128)return;
  const examples=opportunities.filter(t=>t?.tested===true&&typeof t.established==='boolean');
  if(!examples.length||!g.spend('inspected',opportunities.length))return;
  const keys=Object.keys(examples[0].fields).sort();
  if(!keys.length||keys.length>12||!g.spend('inspected',examples.length*(2*keys.length+1)))return;
  const bins=new Map();
  for(const x of examples){
    if(Object.keys(x.fields).length!==keys.length||
       !keys.every(k=>Object.hasOwn(x.fields,k)&&Number.isSafeInteger(x.fields[k])))return;
    const id=keys.map(k=>x.fields[k]).join(',');
    const bin=bins.get(id)??{fields:x.fields,positive:0,open:0};
    if(x.established)bin.positive++;
    else bin.open++;
    bins.set(id,bin);
  }
  const groups=[...bins.values()];
  const profile={attempts:examples.length,groups:groups.length,
    mixed:groups.filter(t=>t.positive&&t.open).length};
  const fit=key=>condition(groups.map(t=>({fields:t.fields,label:Number(t[key]>0)})),g,options.joint,options.withoutClassifier);
  if(options.exact){
    const single=direct(examples.map(t=>({fields:t.fields,label:Number(t.established)})),g);
    return {profile,exact:true,yes:single};
  }
  const yes=fit('positive'),open=fit('open');
  return {profile,yes,open};
}
export function forecastOpportunity(memory,fields,g){
  if(!memory)return;
  const positive=apply(memory.yes,fields,g);
  const open=memory.exact?(positive==null?undefined:1-positive):apply(memory.open,fields,g);
  if(positive===undefined&&open===undefined)return;
  return {positive:positive??null,open:open??null};
}
