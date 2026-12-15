// Run against the unmodified Vite preview. No worker hooks or injected game state.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { auditSummary } from './check-bca-summary.mjs';
import { game } from '../experiments/sic-g03-r04/arc3-v3/engine.mjs';

const dir = 'artifacts/prismes/';
await mkdir(dir, {recursive:true});
const browser = await chromium.launch({headless:true});
const digest = s => createHash('sha256').update(s).digest('hex');
const expected = o => digest(o.frame.flat().map(i=>o.palette[i].slice(1).toLowerCase()).join(''));
async function frame(page) {
  await page.locator('#game-canvas[aria-busy="false"]').waitFor();
  assert.equal(await page.locator('#game-availability').innerText(),'Ready');
  assert.equal(await page.locator('#canvas-stage .game-overlay:not(#win-overlay):visible').count(),0);
  return digest(await page.locator('#game-canvas').evaluate(c=>{
    if(c.width!==64 || c.height!==64) throw Error('Board dimensions');
    const p=c.getContext('2d').getImageData(0,0,64,64).data;
    let result='';
    for(let i=0;i<p.length;i+=4){
      if(p[i+3]!==255) throw Error('Pixel alpha');
      result+=(p[i]*65536+p[i+1]*256+p[i+2]).toString(16).padStart(6,'0');
    }
    return result;
  }));
}
async function manual(p,r) {
  const ref=game(), board=p.locator('#game-canvas');
  const victory=p.locator('#win-overlay');
  await board.scrollIntoViewIfNeeded();
  const opening=await board.boundingBox();
  await p.mouse.click(opening.x+32.5*opening.width/64,opening.y+14.5*opening.height/64);
  assert.equal(await frame(p),expected(ref.observe()));
  assert.equal((await board.boundingBox()).width,opening.width);
  r.clicks=[]; r.counts=[];
  for(const [reads,answers] of [['01','10'],['00','01'],['11','11'],['10','10'],['011','00'],['100','11']]){
    const points=[...Array.from(reads,c=>[+c?51:12,36]),...Array.from(answers,c=>[+c?41:22,54])];
    for(const [x,y] of points){
      await board.scrollIntoViewIfNeeded();
      const b=await board.boundingBox();
      await p.mouse.click(b.x+(x+.5)*b.width/64,b.y+(y+.5)*b.height/64);
      const o=ref.step({id:6,data:{x,y}});
      const actual=await frame(p);
      r.clicks.push({x,y,actual,expected:expected(o)});
      assert.equal(actual,expected(o));
      assert.equal(new URL(p.url()).searchParams.get('level'),String(o.level));
      assert.equal(await victory.isVisible(),o.state==='WIN');
    }
    r.counts.push(points.length);
    if (ref.observe().state==='WIN') break;
    // Separate from the 26 puzzle gestures. Include the former A70 target.
    const original=await frame(p), level=p.url();
    for (const x of [12,20,28,36,44,52]){
      const b=await board.boundingBox();
      await p.mouse.click(b.x+(x+.5)*b.width/64,b.y+3.5*b.height/64);
      assert.equal(await frame(p),original);
      assert.equal(p.url(),level);
    }
  }
  assert.equal(ref.observe().state,'WIN');
  assert.equal(await victory.locator('#win-title').innerText(),'VICTORY');
  await victory.screenshot({path:dir+'manual-victory.png'});
  await victory.getByRole('button',{name:'Restart from level 1'}).click();
  assert.equal(await frame(p),expected(game().observe()));
  assert.equal(await victory.isVisible(),false);
  assert.equal(new URL(p.url()).searchParams.get('level'),'1');
  await p.selectOption('#game-select','PRSM');
  assert.equal(await frame(p),expected(game().observe()));
  console.log('PRSM_UI_MANUAL WIN',r.counts,'restart and selector checked');
}
const status=p=>p.evaluate(()=>{
  const el=id=>document.getElementById('agent-'+id);
  const value=id=>el(id).textContent.trim();
  return {level:new URL(location.href).searchParams.get('level'),state:el('message').dataset.status,
    message:value('message'),actions:+value('action-count'),completed:+value('level-count'),plans:+value('prefix-count')};
});
async function agent(p,r) {
  assert.equal(await p.locator('#agent-planning').inputValue(),'sic');
  r.before=await status(p);
  assert.equal(r.before.actions,0);
  assert.equal(r.before.completed,0);
  const start=Date.now();
  await p.locator('#agent-solve-all').click();
  await p.waitForFunction(()=>document.querySelector('#agent-solve-all').textContent.trim()==='Solve All'
    && ['stopped','paused','error'].includes(document.querySelector('#agent-message').dataset.status),
    undefined,{timeout:1500000});
  r.elapsedMs=Date.now()-start;
  r.after=await status(p);
  console.log('PRSM_UI_SIC',JSON.stringify({...r.after,elapsedMs:r.elapsedMs}));
  await p.locator('#agent-panel').screenshot({path:dir+'sic-status.png'});
  await p.locator('#game-canvas').screenshot({path:dir+'sic-board.png'});
  await p.locator('#sic-objectives-tab').click();
  await p.locator('#sic-summary-tab').click();
  await p.locator('[data-sic-summary-pending]').waitFor({state:'hidden',timeout:60000});
  r.receipts=await p.locator('[data-sic-returns] [data-sic-return-sequence]').evaluateAll(rows=>
    rows.map(row=>({action:+row.dataset.sicReturnSequence,heading:row.querySelector('strong')?.textContent,
      evidence:row.querySelector('p')?.textContent})).sort((a,b)=>a.action-b.action));
  r.summary=await p.locator('[data-sic-summary-content]').innerText();
  console.log('PRSM_UI_RETURNS',JSON.stringify(r.receipts.slice(0,8).map(x=>x.heading)));
  console.log('PRSM_UI_SUMMARY',JSON.stringify(r.summary.slice(0,650)));
  await p.screenshot({path:dir+'sic-summary.png'});
  assert.notEqual(r.after.state,'error',r.after.message);
  const report={before:r.before,after:{...r.after,game:await p.locator('#game-select').inputValue(),
    mode:await p.locator('#agent-planning').inputValue(),clicks:r.after.actions,status:r.after.state},
    levels:[],rows:[],verified:false,pageErrors:r.errors.length};
  try {
    await auditSummary(p,report);
  } finally {
    await writeFile(dir+'bca-summary.json',JSON.stringify(report,null,2)+'\n');
  }
}
try {
  for(const [mode,probe] of [['manual',manual],['agent',agent]]){
    const ctx=await browser.newContext({viewport:{width:1440,height:1080}});
    const p=await ctx.newPage(), r={mode,browser:browser.version(),errors:[]};
    p.on('pageerror',e=>r.errors.push(e.message));
    try {
      await p.goto('http://127.0.0.1:4173/?game=PRSM#playground',{waitUntil:'domcontentloaded'});
      const entry=p.locator('#game-select option[value="PRSM"]');
      r.group=await entry.evaluate(el=>el.parentElement.label);
      assert.match(r.group,/experimental/i);
      assert.match(await entry.textContent(),/prismes/i);
      assert.equal(await p.locator('#game-select').inputValue(),'PRSM');
      await frame(p);
      await p.locator('#'+mode+'-tab').click();
      assert.equal(await p.locator('#fullscreen-button').isVisible(),false);
      r.initial=await frame(p);
      assert.equal(r.initial,expected(game().observe()));
      assert.equal(new URL(p.url()).searchParams.get('level'),'1');
      await p.locator('#game-canvas').screenshot({path:dir+mode+'-opening.png'});
      await probe(p,r);
      assert.deepEqual(r.errors,[]);
      r.check='pass';
    } catch(error) {
      r.check='failed'; r.error=error.stack;
      r.last=await status(p).catch(()=>null);
      console.error('PRSM_UI_ERROR',mode,r.last,error);
      await p.screenshot({path:dir+mode+'-error.png',timeout:5000}).catch(()=>{});
      process.exitCode=1;
    } finally {
      await writeFile(dir+'ui-'+mode+'.json',JSON.stringify(r,null,2)+'\n');
      await ctx.close();
    }
  }
} finally { await browser.close(); }
