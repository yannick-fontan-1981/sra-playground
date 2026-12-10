// Smoke-test only the built app, using a fresh browser session and live SIC controls.
import assert from 'node:assert/strict';
import {mkdirSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {preview} from 'vite';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const out=resolve(process.argv[2]);
mkdirSync(out,{recursive:true});
const run={game:'R11L',route:'/?game=R11L#playground',actions:[],errors:[],verified:false};
const observed={
  42:'The expected pattern of colors did not appear at pixel (33, 56). The piece remained at pixel (47, 45). SIC excluded the placement of the marker at pixel (20, 59) from the next search.',
  43:'The marker at pixel (47, 53) became active. The central piece at pixel (47, 45) and 2 other pieces stayed in place.',
  44:'The active marker moved from pixel (47, 53) to pixel (4, 51). The piece moved from pixel (47, 45) to the predicted center of its linked markers at pixel (25, 44).',
};
const server=await preview({configFile:false,build:{outDir:'dist'},logLevel:'error',
  preview:{host:'127.0.0.1',port:5183,strictPort:true,open:false}});
let browser,page;
const session=()=>page.evaluate(()=>({
  game:document.querySelector('#game-select')?.value,plan:document.querySelector('#agent-planning')?.value,
  actions:document.querySelector('#agent-action-count')?.textContent,levels:document.querySelector('#agent-level-count')?.textContent,
  message:document.querySelector('#agent-message')?.textContent,
}));
try {
  browser=await chromium.launch({headless:true});
  page=await browser.newPage({viewport:{width:1440,height:1000}});
  page.on('pageerror',e=>run.errors.push(e.message));
  await page.goto('http://127.0.0.1:5183'+run.route,{waitUntil:'domcontentloaded'});
  await page.locator('#game-availability').filter({hasText:'Ready'}).waitFor({timeout:120000});
  await page.locator('#agent-tab').click();
  run.start=await session();
  assert.deepEqual([run.start.game,run.start.plan,run.start.actions,run.start.levels],['R11L','sic','0','0']);
  await page.locator('#agent-solve-all').click();
  await page.waitForFunction(()=>document.querySelector('#agent-solve-all').textContent==='Solve All',null,{timeout:240000});
  run.end=await session();
  assert.deepEqual([run.end.game,run.end.plan,run.end.actions,run.end.levels],['R11L','sic','97','6']);
  await page.locator('#sic-objectives-tab').click();
  await page.locator('#sic-summary-tab').click();
  const pane=page.locator('#sic-summary-pane');
  await pane.locator('[data-sic-summary-pending]').waitFor({state:'hidden',timeout:60000});
  const levels=pane.locator('select.sic-resolution-level');
  await levels.locator('option[value="6"]').waitFor({state:'attached'});
  run.levels=await levels.locator('option').allTextContents();
  assert.deepEqual(run.levels,[1,2,3,4,5,6].map(n=>'Level '+n+' · completed'));
  await levels.selectOption('4');
  for(const n of [42,43,44]){
    await pane.locator('.sic-resolution-jump input').fill(String(n));
    await pane.locator('.sic-resolution-jump button').click();
    const row=pane.locator('[data-sic-resolution-action="'+n+'"]');
    assert.equal(await levels.inputValue(),'4');
    assert.ok(await row.evaluate(el=>document.activeElement===el),'jump to action '+n);
    const fields=await row.locator('[data-sic-explanation-field]').evaluateAll(nodes=>nodes.slice(0,3).map(s=>({
      name:s.dataset.sicExplanationField,status:s.dataset.sicExplanation,text:s.textContent,
      color:getComputedStyle(s).color,visible:s.checkVisibility(),variant:s.dataset.sicReviewVariant,
    })));
    run.actions.push({level:4,sequence:n,fields});
    await row.screenshot({path:join(out,'R11L-live-'+n+'.png')});
    assert.deepEqual(fields.map(x=>x.name),['reason','expectation','result']);
    for(const field of fields){
      const orange=field.name==='reason' && n!==43;
      const where='R11L L4 A'+n+' '+field.name;
      assert.ok(field.visible && field.text.trim(),where);
      assert.equal(field.status,orange?'prewritten':'composed_qualified',where);
      assert.equal(field.color,orange?'rgb(232, 149, 56)':'rgb(227, 225, 223)',where);
      if(orange)assert.ok(field.text.startsWith('Prewritten explanation · The central piece starts at the average position of its linked markers.'),where);
      else assert.match(field.variant??'',/^exact-[a-f0-9]{64}$/,where);
    }
    assert.equal(fields[2].text,observed[n],'Observed A'+n);
  }
  assert.deepEqual(run.errors,[]);
  run.verified=true;
} catch(e) {
  run.errors.push(String(e).slice(0,1000));
  if(page){
    run.last=await session().catch(()=>null);
    await page.screenshot({path:join(out,'R11L-live-failure.png'),timeout:5000}).catch(()=>{});
  }
  throw e;
} finally {
  writeFileSync(join(out,'static-solve.json'),JSON.stringify(run,null,2)+'\n');
  await browser?.close();
  await new Promise(done=>server.httpServer.close(done));
}
