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
const [folder, out] = process.argv.slice(2).map(x=>resolve(x));
const read = name=>readFileSync(join(folder,name));
const {sources,cases}=JSON.parse(read('field-review-viewer.json'));
const {fullyOrange}=JSON.parse(readFileSync(new URL('../campaign-11/checks/proofs.json',import.meta.url))).display;
const thirteenthCaptures=new Set(JSON.parse(readFileSync(new URL('../campaign-13/verdicts.json',import.meta.url))).map(r=>r.game+'-'+r.sequence));
assert.equal(thirteenthCaptures.size,55);
const twelfthCaptures=new Set(Object.entries(fullyOrange).flatMap(([g,ns])=>ns.map(n=>g+'-'+n)));
assert.equal(twelfthCaptures.size,28);
const sha=v=>createHash('sha256').update(v).digest('hex');
const result={schema:'sic.lot2-browser.v4',sources,git:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  registry:sha(readFileSync('src/sic/exact-field-reviews.json')),cases:[],colors:{},fields:0,images:0,links:0,destinations:0,jumps:0,captures:0,errors:[]};
assert.equal(result.registry,sha(read('field-reviews.json')));
mkdirSync(out,{recursive:true});
let payloadBytes;
const retained={name:'lot2-receipts',configureServer(server){
  server.middlewares.use((req,res,next)=>{
    if(req.url==='/payload.json'){res.setHeader('Content-Type','application/json');res.end(payloadBytes);return;}
    if(req.url==='/retained.html'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SIC review</title></head><body><section class="sic-panel"></section></body></html>');return;}
    next();
  });
}};
const server=await createServer({publicDir:false,plugins:[retained],server:{hmr:false,watch:null,host:'127.0.0.1',port:5179,strictPort:true},logLevel:'warn'});
let browser;
const save=()=>writeFileSync(join(out,'viewer.json'),JSON.stringify(result,null,2)+'\n');
try {
  await server.listen();
  browser=await chromium.launch({headless:true});
  const open=async(page,level,n)=>{
    result.jumps++;
    await page.evaluate(({level,n})=>{
      const select=document.querySelector('select.sic-resolution-level');
      if(select.value!==String(level)){
        select.value=String(level);
        select.dispatchEvent(new Event('change',{bubbles:true}));
      }
      document.querySelector('.sic-resolution-jump input').value=String(n);
      document.querySelector('.sic-resolution-jump button').click();
    },{level,n});
    const row=page.locator('[data-sic-resolution-action="'+n+'"]');
    assert.equal(await row.count(),1);
    assert.equal(await row.evaluate(el=>document.activeElement===el),true);
    return row;
  };
  const ids=new Set(cases.map(x=>x.game+'-'+x.sequence));
  assert.equal(cases.length,ids.size);
  for(const key of ['R11L-42','R11L-43','R11L-44','UPST-28','CATR-44','CATR-45','CATR-49','CATR-111','SNAR-105','RE86-411'])
    assert.ok(ids.has(key),'missing target '+key);
  for(const game of new Set(cases.map(x=>x.game))) {
    const page=await browser.newPage({viewport:{width:1360,height:960}});
    page.on('pageerror',e=>result.errors.push({game,message:e.message}));
    payloadBytes=gunzipSync(read('field-review-viewer/'+game+'.json.gz'));
    const payload=JSON.parse(payloadBytes);
    assert.equal(payload.sourceSha,sources[game].source);
    assert.deepEqual(cases.filter(s=>s.game===game).map(s=>s.sequence),sources[game].targets);
    await page.goto('http://127.0.0.1:5179/retained.html');
    await page.evaluate(async()=>{
      const {levels,palette,game}=await (await fetch('/payload.json')).json();
      await Promise.all([import('/src/styles.css'),import('/src/sra-agent.css')]);
      const {renderResolutionSummary}=await import('/src/sic/panel.ts');
      const panel=document.querySelector('.sic-panel');
      panel.innerHTML='<div id="sic-summary-pane" data-summary-view="full"><div data-sic-summary-content></div></div>';
      renderResolutionSummary(panel,levels,palette,game);
    });
    const steps=payload.levels.flatMap(l=>l.timeline);
    assert.equal(steps.length,sources[game].targets.length);
    const levelsByAction=new Map(steps.map(step=>[step.action,step]));
    let priorLevel=0;
    for(const sample of cases.filter(x=>x.game===game)) {
      const {sequence:n,level,expected}=sample;
      const step=levelsByAction.get(n);
      const first=level!==priorLevel;
      priorLevel=level;
      const v={game,level,action:n,fields:{},images:0,links:[]};
      result.cases.push(v);
      try {
        // One jump materialises a complete page of real production rows.
        const visible=page.locator('[data-sic-resolution-action="'+n+'"]');
        const row=first || !await visible.count()?await open(page,level,n):visible;
        const display=await row.evaluate(row=>{
          const fields=[...row.querySelectorAll('[data-sic-explanation-field]')].slice(0,3).map(s=>({
            name:s.dataset.sicExplanationField, status:s.dataset.sicExplanation, text:s.textContent,
            color:getComputedStyle(s).color, variant:s.dataset.sicReviewVariant}));
          const images=[...row.querySelectorAll('canvas')].map(c=>({w:c.width,h:c.height,
            rgba:btoa(Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data,v=>String.fromCharCode(v)).join(''))}));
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
        const capture=thirteenthCaptures.has(game+'-'+n) || twelfthCaptures.has(game+'-'+n) || ['SS07-41','SS07-43','SS07-172','SS07-221','SS07-416','SS07-445','SS07-549','DNOI-2','DNOI-3','CATL-17','CATR-1','M0R0-14','COMB-4','UPST-18','RECR-86','MEMO-30','LOGI-18','SEQN-15','R11L-10','R11L-42','R11L-43','R11L-44','R11L-53','UPST-40','UPST-28','CATR-55','CATR-111','SNAR-105','SNAR-106','SNAR-158','RE86-411','RE86-419','M0R0-198','DNOI-42','SS07-367','SEQN-22','AR25-225','R11L-52','SS07-7','SS07-42','BP35-237','BP35-242','CWSE-40','DNOI-59','CATL-41','CONN-44','LOGI-30','MEMO-24','SEQN-3','COLM-68','COMB-9','SS07-320','SS07-446','CWSE-8','SS07-498','SEQN-4','SK48-19','CGWL-83','SELE-82','RECR-3','SNAR-126','COLM-38','M0R0-117','M0R0-166','CGWL-126','CGWL-127'].includes(game+'-'+n);
        if(capture){
          result.captures++;
          await row.evaluate(el=>el.querySelectorAll('details[data-sic-phase]').forEach(d=>{d.open=true}));
          await row.screenshot({path:join(out,game+'-'+n+'.png')});
        }
        const checked=new Set();
        for(const [i,label] of display.links.entries()) {
          if(checked.has(label))continue;
          checked.add(label);
          const specified=/action (\d+)/i.exec(label);
          const target=specified?Number(specified[1]):label==='See what SIC tried next'?
            payload.levels.find(l=>l.level===level).timeline.find(s=>s.action>step.latest)?.action:undefined;
          if(target===undefined)continue;
          const targetLevel=payload.levels.find(l=>l.timeline.some(s=>s.action===target))?.level;
          assert.ok(targetLevel,'missing link destination '+label);
          result.destinations++;
          if(!capture && (!first || v.links.length))continue;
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
            await open(page,level,n);
            continue;
          }
          const found=await page.evaluate(()=>[Number(document.activeElement.dataset.sicResolutionAction),
            Number(document.querySelector('select.sic-resolution-level').value)]);
          assert.deepEqual(found,[target,targetLevel],label);
          result.links++;v.links.push({label,target,targetLevel});
          await open(page,level,n);
        }
      } catch(e) {
        result.errors.push({game,n,error:String(e).slice(0,700)});
      }
    }
    await page.close();
    save();
    console.log('SICVIEW', game, result.fields, result.images, result.links, result.errors.length);
  }
  assert.ok(result.images>0 && result.links>0 && result.colors.prewritten>0 && result.colors.composed_qualified>0);
  if(result.errors.length)console.error(result.errors.slice(0,3));
  assert.equal(result.errors.length,0);
  assert.deepEqual([...new Set(result.cases.map(v=>v.game))].sort(),Object.keys(sources).sort());
  assert.equal(result.fields,3*cases.length);
  assert.equal(cases.length,3888);
  assert.ok(result.captures>=30 && result.jumps>=143);
  result.verified=true;
  console.log('SICBROWSER',JSON.stringify({registry:result.registry,cases:result.cases.length,
    colors:result.colors,images:result.images,links:result.links,fields:result.fields,jumps:result.jumps,captures:result.captures,destinations:result.destinations,
    games:Object.keys(sources).map(g=>{
      const cases=result.cases.filter(x=>x.game===g);
      return [g,cases.length,cases.flatMap(x=>Object.values(x.fields)).filter(f=>f.status==='composed_qualified').length,
        cases.reduce((a,x)=>a+x.images,0),cases.reduce((a,x)=>a+x.links.length,0)];
    })}));
} finally {
  save();
  await browser?.close();
  await server.close();
}
