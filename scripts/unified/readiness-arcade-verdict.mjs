// Assess the already exposed U754 material at constant budgets.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum} from './harness.mjs';
import {sha} from './continuing-draw.mjs';
import {tasks} from './access-arcade-draw.mjs';
import {settings,list,seed} from './readiness-arcade.mjs';
import {source} from './readiness-verdict.mjs';
import {asset as earlier,verified,totals,diff,agreement,factor} from './access-arcade-verdict.mjs';
export const asset='docs/unified/evidence/U755b-arcade.json.gz';
export const archive='docs/unified/evidence/U755b-arcade-summary.json.gz';
const same=(a,b)=>a.rows.every((t,i)=>t.hash===b.rows[i].hash);
export function examine(raw,old){
  assert.equal(raw.seed,seed);
  assert.equal(raw.source,source);
  assert.equal(sha(raw.settings),sha(settings));
  assert.equal(sha(old),'068ff41a1f983db0af83f59592f863191ee3f4954170a0f2015d8d0c2e40dcc5');
  assert.deepEqual(raw.bases,old.bases);
  const series=tasks(raw.bases);
  const {runs}=raw;
  const summary={},results={},versus={},pairing={};
  assert.equal(series.length,320);
  const graph=sha(runs.model.start.receipt);
  assert.deepEqual(Object.keys(runs).sort(),list.toSorted());
  for(const name of list){
    const r=runs[name];
    for(const group of [r,r.replay]){
      assert.equal(sha(group.start.receipt),graph);
      assert.equal(group.rows.length,series.length);
    }
    const fees=r.rows.map((t,i)=>verified(t,series[i],r.replay.rows[i]));
    agreement(r.rows);
    summary[name]=totals(r,fees);
    const withReceipt=r.rows.filter(t=>t.events.some(e=>e.reuse?.hits));
    summary[name].episodesReusing=withReceipt.length;
    results[name]=r.rows.map(t=>Number(t.result.credit)).join('');
    versus[name]=diff(runs.model.rows,r.rows);
  }
  const reduced=same(runs.model,runs.direct);
  const replicated={early:same(runs.early,old.runs.prior),late:same(runs.late,old.runs.model)};
  assert(reduced&&replicated.early&&replicated.late);
  for(const [a,b] of [['model','early'],['guard','late']]){
    const d=diff(runs[a].rows,runs[b].rows);
    const altered=d.changed.map(({i,at})=>{
      const live=runs[a].rows[i],base=runs[b].rows[i],past=base.events[at-1];
      const moves=t=>sum(t.events.slice(0,at),e=>e.spent.walks);
      return {i,at,base:past.lack,prior:base.result.credit,after:live.result.credit,
        charged:moves(live),previous:moves(base),proof:live.events.slice(0,at).some(t=>t.reuse?.hits)};
    });
    pairing[a]={...d,altered};
  }
  return {source,seed,graph,seal:sha(raw),node:raw.node,elapsed:raw.elapsed,
    arms:settings,summary,results,versus,pairing,reduced,replicated,
    interaction:factor(summary,['late','early','guard','model'],results),
    trials:2*series.length*list.length,actions:2*sum(Object.values(summary),s=>s.steps)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const v=examine(read(asset),read(earlier));
  const out=process.argv[2];
  if(out){assert.equal(out,archive);save(out,v)}
  assert.equal(sha(read(archive)),sha(v));
  for(const [n,r]of Object.entries(v.summary))console.log(n,r.all.both,r.all.success,r.steps,
    r.costs.walks,r.costs.search,r.costs.edges,r.episodesReusing,r.limitations,v.versus[n].pairs);
  console.log(v.seal,sha(v),v.actions,v.trials);
}
