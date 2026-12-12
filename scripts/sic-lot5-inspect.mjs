// Replay projection audit. All fields have separate signatures. No approval is inferred here.
import {createReadStream, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import { controlHoldingClause } from '../src/sic/control-language-en.ts';
import { resultClauses, resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { exactFieldDigest, exactFieldPresentation } from '../src/sic/resolution-explanation-migration.ts';
import { ordinaryPresentation } from '../src/sic/decision-reading.ts';

const fieldNames=['reason','expectation','result'];

function levelView(level,timeline) {
  // Individual steps are retained for review, without grouping distinct actions.
  const check=s=>s.check?.experimentVerdict==='supported' || s.check?.experimentVerdict==='refuted' || s.check?.matched!=null;
  return {level,actions:timeline.length,decisions:timeline.filter(s=>s.choice).length,
    reasons:timeline.filter(s=>s.reasoning?.why).length,checks:timeline.filter(check).length,
    contradictions:timeline.filter(s=>s.check?.matched===false).length,
    completedAt:timeline.at(-1).action,phases:timeline,timeline,omitted:0};
}

function evidenceOf(step,known,actions) {
  if(step.decisionBoard && step.choice)known.add(step.choice.capturedAt.observationRef);
  if(step.reasoning?.evidenceRef)known.add(step.reasoning.evidenceRef);
  for(const r of step.recoveryEvents??[])if(r.choice&&r.board)known.add(r.choice.capturedAt.observationRef);
  for(const s of [...step.evidence??[],...step.recoveryEvents?.flatMap(r=>r.evidence??[])??[]]) {
    const n=s.beforeAction??s.action;
    if(s.observationRef && actions.get(n)===s.level)known.add(s.observationRef);
  }
}

function variants(step,gameCode,palette,knownEvidence,field) {
  const clauses=field==='result'
    ? (step.controlHoldingClaim ? [controlHoldingClause(step.controlHoldingClaim), ...resultClauses(step)] : resultClauses(step))
    : [field==='reason'?step.reasoning?.why:step.reasoning?.expected];
  const legacy=field==='reason'?step.rationale:field==='expectation'?step.expected:step.result;
  return clauses.map(clause=>({gameCode,field,clause,choice:step.choice,legacy,palette,knownEvidence,
    projectedPaths:field==='expectation'?step.projectedPaths:undefined,
    returnedRef:field==='result'?step.reasoning?.evidenceRef:undefined}));
}


const folder=process.argv[2], sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const sharedReview=JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-3/series-17-combined.json','utf8')).observed;
const selected={
 SS01:[37,41,56,376,434,438,439,440],SS05:[90,139,140],
 GMAP:[13,14,15,16], TR87:[1,2,3,4,27,28,29,30,161,163,165,166], TRIA:[1,13,14,15], ONDE:[1,2,8,9,18,24,25,26,27,28,29,30,31,33,34,35,39,40,41,42,43,44], DICO:[1,2,3,4,28,29,30,71],
 TRCP:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,65,72,76,77,101,102,120,121,123,126,131,138,143,145,148,150,163,169,206,211,216,220,224], TEQU:[1,23,40,66,106], CASC:[2,3,67,68], GRAV:[1,3,21,66], KATA:[1,6,22,50,102,143],
 VC33:[1,26,27,55,92,155,190], VOIS:[1,27,91,180,181,182,185,196], VALV:[4,25,26,48], MOTO:[3,7,9,14],
 GLOB:[13,14,19,31,32,37,38,39,59,60,61,69,70,72,73,74,75,79],
 RSWP:[61,62,63,64,65,66,67,68,109,110], REWI:[1,2,3,27,28,29,30,31],
 LS20:[8,295,345,346,347,392,393], SS06:[103,104,105,405], SS08:[334,335,336],SS09:[448,449,450],
};
const additional = JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/campagne-2-actions.json'));
for (const [game, actions] of Object.entries(additional)) {
  selected[game] = [...new Set([...(selected[game] ?? []), ...actions])].sort((a,b)=>a-b);
}
for (const [game, actions] of Object.entries(JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/campagne-3-actions.json')))) {
  selected[game] = [...new Set([...(selected[game] ?? []), ...actions])].sort((a,b)=>a-b);
}
for (const [game, actions] of Object.entries(JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/campagne-4-actions.json')))) {
  selected[game] = [...new Set([...(selected[game] ?? []), ...actions])].sort((a,b)=>a-b);
}
for (const [game, actions] of Object.entries(JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/campagne-5-actions.json')))) {
  selected[game] = [...new Set([...(selected[game] ?? []), ...actions])].sort((a,b)=>a-b);
}
for (const [game, actions] of Object.entries(JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/campagne-6-actions.json')))) {
  selected[game] = [...new Set([...(selected[game] ?? []), ...actions])].sort((a,b)=>a-b);
}
for (const [game, actions] of Object.entries(JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/campagne-7-actions.json')))) {
  selected[game] = [...new Set([...(selected[game] ?? []), ...actions])].sort((a,b)=>a-b);
}
for (const [game, actions] of Object.entries(JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/campagne-8-actions.json')))) {
  selected[game] = [...new Set([...(selected[game] ?? []), ...actions])].sort((a,b)=>a-b);
}
for (const [game, actions] of Object.entries(JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/campagne-9-actions.json')))) {
  selected[game] = [...new Set([...(selected[game] ?? []), ...actions])].sort((a,b)=>a-b);
}
const docs=JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/review-register.json'));
const memory=new Map();
const decisions='docs/diagnostics/sic-clarity-lot-5/reader-admissions.json';
const reviewed=existsSync(decisions) ? JSON.parse(readFileSync(decisions,'utf8')) : null;
const native=readFileSync(folder+'/source.sha','utf8').trim();
const review=reviewed?.entries.filter(e=>process.env.SIC_FRESH_SHA===native||(e.source??reviewed.source)===native)??[];
const installed=JSON.parse(readFileSync('src/sic/exact-field-reviews.json','utf8'));
const revalidated={...JSON.parse(readFileSync('src/sic/exact-field-revalidations.json','utf8')),
  ...JSON.parse(readFileSync('src/sic/exact-field-lot5-revalidations.json','utf8'))};
const previous=process.argv[3]?JSON.parse(readFileSync(process.argv[3],'utf8')):null;
const priorProofs=new Map();
if(previous && review.some(e=>e.retained&&previous.some(x=>x.game===e.game))){
  const file=process.argv[3].replace(/fields\.json$/,'run.jsonl.audit.jsonl');
  for await(const line of createInterface({input:createReadStream(file),crlfDelay:Infinity})){
    const r=JSON.parse(line);
    if(r.kind==='action'&&review.some(e=>e.retained&&r.code===e.game&&r.sequence===e.action)){
      const choice=r.summary.choice;
      priorProofs.set(r.code+'-'+r.sequence,{expected:choice.expected,cited:choice.evidence,at:choice.capturedAt});
    }
  }
}
const used=new Set();
const certificates=new Map();
// Publication in the trace may happen at prefix closure. These dates are
// exported after projection, and never participate in a decision or admission.
const closures=new Map(),targets=new Map(),receipts=new Map();
const table=[];
for await(const line of createInterface({input:createReadStream(folder+'/run.jsonl.audit.jsonl'),crlfDelay:Infinity})){
  const row=JSON.parse(line);
  for(const t of row.acquiredState?.trace??[]) for(const result of t.recorded_returns??[]){
    const k=row.code+'-'+result.action;
    if(!closures.has(k))closures.set(k,row.sequence);
  }
  if(row.kind!=='action')continue;
  const {code:game,level,sequence:n,summary:step}=row;
  assert.ok(step,game+' '+n+' missing summary');
  const palette=row.publicBefore.palette;
  if(!memory.has(game))memory.set(game,{levels:new Map(),palette,known:new Set(),actions:new Map()});
  const m=memory.get(game);
  if(!m.levels.has(level))m.levels.set(level,[]);
  m.levels.get(level).push(step);
  m.actions.set(n,level);
  evidenceOf(step,m.known,m.actions);
  const fields=fieldNames.map(field=>{
    const candidates=variants(step,game,palette,m.known,field);
    // The ordinary panel can also use a signed reading captured with the choice.
    const shown=candidates.map(c=>ordinaryPresentation(c,step.choice && step.reading));
    const i=shown.findIndex(c=>c.status==='composed_qualified');
    const options=candidates.map(c=>({text:resolutionSentence(c.clause,palette,c.choice),key:exactFieldDigest(c)}));
    const display=shown[Math.max(0,i)];
    const decision=review.find(e=>e.game===game&&e.action===n&&e.field===field);
    if(decision){
      const id=[game,n,field].join('-'), c=candidates[0];
      assert.ok(!used.has(id),id+' duplicate');
      assert.ok(!row.sourceDirty && !row.projectionError && !row.audit?.futureEvidence && !row.audit?.invalidChoice
        && !row.audit?.foreignEvidence && !row.audit?.untraceableEvidence,id+' native integrity');
      assert.equal(c.choice?.capturedAt?.sequence,n-1,id);
      assert.equal(c.choice?.capturedAt?.observationRef,row.decisionRef,id);
      assert.equal(c.choice?.capturedAt?.level,level,id);
      assert.deepEqual(c.choice,row.decision?.resolutionEvidence?.choice,id+' captured source');
      if(decision.retained){
        const prior=previous?.find(e=>e.game===game&&e.n===n);
        const original=prior?.fields.find(f=>f.field===field);
        assert.equal(original?.display.variant,'exact-'+decision.replaces,id+' prior signature');
        assert.equal(c.legacy,original.legacy,id+' control inheritance');
        assert.equal(display.text,original.display.text,id+' control wording');
        assert.equal(prior.criterion,decision.oldCriterion,id);
        assert.equal(step.choice.criterion,decision.newCriterion,id);
        assert.deepEqual(priorProofs.get(game+'-'+n),
          {expected:c.choice.expected,cited:c.choice.evidence,at:c.choice.capturedAt},id+' control references and predicate');
      } else {
        assert.equal(c.legacy,decision.inherited,id+' inherited');
        assert.equal(display.text,decision.text,id+' rendered');
      }
      assert.equal(display.variant,'exact-'+decision.signature,id);
      assert.equal(options[0].key,decision.signature,id);
      assert.ok(!exactFieldPresentation({...c,legacy:(c.legacy??'')+' '},installed),id+' changed inheritance');
      assert.ok(!exactFieldPresentation({...c,knownEvidence:new Set()},installed),id+' stripped evidence');
      if(field==='result'){
        assert.equal(c.returnedRef,row.receipt?.nativeCheck?.observationRef,id+' immediate return');
        assert.ok(!exactFieldPresentation({...c,returnedRef:row.decisionRef},installed),id+' wrong receipt');
      } else assert.equal(exactFieldDigest({...c,returnedRef:undefined}),decision.signature,id+' future-independent');
      used.add(id);
      certificates.set(id,{id,level,criterion:c.choice.criterion,cited:c.choice.evidence,decision:row.decisionRef,
        ...(field==='result'?{returned:c.returnedRef}:{}),signature:decision.signature});
    }
    // A gesture was added to the certificate. Reconstruct the older digest only
    // for comparison. Activation must use the complete present-day certificate.
    let earlierPreview;
    if(step.choice?.facts?.preview?.gesture && candidates[0]){
      const choice=structuredClone(step.choice);
      delete choice.facts.preview.gesture;
      earlierPreview=exactFieldDigest({...candidates[0],choice});
    }
    return {field,legacy:candidates[0]?.legacy,options,display,earlierPreview};
  });
  receipts.set(game+'-'+n,{decision:row.decisionRef,returned:row.receipt?.nativeCheck?.observationRef});
  const target=review.some(e=>e.game===game&&e.action===n)||(game==='TEQU' && step.choice?.criterion==='prepared.recheck_witnessed_preview')||(selected[game]??docs.entries.find(e=>e.game===game)?.playgroundActions?.slice(0,3).map(x=>x.action)??[1]).includes(n);
  if(target) {
    const obs=row.receipt?.nativeCheck?.observationFacts;
    targets.set(game+'-'+n,{game,n,level,evidence:step.choice?.evidence,
      observation:obs?.schema,frame:obs?.index==null?null:obs.index+1,
      settled:obs?.timeline,observed:step.proof?.afterLabel??null,matched:row.receipt?.nativeCheck?.matched,
      count:row.publicAfter.frames?.length,verified:row.audit?.futureEvidence===false});
  }
  table.push({game,level,n,fields,target,before:sha(row.publicBefore),after:sha(row.publicAfter),command:sha(row.command),
    proof:!!step.proof?.after,criterion:step.choice?.criterion, audit:row.audit,
    cited:step.choice?.evidence, decision:row.decisionRef, returned:row.receipt?.nativeCheck?.observationRef,
    published:row.acquiredState?.trace?.some(t=>t.recorded_returns?.some(x=>x.action===n))});
}
for(const [key,item] of targets){
  item.firstRecord=closures.get(key)??null;
  const references=(item.evidence??[]).map(ref=>[...receipts].find(([k,r])=>k.startsWith(item.game+'-')&&r.returned===ref)?.[0]).filter(Boolean);
  const directObs=!!item.observation;
  if(['SS06','SS08','SS09','GLOB','RSWP','REWI','LS20','VOIS','VC33','ONDE','TRCP'].includes(item.game)){
    console.log('WHEN '+JSON.stringify([item.game,item.n,item.firstRecord,item.observation,item.frame,item.count,item.observed,item.matched,references]));
  }
  item.direct=directObs;
}
writeFileSync(folder+'/publication.json',JSON.stringify([...targets.values()]));
assert.equal(used.size,review.filter(e=>memory.has(e.game)).length,'missing reviewed field');
writeFileSync(folder+'/certificates.json',JSON.stringify([...certificates.values()]));
console.log('CERTIFICATES '+used.size);
writeFileSync(folder+'/fields.json',JSON.stringify(table));
const priorPath=process.argv[3];
if(priorPath){
  const prior=previous;
  const pairs=table.map((b,i)=>({game:b.game,level:b.level,action:b.n,
    fields:b.fields.map((f,k)=>({name:f.field,initialLegacy:prior[i].fields[k].legacy,
      previous:prior[i].fields[k].options.map(x=>x.text),inherited:f.legacy,
      candidate:f.options.map(x=>x.text),displayed:f.display,initialDisplay:prior[i].fields[k].display,
      reviewed:used.has([b.game,b.n,f.field].join('-'))}))}));
  writeFileSync(folder+'/side-by-side.json',JSON.stringify(pairs));
  assert.equal(table.length,prior.length);
  let compared=0;
  for(const [i,b] of table.entries()){
    const a=prior[i];
    assert.ok(a.game===b.game && a.n===b.n && a.level===b.level && a.command===b.command
      && a.before===b.before && a.after===b.after, 'public board, frames or input changed at '+b.game+' '+b.n);
    compared++;
    for(const [k,x] of a.fields.entries()){
      const y=b.fields[k];
      if(x.display.status==='composed_qualified'&&y.display.status!=='composed_qualified'){
        console.log('RECHECK '+JSON.stringify([b.game,b.n,k,x.legacy===y.legacy,x.display.text===y.options[0]?.text,y.options[0]?.key,b.criterion]));
      }
    }
  }
  console.log('PUBLIC_MATCH '+compared);
}
const changed=new Set();
if (previous) for(const [i,b] of table.entries()){
  const a=previous[i];
  if(b.fields.some((f,k)=>f.legacy!==a.fields[k].legacy||f.options[0]?.text!==a.fields[k].options[0]?.text
      ||f.display.status!==a.fields[k].display.status)){
    if(['ONDE','TRCP'].includes(b.game))changed.add(b.game+'-'+b.n);
  }
}
const runs=readFileSync(folder+'/run.jsonl','utf8').trim().split('\n').map(JSON.parse);
for(const r of runs){
  const a=table.filter(x=>x.game===r.code);
  assert.equal(a.length,r.actions);
  const ref=JSON.parse(readFileSync('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+r.code+'.json'));
  const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const checks=[r.sourceSha===native,!r.sourceDirty,r.startLevel===1,r.parallelWorkers===1,r.mode==='sic',
    r.reason==='target_levels_completed',r.levels===ref.levels,r.actions===ref.actions,
    same(r.effects.map(x=>x.slice(0,6)),ref.effects.map(x=>x.slice(0,6))),
    same(r.levelStats.map(x=>x.prefixHash),ref.levelStats.map(x=>x.prefixHash)),
    r.levelStats.every(x=>x.won && x.actions<=x.budget.actions && x.scoredMs<=x.budget.activeTimeMs),
    ...['invalidChoice','futureEvidence','foreignEvidence','untraceableEvidence'].map(k=>!r.rationaleAudit[k])];
  const shared=sharedReview.filter(x=>x.game===r.code);
  const combined=process.env.SIC_COMBINED_REVIEW==='1';
  for(const ref of shared){
    const row=a.find(x=>x.n===ref.action);
    for(const [i,key] of ['Why','Check','Observed'].entries()){
      const value=row.fields[i];
      const previousMatch=value.earlierPreview===ref.signatures[key];
      const liveMatch=value.display.variant==='exact-'+value.options[0]?.key;
      const token=installed[r.code]?.[fieldNames[i]]?.[ref.action-1];
      // A successor is admissible only for this registered field and only if
      // the current choice, evidence and rendered sentence produce its digest.
      const successor=token && revalidated[token];
      const rebound=!!successor && value.display.variant==='exact-'+successor
        && value.options.some(option=>option.key===successor && option.text===value.display.text);
      const ok=combined ? (token ? value.display.status==='composed_qualified'
        && (value.display.variant==='exact-'+token || rebound) : value.display.status==='prewritten')
        : value.display.status===ref.status[key] && (value.display.status!=='composed_qualified'
        ||value.display.variant==='exact-'+ref.signatures[key]||(previousMatch&&liveMatch));
      if(value.earlierPreview)console.log('PREVIEW_CHECK '+JSON.stringify([r.code,row.n,key,previousMatch,liveMatch,value.earlierPreview]));
      console.log('SHARED '+JSON.stringify([r.code,row.n,key,ok,value.display.status]));
      if(!ok)process.exitCode=1;
    }
  }
  const count=pred=>fieldNames.map((_,i)=>a.filter(x=>pred(x.fields[i])).length);
  console.log('MEASURE '+JSON.stringify({game:r.code,levels:r.levels,actions:a.length,
    checks:checks.every(Boolean),failed:checks.flatMap((v,i)=>v?[]:[i]),
    generated:count(f=>f.options.some(o=>o.text)),white:count(f=>f.display.status==='composed_qualified'),
    orange:count(f=>f.display.status==='prewritten'),absent:count(f=>f.display.status==='absent'),
    public:sha(a.map(x=>[x.n,x.command,x.before,x.after]))}));
  if(!checks.every(Boolean))process.exitCode=1;
  for(const {n,fields,proof,criterion} of a.filter(x=>x.target||changed.has(x.game+'-'+x.n))){
    console.log('READ '+JSON.stringify([r.code,n,proof,criterion,...fields.map(f=>[f.legacy,f.options[0]?.text,f.options[0]?.key,f.display.status,f.display.text])]));
  }
}
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const server=await createServer({server:{host:'127.0.0.1',port:5179,strictPort:true},logLevel:'warn'});
let browser;
try{
  await server.listen();
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:960}});
  await page.route('**/retained.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><body><section class="sic-panel"></section></body></html>'}));
  for(const [game,m] of memory){
    const levels=[...m.levels].map(([level,timeline])=>levelView(level,timeline));
    const payload={game,levels,palette:m.palette};
    console.log('PALETTE '+JSON.stringify([game,m.palette]));
    await page.goto('http://127.0.0.1:5179/retained.html');
    await page.evaluate(async({levels,palette,game})=>{
      await Promise.all([import('/src/styles.css'),import('/src/sra-agent.css')]);
      const {renderResolutionSummary}=await import('/src/sic/panel.ts');
      const panel=document.querySelector('.sic-panel');
      panel.innerHTML='<div id="sic-summary-pane" data-summary-view="full"><div data-sic-summary-content></div></div>';
      renderResolutionSummary(panel,levels,palette,game);
    },payload);

    const displayed=[];
    for(const level of levels){
      await page.locator('select.sic-resolution-level').selectOption(String(level.level));
      const pages=page.locator('.sic-resolution-controls:has(button:text-is("Next actions")) select');
      const ranges=await pages.count()?await pages.locator('option').count():1;
      for(let index=0;index<ranges;index++){
      if(ranges>1)await pages.selectOption(String(index));
      const actual=await page.evaluate(()=>[...document.querySelectorAll('[data-sic-resolution-action]')].map(row=>({
        n:Number(row.dataset.sicResolutionAction),fields:[...row.querySelectorAll('[data-sic-explanation-field]')].slice(0,3).map(s=>[
          s.dataset.sicExplanationField,s.dataset.sicExplanation,s.textContent,getComputedStyle(s).color]),
        images:row.querySelectorAll('canvas').length,links:row.querySelectorAll('.sic-resolution-evidence-link').length
      })));
      displayed.push(...actual);
      }
    }
    const expected=table.filter(x=>x.game===game);
    let bitmaps=0,followed=0;
    // Exercise the actual jump form and evidence buttons after the page audit.
    for(const item of expected.filter(x=>x.target)){
      const level=levels.find(l=>l.level===item.level);
      const step=level.timeline.find(s=>s.action===item.n);
      await page.locator('select.sic-resolution-level').selectOption(String(item.level));
      await page.locator('.sic-resolution-jump input').fill(String(item.n));
      await page.locator('.sic-resolution-jump button').click();
      const row=page.locator('[data-sic-resolution-action="'+item.n+'"]');
      assert.equal(await row.evaluate(el=>document.activeElement===el),true);
      const canvases=await row.evaluate(el=>[...el.querySelectorAll('canvas')].map(c=>({
        w:c.width,h:c.height,p:[...c.getContext('2d').getImageData(0,0,c.width,c.height).data]})));
      for(const rows of [step.decisionBoard?.rows,step.proof?.before,step.proof?.after].filter(Boolean)){
        const pixels=Buffer.from(rows.flatMap(line=>line.flatMap(ink=>{
          const color=m.palette[ink]??'#000000';
          return [1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).concat(255);
        })));
        assert.ok(canvases.some(c=>c.w===rows[0].length&&c.h===rows.length&&pixels.equals(Buffer.from(c.p))),
          game+' A'+item.n+' expected public image');
        bitmaps++;
      }
      const links=row.locator('button.sic-resolution-evidence-link');
      const labels=await links.allTextContents();
      const index=labels.findIndex(x=>/action (\d+)/i.test(x)&&!x.startsWith('View pattern proof'));
      if(index!==-1){
        const n=Number(/action (\d+)/i.exec(labels[index])[1]);
        const dest=levels.find(l=>l.timeline.some(s=>s.action===n));
        assert.ok(dest,game+' evidence target '+n);
        await links.nth(index).evaluate(el=>el.click());
        assert.deepEqual(await page.evaluate(()=>[Number(document.activeElement.dataset.sicResolutionAction),
          Number(document.querySelector('select.sic-resolution-level').value)]),[n,dest.level]);
        followed++;
      }
    }
    console.log('PROOFS '+JSON.stringify([game,bitmaps,followed]));
    writeFileSync(folder+'/'+game+'-browser.json',JSON.stringify(displayed));
    const mismatches=[];
    for(const x of expected){
      const found=displayed.find(y=>y.n===x.n);
      for(const [i,f] of x.fields.entries()){
        const [name,status,text,color]=found?.fields[i]??[], orange=status==='prewritten';
        if(name!==f.field||status!==f.display.status||text!==(orange?'Prewritten explanation · ':'')+f.display.text
          ||(orange&&color!=='rgb(232, 149, 56)')||(status==='composed_qualified'&&color!=='rgb(227, 225, 223)'))
          mismatches.push([x.n,f.field,status,f.display.status]);
      }
    }
    console.log('BROWSER '+JSON.stringify([game,expected.length,displayed.length,mismatches.length,mismatches.slice(0,3),displayed.reduce((n,x)=>n+x.images,0),displayed.reduce((n,x)=>n+x.links,0)]));
    if(mismatches.length||expected.length!==displayed.length)process.exitCode=1;
  }
}finally{await browser?.close();await server.close()}
