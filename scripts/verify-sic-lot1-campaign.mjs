// Run with Node 24. This reads retained evidence and never dispatches a solver.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { compareGame, hash } from './sic-lot1-delta.mjs';
import { applyExactReview } from './install-sic-clarity-lot-1-viewer.mjs';
import { decisiveCoverage } from './sic-lot1-coverage.mjs';
import { measureChoiceReturn } from '../src/sic/measure-choice-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { exactFieldDigest, exactFieldPresentation } from '../src/sic/resolution-explanation-migration.ts';
import { familyComposer } from './sic-clarity-lot-1-evidence.mjs';
import { lot1CommandReviews } from './sic-exact-field-catalogue.mjs';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { panelChoice } from '../src/sic/choice-panel-rationales.ts';
import { operationKey } from './sic-lot1-proof-operations.mjs';

const base='docs/diagnostics/sic-clarity-lot-1/', d=base+'campaign-2/';
const pub='public/sic-lot-1-review/campaign-2/';
const read=p=>JSON.parse(p.endsWith('.gz')?gunzipSync(readFileSync(p)):readFileSync(p));
const digest=p=>hash(readFileSync(p));
const registry=read('src/sic/exact-field-reviews.json');
const linked=read('src/sic/exact-field-revalidations.json');
const verifiedLinks=new Set();
const reports=new Map();
const channels=['reason','expectation','result'];
const keys=['reasonClause','expectedClause','resultClause'];
const games=read(base+'bilan-21.json').games.map(r=>r.game);
const manifest=read(pub+'viewer/manifest.json').games;
assert.deepEqual(manifest.map(r=>r.game).sort(),games.slice().sort());
for(const stage of ['01','02','03','04']){
  const prefix=d+'series-'+stage;
  const report=read(prefix+'-viewer.json');
  assert.ok(report.verified && !report.errors.length && !report.nativeReplay);
  const decisions=read(d+'decisions-'+stage+'.json');
  const results=read(prefix+'-results.json');
  assert.equal(results.length,Object.keys(decisions.games).length);
  for(const row of results) {
    const {game}=row;
    for(const mode of ['comparisonOrder','readingOrder']){
      const seen=report[mode].filter(x=>x.game===game);
      assert.equal(seen.length,1);
      const [v]=seen;
      assert.equal(v.nativeSourceSha,row.sourceSha);
      assert.equal(v.actions,row.commands);
      assert.equal(v.operations,row.fields/3);
      assert.equal(v.images,v.operations*2);
      assert.equal(v.levels,row.levels);
      assert.equal(v.approved,row.white);
      assert.equal(v.inherited,row.orange);
      assert.equal(v.recoveries.length,row.recoveries);
    }
    const links=report.links.filter(x=>x.game===game);
    assert.equal(new Set(links.map(x=>x.name)).size,4);
    reports.set(game,{row,links,decision:decisions.games[game]});
  }
}
assert.equal(reports.size,21);
const comparison=read(d+'bilan-21.json');
for (const k of ['levels','commands','recoveries','fields','white','orange','triplets']) {
  assert.equal(comparison.totals[k],comparison.games.reduce((n,x)=>n+x[k],0));
}
for (const k of ['before','after']) assert.deepEqual(comparison.totals[k],
  channels.map((_,i)=>comparison.games.reduce((n,x)=>n+x[k][i],0)));
assert.deepEqual(comparison.totals.before,[523,1430,17]);
assert.equal(comparison.totals.fields,11661);
assert.equal(comparison.totals.fields,comparison.totals.white+comparison.totals.orange);
assert.equal(comparison.totals.grade,Math.round(comparison.games.reduce((n,g)=>n+g.grade,0)*100/21)/100);
const final=read(d+'bilan-21.json').games;
assert.deepEqual(final.map(x=>x.game),games);
let resetCount=0;
for(const [index,game] of games.entries()) {
  const {row,links,decision}=reports.get(game);
  assert.deepEqual(row,final[index]);
  const dir=base+'native-'+row.sourceSha.slice(0,8)+'/';
  const {rows,fresh}=compareGame(game,dir);
  const delta=rows.map(({id,stamp,sameText,proofSame,measured})=>({id,stamp,sameText,proofSame,measured}));
  assert.equal(hash(delta),row.seal);
  assert.equal(row.seal,decision.seal);
  assert.equal(fresh.sourceSha,row.sourceSha);
  assert.deepEqual(decisiveCoverage(fresh),row.coverage);
  assert.equal(row.grade,Math.round(2*(row.axes.reduce((a,b)=>a+b,0)+row.coverage.score))/10);
  const archive=read(dir+'artifact-index.json');
  for(const entry of archive.files)assert.equal(digest(dir+entry.path),entry.sha256);
  for(const link of links)assert.equal(digest(pub+link.file),link.storedSha256);
  const file=d+'reviews/'+game+'.json', review=read(file);
  assert.equal(digest(file),row.reviewSha256);
  assert.equal(digest(dir+game+'-source-proof.json.gz'),row.proofSha256);
  assert.equal(digest(pub+game+'-editorial.json'),row.reviewSha256);
  for(const suffix of ['-source-proof.json.gz','-receipt.json','-route-comparison.json'])
    assert.equal(digest(dir+game+suffix),digest(pub+game+suffix));
  const viewer='viewer/'+game.toLowerCase()+'.json.gz';
  const installed=applyExactReview(read(dir+viewer),fresh,review);
  assert.ok(hash(installed)===hash(read(pub+viewer)),game+' rebuilt presentation');
  const receipt=read(pub+game+'-viewer-install.json');
  assert.deepEqual(receipt,manifest.find(x=>x.game===game));
  assert.deepEqual(channels.map(c=>receipt.counts[c].approved),row.after);
  const recoveryFields=new Map();
  const normal=lot1CommandReviews(review.examples,recoveryFields);
  assert.equal(recoveryFields.size,row.recoveries*3);
  assert.equal(normal.length,row.commands*3);
  if(row.recoveries) assert.equal(normal.filter(r=>r.sequence===130).length,3);
  const white=new Set(review.examples.filter(x=>x.verdict==='approved').map(x=>operationKey(x)+'/'+x.channel));
  assert.equal(white.size,row.white);
  const count=fn=>rows.filter(fn).length;
  const kept=count(x=>white.has(x.id)&&x.previous.verdict==='approved');
  const changed=count(x=>!x.sameText);
  const measured=count(x=>x.measured);
  const admitted=count(x=>x.measured&&white.has(x.id));
  const listed=channels.map(c=>(registry[game]?.[c]??[]).filter(Boolean).length);
  const matched=[0,0,0], overlap=[0,0,0], renewed=[0,0,0];
  let rebuilt=0, choices=0, prior;
  const checked=new Set();
  const extra=[];
  const operations=[...fresh.examples,...fresh.recoveryExamples??[]].sort((a,b)=>a.operationIndex-b.operationIndex);
  assert.equal(operations.filter(e=>channels.every(c=>white.has(operationKey(e)+'/'+c))).length,row.triplets);
  for (const e of operations) {
    if (e.operation) {
      resetCount++;
      assert.equal(operationKey(e),'reset:130:1');
      assert.equal(prior?.sequence,130);
      assert.ok(prior.receipt.gameOver);
      assert.equal(operations[operations.indexOf(e)+1]?.sequence,131);
      assert.ok(channels.every(c=>white.has(operationKey(e)+'/'+c)));
      prior=undefined;
      continue;
    }
    const choice=e.choice, ref=e.receipt?.nativeCheck?.observationRef;
    assert.ok(e.machineChecks.capturedBeforeCommand && e.machineChecks.evidenceAvailableBeforeCommand);
    if(choice && e.receipt){
      const prev=prior?.level===e.level&&prior?.choice&&prior.receipt?.nativeCheck?.observationRef ? {
        board:prior.publicBefore.frame,decisionRef:prior.choice.capturedAt.observationRef,returnedRef:prior.receipt.nativeCheck.observationRef
      }:undefined;
      const v=measureChoiceReturn(e.receipt,choice,e.officialCompletion,{
        before:e.publicBefore.frame,after:e.publicAfter.frame,frames:e.publicAfter.frames,previous:prev
      });
      const label=game+' A'+e.sequence;
      if(!e.physicalEvidence) {
        if(v)extra.push([e.sequence,white.has(operationKey(e)+'/result')]);
      } else {
        assert.ok(v,label+' measurement unavailable');
        assert.deepEqual(JSON.parse(JSON.stringify(v.facts)),e.physicalEvidence,label+' facts');
        assert.deepEqual(JSON.parse(JSON.stringify(v.clause)),e.resultClause,label+' clause');
        assert.equal(resolutionSentence(v.clause,e.palette,choice),e.phrases.result,label+' sentence');
        rebuilt++;
      }
    }
    if(choice){
      const composer=familyComposer(choice.criterion,choice.facts) ??
        (choice.criterion.startsWith('panel.') && choice.facts?.phase && choice.criterion==='panel.'+choice.facts.phase ? panelChoice : undefined);
      if(composer){
        const draft=composer(choice.facts,choice.evidence);
        assert.ok(draft,game+' A'+e.sequence+' pre-choice facts');
        const restored=captureChoiceRationale(draft,choice.capturedAt,choice.continuation);
        assert.deepEqual(JSON.parse(JSON.stringify(restored)),choice,game+' A'+e.sequence+' pre-choice reconstruction');
        choices++;
      }
      assert.deepEqual(JSON.parse(JSON.stringify(choiceReasonClause(choice)??null)),e.reasonClause);
      for(const [field,clause] of [['reason',e.reasonClause],['expectation',e.expectedClause]]){
        const sentence=clause?resolutionSentence(clause,e.palette,choice)??null:null;
        assert.equal(sentence,e.phrases[field],game+' A'+e.sequence+' '+field);
      }
      const known=new Set([choice.capturedAt.observationRef,...choice.evidence,choice.continuation?.observationRef].filter(Boolean));
      for(const [i,field] of channels.entries()){
        const input={field,gameCode:game,choice,clause:e[keys[i]],palette:e.palette,
          legacy:e.legacy[field],knownEvidence:field==='result'?new Set([...known,ref]):known,
          returnedRef:field==='result'?ref:undefined};
        const check=exactFieldPresentation(input,registry);
        if(check){
          assert.equal(check.text,e.phrases[field]);
          const token=registry[game][field][choice.capturedAt.sequence];
          const digest=exactFieldDigest(input);
          if(token!==digest){
            assert.equal(linked[token],digest);
            assert.equal(check.variant,'exact-'+digest);
            const id=operationKey(e)+'/'+field;
            assert.ok(white.has(id) && rows.find(x=>x.id===id).previous.verdict==='approved');
            assert.equal(exactFieldPresentation({...input,legacy:input.legacy+' changed'},registry),undefined);
            assert.equal(exactFieldPresentation({...input,knownEvidence:new Set()},registry),undefined);
            assert.equal(exactFieldPresentation(input,{}),undefined);
            assert.equal(exactFieldPresentation({...input,choice:{...choice,facts:{...choice.facts,altered:true}}},registry),undefined);
            renewed[i]++;
            verifiedLinks.add(token);
          }
          matched[i]++; checked.add(operationKey(e)+'/'+field);
          if(white.has(operationKey(e)+'/'+field))overlap[i]++;
        }
      }
    }
    prior=e;
  }
  assert.deepEqual(matched,listed,game+' existing exact fields preserved');
  assert.deepEqual(matched,overlap,game+' review agreement');
  assert.equal(rebuilt,measured);
  assert.equal(checked.size,matched.reduce((x,y)=>x+y,0));
  const byField=channels.map(c=>({channel:c,retained:count(x=>x.id.endsWith('/'+c)&&x.previous.verdict==='approved'&&white.has(x.id)),
    added:count(x=>x.id.endsWith('/'+c)&&x.previous.verdict!=='approved'&&white.has(x.id)),
    withdrawn:count(x=>x.id.endsWith('/'+c)&&x.previous.verdict==='approved'&&!white.has(x.id))}));
  console.log('AUDIT '+JSON.stringify({game,kept,changed,measured,admitted,rebuilt,listed,matched,renewed,overlap,choices,byField,extra}));
}
assert.equal(resetCount,1);
assert.equal(verifiedLinks.size,217);
assert.deepEqual([...verifiedLinks].sort(),Object.keys(linked).sort());
console.log('Verified the 21 final catalogues, their native inputs, both viewer modes and the independent recovery.');
