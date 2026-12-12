// Recompose, compare and seal an editorial layer over immutable L1 receipts.
// "compare" cannot admit fields. "build" requires explicit field decisions.
// "verify" independently rebuilds every byte of the uncompressed patch.
import {createReadStream, readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {createGunzip, gunzipSync, gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {applyReading} from '../src/sic-lot-1-projection.ts';
import {measurementIntent,measuredSurfaceResult} from '../src/sic/measurement-intent.ts';
import {decisiveCoverage} from './sic-lot1-coverage.mjs';
import {temporalIntent} from '../src/sic/temporal-intent.ts';
import {objectIntent} from '../src/sic/object-intent.ts';
import {placementIntent} from '../src/sic/placement-intent.ts';
import {explorationIntent} from '../src/sic/intent-language.ts';
import {recordedIntent} from '../src/sic/recorded-intent.ts';
import {pressureIntent} from '../src/sic/pressure-intent.ts';
import {remoteIntent} from '../src/sic/remote-intent.ts';
import {observedRelations} from '../src/sic/observed-relations.ts';
import {renderSentence,isReasoningClause} from '../src/sic/reasoning-english.ts';

const base='docs/diagnostics/sic-clarity-lot-1/', dir=base+'campaign-3/';
const pub='public/sic-lot-1-review/campaign-2/';
const load=p=>JSON.parse(readFileSync(p));
const hash=x=>createHash('sha256').update(x).digest('hex');
const [mode,output,...games]=process.argv.slice(2);
assert.ok(['compare','build','verify'].includes(mode) && output);
mkdirSync(output,{recursive:true});
const index='src/sic-lot-1-seals.json', seals={}, scores=[];
const baseline=load(base+'campaign-2/bilan-21.json').games;
const decisions=mode==='compare'?{}:load(dir+'decisions.json');
const fields=['reason','expectation','result'];
const render=(clause,palette)=>{
  if(clause===undefined) return;
  assert.ok(isReasoningClause(clause));
  return renderSentence(clause,palette);
};
// The v1 serializer writes ordered command records first. Only split between
// top-level examples and reject any change of format or missing ordinal.
async function* commands(file,retained) {
  const marker='{"kind":"action","sequence":';
  let tail='',started=false,ended=false;
  for await (const chunk of createReadStream(file).pipe(createGunzip()).setEncoding('utf8')) {
    tail+=chunk;
    if(ended)continue;
    if(!started){
      const start=tail.indexOf('"examples":['+marker);
      if(start<0)continue;
      assert.ok(tail.slice(0,start).includes('"routeVerified":true'));
      const header=JSON.parse(tail.slice(0,start)+'"examples":[]}');
      assert.equal(header.replay.startLevel,1);
      assert.equal(header.replay.workers,1);
      assert.equal(header.sourceDirty,false);
      assert.equal(header.sourceSha,retained.sourceSha);
      retained.baseline=header.baseline;
      tail=tail.slice(start+12);started=true;
    }
    while(true){
      const next=tail.indexOf(','+marker), last=tail.indexOf('],"recoveryExamples":');
      const end=next>=0 && (last<0||next<last)?next:last;
      if(end<0)break;
      const example=JSON.parse(tail.slice(0,end));
      assert.equal(example.kind,'action');
      yield example;
      if(end===last){ended=true;tail=tail.slice(end+2);break;}
      tail=tail.slice(end+1);
    }
  }
  assert.ok(ended,'Incomplete command proof');
  retained.recoveryExamples=JSON.parse('{'+tail).recoveryExamples;

}
function approved(game) {
  const result=new Map();
  for(const [channel,groups] of Object.entries(decisions[game]??{})){
    assert.ok(fields.includes(channel));
    for(const [seq,why] of groups)for(const item of seq.split(',')){
      assert.match(item,/^[1-9]\d*(?:-[1-9]\d*)?$/);
      const [a,b=a]=item.split('-').map(Number);
      assert.ok(b>=a && b<=10000 && why.trim());
      for(let i=a;i<=b;i++){
        const id=i+'/'+channel;
        assert.ok(!result.has(id),game+' duplicate '+id);
        result.set(id,why);
      }
    }
  }
  return result;
}
function propose(x,paths) {
  const {choice,command,publicBefore:before,palette,machineChecks:m}=x;
  if(!choice || !m.capturedBeforeCommand || !m.evidenceAvailableBeforeCommand || !choice.evidence?.length)return {};
  assert.equal(choice.capturedAt.sequence+1,x.sequence);
  const remote=remoteIntent(choice,command,before);
  const intent=remote??explorationIntent(choice,command,palette)??pressureIntent(choice,command)??recordedIntent(choice,command)
    ??placementIntent(choice,command,palette)??objectIntent(choice,command,palette,paths)
    ??temporalIntent(choice,command,palette)??measurementIntent(choice,command,palette);
  const result=observedRelations(choice,command,before,x.publicAfter,x.receipt,x.officialCompletion);
  return {reason:remote?render(remote.reason,palette):intent?.reason,
    expectation:remote?render(remote.expectation,palette):intent?.expectation,result:render(result,palette)??measuredSurfaceResult(choice,command,before,x.publicAfter,x.receipt,x.officialCompletion)};
}
async function run(old) {
  const g=old.game;
  const bytes=gunzipSync(readFileSync(pub+'viewer/'+g.toLowerCase()+'.json.gz'));
  const v=JSON.parse(bytes), file=pub+v.artifacts.proof;
  assert.equal(hash(readFileSync(file)),old.proofSha256);
  assert.ok(v.routeVerified && v.sourceSha===old.sourceSha && v.code===g && old.commands===v.actions.length);
  const patch={schema:'sic.field-comparison.v3',code:g,sourceSha:v.sourceSha,viewerSha256:hash(bytes),
    proofSha256:old.proofSha256,notes:[],fields:[]};
  const pass=approved(g), pairs=[];
  const audit={routeVerified:true,sourceDirty:false,sourceSha:v.sourceSha,examples:[]};
  let seen=0;
  for await(const x of commands(file,audit)){
    const {sequence,level,operationIndex,choice,reasonClause,phrases,machineChecks,receipt}=x;
    audit.examples.push({sequence,level,operationIndex,choice,reasonClause,phrases,machineChecks,receipt:{nativeCheck:receipt?.nativeCheck}});
    assert.equal(x.sequence,++seen);
    const a=v.actions[seen-1];
    assert.equal(x.level,a.level);assert.deepEqual(x.command,a.command);
    assert.deepEqual(x.publicBefore.frame,a.before);assert.deepEqual(x.publicAfter.frame,a.after);
    const step=v.levels.find(l=>l.level===x.level)?.timeline.find(s=>s.action===seen);
    const proposed=propose(x,step?.projectedPaths?.paths);
    for(const field of fields){
      const previous=a.fields[field],text=proposed[field],k=seen+'/'+field;
      if(previous.verdict==='approved'||!text)continue;
      assert.ok(typeof text==='string' && !/\b(?:undefined|null|NaN|Infinity)\b/.test(text),g+' '+k);
      const why=pass.get(k);
      pairs.push({n:seen,field,criterion:x.choice.criterion,legacy:previous.legacy,prior:previous.candidate,text,accepted:!!why});
      if(!why)continue;
      assert.ok(text!==previous.legacy && text.trim() && !text.includes('[object '));
      if(!patch.notes.includes(why))patch.notes.push(why);
      patch.fields.push([seen,field,previous.id,text,patch.notes.indexOf(why)]);
      pass.delete(k);
    }
  }
  assert.equal(seen,old.commands);
  assert.ok(!pass.size,g+' stale decisions '+[...pass.keys()].slice(0,10));
  writeFileSync(join(output,g+'-comparisons.json'),JSON.stringify(pairs));
  if(mode==='compare'){console.log(g,...fields.map(f=>pairs.filter(x=>x.field===f).length));return;}
  const path=pub+'third/'+g+'.json.gz', json=JSON.stringify(patch);
  seals[g]=hash(json);
  if(mode==='build'){mkdirSync(pub+'third',{recursive:true});writeFileSync(path,gzipSync(json,{level:9}));}
  else assert.equal(hash(gunzipSync(readFileSync(path))),seals[g],g+' text, evidence or verdict changed');
  const installed=applyReading(v,patch,hash(bytes));
  const ordered=t=>t.actions.flatMap(a=>[a,...a.recoveries??[]]);
  const counts=t=>fields.map(f=>ordered(t).filter(a=>a.fields[f].verdict==='approved').length);
  assert.deepEqual(counts(v),old.after);
  const before=old.after, after=counts(installed), white=after.reduce((a,b)=>a+b,0);
  const triplets=ordered(installed).filter(a=>fields.every(f=>a.fields[f].verdict==='approved')).length;
  assert.deepEqual(decisiveCoverage(audit),old.coverage);
  for(const [n,field,,text] of patch.fields){
    const row=audit.examples[n-1];
    row.phrases={...row.phrases,[field]:text};
  }
  const coverage=decisiveCoverage(audit);
  assert.equal(coverage.total,old.coverage.total);
  const score={game:g,coverage,before,after,fields:old.fields,white,orange:old.fields-white,triplets,newFields:patch.fields.length,
    withheld:pairs.length-patch.fields.length,comparisonDigest:hash(JSON.stringify(pairs))};
  scores.push(score);
  console.log(g,...after,triplets,'+'+score.newFields);
}
for(const g of games.length?games:baseline.map(x=>x.game))await run(baseline.find(x=>x.game===g));
if(mode!=='compare'){
  assert.equal(scores.length,21);
  const files={[index]:seals,[dir+'counts.json']:scores};
  for(const [path,value] of Object.entries(files)){
    if(mode==='build')writeFileSync(path,JSON.stringify(value,null,2)+'\n');
    else assert.deepEqual(load(path),value);
  }
}
