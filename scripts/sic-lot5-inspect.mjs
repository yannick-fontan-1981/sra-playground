// Replay projection audit. All fields have separate signatures. No approval is inferred here.
import {createReadStream, readFileSync, writeFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {createServer} from 'vite';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import { controlHoldingClause } from '../src/sic/control-language-en.ts';
import { resultClauses, resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { exactFieldDigest, exactFieldPresentation, explanationClauseShapeSha256,
  explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';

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
    returnedRef:step.reasoning?.evidenceRef}));
}


const folder=process.argv[2], sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const selected={
 GMAP:[13,14,15,16], TR87:[1,2,3,4,27,28,29,30,161,163,165,166], TRIA:[1,13,14,15], ONDE:[1,2,8,9], DICO:[1,2,3,4,28,29,30,71],
 TRCP:[1,20,54,101,102,120,121,123,150,220,224], TEQU:[1,23,40,66,106], CASC:[2,3,67,68], GRAV:[1,3,21,66], KATA:[1,6,22,50,102,143],
 VC33:[1,26,27,55,92,155,190], VOIS:[1,27,91,180,181,182,185,196], VALV:[4,25,26,48], MOTO:[3,7,9,14],
 GLOB:[13,14,19,31,32,37,38,39,59,60,61,69,70,72,73,74,75,79],
 RSWP:[61,62,63,64,65,66,67,68,109,110], REWI:[1,2,3,27,28,29,30,31],
 LS20:[8,295,345,346,347,392,393], SS06:[103,104,105,405], SS08:[334,335,336],SS09:[448,449,450],
};
const docs=JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-5/review-register.json'));
const memory=new Map();
const table=[];
for await(const line of createInterface({input:createReadStream(folder+'/run.jsonl.audit.jsonl'),crlfDelay:Infinity})){
  const row=JSON.parse(line);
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
    const shown=candidates.map(c=>explanationPresentation(c));
    const i=shown.findIndex(c=>c.status==='composed_qualified');
    const options=candidates.map(c=>({text:resolutionSentence(c.clause,palette,c.choice),key:exactFieldDigest(c)}));
    return {field,legacy:candidates[0]?.legacy,options,display:shown[Math.max(0,i)]};
  });
  const target=(game==='TEQU' && step.choice?.criterion==='prepared.recheck_witnessed_preview')||(selected[game]??docs.entries.find(e=>e.game===game)?.playgroundActions?.slice(0,3).map(x=>x.action)??[1]).includes(n);
  table.push({game,level,n,fields,target,before:sha(row.publicBefore),after:sha(row.publicAfter),command:sha(row.command),
    proof:!!step.proof?.after,criterion:step.choice?.criterion, audit:row.audit,
    cited:step.choice?.evidence, decision:row.decisionRef, returned:row.receipt?.nativeCheck?.observationRef,
    published:row.acquiredState?.trace?.some(t=>t.recorded_returns?.some(x=>x.action===n))});
}
writeFileSync(folder+'/fields.json',JSON.stringify(table));
const priorPath=process.argv[3];
if(priorPath){
  const prior=JSON.parse(readFileSync(priorPath));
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
const runs=readFileSync(folder+'/run.jsonl','utf8').trim().split('\n').map(JSON.parse);
for(const r of runs){
  const a=table.filter(x=>x.game===r.code);
  assert.equal(a.length,r.actions);
  const ref=JSON.parse(readFileSync('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+r.code+'.json'));
  const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const checks=[r.sourceSha===process.env.GITHUB_SHA,!r.sourceDirty,r.startLevel===1,r.parallelWorkers===1,r.mode==='sic',
    r.reason==='target_levels_completed',r.levels===ref.levels,r.actions===ref.actions,
    same(r.effects.map(x=>x.slice(0,6)),ref.effects.map(x=>x.slice(0,6))),
    same(r.levelStats.map(x=>x.prefixHash),ref.levelStats.map(x=>x.prefixHash)),
    r.levelStats.every(x=>x.won && x.actions<=x.budget.actions && x.scoredMs<=x.budget.activeTimeMs),
    ...['invalidChoice','futureEvidence','foreignEvidence','untraceableEvidence'].map(k=>!r.rationaleAudit[k])];
  const count=pred=>fieldNames.map((_,i)=>a.filter(x=>pred(x.fields[i])).length);
  console.log('MEASURE '+JSON.stringify({game:r.code,levels:r.levels,actions:a.length,
    checks:checks.every(Boolean),failed:checks.flatMap((v,i)=>v?[]:[i]),
    generated:count(f=>f.options.some(o=>o.text)),white:count(f=>f.display.status==='composed_qualified'),
    orange:count(f=>f.display.status==='prewritten'),absent:count(f=>f.display.status==='absent'),
    public:sha(a.map(x=>[x.n,x.command,x.before,x.after]))}));
  if(!checks.every(Boolean))process.exitCode=1;
  for(const {n,fields,proof,criterion} of a.filter(x=>x.target)){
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
