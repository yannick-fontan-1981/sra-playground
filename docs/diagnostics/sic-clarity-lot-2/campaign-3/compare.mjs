// Compare native campaigns against the last signed editorial state.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createInterface} from 'node:readline';
import {createGunzip,gzipSync} from 'node:zlib';
import {resultClauses,resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
import {exactFieldDigest,exactFieldPresentation} from '../../../../src/sic/resolution-explanation-migration.ts';
import {controlHoldingClause} from '../../../../src/sic/control-language-en.ts';

const [root,out,manifest,decisions] = process.argv.slice(2);
const read = file=>JSON.parse(readFileSync(file));
const baseline = read(new URL('../campaign-2/baseline.json',import.meta.url));
const retained = read(new URL('../campaign-2/validated.json',import.meta.url));
const base = read(new URL('baseline.json',import.meta.url));
const hash = content=>createHash('sha256').update(content).digest('hex');
const bytes = readFileSync(join(root,'c2.json'));
assert.equal(hash(bytes),base.registrySha256);
const original=JSON.parse(bytes), registry=JSON.parse(bytes);
const plan=read(manifest), fields=baseline.fields, cases=[], reports=[], projected=[], delta=[], unresolved=[], proposed=[];
// Keep the C2 positions for our own review, then import only the other scopes
// from the signed main registry. A common edit to our scope requires a new review.
if(decisions){
  const shared=read(join(root,'main.json'));
  const ancestor=read(join(root,'v382','field-reviews.json'));
  const own=new Set(Object.keys(retained.sources));
  for(const game of new Set([...Object.keys(ancestor),...Object.keys(shared)])){
    if(own.has(game)){
      assert.deepEqual(shared[game],ancestor[game],game+' was also edited by main');
    }else{
      assert.deepEqual(original[game],ancestor[game],game+' unexpected local edit outside this lot');
      if(game in shared)registry[game]=shared[game];
      else delete registry[game];
    }
  }
}
const support=join(out,'field-review-viewer');
mkdirSync(support,{recursive:true});
const save=(file,data)=>writeFileSync(join(out,file),JSON.stringify(data)+'\n');
const canonical=ref=>ref?.slice(ref.indexOf(':epoch:'));
const selected=new Map(), sources={};
if(decisions) for(const [game,n,field,token] of read(decisions).accepted){
  const key=[game,n,field].join('/');
  assert.ok(!selected.has(key),key);
  selected.set(key,token);
}
function summary(level,timeline) {
  return {level,actions:timeline.length,decisions:timeline.filter(s=>s.choice).length,
    reasons:timeline.filter(s=>s.reasoning?.why).length,checks:timeline.filter(s=>s.check?.matched!=null||['refuted','supported'].includes(s.check?.experimentVerdict)).length,
    contradictions:timeline.filter(s=>s.check?.matched===false).length,
    completedAt:timeline.at(-1).action,phases:timeline,timeline,omitted:0};
}

async function walk(dir,game,source,keep) {
  const base=join(dir,game,'native.jsonl'), native=read(base);
  const ref=baseline.rows.find(r=>r.game===game);
  assert.equal(native.sourceSha,source);
  assert.equal(native.sourceDirty,false);
  assert.equal(native.parallelWorkers,1);
  assert.equal(native.startLevel,1);
  assert.equal(native.trace,ref.trace);
  assert.equal(native.levels,ref.levels);
  assert.equal(native.actions,ref.actions);
  const prefixes=native.levelStats.map((l,i)=>{
    assert.ok(l.level===i+1 && l.won && l.actions<=l.budget.actions && l.scoredMs<=l.budget.activeTimeMs);
    return [l.prefixHash,l.actions,l.budget.actions,l.budget.activeTimeMs];
  });
  const rows=[], known=new Set(), actions=new Map(), levels=new Map();
  let palette;
  for await(const line of createInterface({input:createReadStream(base+'.audit.jsonl.gz').pipe(createGunzip())})){
    const r=JSON.parse(line);
    if(r.kind!=='action')continue;
    const n=r.sequence,s=r.summary,c=s.choice,receipt=r.receipt;
    assert.equal(n,rows.length+1);
    assert.ok(r.code===game && source===r.sourceSha && r.game===game && !r.projectionError);
    assert.equal(s.action,n);
    assert.ok(c.capturedAt.sequence===n-1 && c.capturedAt.level===r.level && c.capturedAt.observationRef===r.decisionRef);
    assert.deepEqual(c,r.decision.resolutionEvidence.choice);
    assert.ok(receipt.sequence===n && receipt.fromLevel===r.level && receipt.command===s.command && receipt.command===r.command.id);
    assert.ok(!['missingChoice','invalidChoice','untraceableEvidence','foreignEvidence','futureEvidence'].some(k=>r.audit[k]));
    const before=canonical(r.decisionRef), after=canonical(receipt.nativeCheck?.observationRef);
    const frameDigest=board=>hash(JSON.stringify(board.frame));
    const prev=frameDigest(r.publicBefore),next=frameDigest(r.publicAfter);
    assert.ok(before.endsWith(':frame:'+prev.slice(0,16)));
    const returned=s.reasoning?.evidenceRef;
    const resultBound=!!after && receipt.nativeCheck?.observationRef===returned && after.endsWith(':frame:'+next.slice(0,16));
    actions.set(n,r.level);
    if(s.decisionBoard)known.add(r.decisionRef);
    for(const item of s.evidence??[]) if(item.observationRef && actions.get(item.beforeAction??item.action)===item.level) known.add(item.observationRef);
    const prior=new Set(known);
    if(returned)known.add(returned);
    palette=r.publicBefore.palette;
    const publicPair=hash(JSON.stringify([prev,next,r.publicBefore.palette,r.publicAfter.palette,r.publicBefore.frames,r.publicAfter.frames,receipt.frameCount,receipt.animation]));
    const row={n,level:r.level,before,after,prev,next,publicPair,command:r.command,criterion:c.criterion,fields:{}};
    for(const field of fields){
      const legacy=field==='reason'?s.rationale:field==='expectation'?s.expected:s.result;
      const clauses=field==='result'?[...(s.controlHoldingClaim?[controlHoldingClause(s.controlHoldingClaim)]:[]), ...resultClauses(s)]
        :[field==='reason'?s.reasoning?.why:s.reasoning?.expected];
      const options=clauses.map(clause=>{
        const input={gameCode:game,choice:c,clause,legacy,field,palette,returnedRef:returned,knownEvidence:field==='result'?known:prior};
        const admissible=field==='result'?resultBound:field!=='reason'||(!r.audit.missingWhy&&!r.audit.restatedPlan);
        const token=admissible?exactFieldDigest(input):undefined;
        const text=resolutionSentence(clause,palette,c);
        if(token)assert.equal(exactFieldPresentation(input,{[game]:{[field]:{[n-1]:token}}})?.text,text);
        return {text,token};
      });
      row.fields[field]={legacy,options};
    }
    if(keep) {
      if(!levels.has(r.level))levels.set(r.level,[]);
      levels.get(r.level).push(s);
      row.step=s;
    }
    rows.push(row);
  }
  assert.equal(rows.length,ref.actions);
  return {rows,prefixes,levels,palette,continuous:hash(JSON.stringify([native.series,native.pathKinds,native.recoveries])),wallMs:native.wallMs,stats:native.levelStats.map(l=>[l.scoredMs,l.budget.activeTimeMs])};
}

for(const [game,spec] of Object.entries(retained.sources)){
  const oldDir=join(root,spec.source===baseline.replaySource?'v382':'latest');
  const fresh=plan.archives.find(a=>a.games.includes(game));
  if(!decisions && !fresh)continue;
  if(decisions)assert.ok(fresh,game+' lacks a native replay for this campaign');
  const old=await walk(oldDir,game,spec.source,false);
  const source=fresh?.source??spec.source;
  const review=decisions?read(new URL('reviews/'+game+'.json',import.meta.url)):null;
  const signed=new Map();
  if(review){
    assert.equal(review.game,game);
    assert.equal(review.source,source);
    assert.equal(review.artifact,fresh.artifact);
    assert.equal(review.run,fresh.run);
    assert.equal(review.trace,baseline.rows.find(x=>x.game===game).trace);
    for(const a of review.approvals){
      const key=[game,a.action,a.field].join('/');
      assert.equal(selected.get(key),a.signature,key);
      assert.ok(!signed.has(key),key);
      signed.set(key,a);
    }
  }
  const candidate=await walk(fresh?join(root,'fresh'):oldDir,game,source,true);
  assert.deepEqual(candidate.prefixes,old.prefixes);
  assert.equal(candidate.continuous,old.continuous,game+' continuous series, gesture types and recoveries');
  const {palette,levels}=candidate,targets=new Set([...spec.targets,...(plan.examine?.[game]??[])]);
  const total={game,source,continuous:candidate.continuous,fields:{},rebound:0,reworded:0,wallMs:candidate.wallMs,times:candidate.stats,
    prefixAndBudgetDigest:hash(JSON.stringify(candidate.prefixes)),
    commandsAndPublicBoards:hash(JSON.stringify(candidate.rows.map(r=>[r.command,r.publicPair])))};
  for(const row of candidate.rows){
    const {n,level,before,after,step}=row, prior=old.rows[n-1],expected={};
    for(const k of ['level','prev','next','before','after','command','publicPair'])assert.deepEqual(row[k],prior[k],game+' '+n+' '+k);
    for(const field of fields){
      const key=[game,n,field].join('/');
      const {legacy,options}=row.fields[field], previous=prior.fields[field];
      assert.equal(legacy,previous.legacy,key);
      const previousToken=original[game]?.[field]?.[n-1];
      const was=previousToken && previous.options.find(x=>x.token===previousToken);
      assert.ok(!previousToken||was,'Lost baseline '+key);
      const preserved=was && options.find(x=>x.token && x.text===was.text);
      const compared={game,sequence:n,level,field,before,...(field==='result'?{after}:{}),criterion:row.criterion,legacy,
        old:previous.options.map(x=>x.text),wasWhite:!!was};
      const different=options.filter(x=>x.token && !compared.old.includes(x.text));
      if(!decisions && (different.length || was&&!preserved || plan.examine?.[game]?.includes(n)&&!was)) {
        const found=different.length?different:options.slice(0,1);
        for(const x of found)console.log('READING',JSON.stringify([game,n,field,x.token,!!was,legacy,was?.text??compared.old[0],x.text]));
      }
      if(!was||!preserved)proposed.push({...compared,options});
      let pick=preserved;
      if(selected.has(key)){
        const token=selected.get(key);
        assert.ok(token&&!preserved,key);
        pick=options.find(x=>x.token===token);
        assert.ok(pick,key+' no longer matches the reviewed certificate and texts');
        const opinion=signed.get(key);
        assert.ok(opinion,key);
        assert.equal(opinion.level,level,key);
        assert.equal(canonical(opinion.prior),before,key);
        assert.equal(opinion.criterion,row.criterion,key);
        assert.deepEqual(opinion.command,row.command,key);
        assert.equal(opinion.wasWhite,!!was,key);
        assert.equal(opinion.inherited,legacy??null,key);
        assert.equal(opinion.previous,was?.text??compared.old[0]??null,key);
        assert.equal(opinion.current,pick.text,key);
        if(field==='result')assert.equal(opinion.after,row.next,key);
        signed.delete(key);
        projected.push({...compared,composed:pick.text,exactFieldDigest:pick.token});
        selected.delete(key);targets.add(n);
      }
      if(was&&!pick)unresolved.push(key);
      if(pick) {
        if(pick.token!==previousToken){
          delta.push([game,field,n,pick.token]);
          if(!decisions && was)console.log('REBIND',JSON.stringify([game,n,field,pick.token]));
        }
        if(was && pick.token!==previousToken){
          if(was.text===pick.text) total.rebound++;
          else total.reworded++;
        }
        ((registry[game]??={})[field]??=[])[n-1]=pick.token;
      }
      expected[field]=pick?{status:'composed_qualified',text:pick.text,variant:'exact-'+pick.token}
        :{status:'prewritten',text:legacy?.trim()};
      const stat=total.fields[field]??={before:0,after:0};
      stat.before+=Number(!!was);stat.after+=Number(!!pick);
    }
    if(decisions){targets.add(n);cases.push({game,level,sequence:n,expected});}
  }
  if(review){
    assert.equal(signed.size,0);
    assert.equal(total.rebound,review.unchangedText.length,game+' same text, new certificate');
    assert.equal(total.reworded,review.approvals.filter(a=>a.wasWhite).length,game+' changed text, already white');
    for(const [n,field,oldToken,newToken] of review.unchangedText){
      assert.equal(original[game][field][n-1],oldToken);
      assert.equal(registry[game][field][n-1],newToken);
      assert.notEqual(newToken,oldToken);
    }
  }
  sources[game]={...spec,source,targets:[...targets].sort((a,b)=>a-b),...(fresh?{artifact:fresh.artifact,run:fresh.run}:{})};
  reports.push(total);
  console.log('ACCOUNT',JSON.stringify(total));
  if(decisions)writeFileSync(join(support,game+'.json.gz'),gzipSync(JSON.stringify({game,sourceSha:source,palette,
    levels:[...levels].map(([l,timeline])=>summary(l,timeline))})));
}
save('reviewed.json',projected);
save('delta.json',delta);
save('candidates.json',proposed);
save('account.json',{reports,unresolved});
console.log('Checked',reports.length,'games. Unresolved',unresolved);
if(decisions){
  assert.equal(selected.size,0);
  assert.deepEqual(unresolved,[]);
  assert.equal(reports.length,22);
  save('field-reviews.json',registry);
  // Sparse action indices are serialized as null by JSON. Verify the two files byte for byte.
  assert.ok(readFileSync('src/sic/exact-field-reviews.json').equals(readFileSync(join(out,'field-reviews.json'))),
    'The rebuilt registry differs from the signed JSON');
  console.log('REGISTRY',hash(readFileSync(join(out,'field-reviews.json'))));
  save('field-review-viewer.json',{sources,cases});
}
