import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,seal} from '../../scripts/unified/referential-study.mjs';
import {archive,check,original,spec} from '../../scripts/unified/attainable-study.mjs';
import {archive as pitchArchive,parameters,arranged,counts} from '../../scripts/unified/attainable-scale.mjs';
import {asset,results,source} from '../../scripts/unified/attainable-verdict.mjs';
import {delta,summarize,interaction} from '../../scripts/unified/referential-results.mjs';
import {digest} from '../../scripts/unified/redistribution-trial.mjs';

const exposed=original();
const data=check(read(archive),exposed,spec);
const {grouped:g,rows}=summarize(data);
const s=g.all.scores;
const side=(a,b)=>{
  const t=delta(rows,a,b);
  return [t.gain,t.loss,t.baseGains,t.different];
};

test('fresh, unchanged controls reproduce all prior receipts before credit attribution',()=>{
  assert.equal(data.sha,source);
  assert.equal(Object.values(s).reduce((n,v)=>n+v.commands,0),18371);
  assert.equal(seal(data.runs.prior.rows),exposed.runs.model.signature);
  assert.deepEqual(side('model','explicit'),[35,0,21,60]);
  assert.deepEqual(side('model','paid'),[35,0,21,60]);
  assert.deepEqual(side('model','prior'),[37,0,23,113]);
  assert.deepEqual(side('pooled','model'),[2,0,2,8]);
  assert.deepEqual(side('model','direct'),[0,0,0,0]);
  assert.deepEqual(side('model','permuted'),[0,0,0,0]);
  assert.equal(s.model.partial,4);
  assert.equal(s.model.full,60);
});
test('the first changed reading can be a measured silence after a newly funded query',()=>{
  const square=interaction(rows,['prior','explicit','lazy','model']);
  assert.deepEqual(square.wins,[101,103,135,138]);
  assert.deepEqual(square.details,[{id:49,j:0,wins:[0,0,0,1],d:1}]);
  const t=rows.find(t=>t.id===49&&!t.j).arms;
  const old=t.explicit[1].log[0],start=t.model[1].log[0];
  assert.equal(old.condition.reason,'hypothesis-limit');
  assert.deepEqual(t.model[1].log.map(t=>t.at),[13,11,23]);
  assert.deepEqual(start.effect.held,['remote']);
  assert.deepEqual(start.effect.changed,[]);
  assert.equal(start.condition.activation.skipped,17);
  const reads=data.runs.model.rows.flat(2).map(t=>t.log[0].condition?.activation).filter(Boolean);
  const total=k=>reads.reduce((s,x)=>s+x[k],0);
  assert.deepEqual(['submitted','opened','skipped'].map(total),[2964,394,2570]);
  assert(reads.every(v=>v.submitted===v.opened+v.skipped));
});
test('changing only lattice pitch and changing only footprint give different outcomes',()=>{
  const panel=check(read(pitchArchive),arranged(exposed),parameters);
  assert.equal(panel.sha,data.sha);
  const measured=counts(panel);
  assert.deepEqual(measured.model.stat.map(t=>t.won),[142,142,142]);
  assert(measured.model.diffs.every(t=>!t.up&&!t.down));
  assert.deepEqual(measured.prior.diffs,[{up:0,down:0},{up:0,down:14},{up:0,down:14}]);
  assert.deepEqual(measured.explicit.stat.map(t=>t.limited),[16,16,34]);
  assert.deepEqual(measured.model.stat.map(t=>t.limited),[0,0,0]);
});
test('the native action divergence comes from scope, not deferred construction',()=>{
  const d=read(asset),report=results(d);
  assert.equal(d.index.source,source);
  assert.equal(digest(report),digest(d.report));
  assert.equal(report.total,6646);
  assert(report.audit.every(x=>x.stable&&x.direct));
  assert.deepEqual(report.joint,[{code:'FT09',levels:[6,6,6,6],steps:[75,75,75,75],interaction:0,exclusive:0}]);
  for(const a of ['model','explicit','lazy','prior','paid','permuted','direct']){
    const v=report.data[a].all;
    assert.deepEqual([v.complete,v.won,v.steps,v.maxBranches],[8,52,852,29]);
  }
  assert.deepEqual(report.differences.lazy,{});
  assert.equal(report.differences.model.FT09.at,63);
  const hashes=a=>d.items.filter(t=>t.arm===a).map(x=>x.result).sort((x,y)=>x.code.localeCompare(y.code)).map(t=>t.hash);
  assert.deepEqual(hashes('model'),hashes('explicit'));
  assert.deepEqual(hashes('lazy'),hashes('prior'));
  assert(report.reads.model.FT09.groups.every(t=>t.skipped===0));
});
