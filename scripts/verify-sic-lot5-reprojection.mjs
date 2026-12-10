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
assert.equal(baseline.size,29);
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
    if(!baseline.has(game))continue;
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
        if(JSON.stringify(u)!==JSON.stringify(v))differences.push({game,action:line.n,before:u,after:v});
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
for(const diff of differences.slice(0,12))console.log('DISPLAY_DIFF '+JSON.stringify(diff));
assert.equal(rows.length,29);
assert.equal(missed.length,0);
assert.equal(rows.reduce((a,x)=>a+x.colors,0),0);
