// From the repository root, Node 24:
// MALLOC_ARENA_MAX=1 UV_THREADPOOL_SIZE=1 node --expose-gc --max-old-space-size=100 --max-semi-space-size=4 scripts/audit-sic-lot1-unresolved.mjs /tmp/lot1-orange.json
// Optional --details prints one line per unsolved field, never imported by production.
import assert from 'node:assert/strict';
import {createReadStream,readFileSync,writeFileSync} from 'node:fs';
import {createGunzip,gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const [{captureReading,readingCandidate,ordinaryPresentation},{applyReading},{exactFieldDigest},
  {resultClauses,resolutionSentence},{controlHoldingClause},{captureChoiceRationale}]=await Promise.all(
    ['sic/decision-reading','sic-lot-1-projection','sic/resolution-explanation-migration',
     'sic/resolution-language-en','sic/control-language-en','sic/choice-rationale']
      .map(name=>import(pathToFileURL(resolve('src/'+name+'.ts')))));
const p='public/sic-lot-1-review/campaign-2/', d='docs/diagnostics/sic-clarity-lot-1/';
const hash=x=>createHash('sha256').update(x).digest('hex'),load=f=>JSON.parse(readFileSync(f));
const unzip=f=>gunzipSync(readFileSync(p+f+'.json.gz'));
const canonical=s=>s?.trim().replace(/\s+/g,' '), fields=['reason','expectation','result'];
const seals=load('src/sic-lot-1-tenth-seals.json'),integrated=load(d+'ordinary-admissions.json');
// Same top-level delimiters as scripts/sic-lot1-fourth.mjs. Hash the complete gzip first.
async function* examples(file,sha) {
  const marker='{"kind":"action","sequence":';
  let tail='',started=false;
  for await(const chunk of createReadStream(file).pipe(createGunzip()).setEncoding('utf8')){
    tail+=chunk;
    if(!started){
      const start=tail.indexOf('"examples":['+marker);
      if(start<0)continue;
      const header=JSON.parse(tail.slice(0,start)+'"examples":[]}');
      assert.equal(header.replay.startLevel,1);
      assert.equal(header.replay.workers,1);
      assert.equal(header.sourceDirty,false);
      assert.equal(header.sourceSha,sha);
      assert.ok(tail.slice(0,start).includes('"routeVerified":true'));
      tail=tail.slice(start+12);started=true;
    }
    while(true){
      const next=tail.indexOf(','+marker),last=tail.indexOf('],"recoveryExamples":');
      const end=next>=0 && (last<0||next<last)?next:last;
      if(end<0)break;
      yield JSON.parse(tail.slice(0,end));
      if(end===last)return;
      tail=tail.slice(end+1);
    }
  }
  throw Error('Incomplete proof');
}
function loadViewer(game){
  const raw=unzip('viewer/'+game.toLowerCase()),bytes=unzip('tenth/'+game);
  assert.equal(hash(bytes),seals[game]);
  // Keep only byte offsets for the large boards. The same timeline is also
  // duplicated in phases, which do not contribute to the count.
  const patch=JSON.parse(bytes),first=raw.indexOf('"levels":['),last=raw.lastIndexOf('],"totals":');
  assert.ok(first>0&&last>first);
  const v=JSON.parse(raw.toString('utf8',0,first)+raw.toString('utf8',last+2));
  const steps=[],rows=[];
  let cursor=first;
  while(true){
    const marker='"timeline":[',start=raw.indexOf(marker,cursor);
    if(start<0)break;
    let pos=start+marker.length;
    const end=raw.indexOf('],"omitted":',pos);
    assert.ok(end>pos);
    while(pos<end){
      const next=raw.indexOf(',{"action":'+(steps.length+2)+',"latest":',pos);
      const stop=next<0||next>end?end:next;
      steps.push(raw.subarray(pos,stop));pos=stop+1;
    }
    cursor=end;
  }
  v.actions=[];
  const marker='"actions":[';
  let pos=raw.indexOf(marker+'{"sequence":')+marker.length;
  while(pos<last){
    const next=raw.indexOf(',{"sequence":',pos),stop=next<0?last:next;
    const part=raw.subarray(pos,stop),{sequence,fields,recoveries}=JSON.parse(part);
    rows.push(part);v.actions.push({sequence,fields,recoveries});pos=stop+1;
  }
  assert.equal(steps.length,v.totals.actions);assert.equal(rows.length,v.totals.actions);
  assert.ok(v.routeVerified);
  const review=applyReading(v,patch,hash(raw),'tenth'),file=p+v.artifacts.proof;
  assert.equal(hash(readFileSync(file)),patch.proofSha256);
  return {review,file,steps,rows};
}
function incomplete(input,eligible,receipt){
  const {choice:c,knownEvidence:refs,field,returnedRef:r}=input;
  if(!eligible||!c?.capturedAt||!captureChoiceRationale(c,c.capturedAt,c.continuation))return 'capture';
  const at=c.capturedAt;
  if(!refs.has(at.observationRef)||!c.evidence.every(x=>refs.has(x))
    ||(at.stepIndex>0&&!c.continuation)||(c.continuation&&!refs.has(c.continuation.observationRef)))return 'history';
  if(field==='result'){
    const parts=ref=>/^(.+):epoch:(\d+):revision:(\d+):frame:[0-9a-f]{16}$/.exec(ref??'');
    const before=parts(at.observationRef),after=parts(r);
    if(!before||!after||!refs.has(r)||before[1]!==after[1]||Number(after[3])!==Number(before[3])+1
      ||receipt.nativeCheck?.observationRef!==r)return 'return';
  }
}
const categories=['pendingReading','pendingNativeOnly','template','insufficientProof','identicalUnsigned'];
const zero=()=>Object.fromEntries([...categories,'orange','composed'].map(key=>[key,[0,0,0]]));
const totals=zero(),gaps={},unsigned=[];
async function scan(admissions) {
  const game=admissions.game,{review:v,file,steps,rows}=loadViewer(game),knownEvidence=new Set();
  global.gc?.();
  const counts=zero(),trace=createHash('sha256');
  let n=0;
  for await(const x of examples(file,v.sourceSha)){
    const step=JSON.parse(steps[n]),row={...JSON.parse(rows[n]),...v.actions[n++]};
    assert.equal(x.sequence,n);assert.equal(step.action,n);assert.equal(x.kind,'action');
    assert.deepEqual(x.command,row.command);assert.deepEqual(x.publicBefore.frame,row.before);
    assert.deepEqual(x.publicAfter.frame,row.after);
    const eligible=x.machineChecks.capturedBeforeCommand&&x.machineChecks.evidenceAvailableBeforeCommand
      && JSON.stringify(x.choice)===JSON.stringify(step.choice);
    const reading=eligible?captureReading(x.choice,x.receipt,x.publicBefore.frame,x.publicAfter.frame,x.publicAfter.frames):undefined;
    for(const [i,record] of [null,...step.recoveryEvents??[]].entries()){
      const a=i?row.recoveries[i-1]:row,choice=record?record.choice:step.choice;
      if(choice&&(record?record.board:step.decisionBoard))knownEvidence.add(choice.capturedAt.observationRef);
      for(const [j,field] of fields.entries()){
        const b=a.fields[field];assert.equal(b.verdict,'approved');
        const returnedRef=!i&&j===2?step.reasoning?.evidenceRef:undefined;
        if(returnedRef)knownEvidence.add(returnedRef);
        const legacy=record?(j?undefined:record.rationale??step.recovery):[step.rationale,step.expected,step.result][j];
        const clauses=record?[[choice?.clause,choice?.expected,record.resultClause][j]]:
          j===0?[step.reasoning?.why]:j===1?[step.reasoning?.expected]:
          [...(step.controlHoldingClaim?[controlHoldingClause(step.controlHoldingClaim)]:[]),...resultClauses(step)];
        const inputs=clauses.map(clause=>({gameCode:game,clause,field,choice,knownEvidence,returnedRef,palette:v.palette,legacy}));
        assert.ok(inputs.length);
        const shown=inputs.map(q=>ordinaryPresentation(q,i?undefined:reading));
        if(shown.some(x=>x.status==='composed_qualified')){counts.composed[j]++;continue;}
        assert.ok(shown.some(x=>x.status==='prewritten'));assert.equal(i,0);
        const gap=incomplete(inputs[0],eligible,x.receipt);
        const fresh=readingCandidate(inputs[0],reading);
        const native=inputs.filter(exactFieldDigest).map(q=>resolutionSentence(q.clause,v.palette,choice));
        const match=[fresh?.text,...native].some(t=>t&&canonical(t)===canonical(b.candidate));
        const category=gap?'insufficientProof':match?'identicalUnsigned':fresh?'pendingReading':
          native.length?'pendingNativeOnly':'template';
        if(gap)gaps[gap]=(gaps[gap]??0)+1;
        if(match&&!gap)unsigned.push(b.id);
        counts[category][j]++;counts.orange[j]++;
        const detail={game,action:n,field,id:b.id,category,gap,criterion:choice?.criterion,
          candidate:fresh?.text,native,legacy,review:b.candidate};
        const line=JSON.stringify(detail)+'\n';
        trace.update(line);
        if(process.argv.includes('--details'))process.stdout.write(line);
      }
    }
  }
  assert.equal(n,steps.length);assert.equal(n,v.actions.length);
  assert.deepEqual(counts.orange,admissions.orange);
  for(let j=0;j<3;j++){
    assert.equal(counts.composed[j],admissions.prior[j]+admissions.exact[j]+admissions.reading[j]+admissions.variant[j]);
    assert.equal(counts.orange[j],categories.reduce((sum,k)=>sum+counts[k][j],0));
    for(const k in counts)totals[k][j]+=counts[k][j];
  }
  return {game,...counts,detailsSha256:trace.digest('hex')};
}
const games=[];
for(const a of integrated){
  global.gc?.();
  games.push(await scan(a));
  if(process.argv.includes('--verbose'))console.error(a.game,process.resourceUsage().maxRSS);
}
assert.equal(games.length,21);
assert.equal(totals.orange.reduce((a,b)=>a+b),5042);
assert.equal(totals.composed.reduce((a,b)=>a+b),6619);
const summary={signaturesSha256:hash(readFileSync('src/sic/decision-reading-reviews.json')),fields:['Why','Check','Observed'],
  rules:{pendingReading:'Candidat structuré du lecteur, différent de C10. Équivalence à établir, même si la clause native est aussi disponible.',
    pendingNativeOnly:'Clause native admissible à l’examen, distincte du texte C10. Aucun candidat du lecteur.',
    template:'Capture reliée mais aucune reformulation structurée distincte du texte de repli ne passe les filtres de signature.',
    insufficientProof:'Capture antérieure, références disponibles ou lien au retour natif non établis.',
    identicalUnsigned:'Candidat lié identique au texte C10, sans signature active.'},
  totals,gaps,unsigned,games};
writeFileSync(process.argv[2],JSON.stringify(summary,null,2)+'\n');
console.error(JSON.stringify({totals,gaps,unsigned,maxRSSKiB:process.resourceUsage().maxRSS}));
