// node compare.mjs v382-receipts new-receipts output [decisions.json]
// Both inputs contain GAME/native.jsonl and GAME/native.jsonl.audit.jsonl.gz.
// Run at repository root. No output is installed by this tool.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream,readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createInterface} from 'node:readline';
import {createGunzip,gzipSync} from 'node:zlib';
import {resultClauses,resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
import {exactFieldDigest,exactFieldPresentation} from '../../../../src/sic/resolution-explanation-migration.ts';
import {controlHoldingClause} from '../../../../src/sic/control-language-en.ts';

const [previous,current,out,decisions] = process.argv.slice(2);
const read = file=>JSON.parse(readFileSync(file));
const baseline = read(new URL('baseline.json',import.meta.url));
const hash = content=>createHash('sha256').update(content).digest('hex');
const bytes = readFileSync(join(previous,'field-reviews.json'));
assert.equal(hash(bytes),baseline.registrySha256);
const original=JSON.parse(bytes), registry=JSON.parse(bytes);
const reviews=decisions ? read(decisions) : {};
const fields=baseline.fields, cases=[], reports=[], proposed=[], changes=[], unresolved=[];
const support=join(out,'field-review-viewer');
mkdirSync(support,{recursive:true});
const save=(file,data)=>writeFileSync(join(out,file),JSON.stringify(data)+'\n');
const canonical=ref=>ref?.slice(ref.indexOf(':epoch:'));
const selected=new Map(), projected=[], delta=[];
const trial=process.argv.includes('--project');
const prepared=new Map();
if(trial) {
  for(const path of ['rewrite-proposals.json','physical-results.json']){
    for(const g of read(new URL(path,import.meta.url)).games)
      for(const e of g.fields)prepared.set([g.code,e.sequence,e.field].join('/'),e);
  }
  for(const [game,groups] of Object.entries(reviews.select))
    groups.forEach((indices,i)=>indices.forEach(n=>{
      const key=[game,n,fields[i]].join('/');
      assert.ok(!selected.has(key),key);
      selected.set(key,prepared.get(key)??{inspect:true});
    }));
}
for(const {code,fields:items} of reviews.games??[]) for(const item of items){
  const key=[code,item.sequence,item.field].join('/');
  assert.ok(!selected.has(key),key);
  selected.set(key,item);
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
    const row={n,level:r.level,before,after,prev,next,command:r.command,criterion:c.criterion,fields:{}};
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
  return {rows,prefixes,levels,palette};
}

for(const [game,spec] of Object.entries(reviews.sources??{})){
  const {source,targets}=spec;
  const old=await walk(previous,game,baseline.replaySource,false);
  const candidate=await walk(source===baseline.replaySource?previous:current,game,source,true);
  assert.deepEqual(candidate.prefixes,old.prefixes);
  const {palette,levels}=candidate;
  const total={game,source,fields:{},rebound:0,
    prefixAndBudgetDigest:hash(JSON.stringify(candidate.prefixes)),
    commandsAndPublicBoards:hash(JSON.stringify(candidate.rows.map(r=>[r.command,r.publicPair])))};
  for(const row of candidate.rows){
    const {n,level,before,after,step}=row, prior=old.rows[n-1],expected={};
    for(const k of ['level','prev','next','before','after','command','publicPair'])assert.deepEqual(row[k],prior[k],game+' '+n+' '+k);
    for(const field of fields){
      const key=[game,n,field].join('/'); let review=selected.get(key);
      const {legacy,options}=row.fields[field], previous=prior.fields[field];
      assert.equal(legacy,previous.legacy,key);
      const previousToken=original[game]?.[field]?.[n-1];
      const was=previousToken && previous.options.find(x=>x.token===previousToken);
      assert.ok(!previousToken||was,'Lost baseline '+key);
      const preserved=was && options.find(x=>x.token && x.text===was.text);
      const compared={game,sequence:n,level,field,before,...(field==='result'?{after}:{}),criterion:row.criterion,legacy,
        old:previous.options.map(x=>x.text),wasWhite:!!was,options};
      if(was&&!preserved)changes.push(compared);
      if(!was||!preserved)proposed.push(compared);
      let pick=preserved;
      if(trial && review?.inspect){
        const option=options[0];
        assert.ok(option?.token && option.text,key);
        review={...compared,composed:option.text,exactFieldDigest:option.token};
      }
      if(review) {
        pick=options.find(x=>x.token && x.token===review.exactFieldDigest);
        assert.ok(pick,key+' not bound to reviewed clause');
        assert.equal(pick.text,review.composed);
        assert.equal(review.legacy,legacy);
        assert.equal(review.level,level);
        assert.equal(review.criterion,row.criterion);
        assert.equal(canonical(review.before),before);
        if(field==='result')assert.equal(canonical(review.after),after);
        const {options:ignored,...details}=compared;
        projected.push({...details,composed:pick.text,exactFieldDigest:pick.token});
        selected.delete(key);
      }
      if(was&&!pick)unresolved.push(key);
      if(pick) {
        if(pick.token!==previousToken)delta.push([game,field,n,pick.token]);
        if(was && pick.token!==previousToken)total.rebound++;
        ((registry[game]??={})[field]??=[])[n-1]=pick.token;
      }
      expected[field]=pick?{status:'composed_qualified',text:pick.text,variant:'exact-'+pick.token}
        :{status:'prewritten',text:legacy?.trim()};
      const stat=total.fields[field]??={before:0,after:0};
      stat.before+=Number(!!was);stat.after+=Number(!!pick);
    }
    if(targets.includes(n))cases.push({game,level,sequence:n,palette,expected,step});
  }
  reports.push(total);
  writeFileSync(join(support,game+'.json.gz'),gzipSync(JSON.stringify({game,sourceSha:source,palette,
    levels:[...levels].map(([l,timeline])=>summary(l,timeline))})));
}
save('reviewed.json',projected);
save('delta.json',delta);
save('candidates.json',proposed);
save('changed.json',changes);
save('account.json',{reports,unresolved});
console.log('Checked',reports.length,'games. Unresolved',unresolved);
assert.equal(selected.size,0);
assert.deepEqual(unresolved,[]);
if(!unresolved.length) {
  save('field-reviews.json',registry);
  console.log('REGISTRY',hash(readFileSync(join(out,'field-reviews.json'))));
  if(trial) {
    for(const row of delta)console.log('SICDELTA',JSON.stringify(row));
    for(const row of projected.filter(e=>e.game==='R11L' && e.sequence>=53 && e.field==='expectation'))console.log('SICCHECK',row.sequence,row.composed);
    for(const row of reports)console.log('SICCOUNT',JSON.stringify(row));
  }
  save('field-review-viewer.json',{sources:reviews.sources,cases});
}
