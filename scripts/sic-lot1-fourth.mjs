import {createReadStream, readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {createGunzip, gunzipSync, gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {applyReading} from '../src/sic-lot-1-projection.ts';
import {decisiveCoverage} from './sic-lot1-coverage.mjs';
import {createReturnReader} from '../src/sic/return-evidence.ts';
import {createExperienceReader} from '../src/sic/experience-reading.ts';
import {reactionReading} from "../src/sic/reaction-reading.ts";
import {linkedApproach} from '../src/sic/linked-approach.ts';
import {controlReading} from '../src/sic/control-reading.ts';
import {residualReading} from '../src/sic/residual-reading.ts';
const readers=[reactionReading,linkedApproach,controlReading,residualReading];
const tenth=process.argv[2]==='--tenth';
const ninth=tenth||process.argv[2]==='--ninth';
const eighth=ninth||process.argv[2]==='--eighth';
const seventh=eighth||process.argv[2]==='--seventh';
const sixth=seventh||process.argv[2]==='--sixth';
const fifth=sixth||process.argv[2]==='--fifth';
const revision=tenth?'tenth':ninth?'ninth':eighth?'eighth':seventh?'seventh':sixth?'sixth':fifth?'fifth':'fourth', parent=tenth?'ninth':ninth?'eighth':eighth?'seventh':seventh?'sixth':sixth?'fifth':fifth?'fourth':'third';
const base='docs/diagnostics/sic-clarity-lot-1/', dir=base+'campaign-'+(tenth?10:ninth?9:eighth?8:seventh?7:sixth?6:fifth?5:4)+'/';
const pub='public/sic-lot-1-review/campaign-2/';
const load=p=>JSON.parse(readFileSync(p));
const hash=x=>createHash('sha256').update(x).digest('hex');
const [mode,output,...games]=process.argv.slice(fifth?3:2);
assert.ok(['compare','build','verify'].includes(mode) && output);
mkdirSync(output,{recursive:true});
const index='src/sic-lot-1-'+revision+'-seals.json', seals={}, scores=[];
const baseline=load(base+'campaign-2/bilan-21.json').games;
const decisions=mode==='compare'?{}:load(dir+'decisions.json');
const fields=['reason','expectation','result'];

const history=load(base+'campaign-'+(tenth?9:ninth?8:eighth?7:seventh?6:sixth?5:fifth?4:3)+'/counts.json');
const priorSeals=load('src/sic-lot-1-'+(tenth?'ninth-':ninth?'eighth-':eighth?'seventh-':seventh?'sixth-':sixth?'fifth-':fifth?'fourth-':'')+'seals.json');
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

async function propose(x,readExperience,readReturn,updates){
  const experience=updates?{}:readExperience(x);
  const {choice,command,publicBefore:b,publicAfter:d,receipt:r,machineChecks:m}=x;
  if(!m.capturedBeforeCommand||!m.evidenceAvailableBeforeCommand||!choice?.evidence?.length||
    choice.capturedAt?.sequence+1!==x.sequence||choice.capturedAt.level!==b.level||
    r.sequence!==x.sequence||r.command!==command.id||r.fromLevel!==b.level||r.toLevel!==d.level||
    r.restart||r.gameOver||!r.nativeCheck?.observationRef||b.state!=='NOT_FINISHED'||
    !d.frames?.length||JSON.stringify(d.frames.at(-1))!==JSON.stringify(d.frame))return {};
  if(command.id===6&&(r.clickPosition?.[0]!==command.data?.x||r.clickPosition?.[1]!==command.data?.y))return {};
  if(updates){
    const composed={};
    for(const read of updates){
      const proposal=await read(x);
      for(const k of fields)if(proposal?.[k]){
        assert.ok(!composed[k]||composed[k]===proposal[k],x.choice.criterion+' competing readings '+k);
        composed[k]=proposal[k];
      }
    }
    return composed;
  }
  const composed={...experience};
  for(const read of [readReturn,...readers]){
    if(read===readReturn && (x.officialCompletion || b.level!==d.level || d.state!==b.state))continue;
    const p=await read(x);
    for(const k of fields)if(p?.[k]){
      assert.ok(!composed[k]||composed[k]===p[k],x.choice.criterion+' conflicting evidence '+k);
      composed[k]=p[k];
    }
  }
  return composed;
}
async function run(old) {
  const g=old.game;
  const bytes=gunzipSync(readFileSync(pub+'viewer/'+g.toLowerCase()+'.json.gz'));
  const v=JSON.parse(bytes), file=pub+v.artifacts.proof;
  assert.equal(hash(readFileSync(file)),old.proofSha256);
  assert.ok(v.routeVerified && v.sourceSha===old.sourceSha && v.code===g && old.commands===v.actions.length);

  const baseBytes=gunzipSync(readFileSync(pub+parent+'/'+g+'.json.gz'));
  assert.equal(hash(baseBytes),priorSeals[g]);
  const patch=JSON.parse(baseBytes);
  const prior=applyReading(v,patch,hash(bytes),parent), reference=history.find(s=>s.game===g);
  let revised=0;
  const pass=approved(g), pairs=[];
  const audit={routeVerified:true,sourceDirty:false,sourceSha:v.sourceSha,examples:[]};
  const readExperience=createExperienceReader(),readReturn=createReturnReader();
  const updates=tenth?(await import('./sic-lot1-tenth-readers.mjs')).createReaders():ninth?(await import('./sic-lot1-ninth-readers.mjs')).createReaders():eighth?(await import('./sic-lot1-eighth-readers.mjs')).createReaders():seventh?(await import('./sic-lot1-seventh-readers.mjs')).createReaders():sixth?(await import('./sic-lot1-sixth-readers.mjs')).createReaders():fifth?(await import('./sic-lot1-fifth-readers.mjs')).createReaders():null;
  const enrich=sixth?(await import('./sic-lot1-recheck.mjs')).createRecheck(g,commands):null;
  if(enrich)patch.recheckSha256=load(base+'campaign-6/recapture.json')[g].sha256;
  const newlyCaptured=new Map();
  let seen=0;
  for await(const x of commands(file,audit)){
    const {sequence,level,operationIndex,choice,reasonClause,phrases,machineChecks,receipt}=x;
    audit.examples.push({sequence,level,operationIndex,choice,reasonClause,phrases,machineChecks,receipt:{nativeCheck:receipt?.nativeCheck}});
    assert.equal(x.sequence,++seen);
    const a=v.actions[seen-1];
    assert.equal(x.level,a.level);assert.deepEqual(x.command,a.command);
    assert.deepEqual(x.publicBefore.frame,a.before);assert.deepEqual(x.publicAfter.frame,a.after);

    const sample=enrich?await enrich(x):x;
    if(sample!==x)newlyCaptured.set(sequence,sample.choice);
    const planned=eighth?v.levels.find(l=>l.level===x.level)?.timeline.find(s=>s.action===x.sequence)?.projectedPaths:undefined;
    const proposed=await propose(eighth?{...sample,projectedPaths:planned}:sample,readExperience,readReturn,updates);
    for(const field of fields){
      const previous=prior.actions[seen-1].fields[field], text=proposed[field], k=seen+'/'+field;
      if(!text || !fifth&&a.fields[field].verdict==='approved'||text===previous.candidate&&previous.verdict==='approved')continue;
      assert.ok(typeof text==='string' && !/\b(?:undefined|null|NaN|Infinity)\b/.test(text),g+' '+k);
      const why=pass.get(k);
      pairs.push({n:seen,field,criterion:sample.choice.criterion,legacy:previous.legacy,prior:previous.candidate,
        ...(sixth?{displayed:previous.verdict==='approved'?previous.candidate:previous.legacy}:{}),
        approvedBefore:previous.verdict==='approved',text,accepted:!!why});
      if(!why)continue;
      assert.ok(text!==previous.legacy&&text.trim()&&!text.includes('[object '));
      if(!patch.notes.includes(why))patch.notes.push(why);
      const entry=[seen,field,previous.id,text,patch.notes.indexOf(why)];
      if(previous.verdict==='approved'){
        const i=patch.fields.findIndex(f=>f[2]===previous.id);
        if(i>=0){
          const original=patch.fields[i][5];
          if(original!==undefined)entry.push(original);
          patch.fields[i]=entry;
        }
        else {
          assert.ok(fifth && previous.candidate && a.fields[field].verdict==='approved');
          patch.fields.push([...entry,previous.candidate]);
        }
        revised++;
      }else patch.fields.push(entry);
      pass.delete(k);
    }
  }
  assert.equal(seen,old.commands);
  assert.ok(!pass.size,g+' stale decisions '+[...pass.keys()].slice(0,10));
  writeFileSync(join(output,g+'-comparisons.json'),JSON.stringify(pairs));
  if(mode==='compare'){console.log(g,...fields.map(f=>pairs.filter(x=>x.field===f).length));return;}
  const path=pub+revision+'/'+g+'.json.gz', json=JSON.stringify(patch);
  seals[g]=hash(json);
  if(mode==='build'){mkdirSync(pub+revision,{recursive:true});writeFileSync(path,gzipSync(json,{level:9}));}
  else assert.equal(hash(gunzipSync(readFileSync(path))),seals[g],g+' text, evidence or verdict changed');
  const installed=applyReading(v,patch,hash(bytes),revision);
  const ordered=t=>t.actions.flatMap(a=>[a,...a.recoveries??[]]);
  const counts=t=>fields.map(f=>ordered(t).filter(a=>a.fields[f].verdict==='approved').length);
  assert.deepEqual(counts(v),old.after);
  assert.deepEqual(counts(prior),reference.after);
  const before=reference.after, after=counts(installed), white=after.reduce((a,b)=>a+b,0);
  const triplets=ordered(installed).filter(a=>fields.every(f=>a.fields[f].verdict==='approved')).length;
  const priorMoments=new Set(),currentMoments=new Set();
  assert.deepEqual(decisiveCoverage(audit,priorMoments),old.coverage);
  for(const [n,field,,text] of patch.fields){
    const row=audit.examples[n-1];
    row.phrases={...row.phrases,[field]:text};
  }
  // Never drop a historical moment. A new pre-command certificate can
  // introduce a new clause variant, and only at an explicitly joined step.
  for(const [n,choice] of newlyCaptured){
    const row=audit.examples[n-1];
    row.choice=choice;row.reasonClause=choice.clause;
  }
  const coverage=decisiveCoverage(audit,currentMoments,priorMoments,newlyCaptured);
  for(const id of priorMoments)assert(currentMoments.has(id));
  const extraMoments=[...currentMoments].filter(id=>!priorMoments.has(id));
  for(const id of extraMoments)assert(newlyCaptured.has(Number(id.split(':').at(-1))));
  if(extraMoments.length)coverage.extraMoments=extraMoments;
  const score={game:g,coverage,before,after,fields:old.fields,white,orange:old.fields-white,triplets,newFields:white-reference.white,revised,
    withheld:pairs.filter(p=>!p.accepted).length,comparisonDigest:hash(JSON.stringify(pairs))};
  scores.push(score);
  console.log(g,...after,triplets,'+'+score.newFields);
}
for(const g of games.length?games:baseline.map(x=>x.game))await run(baseline.find(x=>x.game===g));
if(mode!=='compare'){
  if(games.length){writeFileSync(join(output,'series.json'),JSON.stringify(scores,null,2));process.exit(0);}
  assert.equal(scores.length,21);
  const files={[index]:seals,[dir+'counts.json']:scores};
  for(const [path,value] of Object.entries(files)){
    if(mode==='build')writeFileSync(path,JSON.stringify(value,null,2)+'\n');
    else assert.deepEqual(load(path),value);
  }
}
