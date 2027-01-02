// Contrast separate, annotated collections. Neither the answer for a
// new sample nor its defining attributes are available from a teacher.
import {possibleLabels,annotated,updated} from './labelled-collections.mjs';
import {induceClasses,readClass} from './descriptive-classes.mjs';
import {generation} from './generation.mjs';

const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const report=query=>({relation:'registration',readings:[0],requirements:[1],
  maintain:false,witnesses:query.points.map(p=>p.slice())});
export function perceive(scene,menu,g,palettes=possibleLabels(scene,menu,g)){
  const readings=[];
  for(const palette of palettes){
    const r=annotated(scene,palette,g);
    if(r)readings.push(r);
    if(readings.length>1)return;
  }
  if(readings.length!==1||g.stats.cuts.length)return;
  const [r]=readings,[query]=r.queries;
  return {...r,mode:'categories',query,report:report(query),
    features:['labelled-groups','descriptive-attributes','comparable-query']};
}
function recall(examples,query,exact,g){
  let near=Infinity,labels=new Set();
  for(const {label,fields}of examples){
    const a=query.items,b=fields.items;
    if(!g.spend('comparisons',a.length+b.length))return;
    const d=Math.abs(a.length-b.length)+b.slice(0,a.length).filter((x,i)=>a[i]!==x).length;
    if(d<near){labels=new Set([label]);near=d}
    else if(d===near)labels.add(label);
  }
  if(labels.size===1&&(!exact||!near))return {label:[...labels][0],distance:near};
}
function choose(x,key,g,options,why){
  const fields=x.query.fields;
  if(key!=='derive')return recall(x.records,fields,key==='literal',g);
  const prior=!options.reestimate&&x.fit;
  const fit=prior||induceClasses(x.records,g,options);
  if(!fit){why.stop='no-consistent-class';return}
  x.fit=fit;
  why.inference={examples:fit.evidence,columns:fit.columns,tests:fit.tests,
    families:fit.total,retained:fit.support,origin:prior?'local-reuse':'derived'};
  return readClass(fit,x.records,fields,g,options,why);
}
export function construct(x,r,{cost,remaining},allows,g,options,why){
  if(cost.available<5||remaining<1){why.stop='reserve-next-reading';return}
  const key=['derive','nearest','literal'].find(v=>allows('distinction',v));
  const direct=allows('designation','correspond');
  if(!key||!direct&&!allows('designation','invert'))return;
  const picked=choose(x,key,g,options,why);
  if(picked&&options.withholdCategory){
    why.classHeld=picked.label;why.stop='classification-withheld';return;
  }
  if(!picked||g.stats.cuts.length||cost.available<4){why.stop??='uncertain-label';return}
  if(!g.spend('links',x.palette.list.length,1))return;
  const destinations=x.palette.list.filter(q=>direct===(q.t.color===picked.label));
  if(destinations.length!==1){why.stop='uncertain-recipient';return}
  const command={d:6,p:destinations[0].t.p.slice()};
  const result={label:picked.label,destination:destinations[0].t.color,expected:'replace-current-sample'};
  const basis={id:r.id,remaining:r.law.missing,operation:'assign-by-observation',
    sample:x.query.fields,agreement:picked.agreeing??null,expected:result};
  // Offering a label can also test whether the controls submit an
  // answer at all. Pay for the first such test and keep the rival
  // in later predictions without assuming correctness.
  const probe=!x.submitted;
  x.projection={command,result,probe};
  why.planned={reading:x.query.fields,selected:picked,corresponding:direct};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps:[command],basis:[basis],
    done:[r.law.missing],earliest:1,info:[{in:1,test:r.law.test}],
    ...!options.noClassMeasure&&{measurement:{after:options.cutClassInfluence?2:1,before:2,signal:'new-sample',
      alternative:'same-sample',affects:[],defer:!!options.neutralReadings}},
    exposure:1,sideEffects:['continued-ambiguity','wrong-class'],terminal:false};
}
export function anticipate(x,s,command,cost){
  if(!x.projection||!command.p||command.d!==6||
     !same(command.p,x.projection.command.p)||!cost.assess(0,x.query.fields.items.length))return;
  return {command,owned:true,test:x.projection.probe,inquiry:x.projection.probe,
    view:{change:'class-assignment',expected:x.projection.result,rival:'same-sample'}};
}
export function reflect(x,before,after,t,cost){
  const g=generation(cost,'compare-class-response');
  const next=updated(after,x,g);
  if(!next)return {work:g.stats,status:'unmeasured',stop:'class-window-missing'};
  const changed=!same(x.query.fields.items,next.fields.items);
  const receipt={work:g.stats,actual:{sample:next.fields,changed},
    status:changed?'confirmed':'unmeasured',revision:{verifies:'sample-change-only'}};
  if(!changed)return {...receipt,stop:'indistinguishable-response'};
  x.submitted=true;x.query=next;x.report=report(next);
  return receipt;
}
