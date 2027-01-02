import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './release-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U914b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U914b',lesson:'release',release:'U914a',before:'U913b',affected:['SS18']});
  const paired=read('docs/unified/evidence/U914b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    return {code:r.code,invited:r.events.some(e=>e.proof.inputs.includes('mobility')),
      called:calls.length,supported:calls.filter(t=>t.selected.length).length,
      offers:calls.filter(t=>t.applied).length,
      tests:calls.reduce((s,t)=>s+t.queries,0),issued:calls.filter(t=>t.issued).length,
      confirmed:calls.filter(t=>t.reading==='confirmed').length};
  });
  assert.equal(addressed.find(t=>t.code==='SS18').confirmed,1);
  assert.equal(output.comparison.added.length,1);
  const consulted=Object.entries(control.report.combined.effects).flatMap(([code,arms])=>
    Object.entries(arms).map(([arm,t])=>{
      const row=get(arm,code);
      assert.deepEqual(visits(row),t.calls);
      return {arm,code,won:row.won,steps:row.steps.length,calls:t.calls};
    }));
  const {adverse,interaction,effects,evidence,terminal,late}=control.report.combined;
  const token='cooperation/release';
  for(const target of Object.keys(effects)){
    const r=effects[target];
    for(const [arm,claim]of [
      ['previous','extend the earlier course'],
      ['parent','specialize profiles'],['direct','use indexed search instead of direct calculation'],
      ['withheld','use the conclusion'],['unpaid','allow the supply question'],
      ['eager','reserve work for later contingencies'],['all','screen and delay'],
      ['preassign','defer assignment for a future route'],
      ['screen','leave unused suppliers pending'],['delay','screen explicit contradictions'],
      ['first','compare possible transfers'],['stranded','bring isolated material into reach'],
      ['order','rank by available approach'],['freedom','retain a move for the next participant'],
      ['release','retain an exit for the final worker'],['revise','retain each post after provision'],
      ['walk','consider reflected transitions in final ranking'],
      ['nomemory','allow previous observed attributes'],['nooverlay','protect an overlapping destination']
    ]){
      const diff=r.combined.won-r[arm].won;
      const verdict=diff>0?'additional levels on a development case':
        diff<0?'lost levels on a development case':!r[arm].calls.length&&!r.combined.calls.length?
          'no allocation issued, see index costs':'equal progress, check generation and continuation cost';
      record('SS18',token,target,'combined',arm,claim,diff,verdict);
      output.links.at(-1).reverse='N3 preserve capacity for future queries, transfer after training untested';
    }
  }
  Object.assign(output.comparison,{consulted,addressed,interaction,adverse,evidence,terminal,late});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction.SS18.levels,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
