// Set PLAYWRIGHT_MODULE to a playwright or playwright-core entry point if needed.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE):'playwright');
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge',headless:true});
const ctx=await browser.newContext({viewport:{width:1100,height:820},extraHTTPHeaders:
  process.env.SITE_QA_AUTH?{'OAI-Sites-Authorization':'Bearer '+process.env.SITE_QA_AUTH}:{}});
try {
  const page=await ctx.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const url=process.argv[2];await page.goto(url);
  await page.getByRole('heading',{name:'Planche d’essai'}).waitFor();
  if(process.env.QA_SCREENSHOT)await page.screenshot({path:process.env.QA_SCREENSHOT});
  const normal=await page.locator('.output .grid').getAttribute('aria-label');
  await page.getByRole('button',{name:'Permuter 1 et 2'}).click();
  assert.notEqual(normal,await page.locator('.output .grid').getAttribute('aria-label'));
  await page.getByRole('button',{name:'Permuter 1 et 2'}).click();
  assert.equal(normal,await page.locator('.output .grid').getAttribute('aria-label'));
  for (const game of [0,1]){
    await page.getByRole('button',{name:'Passer aux planches'}).click();
    for(const round of [1,2]) {
      await page.getByRole('heading',{name:'Planche '+round+' sur 2'}).waitFor();
      const answers=await page.locator('.field').first().evaluate((field,g)=>{
        const plates=[...field.querySelectorAll('.card .grid')];
        return [...field.querySelector('.output .grid').children].flatMap((cell,i)=>{
          if(!cell.hasAttribute('data-hole'))return [];
          const marks=plates.map(p=>p.children[i].textContent).filter(Boolean);
          return [['◆','●','≡'].indexOf(g ? marks[0] : marks.at(-1))];
        });
      },game);
      assert.equal(answers.length,4);
      assert.ok(await page.locator('#check').isDisabled());
      if(round===1 && game===0) {
        await page.locator('summary').click();
        await page.locator('[data-swap="1"]').click();
        await page.locator('summary').click();
        for(const [n,v] of answers.entries()) {
          await page.locator('[data-hole="'+n+'"]').click();
          await page.locator('[data-ink="'+((v+1)%3)+'"]').click();
        }
        await page.locator('#check').click();
        await page.getByRole('status').filter({hasText:'ne correspond pas'}).waitFor();
        await page.reload();
        assert.equal(await page.locator('.hole.filled').count(),4);
      }
      for(const [n,v] of answers.entries()) {
        await page.locator('[data-hole="'+n+'"]').click();
        await page.locator('[data-ink="'+v+'"]').click();
      }
      await page.locator('#check').click();
    }
    await page.getByRole('heading',{name:'Jeu '+(game?'B':'A')+' terminé'}).waitFor();
    await page.getByRole('heading',{name:'Deux planches validées.'}).waitFor();
    await page.locator('#note').fill('Observation de vérification.');
    if(!game)await page.locator('#next').click();
  }
  await page.reload();
  assert.equal(await page.locator('#note').inputValue(),'Observation de vérification.');
  await page.locator('#reset').click();await page.locator('#cancel').click();
  await page.getByRole('heading',{name:'Jeu B terminé'}).waitFor();
  await page.locator('#reset').click();await page.locator('#erase').click();
  await page.getByRole('heading',{name:'Planche d’essai'}).waitFor();
  await page.setViewportSize({width:375,height:812});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.getByRole('button',{name:'Passer aux planches'}).click();
  await page.getByRole('button',{name:'Azur',exact:true}).click();
  assert.equal(await page.locator('.hole.filled').count(),1);
  assert.deepEqual(errors,[]);
  console.log('Mode manuel, départ Jeu A. Jeu A terminé, 2/2. Jeu B terminé, 2/2. Erreur, reprise et affichage mobile vérifiés.');
} finally {await browser.close();}
