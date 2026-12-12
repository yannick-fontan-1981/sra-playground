// Run after C9 projection. The historical viewer still checks the original images and links.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright');
const [folder,out]=process.argv.slice(2);
mkdirSync(out,{recursive:true});
const bytes=gunzipSync(readFileSync(join(folder,'field-review-viewer/SS07.json.gz')));
const {levels,palette,sourceSha}=JSON.parse(bytes);
const report={sourceSha,images:0,cases:[],errors:[]};
const server=await createServer({configFile:false,publicDir:false,cacheDir:'node_modules/.vite-passages',server:{host:'127.0.0.1',port:5185,watch:null,hmr:false},logLevel:'warn',
  plugins:[{name:'passage-receipts',configureServer(s){
    s.middlewares.use((req,res,next)=>{
      if(req.url==='/payload.json'){res.setHeader('Content-Type','application/json');res.end(bytes);return;}
      if(req.url==='/retained.html'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SIC review</title></head><body><section class="sic-panel"></section></body></html>');return;}
      next();
    });
  }}]});
let browser;
try{
  await server.listen();
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
  const page=await browser.newPage({viewport:{width:1360,height:960}});
  page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto(new URL('retained.html',server.resolvedUrls.local[0]).href);
  await page.evaluate(async()=>{
    const {levels,palette,game}=await (await fetch('/payload.json')).json();
    await Promise.all([import('/src/styles.css'),import('/src/sra-agent.css')]);
    const {renderResolutionSummary}=await import('/src/sic/panel.ts');
    const panel=document.querySelector('.sic-panel');
    panel.innerHTML='<div id="sic-summary-pane" data-summary-view="full"><div data-sic-summary-content></div></div>';
    renderResolutionSummary(panel,levels,palette,game);
  });
  for(const [action,sites] of [[347,[[8,5],[14,9],[11,15]]],[367,[[12,15]]],[368,[]]]){
    const step=levels.flatMap(l=>l.timeline).find(s=>s.action===action), crops=step.passageProof??[];
    assert.deepEqual(crops.map(c=>c.cell),sites);
    await page.evaluate(n=>{
      const select=document.querySelector('select.sic-resolution-level');
      select.value='7';select.dispatchEvent(new Event('change',{bubbles:true}));
      document.querySelector('.sic-resolution-jump input').value=String(n);
      document.querySelector('.sic-resolution-jump button').click();
    },action);
    const row=page.locator('[data-sic-resolution-action="'+action+'"]');
    assert.ok(await row.evaluate(el=>el===document.activeElement));
    const detail=row.locator('details[data-sic-passages]');
    assert.equal(await detail.count(),Number(sites.length>0));
    const links=await row.locator('.sic-resolution-evidence-link').count();
    const result=row.locator('[data-sic-explanation-field="result"]').first();
    assert.equal(await result.getAttribute('data-sic-explanation'),'composed_qualified');
    const labels=sites.map(([x,y])=>'Passage at row '+(y+1)+', column '+(x+1));
    if(labels.length){
      assert.ok(await detail.evaluate(d=>d.open));
      assert.deepEqual(await detail.locator('.sic-board-focus-legend li').allTextContents(),labels);
      const frames=await detail.locator('canvas').evaluateAll(nodes=>nodes.map(c=>{
        const {width,height}=c.getBoundingClientRect();
        const focus=c.parentElement.querySelector('.sic-board-focus').getBoundingClientRect();
        return {width,height,visible:c.checkVisibility(),focus:[focus.width,focus.height],
          rgba:Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)};
      }));
      assert.equal(frames.length,sites.length*2);
      for(const [i,pixels] of crops.flatMap(c=>[c.before,c.after]).entries()){
        const image=frames[i];
        assert.ok(image.visible&&image.width>=84&&image.height>=84&&Math.min(...image.focus)>=20);
        assert.deepEqual(image.rgba,pixels.flatMap(line=>line.flatMap(k=>{
          const color=palette[k]??'#000000';
          return [1,3,5].map(j=>parseInt(color.slice(j,j+2),16)).concat(255);
        })));
        report.images++;
      }
      for(const open of [false,true]){
        await detail.locator('summary').click();
        assert.equal(await detail.evaluate(d=>d.open),open);
      }
    }
    await row.screenshot({path:join(out,'passages-'+action+'.png')});
    report.cases.push({action,labels,links,images:2*sites.length});
  }
  assert.deepEqual(report.errors,[]);
  report.verified=true;
  console.log('PASSAGES',JSON.stringify(report));
}finally{
  writeFileSync(join(out,'passages.json'),JSON.stringify(report,null,2)+'\n');
  await browser?.close();
  await server.close();
}
