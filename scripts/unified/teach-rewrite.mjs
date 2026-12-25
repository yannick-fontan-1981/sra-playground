// In X-A-Y-B-Z, compare two interventions from X and the same
// intervention B before and after A. No terminal screen is a label.
// Chronology is a negative control for a preference between A and B.
import {pathToFileURL} from 'node:url';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {sheet,update,address,mask,outcome,terms,questions,validateRewrite} from '../../src/gsa/factors/substrate.mjs';
import {decode} from './distill-records.mjs';
import {experiment} from './relation-experiment.mjs';

const command=e=>({d:e.d,p:e.xy});
const buckets=()=>({yes:[],no:[]});
export function observe(source,rows){
  const tests=Object.fromEntries(questions.filter(k=>k!=='preferred').map(k=>[k,buckets()]));
  const preferred=[],chronology=[],counts={},evidence=[];
  const byIndex=new Map(rows.map(r=>[r.index,r]));
  const add=k=>counts[k]=(counts[k]??0)+1;
  function judge(q,n){
    const binding=mask(q),effects=outcome(q,n);
    add(q.carrier?'indirect':'direct');
    for(const [k,truth] of Object.entries(effects)){
      if(truth)add(k);
      tests[k][truth?'yes':'no'].push(binding);
    }
    return {binding,effects};
  }
  const picture=i=>scan(decode(source.events[i].frame,source.events[i].w));
  let book,x;
  for(const [i,a] of source.events.entries()){
    if(a.credit||typeof a.d!=='number'){book=x=undefined;continue}
    x??=picture(i);
    book??=sheet(x);
    const y=picture(i+1),first=address(book,x,command(a));
    const acted=first&&judge(first,y);
    const r=byIndex.get(i),b=source.events[i+1];
    let alone,alternate;
    if(r&&!r.same&&!r.credit&&r.status==='continue'){
      alternate=address(book,x,command(b));
      if(alternate)alone=judge(alternate,scan(decode(r.frame,a.w)));
    }
    update(book,x,command(a),y);
    if(alone){
      const info={index:i,from:r.from,without:r.after,with:r.reference,alone,acted};
      if(acted&&first.space===alternate.space&&first.site!==alternate.site){
        add('alternative');
        const different=acted.effects.effect!==alone.effects.effect;
        const yes=[acted.binding],no=[alone.binding];
        if(different){
          add('contrast');
          if(acted.effects.effect)add('teacherResponsive');
          preferred.push(acted.effects.effect?{yes,no}:{yes:no,no:yes});
          chronology.push({yes,no});
        }
      }
      const second=address(book,y,command(b));
      // Comparing a gesture after relocation with a different destination
      // would conflate dependence on a state with a change of address.
      if(second&&!b.credit&&second.space===alternate.space&&second.site===alternate.site){
        const effects=outcome(second,picture(i+2)),binding=mask(second);
        if(effects.effect){
          add('comparable');
          if(!alone.effects.effect)add('necessary');
          tests.necessary[alone.effects.effect?'no':'yes'].push(binding);
        }
        info.after={binding,effects};
      }
      evidence.push(info);
    }
    x=y;
  }
  const results={preferred,chronology};
  for(const [k,t] of Object.entries(tests))results[k]=t.yes.length||t.no.length?[t]:[];
  return {counts,results,evidence};
}

const lab=experiment({topic:'rewrite',file:'U77-rewrite',skills:questions,vocabulary:terms,
  observe,validate:validateRewrite,target:'preferred'});
export const rewriteFor=lab.select;
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)lab.run(...process.argv.slice(2));
