// Extrapolate a relation under competing readings of visible marks.
// No historical preference, identified correct tile or example answer.
import {measurements,compositionRule,combineFields} from '../../factors/phrases.mjs';
import {projectSequence} from '../../factors/laws.mjs';
import {restrict} from './binding-domains.mjs';

const occupied=t=>t?.patch.tokens.map(x=>Number(!!x));
const same=(a,b)=>a.length===b.length&&a.every((t,i)=>b[i]===t);
function evidence(line,gap,choices,options){
  const out=[],cells=line.filter(Boolean).length;
  let work=0,fields=0,laws=0;
  function add(basis,accepts,weight){
    laws++;
    if(accepts.some(Boolean)&&!accepts.every(Boolean))out.push({basis,accepts,weight});
  }
  measurements(line,choices,{},(field,read,meta={})=>{
    if(options.whole&&field!=='identity'||options.noPaint&&
       (field==='identity'||field==='palette'||meta.c!=null||field==='cell'))return;
    if(options.noCounting&&(field.endsWith('Amount')||field==='count'))return;
    if(options.noAngular&&(field.endsWith('Angle')||field==='position'))return;
    const values=line.map(t=>t?read(t):undefined);
    const visible=values.filter(t=>t!=null);
    fields++;
    work+=line.length*line.length;
    if(visible.length<3||visible.length<cells&&!meta.partial)return;
    for(const law of projectSequence(values,gap,meta)){
      if(meta.partial&&law.rule!=='translation')continue;
      work+=choices.length;
      const accepts=choices.map(t=>read(t)===law.wanted);
      const {rule,checks,cost,rate,lag}=law;
      add({field,rule,checks,cost,...rate!==undefined&&{rate},...lag!==undefined&&{lag},
        ...meta.i!=null&&{position:meta.i},...meta.c!=null&&{tone:meta.c}},
        accepts,checks-cost/line.length);
    }
  });
  if(!options.whole&&!options.noPairs&&gap>=2&&
    [...line,...choices].every(t=>!t||t.patch.a===choices[0].patch.a&&t.patch.b===choices[0].patch.b)){
    const layers=line.map(occupied);
    const proof=compositionRule(layers);
    work+=(line.length+choices.length)*choices[0].patch.tokens.length;
    if(proof){
      const expected=combineFields(layers[gap-2],layers[gap-1],proof.table);
      if(expected)add({field:'joint-occupancy',rule:'two-input',...proof},
        choices.map(t=>same(occupied(t),expected)),proof.checked-1-1/line.length);
    }
  }
  return {out,work,fields,laws};
}

export function extrapolate(request,cost,options={}){
  const {relation:x,law:{missing,spans,external}}=request;
  const forms=x.forms.map(f=>({...f,mass:occupied(f).reduce((a,b)=>a+b,0)}));
  const read=i=>forms[x.words[i].symbols[0]];
  const choices=external.map(read),m=missing[0];
  const parts=[],proofs=[];
  for(const j of spans){
    const ids=x.lines[j].slice();
    if(ids[0]===m)ids.reverse();
    const gap=ids.indexOf(m);
    const observed=ids.filter(i=>i!==m).map(i=>x.words[i].kind);
    const shared=new Set(observed).size===1;
    if(!shared&&options.commonContext)continue;
    if(!cost.open())return {parts,live:[],cut:'field-budget'};
    const {out,fields,work,laws}=evidence(ids.map(read),gap,choices,options);
    if(!cost.assess(0,work))return {parts,live:[],cut:'field-budget'};
    parts.push({axis:x.axes[j],span:ids.length,shared,gap,fields,laws,useful:out.length,work});
    for(const p of out){
      p.basis.axis=x.axes[j];
      proofs.push(p);
    }
  }
  const answer=restrict(choices.length,proofs,cost,options);
  return {parts,...answer,live:answer.live.map(j=>external[j])};
}