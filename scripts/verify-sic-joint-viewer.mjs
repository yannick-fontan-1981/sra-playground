// Chromium integration test of the production Resolution Summary with retained actions.
// Input and screenshots stay in the CI artifacts. No solver or game is run here.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {createServer} from 'vite';

const {chromium} = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const series26=process.argv[4]==='--lot3-series26';
const panel=series26 || process.argv[4]==='--lot3-panel';
const physical=process.argv[4]==='--physical';
const [folder, out] = process.argv.slice(2,4).map(x=>resolve(x));
const read = name=>readFileSync(join(folder,name));
const {sourceSha,cases,requestedGames}=JSON.parse(read('field-review-viewer.json'));
const sha=v=>createHash('sha256').update(v).digest('hex');
const result={schema:'sic.joint-browser.v1',sourceSha,git:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  registry:sha(readFileSync('src/sic/exact-field-reviews.json')),cases:[],colors:{},fields:0,images:0,links:0,errors:[]};
assert.equal(result.registry,sha(read('field-reviews.json')));
mkdirSync(out,{recursive:true});
const server=await createServer({server:{host:'127.0.0.1',port:5179,strictPort:true},logLevel:'warn'});
let browser;
const save=()=>writeFileSync(join(out,'viewer.json'),JSON.stringify(result,null,2)+'\n');
try {
  await server.listen();
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:960}});
  page.on('pageerror',e=>result.errors.push(e.message));
  // Load the actual application renderer and dark theme without starting another live game.
  await page.route('**/retained.html',route=>route.fulfill({contentType:'text/html',body:
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SIC review</title></head><body><section class="sic-panel"></section></body></html>'}));
  const open=async(level,n,returning=false)=>{
    const select=page.locator('select.sic-resolution-level');
    // Selecting an unchanged level redraws the whole timeline unnecessarily.
    if(await select.inputValue()!==String(level))await select.selectOption(String(level));
    if(returning) {
      // After checking a link, use the same form and submit handler. The initial
      // navigation of every sampled action still uses Playwright's direct click.
      await page.locator('.sic-resolution-jump').evaluate((form,n)=>{
        const input=form.querySelector('input');
        input.value=String(n);
        input.dispatchEvent(new Event('input',{bubbles:true}));
        form.querySelector('button').click();
      },n);
    } else {
      await page.locator('.sic-resolution-jump input').fill(String(n));
      await page.locator('.sic-resolution-jump button').click();
    }
    const row=page.locator('[data-sic-resolution-action="'+n+'"]');
    assert.equal(await row.count(),1);
    assert.equal(await row.evaluate(el=>document.activeElement===el),true);
    return row;
  };
  const ids=new Set(cases.map(x=>x.game+'-'+x.sequence));
  assert.equal(cases.length,ids.size);
  if(series26) {
    assert.equal(sourceSha,process.env.S26_RETAINED||result.git);
    assert.ok(cases.length);
    assert.deepEqual([...ids],JSON.parse(read('expected-slice.json')));
  } else if(panel) {
    assert.equal(result.git,sourceSha);
    const targets=JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-3/panel-targets-25.json'));
    assert.ok(requestedGames.length);
    assert.deepEqual([...ids],requestedGames.flatMap(game=>targets[game].map(n=>game+'-'+n)));
  }
  for(const key of panel ? [] : physical ? ['SS01-37','SS01-41','SS01-56','SS01-376','SS01-434','SS01-438','SS01-439','SS01-440','SS05-90','SS05-139','SS05-140'] : ['R11L-42','R11L-43','R11L-44','UPST-28','CATR-44','CATR-45','CATR-49','CATR-111','SNAR-105','RE86-411'])
    assert.ok(ids.has(key),'missing target '+key);
  for(const game of new Set(cases.map(x=>x.game))) {
    const payload=JSON.parse(gunzipSync(read('field-review-viewer/'+game+'.json.gz')));
    assert.equal(payload.sourceSha,sourceSha);
    await page.goto('http://127.0.0.1:5179/retained.html');
    // Send the retained JSON once. Serializing every pixel as a separate
    // Playwright protocol object exhausts memory on a full trajectory.
    await page.evaluate(async(raw)=>{
      const {levels,palette,game}=JSON.parse(raw);
      await Promise.all([import('/src/styles.css'),import('/src/sra-agent.css')]);
      const {renderResolutionSummary}=await import('/src/sic/panel.ts');
      const panel=document.querySelector('.sic-panel');
      panel.innerHTML='<div id="sic-summary-pane" data-summary-view="full"><div data-sic-summary-content></div></div>';
      renderResolutionSummary(panel,levels,palette,game);
    },JSON.stringify(payload));
    for(const sample of cases.filter(x=>x.game===game)) {
      const {sequence:n,level,expected,step}=sample;
      const v={game,level,action:n,fields:{},images:0,links:[]};
      result.cases.push(v);
      try {
        const row=await open(level,n);
        const display=await row.evaluate(row=>{
          const fields=[...row.querySelectorAll('[data-sic-explanation-field]')].slice(0,3).map(s=>({
            name:s.dataset.sicExplanationField, status:s.dataset.sicExplanation, text:s.textContent,
            color:getComputedStyle(s).color, variant:s.dataset.sicReviewVariant}));
          const images=[...row.querySelectorAll('canvas')].map(c=>{
            // A large comparison canvas can exceed Chromium's argument limit.
            // Encode once, after concatenating the bytes, to avoid padding between blocks.
            const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
            let binary='';
            for(let start=0;start<bytes.length;start+=8192) {
              binary+=String.fromCharCode(...bytes.subarray(start,start+8192));
            }
            return {w:c.width,h:c.height,rgba:btoa(binary)};
          });
          const links=[...row.querySelectorAll('button.sic-resolution-evidence-link')].map(b=>b.textContent);
          return {fields,images,links};
        });
        assert.equal(display.fields.length,3);
        for(const [i,name] of ['reason','expectation','result'].entries()) {
          const field=display.fields[i], exp=expected[name];
          assert.equal(field.name,name);
          assert.equal(field.status,exp.status,name+' admission');
          assert.equal(field.text,(exp.status==='prewritten'?'Prewritten explanation · ':'')+exp.text,name+' wording');
          if(exp.status==='prewritten')assert.equal(field.color,'rgb(232, 149, 56)');
          if(exp.status==='composed_qualified') {
            assert.equal(field.color,'rgb(227, 225, 223)');
            if(exp.variant)assert.equal(field.variant,exp.variant);
          }
          v.fields[name]={status:field.status,color:field.color,textSha256:sha(field.text)};
          result.colors[field.status]=(result.colors[field.status]??0)+1;
          result.fields++;
        }
        for(const rows of [step.decisionBoard?.rows,step.proof?.before,step.proof?.after].filter(Boolean)){
          const expectedBytes=Buffer.from(rows.flatMap(line=>line.flatMap(i=>{
            const color=payload.palette[i]??'#000000';
            return [1,3,5].map(start=>parseInt(color.slice(start,start+2),16)).concat(255);
          })));
          assert.ok(display.images.some(x=>x.w===rows[0].length && x.h===rows.length && expectedBytes.equals(Buffer.from(x.rgba,'base64'))),
            'decision or observation canvas does not reproduce its public pixels');
          result.images++;v.images++;
        }
        if(panel || physical || ['R11L-42','R11L-43','R11L-44','UPST-28','CATR-111','SNAR-105','RE86-411'].includes(game+'-'+n)){
          await row.evaluate(el=>el.querySelectorAll('details[data-sic-phase]').forEach(d=>{d.open=true}));
          await row.screenshot({path:join(out,game+'-'+n+'.png')});
        }
        for(const [i,label] of display.links.entries()) {
          const specified=/action (\d+)/i.exec(label);
          const target=specified?Number(specified[1]):label==='See what SIC tried next'?
            payload.levels.find(l=>l.level===level).timeline.find(s=>s.action>step.latest)?.action:undefined;
          if(target===undefined)continue;
          const targetLevel=payload.levels.find(l=>l.timeline.some(s=>s.action===target))?.level;
          assert.ok(targetLevel,'missing link destination '+label);
          await row.locator('button.sic-resolution-evidence-link').nth(i).evaluate(el=>el.click());
          if (label.startsWith('View pattern proof')) {
            assert.equal(target,n,label);
            const proof=await row.evaluate((row,level)=>{
              const focus=document.activeElement;
              const panel=row.querySelector('[data-sic-phase="'+level+':'+row.dataset.sicResolutionAction+':correspondences"]');
              const observation=row.querySelector('[data-sic-phase="'+level+':'+row.dataset.sicResolutionAction+':observation"]');
              return {focused:focus===panel,open:panel?.open,visible:panel?.checkVisibility(),
                action:Number(focus.closest('[data-sic-resolution-action]')?.dataset.sicResolutionAction),
                level:Number(document.querySelector('select.sic-resolution-level').value),
                rows:panel?.querySelectorAll('.sic-correspondence-table tbody tr').length,
                observationOpen:observation ? observation.open : null};
            },level);
            const rows=step.choice.facts.correspondences.length;
            assert.ok(rows>0);
            assert.deepEqual(proof,{focused:true,open:true,visible:true,action:target,level:targetLevel,rows,
              observationOpen:proof.observationOpen===null?null:true},label);
            result.links++;v.links.push({label,target,targetLevel,proof});
            await open(level,n,true);
            continue;
          }
          const found=await page.evaluate(()=>[Number(document.activeElement.dataset.sicResolutionAction),
            Number(document.querySelector('select.sic-resolution-level').value)]);
          assert.deepEqual(found,[target,targetLevel],label);
          result.links++;v.links.push({label,target,targetLevel});
          await open(level,n,true);
        }
      } catch(e) {
        result.errors.push({game,n,error:String(e).slice(0,700)});
      }
      save();
    }
  }
  if(panel) {
    assert.ok(result.images>0 && result.links>0);
    assert.equal((result.colors.prewritten??0)+(result.colors.composed_qualified??0),cases.length*3);
  } else assert.ok(result.images>0 && result.links>0 && result.colors.prewritten>0 && result.colors.composed_qualified>0);
  assert.deepEqual(result.errors,[]);
  if(physical)assert.ok(result.cases.every(v=>v.images && v.links.length));
  else if(!panel) assert.deepEqual(result.cases.filter(v=>v.game==='FT09' && v.links.some(link=>link.proof))
    .map(v=>v.action).sort((a,b)=>a-b),[63,64,75]);
  assert.equal(result.fields,3*cases.length);
  result.verified=true;
} finally {
  save();
  if(series26)console.log('BROWSER26 '+JSON.stringify({...result,cases:result.cases.map(c=>[c.game,c.action])}));
  if(physical)console.log('S17_VIEWER '+JSON.stringify({verified:result.verified,fields:result.fields,images:result.images,links:result.links,colors:result.colors,errors:result.errors,registry:result.registry,git:result.git,cases:result.cases.map(c=>[c.game,c.action,c.images,c.links.length])}));
  await browser?.close();
  await server.close();
}
