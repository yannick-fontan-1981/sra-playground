// Check a new projection against both the activated registry and the reviewed
// panel. The panel snapshots and the public audit are independent inputs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { createProjection } from './build-sic-exact-field-reviews.mjs';

const [source,native,previous,output]=process.argv.slice(2);
const load=p=>JSON.parse(readFileSync(p,'utf8'));
const projection=createProjection(source,output,{});
const sheet=load('docs/diagnostics/sic-clarity-lot-5/reader-admissions.json');
const installed=load('src/sic/exact-field-reviews.json');
const shared=load('docs/diagnostics/sic-clarity-lot-3/series-17-combined.json').observed;
const rows=[],differences=[],seen=new Set();
const files=(root)=>readdirSync(root,{recursive:true}).filter(n=>n.endsWith('-browser.json'));
const baseline=new Map(files(previous).map(n=>[n.split('/').at(-1).split('-')[0],join(previous,n)]));
assert.equal(baseline.size,32);
const delta=load('docs/diagnostics/sic-clarity-lot-5/campagne-8-signatures.json');
assert.equal(delta.source,source);
const approved=new Map(delta.changes.map(c=>[[c.game,c.action,c.field].join('/'),c]));
const changesSeen=new Set();
for(const folder of readdirSync(native)){
  const dir=join(native,folder);
  if(!existsSync(join(dir,'source.sha')))continue;
  assert.equal(readFileSync(join(dir,'source.sha'),'utf8').trim(),source);
  const group=new Set();
  for await(const line of createInterface({input:createReadStream(join(dir,'run.jsonl.audit.jsonl')),crlfDelay:Infinity})){
    const row=JSON.parse(line);
    if(row.kind!=='action')continue;
    projection.ingest(row);
    group.add(row.code);
  }
  for(const game of group) {
    assert.ok(!seen.has(game),game+' repeated');
    seen.add(game);
    projection.flush(game);
    const current=load(join(dir,game+'-browser.json'));
    assert.ok(baseline.has(game),'missing comparison for '+game);
    const prior=load(baseline.get(game));
    assert.equal(prior.length,current.length,game);
    let words=0,colors=0;
    for(const [i,line] of current.entries()){
      const expected=prior[i];
      assert.equal(line.n,expected.n);
      assert.equal(line.fields.length,3);
      for(const [k,v] of line.fields.entries()){
        const u=expected.fields[k];
        assert.equal(u[0],v[0]);
        if(u[1]!==v[1]||u[3]!==v[3])colors++;
        if(u[2]!==v[2])words++;
        if(JSON.stringify(u)!==JSON.stringify(v)) {
          const id=[game,line.n,v[0]].join('/'), decision=approved.get(id);
          assert.ok(decision && !changesSeen.has(id),id+' unexpected visible change');
          assert.equal(u[1],decision.previousStatus,id);
          assert.equal(u[2],decision.previousText,id);
          assert.deepEqual(v,[u[0],'composed_qualified',decision.text,'rgb(227, 225, 223)'],id);
          changesSeen.add(id);
          differences.push({game,action:line.n,before:u,after:v});
        }
      }
    }
    rows.push({game,actions:current.length,words,colors});
  }
}
assert.equal(seen.size,32);
const regenerated=projection.finish(), generated=load(join(output,'field-reviews.json'));
const missed=[];
for(const entry of sheet.entries) {
  const {game,action,field,signature}=entry;
  assert.equal(installed[game][field][action-1],signature);
  if(generated[game]?.[field]?.[action-1]!==signature)missed.push([game,action,field]);
}
let confirmed=0;
for(const {game,action,status,signatures} of shared) {
  for(const [label,field] of Object.entries({Why:'reason',Check:'expectation',Observed:'result'})){
    if(status[label]!=='composed_qualified')continue;
    assert.equal(generated[game]?.[field]?.[action-1],installed[game]?.[field]?.[action-1],game+' '+action+' '+field);
    if(installed[game]?.[field]?.[action-1]!==signatures[label])
      console.log('REBOUND '+JSON.stringify([game,action,field,signatures[label],installed[game][field][action-1]]));
    confirmed++;
  }
}
writeFileSync(join(output,'sync.json'),JSON.stringify({source,rows,differences,missed,confirmed},null,2));
console.log('SYNC_ROWS '+JSON.stringify(rows));
console.log('REGENERATED '+JSON.stringify([sheet.entries.length,missed.length,confirmed]));
for(const [g,n,f] of missed.slice(0,15))console.log('MISSING '+JSON.stringify([g,n,f,regenerated.rejected.find(x=>x.game===g&&x.sequence===n&&x.field===f)?.reason]));
assert.equal(rows.length,32);
assert.equal(shared.length*3,33);
assert.equal(confirmed,31);
assert.ok(shared.some(e=>e.game==="SS01" && e.action===37 && e.status.Check==="composed_qualified" && e.status.Observed==="composed_qualified"));
assert.equal(approved.size,delta.changes.length);
assert.equal(new Set(sheet.entries.map(e=>[e.game,e.action,e.field].join('/'))).size,sheet.entries.length);
for(const {game,action,field,signature} of sheet.entries) {
  if(game==='SS07')assert.equal(generated[game][field][action-1],signature);
}
assert.equal(missed.length,0);
for(const [id,c] of approved) {
  assert.equal(generated[c.game]?.[c.field]?.[c.action-1],c.signature,id+' regenerated');
  assert.equal(changesSeen.has(id),c.previousStatus!=='composed_qualified'||c.previousText!==c.text,id);
}
assert.equal(rows.reduce((a,x)=>a+x.colors,0),delta.changes.filter(c=>c.previousStatus==='prewritten').length);
console.log('VERIFIED_DELTA',changesSeen.size,approved.size);
