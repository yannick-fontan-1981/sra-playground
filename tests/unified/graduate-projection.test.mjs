import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {counts156,lessonsFor} from '../../scripts/unified/graduate-projection.mjs';
import {loadRegister} from '../../scripts/unified/graduate-register.mjs';
const panels=['d','e'].map(k=>read(evidence+'U156'+k+'-projection.json.gz'));
const records=panels.flatMap(t=>t.records);

test('the nine readings stay tied to their respective original observations and independent withheld branches',()=>{
 const roster=loadRegister();
 const bank=['U148a-branches','U156b-graduates'].flatMap(k=>read(evidence+k+'.json.gz').cases);
 assert.equal(new Set(records.map(t=>t.code)).size,9);
 for(const panel of panels)assert.equal(panel.proof,digest(panel.records));
 for(const t of records){
   const {trace,audit}=bank.find(q=>q.code===t.code);
   assert.equal(t.source,roster.find(r=>r.code===t.code).hash);
   assert.equal(t.trace,trace.proof);
   assert.equal(t.forks,audit.proof);
   assert.equal(t.proof,digest({levels:t.levels,rows:t.rows}));
   assert.equal(t.bank,digest(lessonsFor(t.code)));
   assert.equal(t.rows.length,trace.events.length);
   for(const [i,r]of t.rows.entries()){
     assert.equal(r.i,i);
     assert.equal(r.credit,trace.events[i].credit);
     if(r.credit)assert(r.main.expected&&r.main.verdict==='credited');
     const forks=audit.rows[i].forks;
     assert.equal(r.branches.length,forks.length);
     for(const [j,b]of r.branches.entries()){
       assert.equal(b.kind,forks[j].kind);
       assert.equal(b.verdict==='loss',forks[j].result.state==='GAME_OVER');
       if(b.verdict==='still')assert.equal(b.edge,false);
       if(b.verdict==='matched')assert.equal(b.edge,true);
       if(b.risk)assert.equal(b.edge,false);
     }
   }
   assert.deepEqual(counts156(t.rows.flatMap(t=>t.branches)),t.stats.branches);
   assert.deepEqual(counts156(t.rows.flatMap(t=>t.main?[t.main]:[])),t.stats.factual);
 }
});
test('admissible edges, unchanged observations, mismatches and loss are distinct outcomes',()=>{
 const all=records.flatMap(t=>t.rows);
 assert.equal(all.length,3830);
 const alternatives=all.flatMap(t=>t.branches);
 assert.deepEqual(counts156(alternatives),{total:7855,matched:5155,still:2659,mismatch:9,loss:32});
 assert.deepEqual(counts156(all.flatMap(t=>t.main?[t.main]:[])),
   {total:3829,matched:3718,mismatch:37,still:2,credited:72});
 assert.equal(all.filter(t=>t.consistent===false).length,3);
 const stops=alternatives.filter(t=>t.risk==='contact');
 assert.equal(stops.length,30);
 assert(stops.every(t=>t.verdict==='loss'));
 assert.equal(alternatives.filter(t=>t.risk==='displacement'&&t.verdict==='loss').length,1);
 assert.equal(alternatives.filter(t=>t.risk==='landing'&&t.verdict==='loss').length,1);
 assert.equal(alternatives.filter(t=>t.risk==='drop'&&t.verdict==='still').length,93);
 assert(all.some(t=>t.main?.risk==='landing'&&t.main.verdict==='mismatch'));
 assert(alternatives.some(t=>t.risk==='drop'&&t.verdict==='still'));
 assert.equal(all.filter(t=>t.host?.resumed&&t.host.exact).length,1);
});
test('exposure and causal attribution are separate for new completions',()=>{
 const arms=read(evidence+'U156b-results.json.gz').arms;
 const removal=read(evidence+'U156c-results.json.gz').arms;
 const wins=arms=>arms.map(a=>['SS11','SS12'].map(k=>a.rows.find(t=>t.code===k).won));
 assert.deepEqual(wins(arms),[[0,8],[0,0],[8,8],[8,8]]);
 assert.deepEqual(wins(removal),[[7,0],[8,5],[6,8],[8,7],[8,7]]);
 for(const {code,rows,source}of panels[1].records){
   const item=read('docs/unified/distillation/graduates/'+code+'.json');
   assert.equal(source,item.source);
   assert.equal(item.oracle,null);
   for(const {step,level}of item.levels){
     const r=rows.filter(t=>t.level===level)[step-1];
     assert(r.main&&r.branches.length>0);
   }
 }
});
