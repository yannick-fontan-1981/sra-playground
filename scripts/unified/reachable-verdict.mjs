// Examiner only. A compatible successor among alternatives is different
// from a single forecast, and a public credit is not a carrier reading.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {examineShadow} from './role-shadow-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {identify} from '../../src/gsa/factors/processes.mjs';

export const source='938679e84a9522e822fe6ba960d0b1573e5f93f8';
export const asset='docs/unified/evidence/U762b-observed.json.gz';
const same=(a,b)=>identify(a)===identify(b);
export function observations(row){
  assert.equal(row.data.receipts,digest(row.tape));
  const records=row.events.filter(t=>t.image);
  assert.equal(records.length,row.tape.length);
  const changes=[],reductions=[],trades=[],misses=[],exposures=[];
  const count={predicted:0,observed:0,compatible:0,single:0,matchedSingle:0,narrowed:0,
    amended:0,terminal:0,unmeasured:0,possibilities:0,anyExchange:0,converted:0,
    priced:0,replenished:0,unfinanced:0,correct:0,overlooked:0,unexplained:0};
  for(const [i,t] of row.tape.entries()){
    const e=records[i],at=i+1;
    assert.equal(e.image,t.image);
    const {forecast:f,after:a}=t;
    if(!f)continue;
    assert.deepEqual(t.command,e.command);
    assert.equal(digest([t.image,t.command,f]),t.prior);
    assert.equal(f.change,'pooled-contact');
    assert(a&&a.relation==='mobility');
    assert(f.ways.length&&new Set(f.ways.map(w=>identify(w.state))).size===f.ways.length);
    count.predicted++;
    count.possibilities+=f.ways.length;
    count.anyExchange+=Number(f.ways.some(w=>w.trade));
    if(e.credit){
      assert(a.terminal&&a.status==='unmeasured'&&!a.actual);
      count.terminal++;
      continue;
    }
    if(!a.actual){count.unmeasured++;continue}
    count.observed++;
    const match=f.ways.find(w=>same(w.state,a.actual));
    assert.equal(a.status,match?'confirmed':'contradicted');
    if(match)count.compatible++;
    if(f.ways.length===1){count.single++;count.matchedSingle+=Number(!!match)}
    if(a.revision){
      changes.push({at,kind:a.revision});
      count.amended++;
    }
    if(a.left<a.prior){reductions.push({at,before:a.prior,after:a.left});count.narrowed++}
    const added=a.actual.bridges.filter(p=>!f.from.bridges.includes(p));
    const removed=f.from.crates.length-a.actual.crates.length;
    if(removed===1&&added.length===1){
      count.converted++;
      if(!match?.trade||!a.balance){
        misses.push({at,site:added[0],revision:a.revision??null,anticipated:f.ways.some(w=>w.trade?.site===added[0])});
        count.overlooked++;
        continue;
      }
      const h=match.trade;
      assert.equal(h.site,added[0]);
      assert.deepEqual(h.before,[h.available.length,h.distant.length,f.from.bridges.length]);
      assert.equal(h.before[0]+h.before[1],f.from.crates.length);
      assert(h.released.every(p=>h.distant.includes(p)));
      assert.equal(h.accepted,h.before[0]>0);
      assert.equal(a.balance[0]+a.balance[1],a.actual.crates.length);
      assert.equal(a.balance[2],a.actual.bridges.length);
      const good=h.expected.every((n,j)=>n===a.balance[j]);
      trades.push({at,...h,actual:a.balance,good});
      count.priced++;
      if(!h.accepted)count.unfinanced++;
      if(good)count.correct++;
      if(good&&h.accepted&&h.released.length)count.replenished++;
    }else if(removed>0){
      count.unexplained++;
      exposures.push({at,removed,bridges:added.length});
    }
  }
  return {count,trades,misses,exposures,changes,reductions};
}
export function examine(batch){
  const results=examineShadow(batch,source);
  const byGame={};
  for(const {result:r}of batch.items)byGame[r.code]=observations(r);
  const totals={};
  for(const population of ['A','B','combined']){
    const list=batch.items.filter(t=>population==='combined'||t.origin.population===population)
      .map(t=>byGame[t.origin.code].count);
    totals[population]=Object.fromEntries(Object.keys(list[0]).map(k=>[k,list.reduce((s,t)=>s+t[k],0)]));
  }
  return {results,totals,byGame};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const batch=root?frozenBatch(root,['watch']):read(out);
  const report=examine(batch);
  if(root)save(out,{...batch,report});
  assert.deepEqual(read(out).report,report);
  const r=report.results.combined;
  console.log(r.starts,r.complete,r.won,r.actions,r.peak,r.cuts);
  console.log(report.totals.combined);
}
