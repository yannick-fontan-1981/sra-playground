// Optional local check. Supply playwright-core and Microsoft Edge.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1310,height:900}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(pathToFileURL(resolve(process.argv[2]||__dirname+'/carte.html')).href);
  assert.equal(await page.locator('nav button').count(),26);
  for(const [v,n] of [['S',11],['derived',15],['G',6],['A',5],['B',5],['C',7],['D',6],['E',3],['all',32]]){
    await page.selectOption('#fam',v);
    assert.equal(await page.locator('nav button').count(),n);
  }
  const totals=await page.evaluate(()=>{
   let count=0;
   for(const game of Object.keys(data.games)){
    chooseGame(game);
    if(!paper.querySelector('h2')||!document.querySelector('#context').textContent.includes(game))throw Error(game);
    count++;
   }
   reset();
   fam.value='all';
   for(const c of data.cards){
    focusId=c.id;draw();
    if(paper.querySelector('h2').textContent!==c.title||paper.querySelectorAll('a').length!==c.code.length)throw Error(c.id);
   }
   return [count,data.cards.length];
  });
  assert.deepEqual(totals,[111,32]);
  await page.fill('#q','P06');
  await page.locator('article button[data-go="P11"]').click();
  assert.match(await page.locator('article .label').innerText(),/P11/);
  await page.click('#reset');
  await page.selectOption('#jeu','ONDE');
  assert.match(await page.locator('#context').textContent(),/C13 C08 C25/);
  await page.click('#reset');
  if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
  await page.setViewportSize({width:390,height:844});
  await page.selectOption('#jeu','RECR');
  await page.locator('#context summary').first().click();
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log('OK',totals);
 }finally{await browser.close()}
})()
