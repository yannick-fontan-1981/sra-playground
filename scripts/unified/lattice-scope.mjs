// Estimate the overlap instead of adding the results of independent
// withdrawals. Keep the two lexical readers on in all four arms.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {digest,read,save,evidence,selected} from './harness.mjs';
import {interaction as factorial} from './factored-results.mjs';
import {paired,first,verify,summary,pairs,delta,interaction,outcome} from './lattice-interactions.mjs';
import {audit,settings as alignment} from './lattice-offsets.mjs';
import {csv} from './progress-audit.mjs';

const cut='factoredregisterswithoutgridframeslatticebuildcrossingplanregisterplan';
export const supplements=[cut+'tileorigindepartureorigin',cut];
export const conditions=[supplements[0],alignment[0],supplements[1],alignment[3]];

export function measure(original,supplement){
  const arms=[supplement[0],original[0],supplement[1],original[3]];
  const indices=verify(arms,conditions);
  const comparison=factorial(...arms);
  const contrasts=new Map(comparison.perGame.map(t=>[t.code,t]));
  const rows=selected.all.map(code=>{
    const series=indices.map(index=>index.get(code)),t=series[3];
    for(const [i,r]of series.entries()){
      audit(r,i&2?3:0,!(i&1));
      if(!(i&1)){
        assert.equal(r.learning.gridAudit.returned,0);
        assert(!r.intents.some(v=>['projectedLattice','orderedResponses','lineContact'].includes(v.inference?.law)));
      }
    }
    const result=paired(series),detail=contrasts.get(code);
    assert.deepEqual(detail.levels,result.values);
    const common=detail.crossings.filter(u=>u.common&&u.status==='joint').map(x=>x.level);
    return {...result,first:first(series[0],t),firstGeometry:first(series[2],t),firstOrigin:first(series[1],t),
      common,interaction:interaction(result.values),class:outcome(result.values)};
  });
  const effects={all:delta(rows,0,3),geometry:delta(rows,2,3),origins:delta(rows,1,3),
    onlyGeometry:delta(rows,0,1),onlyOrigins:delta(rows,0,2)};
  const {joint}=pairs(rows,{joint:[0,1,2,3]});
  assert.equal(joint.won,comparison.levels);
  assert.equal(joint.finished,comparison.games);
  assert.equal(joint.actions,comparison.actions);
  assert.equal(rows.flatMap(t=>t.common).length,comparison.commonWins);
  const classifications=Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.class)).map(([k,v])=>[k,v.map(t=>t.code)]));
  return {manifest:arms.at(-1).manifest,proof:digest(arms),summary:summary(arms),
    effects,joint,common:rows.filter(t=>t.common.length).map(t=>[t.code,t.common]),classifications,rows};
}
function table({rows}){
  return csv({rows:rows.map(t=>({
    code:t.code,levels:t.levels,neither:t.values[0],geometryOnly:t.values[1],
    originsOnly:t.values[2],both:t.values[3],change:t.values[3]-t.values[0],
    interaction:t.interaction,classification:t.class,jointFromSameOpening:t.common.join('+')||'-',
    stepsNeither:t.gestures[0],stepsGeometryOnly:t.gestures[1],stepsOriginsOnly:t.gestures[2],
    stepsBoth:t.gestures[3],firstChange:t.first,firstGeometry:t.firstGeometry,firstOrigins:t.firstOrigin
  }))});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const tag=evidence+'U206p-',report=measure(read(tag+'results.json.gz').arms,read(tag+'scope.json.gz').arms);
  if(mode==='--write'){
    save(tag+'combined.json',report);
    writeFileSync(tag+'combined.csv',table(report));
  }else{
    assert.equal(digest(report),digest(read(tag+'combined.json')));
    assert.equal(table(report),readFileSync(tag+'combined.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(report.summary,report.common);
  for(const [k,v]of Object.entries(report.effects))console.log(k,v.levels,v.higher.join(' '),'/',v.lower.join(' '));
}
