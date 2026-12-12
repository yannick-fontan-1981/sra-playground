// Render every page of the real summary from immutable native journals.
// No solver, admission, panel or public input is patched by this check.
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {createReadStream, readFileSync, writeFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {chromium} from '/tmp/tools/node_modules/playwright/index.mjs';
const digest=s=>createHash('sha256').update(s).digest('hex');
const plan={after:{sha:process.env.GITHUB_SHA,run:Number(process.env.GITHUB_RUN_ID)}};
const games=JSON.parse(readFileSync(new URL('../pass-3/index.json',import.meta.url))).games;
const server=await createServer({server:{host:'127.0.0.1',port:5199,strictPort:true},logLevel:'warn'});
await server.listen();
const browser=await chromium.launch({headless:true});
const results={};
try {
  for (const [tag,source] of Object.entries(plan)) {
    const out=results[tag]={};
    const root='/tmp';
    const dirs=['evidence'];
    const expected = new Set();
    for(const directory of dirs.sort()){
      const path=join(root,directory);
      const receipt=JSON.parse(readFileSync(join(path,'receipt.json')));
      assert.equal(receipt.sourceSha,source.sha);
      assert.equal(Number(receipt.runId),source.run);
      assert.ok(receipt.validationPassed);
      for(const game of receipt.games)expected.add(game);
      const data=new Map();
      for await(const line of createInterface({input:createReadStream(join(path,'candidate.jsonl.audit.jsonl')),crlfDelay:Infinity})){
        const r=JSON.parse(line);
        if(r.kind!=='action')continue;
        const {game,summary:step,level,sequence}=r;
        assert.equal(r.sourceSha,source.sha);
        if(!data.has(game))data.set(game,{game,palette:r.publicBefore.palette,levels:[],actions:0});
        const entry=data.get(game);
        assert.equal(sequence,++entry.actions);
        assert.equal(step.action,sequence);
        if(entry.levels.at(-1)?.level!==level)entry.levels.push({level,phases:[],timeline:[],actions:0});
        const current=entry.levels.at(-1);
        current.timeline.push(step);current.actions++;
        if(step.completed)current.completedAt=sequence;
      }
      for(const [game,entry] of data){
        assert.ok(!out[game] && games[game]);
        assert.equal(entry.actions,games[game].receipt.actions);
        const page=await browser.newPage({viewport:{width:1360,height:1000}});
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        await page.route('**/retained.html',route=>route.fulfill({contentType:'text/html',body:
          '<!doctype html><html><body><section class="sic-panel"><div id="sic-summary-pane" data-summary-view="full"><div data-sic-summary-content></div></div></section></body></html>'}));
        await page.goto('http://127.0.0.1:5199/retained.html');
        const rows=await page.evaluate(async({game,palette,levels})=>{
          await Promise.all([import('/src/styles.css'),import('/src/sra-agent.css')]);
          const {renderResolutionSummary}=await import('/src/sic/panel.ts');
          renderResolutionSummary(document.querySelector('.sic-panel'),levels,palette,game);
          const select=document.querySelector('select.sic-resolution-level');
          const seen=[];
          for(const {level} of levels){
            select.value=String(level);
            select.dispatchEvent(new Event('change'));
            let page=0;
            const ranges=()=>Array.from(document.querySelectorAll('select')).find(s=>s.parentNode.textContent.startsWith('Action range'));
            const count=ranges()?.options.length??1;
            do {
              if(ranges()){
                ranges().value=String(page);
                ranges().dispatchEvent(new Event('change'));
              }
              for(const row of document.querySelectorAll('[data-sic-resolution-action]')){
                const n=Number(row.dataset.sicResolutionAction);
                if(n!==seen.length+1)throw Error(game+' sequence '+n+' after '+seen.length);
                const fields=Array.from(row.querySelectorAll('[data-sic-explanation-field]')).slice(0,3).map((el,i)=>{
                  if(el.dataset.sicExplanationField!==['reason','expectation','result'][i])throw Error('field order');
                  const status=el.dataset.sicExplanation,text=el.textContent,color=getComputedStyle(el).color;
                  if(status==='prewritten' && (!text.startsWith('Prewritten explanation · ') || color!=='rgb(232, 149, 56)'))throw Error('legacy presentation '+n);
                  if(status==='composed_qualified' && (text.startsWith('Prewritten explanation') || color!=='rgb(227, 225, 223)'))throw Error('white presentation '+n);
                  return [status==='composed_qualified'?'1':status==='prewritten'?'0':'-',text];
                });
                if(fields.length!==3) throw Error(game+' fields '+n);
                seen.push(fields);
              }
            }while(++page<count);
          }
          return seen;
        },entry);
        assert.deepEqual(errors,[]);
        assert.equal(rows.length,entry.actions);
        const bits=rows.map(row=>row.map(f=>f[0]).join('')).join('');
        out[game]={bits,textSha256:digest(JSON.stringify(rows))};
        console.log('VIEW_GAME '+tag+' '+game+' '+JSON.stringify(out[game]));
        await page.close();
      }
    }
    assert.deepEqual(new Set(Object.keys(out)),expected);
    const bits=Object.values(out).map(v=>v.bits).join('');
    assert.match(bits,/^[01]+$/);
    console.log('VIEW_TOTAL '+tag+' '+JSON.stringify(['1','0','-'].map(c=>bits.split(c).length-1)));
  }
  writeFileSync('/tmp/evidence/viewer.json',JSON.stringify(results));
} finally {
  await browser.close();
  await server.close();
}
