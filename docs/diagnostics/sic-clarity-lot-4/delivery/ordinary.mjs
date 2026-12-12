// Verify the ordinary production bundle. The P11 archives stay on the Node side.
// node ordinary.mjs plan 10 | run OUT [all|CODE,CODE] | collect OUT [all|CODE,CODE]
// Native time budgets are checked separately by the native chronological replay.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const [task, out, csv='all'] = process.argv.slice(2);
const sha = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const json = file => JSON.parse(readFileSync(file));
const write = (name, data) => writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2)+'\n');
if (process.env.GITHUB_SHA) assert.equal(sha,process.env.GITHUB_SHA);
const D='docs/diagnostics/sic-clarity-lot-4/';
const batches=json(D+'pass-11/receipts.json');
const baseline=batches.flatMap(j=>j.results).filter(g=>g.game!=='LS20');
const games = baseline.map(x => x.game).sort();
const scope = csv==='all' ? games : csv.split(',');
assert.equal(new Set(games).size,21);
assert.ok(scope.length && scope.every(g=>games.includes(g)) && new Set(scope).size===scope.length);
const channels = ['reason','expectation','result'];
const statuses = ['composed_qualified','prewritten','absent'];
const command = ['', 'Up','Down','Left','Right','Space','Click','Action 7'];
const historical = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';
const prefix='Prewritten explanation · ';
const focus={WA30:[608,609,610,611,612,613], LS19:[190,194], GRIL:[48,62]};
function reference(game) {
  const f=json('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+game+'.json');
  const recorded=baseline.find(row=>row.game===game);
  assert.deepEqual([f.code,f.sourceSha,f.startLevel,f.parallelWorkers,f.mode,f.sourceDirty],
    [game,historical,1,1,'sic',false]);
  assert.deepEqual([f.actions,f.levels,f.target,f.trace,f.effects.length,f.levelStats.length],
    [recorded.actions,recorded.levels,recorded.levels,recorded.trace,recorded.actions,recorded.levels]);
  assert.equal(f.recoveries.reset+f.recoveries.undo,0);
  let total=0;
  for (const [i,l] of f.levelStats.entries()) {
    assert.ok(l.level===i+1 && l.won && l.actions<=l.budget.actions && l.activeMs<=l.budget.activeTimeMs
      && l.scoredMs<=l.budget.activeTimeMs && /^[0-9a-f]{64}$/.test(l.prefixHash), game+' L'+l.level);
    total+=l.actions;
  }
  assert.equal(total,f.actions);
  assert.deepEqual(f.levelStats.map(l=>[l.level,l.actions,l.prefixHash]),
    recorded.perLevel.map(l=>[l.level,l.actions,l.prefixHash]));
  if(game==='WA30') assert.equal(f.levelStats[8].budget.activeTimeMs,51000);
  return f;
}

function plan(n=10) {
  assert.ok(Number.isInteger(n)&&n>0&&n<=21);
  const groups=Array.from({length:n},(_,i)=>({group:i+1,games:[],historicalMs:0}));
  for (const f of games.map(reference).sort((a,b)=>b.wallMs-a.wallMs)) {
    const group=groups.reduce((a,b)=>a.historicalMs<=b.historicalMs?a:b);
    group.games.push(f.code);
    group.historicalMs+=f.wallMs;
  }
  return groups.map(group=>({...group,games:group.games.join(',')}));
}

// Rebuild the P11 pair matrix as in pass-11/matrices.py and independently
// check its exact rendering, including the prewritten marker, before comparison.
function previous(game) {
  const gz=path=>JSON.parse(gunzipSync(readFileSync(D+path+game+'.json.gz')));
  const rows=gz('pass-3/'), delta=gz('pass-11/pairs/');
  const job=batches.find(j=>j.games.includes(game));
  const {bits,textSha256}=job.bits[game];
  const changes=json(D+'pass-3/merged/replays.json').games[game].changes;
  for(const [n,part,k,text] of changes) rows[n-1][part][k][1]=text;
  for(const [n,k,text] of delta.edits) rows[n-1][3][k][1]=text;
  for(const [n,extra] of delta.addedEvidence) rows[n-1][4].push(...extra);
  const rendered=rows.map((row,i)=>{
    row[5]=delta.proofs.slice(i*64,i*64+64);
    return row[3].map(([legacy,candidate],k)=>{
      const bit=bits[i*3+k];
      return [bit,bit==='1'?candidate:prefix+legacy];
    });
  });
  assert.equal(digest(JSON.stringify(rows)),job.delta[game].sha256,game+' P11 pairs');
  assert.equal(digest(JSON.stringify(rendered)),textSha256,game+' P11 Chromium');
  const qualified=gz('pass-11/certificates/');
  const certified=new Set(qualified.map(c=>c.sequence+'/'+c.field));
  assert.equal(certified.size,qualified.length);
  return {rows,rendered,certified};
}

// Open every cited observation on the targeted decisions. Check the actual
// destination and focus after navigation, then archive the visible proof images.
async function visit(page,report,prior) {
  const game=report.game;
  if(!focus[game]) return;
  const pane=page.locator('#sic-summary-pane'), levels=pane.locator('select.sic-resolution-level');
  const row=n=>pane.locator('[data-sic-resolution-action="'+n+'"]');
  async function open(n) {
    await levels.selectOption(String(report.rows[n-1].level));
    await pane.locator('.sic-resolution-jump input').fill(String(n));
    await pane.locator('.sic-resolution-jump button').click();
    await row(n).waitFor({state:'visible'});
    assert.ok(await row(n).evaluate(el=>document.activeElement===el));
    return row(n);
  }
  async function proof(n) {
    if(report.proofs.some(p=>p.sequence===n)) return;
    const target=row(n);
    const panels=target.locator(':scope > details[data-sic-phase]').filter({has:page.locator('canvas')});
    const titles=[];
    for (const detail of await panels.all()) {
      const heading=detail.locator(':scope > summary').first();
      if (!await detail.evaluate(el=>el.open)) await heading.click();
      await detail.locator('canvas').first().waitFor({state:'visible'});
      titles.push(await heading.textContent());
    }
    const canvases=await panels.locator('canvas').evaluateAll(nodes=>Promise.all(nodes.map(async c=>{
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      const hash=await crypto.subtle.digest('SHA-256',data);
      const rgba=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
      return {width:c.width,height:c.height,rgba,visible:c.checkVisibility(),label:c.parentElement.getAttribute('aria-label')};
    })));
    const capture=game+'-A'+n+'.png';
    await target.screenshot({path:join(out,capture),timeout:30000});
    const seen={sequence:n,level:Number(await levels.inputValue()),titles,canvases,capture};
    report.proofs.push(seen);
    assert.equal(seen.level,report.rows[n-1].level);
    assert.ok(canvases.some(c=>c.visible && c.width>0 && c.height>0),game+' A'+n+' no visible canvas');
  }
  for(const n of focus[game]){
    const entry=report.rows[n-1], source=await open(n);
    const expected=prior.rows[n-1][4];
    const fields=await source.locator('[data-sic-explanation-field]').evaluateAll(nodes=>nodes.map(el=>
      [el.dataset.sicExplanationField,el.textContent,getComputedStyle(el).color]));
    assert.deepEqual(fields,entry.fields.map(f=>[f.field,f.text,f.color]));
    await proof(n);
    const links=entry.links.flatMap((link,i)=>{
      const m=/^(?:Action (\d+)|Level (\d+), action (\d+)|Board before action (\d+)(?: · level (\d+))?)$/.exec(link.label);
      if(!m) return [];
      const target=Number(m[1]||m[3]||m[4]),targetLevel=Number(m[2]||m[5]||entry.level);
      return [{...link,i,from:n,target,targetLevel,listed:expected.includes(target)}];
    });
    assert.ok(links.some(link=>link.listed),game+' A'+n+' missing P11 evidence');
    report.targets.push({sequence:n,level:entry.level,fields:entry.fields,expected,linked:links.map(l=>l.target)});
    for(const link of links){
      const origin=await open(n);
      const button=origin.locator('button.sic-resolution-evidence-link').nth(link.i);
      assert.equal(await button.textContent(),link.label);
      assert.equal(await button.getAttribute('title'),link.title);
      await button.click();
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
async function inspect(page,base,report,prior) {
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
    const key=game+'/'+row.sequence, old=prior.rows[i];
    assert.equal(old[0],row.level,key);
    assert.deepEqual([row.sequence,row.command],[i+1,'Action '+(i+1)+' · '+command[f.effects[i][0]]],key);
    assert.deepEqual(row.fields.map(f=>f.field),channels,key);
    for (const span of row.fields) {
      const index=statuses.indexOf(span.status), at=key+'/'+span.field;
      assert.ok(index>=0,at);
      report.counts[span.field][index]++;
      const composed=index===0, orange=index===1;
      assert.ok(span.visible && span.text.trim(),at);
      assert.equal(span.composed,composed,at);
      assert.equal(span.orange,orange,at);
      assert.equal(span.text.startsWith('Prewritten explanation · '),orange,at);
      if (index!==2) assert.equal(span.color,orange?'rgb(232, 149, 56)':'rgb(227, 225, 223)',at);
      const k=channels.indexOf(span.field), [bit,text]=prior.rendered[i][k];
      span.certified=prior.certified.has(row.sequence+'/'+span.field);
      span.matchesP11=span.text===text && span.status===statuses[bit==='1'?0:1];
      span.matchesCandidate=span.composed && span.text===old[3][k][1];
      span.matchesLegacy=span.orange && span.text===prefix+old[3][k][0];
      if(!span.matchesP11) report.delta.push({at,level:row.level,command:row.command,
        before:{status:statuses[bit==='1'?0:1],text},
        after:{status:span.status,text:span.text,variant:span.variant},
        certified:span.certified,candidate:old[3][k][1],legacy:old[3][k][0],rowSha256:old[5],evidence:old[4]});
    }
  }
  assert.deepEqual(report.counts,report.coverage,game+' per-field coverage');
  [report.composed,report.orange,report.absent]=statuses.map((_,i)=>channels.reduce((n,c)=>n+report.counts[c][i],0));
  report.lost=report.delta.filter(d=>d.before.status===statuses[0] && d.after.status!==statuses[0]).length;
  report.gained=report.delta.filter(d=>d.before.status!==statuses[0] && d.after.status===statuses[0]).length;
  const all=report.rows.flatMap(row=>row.fields);
  report.certified=all.filter(f=>f.certified).length;
  report.certifiedRendered=all.filter(f=>f.certified && f.matchesCandidate).length;
  report.otherComposed=all.filter(f=>f.composed && !(f.certified && f.matchesCandidate)).length;
  report.otherPrewritten=all.filter(f=>f.orange && !f.matchesLegacy).length;
  assert.equal(report.certified,prior.certified.size);
  assert.equal(report.composed,report.certifiedRendered+report.otherComposed);
  await visit(page,report,prior);
  assert.equal(report.absent,0,game+' missing fields');
  assert.deepEqual(report.errors,[]);
}

async function run() {
  mkdirSync(out,{recursive:true});
  const require=createRequire(resolve('package.json'));
  const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE||require.resolve('playwright')).href);
  const {preview}=await import(pathToFileURL(require.resolve('vite')).href);
  const server=await preview({configFile:false,logLevel:'error',build:{outDir:'dist'},
    preview:{host:'127.0.0.1',port:5198,strictPort:true}});
  const base='http://127.0.0.1:5198';
  let browser;
  try {
    browser=await chromium.launch({headless:true});
    for (const game of scope) {
      const context=await browser.newContext({viewport:{width:1440,height:1100},serviceWorkers:'block'});
      const r={game,sha,chromium:browser.version(),errors:[],rows:[],delta:[],links:[],targets:[],proofs:[],verified:false};
      const page=await context.newPage();
      page.setDefaultTimeout(60000);
      page.on('pageerror',e=>r.errors.push(e.message));
      page.on('request',req=>{
        if (/\/sic-lot-\d+-review\/|[?&]campaign=/.test(req.url())) r.errors.push('Unexpected review route');
      });
      try {
        await inspect(page,base,r,previous(game));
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
        console.log('LOT4',game,JSON.stringify({ok:r.verified,solved:r.solved,actions:r.actions,composed:r.composed,orange:r.orange,
          changes:r.delta.length,links:r.links.length,error:r.failure?.slice(0,380),pageError:r.errors[0]}));
        await context.close();
      }
    }
  } finally {
    await browser?.close();
    await server.close();
  }
}

function collect() {
  const reports=scope.map(game=>json(join(out,game+'-ordinary.json')));
  const rows=[],events=[];
  let totalMs=0;
  const selected=[];
  for(const [i,r] of reports.entries()) {
    assert.ok(r.verified && r.game===scope[i] && r.sha===sha && !r.errors.length,r.game+' status / checkout');
    assert.deepEqual(r.entryScripts,reports[0].entryScripts);
    assert.deepEqual(r.targets.map(t=>t.sequence),focus[r.game]||[]);
    assert.ok(r.links.every(l=>l.verified));
    assert.equal(r.composed+r.orange,3*r.actions);
    events.push([r.start,1],[r.end,-1]);
    totalMs+=r.replayEnd-r.start;
    rows.push({game:r.game,levels:r.solved,actions:r.actions,actionCounts:r.actionCounts,composed:r.composed,orange:r.orange,
      absent:r.absent,counts:r.counts,changes:r.delta.length,lost:r.lost,gained:r.gained,links:r.links.length,proofs:r.proofs.length,
      certified:r.certified,certifiedRendered:r.certifiedRendered,otherComposed:r.otherComposed,otherPrewritten:r.otherPrewritten});
    if (r.targets.length) selected.push({game:r.game,targets:r.targets,links:r.links,proofs:r.proofs});
  }
  let peak=0,active=0;
  for (const [,d] of events.sort(([a],[b])=>a-b)) peak=Math.max(peak,active+=d);
  const totals=Object.fromEntries(['levels','actions','composed','orange','absent','changes','lost','gained','links','proofs',
    'certified','certifiedRendered','otherComposed','otherPrewritten'].map(k=>[k,rows.reduce((v,r)=>v+r[k],0)]));
  if(scope.length===21) {
    assert.deepEqual([totals.levels,totals.actions,totals.absent,totals.certified],[136,3882,0,10079]);
    assert.equal(totals.composed,1739+totals.gained-totals.lost);
  }
  const timing={parallel:peak,replayMs:totalMs,elapsedMs:events.at(-1)[0]-events[0][0]};
  write('ordinary-summary',{sha,entryScripts:reports[0].entryScripts,rows,totals,timing});
  write('ordinary-visits',{sha,selected});
  console.log('LOT4 TOTAL',JSON.stringify({totals,timing}));
  for(const row of rows) console.log('LOT4 ROW',JSON.stringify(row));
}

if (task==='plan') console.log(JSON.stringify(plan(Number(out??10))));
else if (task==='run') await run();
else if (task==='collect') collect();
else throw Error('Expected plan, run or collect');

