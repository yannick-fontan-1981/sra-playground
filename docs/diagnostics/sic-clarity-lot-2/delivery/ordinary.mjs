// Live ordinary SIC, independently of the historical review routes.
// Usage: node ordinary.mjs plan [10] | run OUT [all|CODE,CODE] [--site [--auth-stdin]] | collect OUT [all|CODE,CODE]
// Optional C13_DIR contains browser/viewer.json and field-review-viewer.json from artifact 16539490157.
import { synchronized, head as syncHead } from '../campaign-16/synced.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const [task, out, csv='all', ...flags] = process.argv.slice(2);
const site = flags.includes('--site');
const host = 'https://sra-playground.yannick-fontan.chatgpt.site';
const sha = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const json = file => JSON.parse(readFileSync(file));
const write = (name, data) => writeFileSync(join(out,name+'.json'),JSON.stringify(data,null,2)+'\n');
const file = path => existsSync(path) ? json(path) :
  JSON.parse(execFileSync('git',['show','HEAD:'+path],{maxBuffer:8*1024*1024}));
const contacts = [15,16].flatMap(n=>json(fileURLToPath(new URL('../campaign-'+n+'/verdicts.json',import.meta.url))));
const railLinks = json(fileURLToPath(new URL('../campaign-16/links.json',import.meta.url)));
const baseline = file('docs/diagnostics/sic-clarity-lot-2/campaign-2/baseline.json').rows;
const games = baseline.map(x => x.game).sort();
const scope = csv==='all' ? games : csv.split(',');
assert.equal(new Set(games).size,22);
assert.ok(scope.length && scope.every(g=>games.includes(g)) && new Set(scope).size===scope.length);
const channels = ['reason','expectation','result'];
const statuses = ['composed_qualified','prewritten','absent'];
const command = ['', 'Up','Down','Left','Right','Space','Click','Action 7'];
const historical = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';

// C13 archive SHA-256 4e790c51279b39d21496fdf700db785de55e9d3541b0e5701d41c9e6a5a24a02.
// The text and destinations come from browser/viewer.json. These are SHA-256 of
// RGBA bytes of decisionBoard.rows, proof.before and proof.after, in that order,
// from field-review-viewer/{game}.json.gz with its own recorded palette.
const evidence = {
  "BP35": {
    "sequence": 311,
    "level": 9,
    "texts": [
      "60cad0b5104bfda9a093f8c641968abb777873d068818a22004c9497d3648151",
      "56f22fc495bb37ea8aa37a1a6420efa43fee80581fe35ec90f34f699d06db228",
      "8899006acb16ee1da7b8f7d9e24a5ae71f12f77b5bab1b57eaac1f84ee2729e2"
    ],
    "links": [
      {
        "label": "Action 310",
        "target": 310,
        "targetLevel": 9
      },
      {
        "label": "Action 309",
        "target": 309,
        "targetLevel": 9
      },
      {
        "label": "Action 308",
        "target": 308,
        "targetLevel": 9
      },
      {
        "label": "Action 307",
        "target": 307,
        "targetLevel": 9
      },
      {
        "label": "Action 306",
        "target": 306,
        "targetLevel": 9
      },
      {
        "label": "Action 305",
        "target": 305,
        "targetLevel": 9
      },
      {
        "label": "Level 8, action 272",
        "target": 272,
        "targetLevel": 8
      },
      {
        "label": "Level 8, action 237",
        "target": 237,
        "targetLevel": 8
      }
    ],
    "frames": {
      "237": {
        "level": 8,
        "pixels": [
          "41d02b93543b13cae16e29847e9b9afd70c971d15b64bdd3789c9578cb34f1a4",
          "fd2169b81189ed10167c2569821691ebc15ec710702514a72eaf612edc93b4c2",
          "d79bd14079e7b510b8b423b027adf64d1564274b098ab897e432a5170470d632"
        ],
        "key": "f848be56e4718832"
      },
      "272": {
        "level": 8,
        "pixels": [
          "dd8064583b402fb8c7d0ba533c91ada9b1258dc021bc90a19bfe5c46db848ead",
          "9dbf6371e9c8f9c3c0dd38793b45d81ed9cd50e16d87fd7474b7c28a64b2fa2e",
          "164107202dafd87b5cc6937b40500c207f77bd720e2806c24de20d8b0f467f63"
        ],
        "key": "d9be7b3af38badc6"
      },
      "305": {
        "level": 9,
        "pixels": [
          "42b502b77513da3e26015098d232d2c072e6f32263fdd42e4b31f4c7442e3ad1",
          "fd2169b81189ed10167c2569821691ebc15ec710702514a72eaf612edc93b4c2",
          "d513e7911ac730380bbec50da83f3209eb5faf2b26d0c0a85bc556019522ebee"
        ],
        "key": "16a455637cc40d49"
      },
      "306": {
        "level": 9,
        "pixels": [
          "8eac352a5acf5c9a775af95c70656ba8a13b7e7546f539197ccdb65ae0a1e911",
          "432312fb9991121aa9efa74edb157e22755c973f7312ed0266bcd8b2cd4750f9",
          "0db88828993f674c8e70e39fd55253e1e6361d8bc81a813a80ae71bde1d19537"
        ],
        "key": "2b6448ff2ed72102"
      },
      "307": {
        "level": 9,
        "pixels": [
          "f81986a2af9bbd0c39509b79a218867375003b060608459e7f98a24ef72bba91",
          "fd2169b81189ed10167c2569821691ebc15ec710702514a72eaf612edc93b4c2",
          "d513e7911ac730380bbec50da83f3209eb5faf2b26d0c0a85bc556019522ebee"
        ],
        "key": "e7b9d20e26e60da4"
      },
      "308": {
        "level": 9,
        "pixels": [
          "2865c01ef0d934603ef8b063097f5cabbb6e3631e73f26a6aa8c7c279449cee7",
          "ad95131bc0b799c0b1af477fb14fcf26a6a9f76079e48bf090acb7e8367bfd0e",
          "169b3d529e8b6a5b36df6461e86736758da64481dd1cfb0880b0c1c9e13a0272"
        ],
        "key": "9fd5ed14a4ba91d3"
      },
      "309": {
        "level": 9,
        "pixels": [
          "6415aa4078f9108d9b2fe2f91051ac6bb21b7cd8d6a6c605ddd5889a5173548f",
          "fd2169b81189ed10167c2569821691ebc15ec710702514a72eaf612edc93b4c2",
          "d513e7911ac730380bbec50da83f3209eb5faf2b26d0c0a85bc556019522ebee"
        ],
        "key": "24861a44099ab3dd"
      },
      "310": {
        "level": 9,
        "pixels": [
          "8f1965385ea878f17c549e4922287626999df083f0604de2d5002df24e030fec",
          "ad95131bc0b799c0b1af477fb14fcf26a6a9f76079e48bf090acb7e8367bfd0e",
          "169b3d529e8b6a5b36df6461e86736758da64481dd1cfb0880b0c1c9e13a0272"
        ],
        "key": "535fce6ae634d8ab"
      },
      "311": {
        "level": 9,
        "pixels": [
          "ff6349239d91aa8f79118d6945dca1ace3f3be61251bddc3a2b37739915cf844",
          "9dbf6371e9c8f9c3c0dd38793b45d81ed9cd50e16d87fd7474b7c28a64b2fa2e",
          "cf0b28beec39655e0b95b81fa03bddc55d82604a8a764657c504d18f387cae1c"
        ],
        "key": null
      }
    }
  },
  "COLM": {
    "sequence": 56,
    "level": 4,
    "texts": [
      "acc1dd550865bbfb5dd0e52789e679f3097ee9318acf93df5d85204e55a897d4",
      "7b3bac3a2b3245c5c44076e0fae9c68228696f03f9531c9e12211c41d750401b",
      "b993357a837684b8b071bcc62dcd47ef189b1cce51fad6794af3517c897f34ed"
    ],
    "links": [
      {
        "label": "Action 55",
        "target": 55,
        "targetLevel": 4
      }
    ],
    "frames": {
      "55": {
        "level": 4,
        "pixels": [
          "65b3103339610908b0c8138988fc51e32b00920d273ccb7662abdc93d3f237d3",
          "94d099ff6a08f940165bd81019f5dc3c9c1449fb0097746bf1597f0ced8dacca",
          "94d099ff6a08f940165bd81019f5dc3c9c1449fb0097746bf1597f0ced8dacca"
        ],
        "key": "1619258219f2d7fb"
      },
      "56": {
        "level": 4,
        "pixels": [
          "7ab4358570f73e6863046f54672790dff08b51605b53e762755255e1a51a6e32",
          "94d099ff6a08f940165bd81019f5dc3c9c1449fb0097746bf1597f0ced8dacca",
          "94d099ff6a08f940165bd81019f5dc3c9c1449fb0097746bf1597f0ced8dacca"
        ],
        "key": null
      }
    }
  }
};

function reference(game) {
  const f=file('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+game+'.json');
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
  return f;
}

function plan(n=10) {
  assert.ok(Number.isInteger(n)&&n>0&&n<=22);
  const groups=Array.from({length:n},(_,i)=>({group:i+1,games:[],historicalMs:0}));
  for (const f of games.map(reference).sort((a,b)=>b.wallMs-a.wallMs)) {
    const group=groups.reduce((a,b)=>a.historicalMs<=b.historicalMs?a:b);
    group.games.push(f.code);
    group.historicalMs+=f.wallMs;
  }
  return groups.map(group=>({...group,games:group.games.join(',')}));
}

function previous() {
  if (!process.env.C13_DIR) return;
  const pinned = (path,expect) => {
    const bytes=readFileSync(join(process.env.C13_DIR,path));
    assert.equal(digest(bytes),expect,path);
    return JSON.parse(bytes);
  };
  const dom=pinned('browser/viewer.json','db1ff72f825aed9970348dc437309a369600650a72949b190a108d1bee74e380');
  const viewer=pinned('field-review-viewer.json','01709768b7a5e8748a4c1c6816a24ce30df58f3041c710438539a8570bc96d2b');
  const index=new Map(viewer.cases.map(c=>[c.game+'/'+c.sequence,c]));
  assert.equal(index.size,3888);
  assert.equal(dom.cases.length,index.size);
  for (const row of dom.cases) {
    const c=index.get(row.game+'/'+row.action);
    assert.equal(c.level,row.level);
    for (const name of channels) {
      const exp=c.expected[name];
      exp.displayed=(exp.status==='prewritten'?'Prewritten explanation · ':'')+exp.text;
      assert.equal(digest(exp.displayed),row.fields[name].textSha256);
      assert.equal(exp.status,row.fields[name].status);
    }
  }
  return index;
}

// Supplement the pinned C13 triplets with independent C14 board and navigation checks.
async function transportProof(page,report) {
  if(!['CGWL','SK48'].includes(report.game))return;
  const contact=report.game==='SK48';
  const pane=page.locator('#sic-summary-pane'), levels=pane.locator('select.sic-resolution-level');
  const row=n=>pane.locator('[data-sic-resolution-action="'+n+'"]');
  const jump=async n=>{
    await levels.selectOption(String(report.rows[n-1].level));
    await pane.locator('.sic-resolution-jump input').fill(String(n));
    await pane.locator('.sic-resolution-jump button').click();
    await row(n).waitFor({state:'visible'});
    assert.ok(await row(n).evaluate(el=>el===document.activeElement));
    return row(n);
  };
  report.transport=[];
  const targets=contact ? [...contacts.map(x=>x.sequence),124,157,158,261,322,340] : [21,25,26,29,55];
  for(const n of targets){
    const source=await jump(n);
    const panels=source.locator(':scope > details[data-sic-phase]').filter({has:page.locator('canvas')});
    for(const d of await panels.all()){
      if(!await d.evaluate(e=>e.open))await d.locator(':scope > summary').first().click();
    }
    const images=await panels.locator('canvas').evaluateAll(nodes=>Promise.all(nodes.map(async c=>{
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      return {width:c.width,height:c.height,visible:c.checkVisibility(),nonuniform:new Set(new Uint32Array(data.buffer)).size>1,
        digest:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('')};
    })));
    assert.ok(images.some(i=>i.visible&&i.nonuniform),'board '+n);
    const filename=report.game+'-A'+n+'.png';
    await source.screenshot({path:join(out,filename),timeout:30000});
    // Same-level, cross-level and initial-board citations use distinct captions.
    const links=contact ? await source.locator('button.sic-resolution-evidence-link[title]').evaluateAll(nodes=>
      nodes.map(el=>({label:el.textContent.trim(),ref:el.title.slice(el.title.lastIndexOf(':epoch:'))}))
        .filter(x=>x.ref.includes(':frame:')&&/^(?:Action |Level [0-9]+, action |Board before action )[0-9]+/i.test(x.label)))
      : await source.locator('button[title]').evaluateAll(nodes=>nodes.map(el=>({label:el.textContent.trim(),
      ref:el.title.slice(el.title.lastIndexOf(':epoch:'))})).filter(x=>/^Action [0-9]+$/.test(x.label)&&x.ref.includes(':frame:')));
    const receipt={action:n,images,filename,links};
    report.transport.push(receipt);
    if(contact){
      // Use the actual Go to action form and the rendered proof buttons. Each
      // click must focus the right action on the level of the cited observation.
      const expected=railLinks[n]??json(fileURLToPath(new URL('../campaign-15/links.json',import.meta.url)))[n];
      assert.deepEqual(links.map(l=>[l.label,l.ref]).sort(),expected.map(x=>x.slice(0,2)).sort(),n+' cited observations');
      for(const link of links){
        // A transition belongs to the last action of its source level even
        // when the resulting observation is the next level's opening frame.
        const [, ,target,level]=expected.find(([label,ref])=>label===link.label&&ref===link.ref);
        assert.equal(report.rows[target-1]?.level,level,link.label);
        const fromLevel=report.rows[n-1].level;
        let found=await pane.evaluate((host,{n,fromLevel,link})=>{
          const select=host.querySelector('select.sic-resolution-level');
          if(select.value!==String(fromLevel)){
            select.value=String(fromLevel);
            // The change event refreshes the action range before validation.
            select.dispatchEvent(new Event('change',{bubbles:true}));
          }
          const form=host.querySelector('.sic-resolution-jump');
          const input=form.querySelector('input');
          input.value=String(n);
          input.dispatchEvent(new Event('input',{bubbles:true}));
          form.requestSubmit();
          const source=host.querySelector('[data-sic-resolution-action="'+n+'"]');
          if(!source||source!==document.activeElement)return;
          const button=[...source.querySelectorAll('button.sic-resolution-evidence-link[title]')].find(el=>
            el.textContent.trim()===link.label&&el.title.endsWith(link.ref));
          if(!button||button.disabled||!button.checkVisibility())return;
          button.click();
          return [Number(document.activeElement?.dataset.sicResolutionAction),Number(select.value)];
        },{n,fromLevel,link});
        if(!found){
          const reopened=await jump(n);
          const button=reopened.getByRole('button',{name:link.label,exact:true}).first();
          assert.ok((await button.getAttribute('title'))?.endsWith(link.ref));
          await button.click();
          const dest=row(target);
          await dest.waitFor({state:'visible'});
          assert.ok(await dest.evaluate(el=>document.activeElement===el));
          found=[target,Number(await levels.inputValue())];
        }
        assert.deepEqual(found,[target,level],n+' → '+link.label);
        link.focus=true;
      }
      continue;
    }
    for(const link of links){
      const from=await jump(n), target=Number(link.label.split(' ')[1]);
      await from.getByRole('button',{name:link.label,exact:true}).first().click();
      await row(target).waitFor({state:'visible'});
      assert.ok(await row(target).evaluate(el=>el===document.activeElement));
      link.focus=true;
    }
  }
  if(contact){
    for(const n of [124,157,158,261,322,340])assert.ok(report.rows[n-1].fields[2].orange);
    const previous=report.transport.filter(p=>!railLinks[p.action]);
    assert.equal(previous.flatMap(p=>p.links).length,436);
    assert.equal(report.transport.flatMap(p=>p.links).length,436+356);
    assert.deepEqual(report.transport.find(p=>p.action===158).links.map(l=>l.label),
      ['Level 5, action 157','Level 1, action 4','Level 1, action 3','Level 1, action 2','Level 1, action 1','Board before action 1 · level 1']);
    assert.equal(previous.flatMap(p=>p.links).filter(l=>/^Action [0-9]+$/.test(l.label)).length,208);
    assert.equal(report.transport.flatMap(p=>p.links).filter(l=>/^Action [0-9]+$/.test(l.label)).length,208+214);
    for(const p of report.transport)assert.ok(p.images.length>=3&&p.images.every(i=>i.visible&&i.nonuniform)&&p.links.length&&p.links.every(l=>l.focus),'SK48 panels '+p.action);
  }else assert.ok(report.rows[25].fields[2].orange);
  console.log(report.game+'_PROOF',JSON.stringify(report.transport.map(r=>[r.action,r.images.length,r.links.length])));
}

async function triplet(page,report) {
  const game=report.game, item=evidence[game];
  if (!item) return;
  const pane=page.locator('#sic-summary-pane'), levels=pane.locator('select.sic-resolution-level');
  const row=n=>pane.locator('[data-sic-resolution-action="'+n+'"]');
  async function open() {
    await levels.selectOption(String(item.level));
    await pane.locator('.sic-resolution-jump input').fill(String(item.sequence));
    await pane.locator('.sic-resolution-jump button').click();
    const selected=row(item.sequence);
    await selected.waitFor({state:'visible'});
    assert.ok(await selected.evaluate(el=>document.activeElement===el));
    return selected;
  }
  async function proof(n) {
    const target=row(n), ref=item.frames[n];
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
    assert.equal(seen.level,ref.level);
    assert.deepEqual(canvases.filter(c=>c.visible).map(c=>c.rgba),ref.pixels,game+' A'+n+' board and return');
  }
  const source=await open();
  const fields=await source.locator('[data-sic-explanation-field]').evaluateAll(nodes=>nodes.map(el=>({
    field:el.dataset.sicExplanationField,text:el.textContent,status:el.dataset.sicExplanation,
    color:getComputedStyle(el).color,variant:el.dataset.sicReviewVariant
  })));
  report.target={sequence:item.sequence,level:item.level,fields};
  assert.deepEqual(fields.map(x=>x.field),channels);
  for (const [i,f] of fields.entries()) {
    assert.equal(f.status,'composed_qualified',game+' '+f.field);
    assert.equal(f.color,'rgb(227, 225, 223)');
    assert.equal(digest(f.text),item.texts[i],game+' '+f.field+' C13 text');
  }
  await proof(item.sequence);
  for (const link of item.links) {
    const original=await open();
    const button=original.getByRole('button',{name:link.label,exact:true});
    const title=await button.getAttribute('title');
    const observation=title?.slice(title.lastIndexOf(':epoch:'));
    const receipt={from:item.sequence,...link,observation};
    report.links.push(receipt);
    assert.ok(observation?.endsWith(':frame:'+item.frames[link.target].key),link.label+' reference');
    await button.click();
    const dest=row(link.target);
    await dest.waitFor({state:'visible'});
    receipt.focus=await dest.evaluate(node=>document.activeElement===node);
    assert.ok(receipt.focus,link.label);
    await proof(link.target);
    receipt.verified=true;
  }
}

// Active and scored milliseconds are from the F native run. The ordinary UI
// exposes commands, completions and display counts, not the native scoring clock.
async function inspect(page,base,report,prior) {
  const game=report.game, f=synchronized(reference(game),process.env.C16_BASE);
  if (f.previousTrace) {
    report.changedFromF=f.previousTrace;
    report.c13Compared=false;
    // There is no C13 action-by-action alignment for a different path.
    // Compare the full triplets to a second browser on the synchronized source.
    prior=undefined;
  }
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
        fields:Array.from(row.querySelectorAll('[data-sic-explanation-field]'),node=>({
          field:node.dataset.sicExplanationField,status:node.dataset.sicExplanation,
          caption:node.parentElement.querySelector('.sic-resolution-field')?.textContent,
          // Match JSON's representation of a missing optional variant.
          // Keep even an empty attribute distinct from an absent attribute.
          ...(node.hasAttribute('data-sic-review-variant') ? {variant:node.dataset.sicReviewVariant} : {}),
          text:node.textContent,color:getComputedStyle(node).color,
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
    const key=game+'/'+row.sequence, c=prior?.get(key);
    if (prior) assert.equal(c?.level,row.level,key);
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
      if (c) {
        const old=c.expected[span.field];
        if (old.status!==span.status || old.displayed!==span.text)
          report.delta.push({at,level:row.level,command:row.command,
            before:{status:old.status,text:old.displayed,variant:old.variant},
            after:{status:span.status,text:span.text,variant:span.variant}});
      }
    }
  }
  assert.deepEqual(report.counts,report.coverage,game+' per-field coverage');
  [report.composed,report.orange,report.absent]=statuses.map((_,i)=>channels.reduce((n,c)=>n+report.counts[c][i],0));
  report.lost=report.delta.filter(d=>d.before.status===statuses[0] && d.after.status!==statuses[0]).length;
  report.gained=report.delta.filter(d=>d.before.status!==statuses[0] && d.after.status===statuses[0]).length;
  if (prior) {
    // Only reviewed wording changes may differ from the C13 ordinary texts.
    const reviewed=json(fileURLToPath(new URL('./dnoi-review.json',import.meta.url)))
      .filter(x=>game==='DNOI' && x.previous!==x.text);
    const joint=json(fileURLToPath(new URL('../campaign-14/synchronization.json',import.meta.url)))
      .filter(v=>v.game===game);
    for(const x of joint){
      const span=report.rows[x.sequence-1].fields[channels.indexOf(x.field)];
      assert.equal(span.status,'composed_qualified');
      assert.equal(span.variant,'exact-'+x.signature);
      if(x.text) reviewed.push(x);
    }
    if (game==='CGWL') {
      const accepted=json(fileURLToPath(new URL('../campaign-14/verdicts.json',import.meta.url)));
      for(const x of accepted) {
        const span=report.rows[x.sequence-1].fields[channels.indexOf(x.field)];
        assert.equal(span.status,'composed_qualified');
        assert.equal(span.variant,'reading-'+x.digest);
        reviewed.push(x);
      }
    }
    if (game==='SK48') {
      for(const x of contacts){
        const f=report.rows[x.sequence-1].fields[2];
        assert.equal(f.status,'composed_qualified',game+' '+x.sequence);
        assert.equal(f.variant,'reading-'+x.digest);
        assert.equal(f.text,x.text,game+" A"+x.sequence+" signed Observed");
        reviewed.push(x);
      }
      reviewed.sort((a,b)=>a.sequence-b.sequence||channels.indexOf(a.field)-channels.indexOf(b.field));
    }
    assert.deepEqual(report.delta.map(x=>[x.at,x.level,x.before.text,x.after.text]),
      reviewed.map(x=>[game+'/'+x.sequence+'/'+x.field,x.level,x.previous,x.text]),game+' reviewed texts');
  }
  if (f.previousTrace && sha!==syncHead) {
    const base=json(join(process.env.C16_BASE,game+'-synced.json'));
    assert.ok(base.verified && base.sha===syncHead && base.reference.trace===f.trace);
    assert.deepEqual(report.rows,base.rows,game+' changed on the synchronized path');
    report.syncedCompared=true;
  }
  await triplet(page,report);
  await transportProof(page,report);
  assert.equal(report.absent,0,game+' missing fields');
  assert.equal(report.lost,0,game+' C13 fields no longer composed, see delta');
  assert.deepEqual(report.errors,[]);
}

async function credential() {
  if (!flags.includes('--auth-stdin')) return;
  assert.ok(site,'This header is only for the published origin');
  const input=process.stdin;
  const echo=setting=>execFileSync('stty',[setting],{stdio:[input,'ignore','ignore']});
  if (input.isTTY) echo('-echo');
  const lines=createInterface({input,terminal:false});
  try {
    if (input.isTTY) process.stderr.write('Ready for private header on stdin (hidden).\n');
    for await (const line of lines) {
      const value=line.trim();
      if (!value || /\s/.test(value)) throw Error('Expected one unprefixed bearer on stdin');
      return value;
    }
    throw Error('Missing private header on stdin');
  } finally {
    lines.close();
    input.pause();
    if (input.isTTY) echo('echo');
  }
}

async function run() {
  mkdirSync(out,{recursive:true});
  const token=await credential();
  const safe=value=>token?String(value).replaceAll(token,'[redacted]'):String(value);
  const prior=previous();
  const require=createRequire(resolve('package.json'));
  const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE||require.resolve('playwright')).href);
  let server,browser;
  try {
    let base=host;
    if (!site) {
      const {preview}=await import(pathToFileURL(require.resolve('vite')).href);
      server=await preview({configFile:false,logLevel:'error',build:{outDir:'dist'},
        preview:{host:'127.0.0.1',port:5198,strictPort:true}});
      base='http://127.0.0.1:5198';
    }
    browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
    for (const game of scope) {
      const context=await browser.newContext({viewport:{width:1440,height:1100},serviceWorkers:'block'});
      const r={game,sha,site,chromium:browser.version(),c13Compared:!!prior,errors:[],rows:[],delta:[],links:[],proofs:[],verified:false};
      // route.continue({headers}) also changes redirects. Never forward this
      // credential to a redirect. Intercept worker requests in the context.
      if (token) await context.route('**/*',async route=>{
        const req=route.request();
        if (new URL(req.url()).origin!==host) return route.continue();
        try {
          const response=await route.fetch({headers:{...req.headers(),'OAI-Sites-Authorization':'Bearer '+token},
            maxRedirects:0,timeout:120000});
          if (response.status()>=300 && response.status()<400) {
            r.errors.push('Unexpected redirect from the private origin');
            return await route.abort();
          }
          await route.fulfill({response});
        } catch {
          r.errors.push('Private origin request failed');
          await route.abort().catch(()=>{});
        }
      });
      const page=await context.newPage();
      page.setDefaultTimeout(60000);
      page.on('pageerror',e=>r.errors.push(safe(e.message)));
      page.on('request',req=>{
        if (/\/sic-lot-\d+-review\/|[?&]campaign=/.test(req.url())) r.errors.push('Unexpected review route');
      });
      try {
        await inspect(page,base,r,prior);
        r.verified=true;
      } catch(e) {
        process.exitCode=1;
        r.failure=safe(e.stack||e).slice(0,2500);
        r.state=await page.locator('#agent-message').textContent({timeout:1500}).catch(()=>null);
        if (page.url().startsWith(base+'/') && await page.locator('#agent-tab').count().catch(()=>0))
          await page.screenshot({path:join(out,game+'-failure.png'),timeout:5000}).catch(()=>{});
      } finally {
        r.end=Date.now();
        writeFileSync(join(out,game+'-ordinary.json'),safe(JSON.stringify(r,null,2))+'\n');
        console.log('LOT2',game,JSON.stringify({ok:r.verified,solved:r.solved,actions:r.actions,composed:r.composed,orange:r.orange,
          changes:r.delta.length,links:r.links.length,error:r.failure?.split('\n')[0],pageError:r.errors[0]}));
        await context.close();
      }
    }
  } finally {
    await browser?.close();
    await server?.close();
  }
}

function collect() {
  const reports=scope.map(game=>json(join(out,game+'-ordinary.json')));
  const rows=[], events=[];
  let totalMs=0;
  for (const [i,r] of reports.entries()) {
    assert.ok(r.verified && r.game===scope[i] && r.sha===sha && !r.errors.length,r.game+' status / checkout');
    assert.equal(r.site,reports[0].site);
    assert.deepEqual(r.entryScripts,reports[0].entryScripts);
    if (r.changedFromF) assert.ok(r.syncedCompared && r.reference.sourceSha===syncHead);
    else assert.equal(r.c13Compared,reports.find(v=>!v.changedFromF).c13Compared);
    assert.equal(r.links.filter(l=>l.verified).length,evidence[r.game]?.links.length??0);
    assert.equal(r.composed+r.orange,3*r.actions);
    events.push([r.start,1],[r.end,-1]);
    totalMs+=r.replayEnd-r.start;
    rows.push({game:r.game,levels:r.solved,actions:r.actions,actionCounts:r.actionCounts,composed:r.composed,orange:r.orange,
      absent:r.absent,counts:r.counts,changes:r.delta.length,lost:r.lost,gained:r.gained,links:r.links.length,proofs:r.proofs.length});
  }
  let peak=0,active=0;
  for (const [,d] of events.sort(([a],[b])=>a-b)) peak=Math.max(peak,active+=d);
  const totals=Object.fromEntries(['levels','actions','composed','orange','absent','changes','lost','gained','links','proofs']
    .map(k=>[k,rows.reduce((v,r)=>v+r[k],0)]));
  if (scope.length===22) {
    const expected=games.map(g=>synchronized(reference(g),process.env.C16_BASE));
    const actions=expected.reduce((sum,f)=>sum+f.actions,0);
    assert.deepEqual([totals.levels,totals.actions,totals.absent,totals.links,totals.proofs],[143,actions,0,9,11]);
    if (reports.every(r=>r.c13Compared)) assert.equal(totals.composed,10369+totals.gained-totals.lost);
    else if (process.env.C16_BASE) assert.equal(totals.composed,26+games.reduce((sum,g)=>{
      const file=g+(reports.find(r=>r.game===g).changedFromF?'-synced':'-ordinary')+'.json';
      return sum+json(join(process.env.C16_BASE,file)).composed;
    },0));
  }
  const timing={parallel:peak,replayMs:totalMs,elapsedMs:events.at(-1)[0]-events[0][0]};
  write('ordinary-summary',{sha,site:reports[0].site,entryScripts:reports[0].entryScripts,
    c13Compared:reports.every(r=>r.c13Compared),rows,totals,timing});
  console.log('LOT2 TOTAL',JSON.stringify({totals,timing}));
}

if (task==='plan') console.log(JSON.stringify(plan(Number(out??10))));
else if (task==='run') await run();
else if (task==='collect') collect();
else throw Error('Expected plan, run or collect');

