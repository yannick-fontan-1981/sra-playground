// Read-only teacher audit. The review itself is an authored argument.
// This verifies its references, not the truth of a proposed explanation.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { scenes } from '../../src/gsa/world-families.mjs';
import patterns from '../../src/sic/coherence-patterns.json' with {type:'json'};

const folder = 'docs/unified/distillation';
const load = name => JSON.parse(readFileSync(join(folder,name),'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const {games} = load('sources.json');
const available = new Set(patterns.map(p=>p.id));
const observed = new Set();
const cases = readdirSync(join(folder,'cases')).filter(f=>f.endsWith('.json')).sort();
const {values,keys} = Object;
const main = new Map(), laws = new Map(), reviewed = new Set();
let passages = 0;
const status = { retain:0, narrow:0, reject:0, open:0 };
const complete = process.argv.includes('--complete');
const [root,cache] = process.argv.slice(2).filter(s=>!s.startsWith('--'));
const read = (c,doc) => {
  if (!doc || !root) return;
  const path = join(root,c,doc.file);
  const data = readFileSync(path);
  assert.equal(sha(data),doc.sha256,path);
  return data.toString('utf8').split(/\r?\n/);
};
function prose(str,where) {
  assert(typeof str==='string' && str.trim().length>20,where+' short field');
  assert(!observed.has(str),where+' duplicate '+str);
  observed.add(str);
}
for(const file of cases){
  const d=load('cases/'+file);
  const c=d.code, src=games[c];
  assert(src && file===c+'.json',file);
  for(const s of ['view','hidden','plan','transfer','limit'])prose(d[s],c+' '+s);
  const primary=read(c,src.main);
  const dialogue=read(c,src.dialogues[0]);
  if(cache)assert.equal(sha(gunzipSync(readFileSync(join(cache,c+'.json.gz')))),src.traceSHA256,c);
  const cover=new Set();
  let primaryUses=0,dialogueUses=0;
  for(const [i,r] of d.reviews.entries()){
    const where=c+' '+(i+1);
    for(const s of ['evidence','proposal','rival','test','assessment','principle'])prose(r[s],where+' '+s);
    assert(!/\b[A-Z0-9]{4}\b/.test(r.principle),where+' concrete identifier');
    assert(Object.hasOwn(status,r.status),where+' unknown verdict');
    status[r.status]++;
    assert(r.coherences.length && r.coherences.every(k=>available.has(k)&&values(scenes).some(s=>s.links.includes(k))),where+' coherence');
    assert(r.levels.length && new Set(r.levels).size===r.levels.length,where+' levels');
    for (const n of r.levels) {
      assert.equal(src.levels[n-1]?.n,n,where+' outside the level panel');
      cover.add(n);
    }
    assert(/^[a-z]+(?:-[a-z]+)*$/.test(r.law),where+' rule');
    for(const s of r.passages.split(',')){
      const pos=/^([DT]?)(\d+)(?:-(\d+))?$/.exec(s);
      assert(pos,where+' '+s);
      const [,type,start,end=start]=pos,lo=Number(start),hi=Number(end);
      if(type==='T'){
        assert(r.levels.includes(lo)&&lo===hi,where+' trace '+lo);
        continue;
      }
      if(type==='D')dialogueUses++;
      else primaryUses++;
      const size=(type==='D'?src.dialogues[0]:src.main)?.lines;
      assert(lo>=1&&lo<=hi&&hi<=size,where+' invalid lines '+s+' of '+size);
      const lines=type==='D'?dialogue:primary;
      if(lines)assert(lines.slice(lo-1,hi).join('').trim().length>0,where+' empty passage');
      passages++;
    }
    if(!laws.has(r.law))laws.set(r.law,new Set());
    laws.get(r.law).add(c);
    r.coherences.forEach(n=>reviewed.add(n));
  }
  assert(!src.main||primaryUses,c+' main text missing');
  assert(src.main||!src.dialogues.length||dialogueUses,c+' dialogue missing');
  assert.equal(cover.size,src.levels.length,c+' incomplete scope');
  main.set(c,src);
}
if(complete)assert.deepEqual([...main.keys()],keys(games).sort());
const docs=[...main.values()];
const counts = {
  dossiers:docs.length, texts:docs.filter(t=>t.main).length,
  dialogueWithoutText:docs.filter(t=>!t.main&&t.dialogues.length).length,
  reconstruction:docs.filter(t=>!t.main&&!t.dialogues.length).length,
  levelsInScope:docs.reduce((s,t)=>s+t.levels.length,0), passages, status,
  referencesToCoherences:reviewed.size, topics:laws.size,
  topicsInSeveralDossiers:[...laws.values()].filter(s=>s.size>1).length,
  sourcesRechecked:!!root, tracesRechecked:!!cache,
};
console.log(counts);
