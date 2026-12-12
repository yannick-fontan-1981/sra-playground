// Independent of the producer and the decision register. Read both installed
// sessions as the viewer does, including the separately rendered recovery.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {applyReading} from '../../../../src/sic-lot-1-projection.ts';

const base='docs/diagnostics/sic-clarity-lot-1/',here=base+'campaign-10/',pub='public/sic-lot-1-review/campaign-2/';
const load=p=>JSON.parse(readFileSync(p)),hash=x=>createHash('sha256').update(x).digest('hex');
const bytes=p=>gunzipSync(readFileSync(pub+p+'.json.gz'));
const fields=['reason','expectation','result'];
const counts=load(here+'counts.json'),notes=load(here+'notes.json').reviews;
const protectedFields=load(base+'campaign-9/temoins.json');
const init=()=>({fields:0,unchanged:0,revised:0,reason:0,expectation:0,result:0,shorter:0,equal:0,longer:0,wordsBefore:0,wordsAfter:0});
const games=[],witnesses=[],totals=init();
const csv=readFileSync(base+'campaign-9/comparaison-C1-C9.csv','utf8').trim().split(/\r?\n/);
const lines=[csv.shift()];
assert.equal(csv.length,189);
for(const {game:g,triplets,white,revised,after,fields:size,orange} of [...counts].sort((a,b)=>a.game.localeCompare(b.game))){
  const raw=bytes('viewer/'+g.toLowerCase()),session=JSON.parse(raw),measures=init();
  const open=directory=>{
    const text=bytes(directory+'/'+g);
    assert.equal(hash(text),load('src/sic-lot-1-'+directory+'-seals.json')[g]);
    const patch=JSON.parse(text);
    assert.equal(patch.proofSha256,hash(readFileSync(pub+session.artifacts.proof)));
    if(patch.recheckSha256)assert.equal(patch.recheckSha256,load(base+'campaign-6/recapture.json')[g].sha256);
    return applyReading(session,patch,hash(raw),directory).actions.flatMap(a=>[a,...a.recoveries??[]]);
  };
  const a=open('ninth'),b=open('tenth');
  assert.equal(a.length,b.length);assert.equal(b.length,triplets);
  const compare=[[],[]],guard=[[],[]],ids=new Set();
  const w=protectedFields.find(x=>x.game===g);
  for(const [i,prev] of a.entries())for(const f of fields){
    const left=prev.fields[f],right=b[i].fields[f];
    assert.equal(left.id,right.id);assert.equal(left.legacy,right.legacy);assert(!ids.has(left.id));ids.add(left.id);
    assert.equal(left.verdict,'approved');assert.equal(right.verdict,'approved');
    assert.equal(prev.sequence,b[i].sequence);assert.equal(prev.operation,b[i].operation);
    const before=left.candidate,after=right.candidate;
    measures.fields++;
    for(const [j,field] of [left,right].entries()){
      compare[j].push([field.id,field.verdict,field.candidate]);
      if(w?.anchors.includes(prev.sequence)||prev.operation&&w)guard[j].push(field);
    }
    if(before===after){assert.deepEqual(left,right);measures.unchanged++;continue;}
    assert(!prev.operation);measures.revised++;measures[f]++;
    const old=before.trim().split(/\s+/).length,now=after.trim().split(/\s+/).length;
    measures.wordsBefore+=old;measures.wordsAfter+=now;
    measures[now<old?'shorter':now>old?'longer':'equal']++;
  }
  assert.equal(measures.revised,revised);assert.equal(measures.fields,size);
  if(w){
    assert.equal(guard[0].length,w.fields);assert.deepEqual(guard[0],guard[1]);
    witnesses.push({game:g,anchors:w.anchors,fields:w.fields,changed:[],fullFieldSha256:guard.map(x=>hash(JSON.stringify(x)))});
  }
  for(const k of Object.keys(totals))totals[k]+=measures[k];
  games.push({game:g,...measures,displaySha256:compare.map(x=>hash(JSON.stringify(x)))});
  const n=notes.find(x=>x.game===g);
  const prior=csv.filter(l=>l.startsWith(g+','));assert.equal(prior.length,9);
  assert.deepEqual(prior.map(line=>Number(line.split(',')[2])),[n.first,n.second,n.third,n.fourth,n.fifth,n.sixth,n.seventh,n.eighth,n.ninth]);
  lines.push(...prior,[g,'C10',n.tenth,...n.scores,...after,white,orange,triplets,size,session.actions.length,b.length-session.actions.length,'campaign-10/notes.json'].join(','));
}
assert.equal(witnesses.reduce((n,w)=>n+w.fields,0),81);
assert.equal(totals.fields,11661);assert.equal(totals.revised,load(here+'refus.json').totals.reworded);
const signatures=['exact-field-revalidations.json','exact-field-reviews.json','choice-rationale-reviewed.json'].map(file=>{
  const path='src/sic/'+file;return {path,sha256:hash(readFileSync(path)),keys:Object.keys(load(path)).length};
});
assert.equal(signatures[0].keys,217);
for(const [name,text] of Object.entries({'mesures.json':JSON.stringify({totals,games,signatures},null,2),
    'temoins.json':JSON.stringify(witnesses,null,2),'comparaison-C1-C10.csv':lines.join('\n')})){
  if(process.argv[2]==='build')writeFileSync(here+name,text+'\n');
  else assert.equal(readFileSync(here+name,'utf8'),text+'\n',name);
}
console.log(JSON.stringify(totals));
