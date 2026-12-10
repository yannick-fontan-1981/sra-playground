// Isolate a single renderer difference. No gameplay, requalification or repository writes.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { action, noun, site } from '../../../../src/sic/reasoning-english.ts';

const root = fileURLToPath(new URL('../../../../',import.meta.url));
const git = (...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trimEnd();
const read=path=>readFileSync(new URL('../../sic-clarity-lot-1/'+path,import.meta.url));
const {grammarSource:original,grammarBase:base}=JSON.parse(read('retained-evidence.json'));
for (const ref of [original,base]) assert.match(ref,/^[a-f0-9]{40}$/);
const grammar='src/sic/reasoning-english.ts';
const source=git('rev-parse',original+':'+grammar), destination=git('rev-parse',base+':'+grammar);
assert.equal(source,'7a1e737e05ef60f88c4d56e7d05a99256c8df53e');
assert.equal(destination,'af90d476cff6666b8bff6f1338cbbafe87acfa25');
// Only the renderer may differ. Keep the shared dependencies and the probe builders pinned.
assert.equal(git('hash-object',grammar),destination);
for (const path of ['src/sic/contact-discoveries.ts','src/sic/public-command-label.ts',
                    'src/sic/resolution-language-en.ts','src/sic/choice-rationale.ts']) {
  const shared=git('hash-object',path);
  for (const ref of [original,base]) assert.equal(shared,git('rev-parse',ref+':'+path));
}

async function renderer(ref) {
  const url=new URL('../../../../'+grammar+'?reference='+ref,import.meta.url).href;
  const moduleText=git('show',ref+':'+grammar);
  const language=new URL('../../../../src/sic/resolution-language-en.ts?reference='+ref,import.meta.url).href;
  const hook=registerHooks({resolve(specifier,context,next) {
    if(context.parentURL===language && specifier==='./reasoning-english.ts') return {url,shortCircuit:true};
    return next(specifier,context);
  },load(href,context,next) {
    if (href!==url) return next(href,context);
    return {format:'module-typescript',shortCircuit:true,source:moduleText};
  }});
  try { return (await import(language)).resolutionSentence; }
  finally { hook.deregister(); }
}
const resolutionSentence=await renderer(original);
const integrated=await renderer(base);
assert.notEqual(integrated,resolutionSentence);
// Control outside the catalogues. This word triggers the known article difference.
const probe=action('show',{subject:noun('mark',{location:site(1,1)}),object:noun('arrangement',{article:'a',modifier:'unique'})});
assert.match(resolutionSentence(probe),/an unique arrangement/);
assert.match(integrated(probe),/a unique arrangement/);
const sha=data=>createHash('sha256').update(data).digest('hex');
const games=[];
const ledger=JSON.parse(read('bilan-21.json'));
const request=JSON.parse(read('viewer-request.json'));
for (const entry of ledger.games.filter(g=>request.nativeSources[g.game])) {
  assert.equal(request.nativeSources[entry.game],entry.sourceSha);
  const game=entry.game, short=entry.sourceSha.slice(0,8);
  const native=read('native-'+short+'/'+game+'-source-proof.json.gz');
  const review=read('reviews-'+short+'/'+game+'-editorial-'+short+'.json');
  assert.equal(sha(native),entry.proofSha256);
  assert.equal(sha(review),entry.reviewSha256);
  const proof=JSON.parse(gunzipSync(native));
  const key=(a,k)=>[a.sequence,a.operation??'command',a.occurrence??0,k].join('/');
  const decisions=new Map(JSON.parse(review).examples.map(x=>[key(x,x.channel),x]));
  const samples=[...proof.examples,...proof.recoveryExamples??[]].sort((a,b)=>a.operationIndex-b.operationIndex);
  const changed=[], unmatched=[];
  let identical=0,missing=0,whiteIdentical=0,joined=0;
  for (const x of samples) for (const [channel,clause] of Object.entries({
    reason:x.reasonClause,expectation:x.expectedClause,result:x.resultClause})) {
    const k=key(x,channel), row=decisions.get(k);
    assert.ok(row,game+' '+k);
    decisions.delete(k);
    const text=row.composedText;
    assert.equal(text??null,x.phrases[channel]??null);
    if(!text) {
      assert.equal(row.verdict,'rejected');
      assert.ok(!clause || (!resolutionSentence(clause,x.palette,x.choice) && !integrated(clause,x.palette,x.choice)));
      missing++;
      continue;
    }
    // The capture script collapses repeated result sentences before recording text.
    // It also stores a single clause directly when there is only one finding.
    const render=(fn,parts)=>[...new Set(parts.map(part=>fn(part,x.palette,x.choice)).filter(Boolean))].join(' ');
    let parts=clause?[clause]:[];
    if(channel==='result' && !x.operation && clause?.kind==='sentences'
        && render(resolutionSentence,parts)!==text) {
      parts=clause.clauses;
      joined++;
    }
    if(render(resolutionSentence,parts)!==text) {unmatched.push(row.id); continue;}
    const projected=render(integrated,parts);
    if (text===projected) {
      identical++;
      if (row.verdict==='approved') whiteIdentical++;
    } else changed.push({id:row.id,verdict:row.verdict,before:text,projected});
  }
  assert.equal(decisions.size,0);
  assert.equal(identical+missing+unmatched.length+changed.length,entry.fields);
  games.push({game,sourceSha:entry.sourceSha,fields:entry.fields,identical,whiteIdentical,joined,missing,unmatched,changed});
}
const totals=Object.fromEntries(['fields','identical','whiteIdentical','joined','missing','unmatched','changed'].map(k=>
  [k,games.reduce((s,g)=>s+(Array.isArray(g[k])?g[k].length:g[k]),0)]));
assert.equal(games.length,Object.keys(request.nativeSources).length);
assert.equal(totals.unmatched,0);
console.log(JSON.stringify({base,source,destination,scope:'captured clauses only',games,totals},null,2));
