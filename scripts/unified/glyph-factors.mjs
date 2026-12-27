// Factorial withdrawal of independently acquired parts and pre-existing
// contour hypotheses. Include an alphabet whose distinguishing pixel
// lies in the middle of the symbol in both orientations.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {archive,run,totals} from './glyph-variations.mjs';
import {catalog} from './glyph-alphabets.mjs';
import {read,save,evidence,sum,digest} from './harness.mjs';

export function alternatives(forms){
  const known=catalog(forms);
  const hollow=[0,-1].flatMap(a=>[0,-1].map(b=>'3x3/'+[0,a,-1,0,b,0,0,0,0].join(',')));
  assert(!known.some(t=>t.pairs.some(([,f])=>hollow.includes(f))));
  const keys=known[0].pairs.filter(t=>t[2].length===1).map(t=>t[0]);
  const fresh=known.filter(k=>k.family==='original').map(k=>({...k,family:'interior',
    pairs:k.pairs.map(([s,t,o])=>[s,o.length===1?hollow[keys.indexOf(t)]:t,o])}));
  return known.concat(fresh);
}
export const orders=[[false,false],[true,false],[false,true],[true,true]];
export const flags=([morphology,covariation])=>({separate:true,morphology,covariation});
export function survey(){
  const a=archive(),alphabets=alternatives(a.forms);
  const groups=orders.map(setting=>{
    const options=flags(setting);
    const scores=alphabets.map(t=>run(a,t,options));
    const summary=totals(scores);
    return {options,scores,summary};
  });
  const interaction=groups[0].summary.map(({family},i)=>{
    const arms=groups.map(g=>g.summary[i]);
    assert(arms.every(t=>t.family===family));
    const delta=k=>arms[3][k]-arms[2][k]-arms[1][k]+arms[0][k];
    const both=groups[3].scores.filter(r=>r.family===family).flatMap(r=>r.entries)
      .flatMap(e=>e.hypotheses);
    const learned=both.filter(t=>t.axis.includes('covariation'));
    return {family,verified:arms.map(t=>t.verified),forecasts:arms.map(t=>t.forecasts),
      learned:learned.length,shared:learned.filter(t=>t.axis.length>1).length,
      discrepancy:both.filter(t=>t.verified!==true).length,
      gains:Object.fromEntries(['solved','levels','steps','correct','forecasts','verified'].map(k=>[k,delta(k)]))};
  });
  return {archive:digest(a.rows),alphabets,groups,interaction,
    steps:sum(groups,g=>sum(g.scores,t=>t.steps))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const file=evidence+'U187a-parts.json.gz',report=survey();
  if(mode==='--write')save(file,report);
  else assert.equal(digest(report),digest(read(file)));
  console.log(report.interaction,report.steps);
}
