// The browser receives only the production bundle. Compare its ordinary summary
// to archived C9 fields in a separate step, never by injecting a trace.
// node ordinary.mjs plan 10 | run OUT [all|CODE,CODE] | collect OUT [all|CODE,CODE]
import { createInterface } from 'node:readline';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const [task,out,csv='all']=process.argv.slice(2);
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if (process.env.GITHUB_SHA) assert.equal(sha,process.env.GITHUB_SHA);
const json = file => JSON.parse(readFileSync(file));
const write = (name, data) => writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2)+'\n');
const file = path => existsSync(path) ? json(path) :
  JSON.parse(execFileSync('git',['show','HEAD:'+path],{maxBuffer:8*1024*1024}));
const D='docs/diagnostics/sic-clarity-lot-5/';
const c9=file(D+'campagne-9-relecture.json');
const changes=file(D+'campagne-9-signatures.json').changes;
const levels=file(D+'campagne-9-recus.json').levels;
const controls=['SS01','SS05','SS07'];
const games=[...Object.keys(c9.scores),...controls].sort();
const scope = csv==='all' ? games : csv.split(',');
assert.equal(new Set(games).size,24);
assert.ok(scope.length && scope.every(g=>games.includes(g)) && new Set(scope).size===scope.length);
const channels = ['reason','expectation','result'];
const statuses = ['composed_qualified','prewritten','absent'];
const command = ['', 'Up','Down','Left','Right','Space','Click','Action 7'];
const historical = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';
const focus={
  SS01:[37,41,56,69,376,434,438,439,440], SS05:[90,139,140],
  SS07:file('docs/diagnostics/sic-clarity-lot-2/delivery/ss07.json').changedCriteria,
  KATA:[104], VALV:[2,10], LS20:[15,102,145]
};
for (const {game,n} of file(D+'c10/fields.json')) (focus[game]??=[]).push(n);
for (const {game,action} of changes) (focus[game]??=[]).push(action);
for (const game of games) focus[game]=[...new Set(focus[game]||[1])].sort((a,b)=>a-b);
const screenshots={KATA:[104],VALV:[2],SS09:[94,110,529,540],LS20:[102,108,145,154],SS07:[39,289,547],SS01:[37,376],SS05:[139,140]};
function reference(game) {
  const f=file('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+game+'.json');
  assert.deepEqual([f.code,f.sourceSha,f.startLevel,f.parallelWorkers,f.mode,f.sourceDirty],
    [game,historical,1,1,'sic',false]);
  const records=levels.filter(l=>l[0]===game);
  assert.deepEqual([f.actions,f.levels,f.levelStats.length],[f.effects.length,f.target,records.length]);
  assert.deepEqual(f.levelStats.map(l=>[l.level,l.actions,l.budget.activeTimeMs]),
    records.map(([,n,count,ms,margin])=>[n,count,ms+margin]));
  assert.equal(f.recoveries.reset,({SS01:1,SS08:1,SS09:2})[game]??0);
  assert.equal(f.recoveries.undo,0);
  let total=0;
  for (const [i,l] of f.levelStats.entries()) {
    assert.ok(l.level===i+1 && l.won && l.actions<=l.budget.actions && l.scoredMs<=l.budget.activeTimeMs
      && /^[0-9a-f]{64}$/.test(l.prefixHash), game+' L'+l.level);
    total+=l.actions;
  }
  assert.equal(total,f.actions);
  return f;
}

function plan(n=10) {
  assert.ok(Number.isInteger(n)&&n>0&&n<=games.length);
  const groups=Array.from({length:n},(_,i)=>({group:i+1,games:[],historicalMs:0}));
  for (const f of games.map(reference).sort((a,b)=>b.wallMs-a.wallMs)) {
    const group=groups.reduce((a,b)=>a.historicalMs<=b.historicalMs?a:b);
    group.games.push(f.code);
    group.historicalMs+=f.wallMs;
  }
  return groups.map(group=>({...group,games:group.games.join(',')}));
}

// Visit every cited observation and plan origin of the selected actions,
// verifying the destination, the focused row and the public pixels in the DOM.
async function visit(page,report) {
  const game=report.game;
  const pane=page.locator('#sic-summary-pane'), levels=pane.locator('select.sic-resolution-level');
  const row=n=>pane.locator('[data-sic-resolution-action="'+n+'"]');
  async function open(n) {
    if (Number(await levels.inputValue())!==report.rows[n-1].level)
      await levels.selectOption(String(report.rows[n-1].level));
    await pane.locator('.sic-resolution-jump input').fill(String(n));
    await pane.locator('.sic-resolution-jump button').evaluate(el=>el.click());
    await row(n).waitFor({state:'visible'});
    assert.ok(await row(n).evaluate(el=>document.activeElement===el));
    return row(n);
  }
  async function proof(n) {
    if(report.proofs.some(p=>p.sequence===n)) return;
    const target=row(n);
    const canvases=await target.evaluate(async item=>{
      for (const detail of item.querySelectorAll('details')) {
        if (detail.querySelector('canvas') && !detail.open) detail.querySelector('summary')?.click();
      }
      return Promise.all(Array.from(item.querySelectorAll('canvas'),async c=>{
        const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        const hash=await crypto.subtle.digest('SHA-256',data);
        const rgba=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
        return {width:c.width,height:c.height,rgba,visible:c.checkVisibility(),label:c.parentElement.getAttribute('aria-label')};
      }));
    });
    const seen={sequence:n,level:Number(await levels.inputValue()),canvases};
    report.proofs.push(seen);
    assert.equal(seen.level,report.rows[n-1].level);
    if (screenshots[game]?.includes(n)) {
      seen.capture=game+'-A'+n+'.png';
      await target.screenshot({path:join(out,seen.capture),timeout:30000});
    }
  }
  for(const n of focus[game]){
    const entry=report.rows[n-1], source=await open(n);
    const fields=await source.locator('[data-sic-explanation-field]').evaluateAll(nodes=>nodes.map(el=>
      [el.dataset.sicExplanationField,el.textContent,getComputedStyle(el).color]));
    assert.deepEqual(fields,entry.fields.map(f=>[f.field,f.text,f.color]));
    await proof(n);
    const links=entry.links.flatMap((link,i)=>{
      if (link.label.startsWith('View pattern proof')) return [];
      const m=/\baction (\d+)\b/i.exec(link.label);
      const target=m ? Number(m[1]) : link.label==='See what SIC tried next' ? n+1 : null;
      if (!target) return [];
      const levelMatch=/\blevel (\d+)\b/i.exec(link.label);
      const targetLevel=levelMatch?Number(levelMatch[1]):report.rows[target-1].level;
      return [{...link,i,from:n,target,targetLevel}];
    });
    report.targets.push({sequence:n,level:entry.level,linked:links.map(l=>l.target)});
    for(const [index,link] of links.entries()){
      const origin=index===0?source:await open(n);
      const button=origin.locator('button.sic-resolution-evidence-link').nth(link.i);
      assert.equal(await button.textContent(),link.label);
      assert.equal(await button.getAttribute('title'),link.title);
      await button.evaluate(el=>el.click());
      await row(link.target).waitFor({state:'visible'});
      assert.equal(Number(await levels.inputValue()),link.targetLevel);
      assert.equal(report.rows[link.target-1].level,link.targetLevel);
      assert.ok(await row(link.target).evaluate(node=>document.activeElement===node));
      await proof(link.target);
      report.links.push({...link,verified:true});
    }
  }
}

// Active and scored milliseconds are from the F native run. The ordinary UI
// exposes commands, completions and display counts, not the native scoring clock.
async function inspect(page,base,report) {
  const game=report.game, f=reference(game);
  report.reference={sourceSha:f.sourceSha,trace:f.trace,
    levels:f.levelStats.map(({level,actions,activeMs,scoredMs,budget,prefixHash})=>
      ({level,actions,activeMs,scoredMs,budget,prefixHash}))};
  report.start=Date.now();
  report.url=base+'/?game='+game+'&runThrough='+f.target+'#playground';
  const response=await page.goto(report.url,{waitUntil:'domcontentloaded',timeout:120000});
  assert.ok(response?.ok(),'Expected a successful document response, got '+response?.status());
  assert.equal(new URL(page.url()).origin,base);
  report.entryScripts=await page.locator('script[type=module][src]').evaluateAll(els=>els.map(e=>new URL(e.src).pathname));
  assert.ok(report.entryScripts.length);
  await page.waitForFunction(n=>Number(document.querySelector('#agent-level-count')?.textContent)===n
    || ['error','stopped'].includes(document.querySelector('#agent-message')?.dataset.status)
    || document.querySelector('#game-availability')?.textContent==='Unavailable',f.target,{timeout:2400000,polling:500});
  report.replayEnd=Date.now();
  if (task==='live') console.log('Replayed',game,(report.replayEnd-report.start)/1000);
  const q=selector=>page.locator(selector);
  report.plan=await q('#agent-planning').inputValue();
  report.solved=Number(await q('#agent-level-count').textContent());
  report.actions=Number(await q('#agent-action-count').textContent());
  report.message=await q('#agent-message').textContent();
  assert.equal(report.plan,'sic');
  assert.equal(await q('#game-select').inputValue(),game);
  assert.equal(await q('#agent-tab').getAttribute('aria-selected'),'true');
  assert.equal(new URL(page.url()).searchParams.has('campaign'),false);
  assert.equal(report.solved,f.target,report.message);
  assert.equal(report.actions,f.actions);
  await q('#win-overlay').waitFor({state:'visible'});
  report.verdict=await q('#win-title').textContent();
  await q('#sic-objectives-tab').click();
  await q('#sic-summary-tab').click();
  await page.waitForFunction(n=>document.querySelectorAll('#sic-summary-pane .sic-resolution-level option').length===n
    && !!document.querySelector('#sic-summary-pane [data-sic-summary-pending]')?.hidden,f.target,{timeout:120000});
  const pane=q('#sic-summary-pane'), selector=pane.locator('.sic-resolution-level');
  report.levels=await selector.locator('option').allTextContents();
  assert.deepEqual(report.levels,f.levelStats.map(({level})=>'Level '+level+' · completed'));
  report.coverage=await pane.locator('[data-sic-coverage-field]').evaluateAll(rows=>Object.fromEntries(rows.map(row=>
    [row.dataset.sicCoverageField,Array.from(row.cells).slice(1).map(c=>Number(c.textContent))])));
  await pane.locator('.sic-resolution-controls').first().locator('select').nth(1).selectOption('full');
  report.counts=Object.fromEntries(channels.map(k=>[k,[0,0,0]]));
  report.recoveries=Object.fromEntries(channels.map(k=>[k,[0,0,0]]));
  report.actionCounts=[];
  for (const {level,actions,budget} of f.levelStats) {
    await selector.selectOption(String(level));
    const offset=report.rows.length;
    for (;;) {
      const rows=await pane.locator('[data-sic-resolution-action]').evaluateAll(items=>items.map(row=>({
        sequence:Number(row.dataset.sicResolutionAction),command:row.querySelector(':scope > strong').textContent,
        links:Array.from(row.querySelectorAll('button.sic-resolution-evidence-link'),link=>({
          label:link.textContent,title:link.getAttribute('title'),caption:link.parentElement.querySelector('.sic-resolution-field')?.textContent
        })),
        fields:Array.from(row.querySelectorAll('[data-sic-explanation-field]'),node=>({
          recovery:node.closest('[data-sic-resolution-recovery]')?.dataset.sicResolutionRecovery??null,
          field:node.dataset.sicExplanationField,status:node.dataset.sicExplanation,
          caption:node.parentElement.querySelector('.sic-resolution-field')?.textContent,
          variant:node.dataset.sicReviewVariant,text:node.textContent,color:getComputedStyle(node).color,
          visible:node.getClientRects().length>0&&node.checkVisibility(),
          composed:node.dataset.sicComposition==='clause',orange:node.classList.contains('sic-prewritten-explanation')
        }))
      })));
      assert.ok(rows.length && rows[0].sequence===report.rows.length+1,game+' L'+level+' page sequence');
      report.rows.push(...rows.map(row=>({...row,level})));
      const next=pane.getByRole('button',{name:'Next actions',exact:true});
      if (!await next.count() || await next.isDisabled()) break;
      await next.click();
    }
    const count=report.rows.length-offset;
    report.actionCounts.push(count);
    assert.equal(count,actions,game+' L'+level+' count');
    assert.ok(count<=budget.actions,game+' L'+level+' cap');
  }
  assert.equal(report.rows.length,report.actions);
  for (const [i,row] of report.rows.entries()) {
    const key=game+'/'+row.sequence;
    assert.deepEqual([row.sequence,row.command],[i+1,'Action '+(i+1)+' · '+command[f.effects[i][0]]],key);
    const primary=row.fields.filter(span=>!span.recovery);
    assert.deepEqual(primary.map(f=>f.field),channels,key);
    assert.deepEqual(primary.slice(0,2).map(f=>f.caption),['Why','Check'],key);
    assert.ok(['Observed','Revise','Outcome','Continue'].includes(primary[2].caption),key);
    for (const span of row.fields) {
      const index=statuses.indexOf(span.status), at=key+'/'+span.field;
      assert.ok(index>=0,at);
      (span.recovery?report.recoveries:report.counts)[span.field][index]++;
      const composed=index===0, orange=index===1;
      assert.ok(span.visible && span.text.trim(),at);
      assert.equal(span.composed,composed,at);
      assert.equal(span.orange,orange,at);
      assert.equal(span.text.startsWith('Prewritten explanation · '),orange,at);
      if (index!==2) assert.equal(span.color,orange?'rgb(232, 149, 56)':'rgb(227, 225, 223)',at);
    }
  }
  for (const field of channels) {
    assert.deepEqual(report.counts[field].map((v,i)=>v+report.recoveries[field][i]),report.coverage[field],game+' '+field+' panel coverage');
    assert.equal(report.recoveries[field].reduce((a,b)=>a+b,0),f.recoveries.reset,game+' recovery');
  }
  [report.composed,report.orange,report.absent]=statuses.map((_,i)=>channels.reduce((n,c)=>n+report.counts[c][i],0));
  await visit(page,report);
  assert.equal(report.absent,0,game+' missing fields');
  assert.deepEqual(report.errors,[]);
}

async function run() {
  mkdirSync(out,{recursive:true});
  const require=createRequire(resolve('package.json'));
  const {chromium}=process.env.PLAYWRIGHT_MODULE ? await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href) : require('playwright');
  const live=task==='live';
  // A single credential supplied over stdin is sent to the existing private
  // origin only. Never save it in the report, logs, URL or browser storage.
  let token;
  if (live) {
    const lines=createInterface({input:process.stdin});
    for await (const line of lines) {token=line.trim();break;}
    lines.close();
    process.stdin.pause();
    assert.ok(token && !/\s/.test(token),'Expected one access token on stdin');
  }
  const {preview}=live?{}:await import(pathToFileURL(require.resolve('vite')).href);
  const server=live?null:await preview({configFile:false,logLevel:'error',build:{outDir:'dist'},
    preview:{host:'127.0.0.1',port:5198,strictPort:true}});
  const base=live?'https://sra-playground.yannick-fontan.chatgpt.site':'http://127.0.0.1:5198';
  let browser;
  try {
    // Use the host's configured outbound proxy for the authenticated request.
    const proxy=live && process.env.HTTPS_PROXY ? {server:process.env.HTTPS_PROXY} : undefined;
    browser=await chromium.launch({headless:true,proxy,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
    for (const game of scope) {
      const context=await browser.newContext({proxy,viewport:{width:1440,height:1100},serviceWorkers:'block'});
      const r={game,sha,chromium:browser.version(),errors:[],rows:[],links:[],targets:[],proofs:[],verified:false};
      if(live) await context.route('**/*',async route=>{
        const req=route.request();
        if (new URL(req.url()).origin!==base || req.method()!=='GET') return route.abort();
        try {
          const response=await route.fetch({headers:{...req.headers(),'OAI-Sites-Authorization':'Bearer '+token},
            maxRedirects:0,timeout:120000});
          await route.fulfill({response});
          await response.dispose();
        } catch { await route.abort().catch(()=>{}); }
      });
      const page=await context.newPage();
      page.setDefaultTimeout(60000);
      page.on('pageerror',e=>r.errors.push(e.message));
      page.on('request',req=>{
        if (/\/sic-lot-\d+-review\/|[?&]campaign=/.test(req.url())) r.errors.push('Unexpected review route');
      });
      try {
        await inspect(page,base,r);
        r.verified=true;
      } catch(e) {
        process.exitCode=1;
        r.failure=String(e.stack||e).slice(0,2500);
        r.state=await page.locator('#agent-message').textContent({timeout:1500}).catch(()=>null);
        if (page.url().startsWith(base+'/') && await page.locator('#agent-tab').count().catch(()=>0))
          await page.screenshot({path:join(out,game+'-failure.png'),timeout:5000}).catch(()=>{});
      } finally {
        r.end=Date.now();
        write(game+'-ordinary',r);
        console.log('LOT5',game,JSON.stringify({ok:r.verified,solved:r.solved,actions:r.actions,composed:r.composed,orange:r.orange,
          links:r.links.length,error:r.failure?.slice(0,380),pageError:r.errors[0]}));
        await context.close();
      }
    }
  } finally {
    await browser?.close();
    await server?.close();
  }
}

function collect() {
  const rows=[],events=[],failures=[];
  let totalMs=0;
  for (const game of scope) {
    const path=join(out,game+'-ordinary.json');
    if (!existsSync(path)) {failures.push({game,reason:'Missing report'}); continue;}
    const r=json(path);
    if(!r.verified || r.game!==game || r.sha!==sha || r.errors.length) {
      failures.push({game,reason:r.failure??r.errors}); continue;
    }
    assert.deepEqual(r.targets.map(t=>t.sequence),focus[game]);
    assert.ok(r.links.every(l=>l.verified));
    assert.equal(r.composed+r.orange,3*r.actions);
    events.push([r.start,1],[r.end,-1]);
    totalMs+=r.replayEnd-r.start;
    rows.push({game:r.game,levels:r.solved,actions:r.actions,actionCounts:r.actionCounts,composed:r.composed,orange:r.orange,
      absent:r.absent,counts:r.counts,recoveries:r.recoveries,coverage:r.coverage,links:r.links.length,
      proofs:r.proofs.length,entryScripts:r.entryScripts,targets:r.targets.length,verdict:r.verdict});
  }
  let peak=0,active=0;
  for (const [,d] of events.sort(([a],[b])=>a-b)) peak=Math.max(peak,active+=d);
  const lot=rows.filter(r=>!controls.includes(r.game));
  const totals=Object.fromEntries(['levels','actions','composed','orange','absent','links','proofs','targets']
    .map(k=>[k,lot.reduce((v,r)=>v+r[k],0)]));
  const timing={parallel:peak,replayMs:totalMs,elapsedMs:events.length?events.at(-1)[0]-events[0][0]:null};
  write('ordinary-summary',{sha,rows,totals,timing,failures});
  console.log('LOT5 TOTAL',JSON.stringify({totals,timing,failed:failures.map(x=>x.game)}));
  assert.deepEqual(failures,[]);
  for (const row of rows) assert.deepEqual(row.entryScripts,rows[0].entryScripts);
  if(scope.length===games.length) assert.deepEqual([lot.length,totals.levels,totals.actions,totals.absent],[21,134,3889,0]);
}

if (task==='plan') console.log(JSON.stringify(plan(Number(out??10))));
else if (task==='live'||task==='run') await run();
else if (task==='collect') collect();
else throw Error('Expected plan, run, live or collect');

