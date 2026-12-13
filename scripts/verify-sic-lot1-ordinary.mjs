// Chromium opens the deployed application entry point. All retained readings
// are oracles on the Node side. They are never served to the application.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { measureChangedRegions } from '../src/logos-engine/v6-public-return-visuals.ts';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { applyReading } from '../src/sic-lot-1-projection.ts';

const [task, directory, assignment] = process.argv.slice(2);
const root = 'docs/diagnostics/sic-clarity-lot-1/';
const corpus = 'public/sic-lot-1-review/campaign-2/';
const read = path => JSON.parse(readFileSync(path));
const digest = data => createHash('sha256').update(data).digest('hex');
const channels = ['reason', 'expectation', 'result'];
const normalize = s => s.trim().replace(/\s+/g, ' ');
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (process.env.GITHUB_SHA) assert.equal(sha, process.env.GITHUB_SHA);
const request = read(root+'ordinary-request.json');
assert.ok(['pilot','all'].includes(request.mode));
const games = read(root+'campaign-10/counts.json').map(x => x.game).sort();
assert.equal(new Set(games).size, 21);
const scope = request.mode === 'pilot' ? ['DC22'] : games;

function pinned(game) {
  const f = read('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/'+game+'.json');
  const session = read(corpus+game+'-receipt.json');
  assert.equal(f.sourceSha, '4f9d2632957dfafcb9752a870435ca91d6ac4bc4');
  for (const key of ['code','levels','actions','target','trace','eventTrace','recoveries'])
    assert.deepEqual(session[key], f[key], game+' '+key);
  assert.equal(session.startLevel, 1);
  assert.equal(session.parallelWorkers, 1);
  assert.equal(session.levelStats.length, session.target);
  for (const [i, level] of session.levelStats.entries()) {
    for (const key of ['level','budget','prefixHash','actions']) assert.deepEqual(level[key], f.levelStats[i][key]);
    assert.ok(level.won && level.level === i + 1 && level.actions <= level.budget.actions
      && level.activeMs <= level.budget.activeTimeMs);
  }
  // Physical evidence only. Labels and explanatory text have separate reviews.
  assert.deepEqual(session.effects.map(x=>x.slice(0,4)), f.effects.map(x=>x.slice(0,4)), game+' effects');
  return session;
}
function allocation() {
  const jobs = Array.from({length:Math.min(scope.length,9)},(_,i)=>({group:i+1,games:[],historicalMs:0}));
  const rows = scope.map(pinned).sort((a,b)=>b.wallMs-a.wallMs);
  for (const row of rows) {
    const job = jobs.reduce((a,b)=>a.historicalMs <= b.historicalMs ? a : b);
    job.games.push(row.code);
    job.historicalMs += row.wallMs;
  }
  return jobs.map(job=>({...job,games:job.games.join(',')}));
}
function reference(game) {
  const bytes = gunzipSync(readFileSync(corpus+'viewer/'+game.toLowerCase()+'.json.gz'));
  const patch = gunzipSync(readFileSync(corpus+'tenth/'+game+'.json.gz'));
  assert.equal(digest(patch), read('src/sic-lot-1-tenth-seals.json')[game]);
  const view = applyReading(JSON.parse(bytes), JSON.parse(patch), digest(bytes), 'tenth');
  assert.equal(view.code,game);
  return view;
}
function rgba(rows, palette) {
  const hash = createHash('sha256');
  const colours = palette.map(hex=>Buffer.from(hex.slice(1)+'ff','hex'));
  for (const row of rows) for (const ink of row) hash.update(colours[ink]);
  return hash.digest('hex');
}

async function images(canvases) {
  return canvases.evaluateAll(nodes=>Promise.all(nodes.map(async canvas=>{
    const bytes=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
  })));
}
async function openDetails(detail) {
  assert.equal(await detail.count(),1);
  if (!await detail.evaluate(d=>d.open)) await detail.locator(':scope > summary').first().click();
  await detail.locator('canvas').first().waitFor({state:'visible'});
}
async function proof(page, data, report) {
  const id = n => page.locator('[data-sic-resolution-action="'+n+'"]');
  const jump = page.locator('#sic-summary-pane .sic-resolution-jump');
  await jump.locator('input').fill('197');
  await jump.locator('button').click();
  for (const n of [196,195]) {
    const link = id(n+1).getByRole('button',{name:'Action '+n,exact:true}).first();
    const title = await link.getAttribute('title');
    await link.click();
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.sicResolutionAction),String(n));
    const row=id(n), action=data.actions[n-1];
    const source = data.levels[4].timeline.find(step=>step.action===n);
    const before = row.locator('[data-sic-phase="5:'+n+':decision-board"]');
    const detail = row.locator('[data-sic-phase="5:'+n+':observation"],[data-sic-phase="5:'+n+'"]').filter({has:page.locator('canvas')}).first();
    await openDetails(before);
    await openDetails(detail);
    assert.equal((await images(before.locator('canvas')))[0], rgba(action.before,data.palette));
    // Beyond the 96-return detail window, the ordinary history retains the
    // first changed patch instead of the button sprite used by the review.
    // Validate the exact native patch as well as the two full comparison boards.
    let crop=source.proof;
    if (source.proof.label==='Clicked area' && data.actions.length-n>=96) {
      const native=JSON.parse(gunzipSync(readFileSync(corpus+data.code+'-source-proof.json.gz'))).examples[n-1];
      assert.equal(native.sequence,n);
      assert.deepEqual(native.publicBefore.frame,action.before);
      assert.deepEqual(native.publicAfter.frame,action.after);
      crop=native.receipt.changes.samples[0];
      assert.notDeepEqual(crop.before,crop.after);
    }
    const expected = [crop.before,crop.after].map(rows=>rgba(rows,data.palette));
    const observed = await images(detail.locator('canvas'));
    assert.deepEqual(observed.slice(0,2),expected,'visible proof '+n);
    const next = id(n+1).locator('[data-sic-phase="5:'+(n+1)+':decision-board"]');
    assert.equal((await images(next.locator('canvas')))[0],rgba(action.after,data.palette));
    const text = await row.locator('[data-sic-explanation-field]').allTextContents();
    const states = await row.locator('[data-sic-explanation-field]').evaluateAll(nodes=>nodes.map(s=>s.dataset.sicExplanation));
    report.links.push({from:n+1,to:n,title,observed,text,states,before:rgba(action.before,data.palette),after:rgba(action.after,data.palette)});
  }
  // Follow the new forward link. It must expose both actual retained
  // boards, including the support outside the old 7×7 button crop.
  const pair = n => id(n).locator('[data-sic-phase="5:'+n+':comparison"]');
  await openDetails(pair(195));
  for (const n of [195,196]) {
    if (n===196) {
      await id(195).getByRole('button',{name:'See the movement test · action 196',exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.sicResolutionAction),'196');
      assert.equal(await pair(n).evaluate(d=>d.open),true);
      await pair(n).locator('canvas').first().waitFor({state:'visible'});
    }
    const link=report.links.find(x=>x.to===n);
    link.comparison=await images(pair(n).locator('canvas'));
    assert.deepEqual(link.comparison,[link.before,link.after]);
    await id(n).screenshot({path:join(directory,'DC22-'+n+'.png')});
  }
  console.log('PROOFS',JSON.stringify(report.links));
  assert.equal(report.links[1].after,report.links[0].before);
  report.links.push({from:195,to:196,opened:'5:196:comparison'});
}

// Check both complete public boards, then follow a real consecutive comparison.
async function inspectSpatialProof(page, data, report, level) {
  const selector = '[data-sic-resolution-action] details[data-sic-phase$=":comparison"]';
  const pairs = await page.locator(selector).evaluateAll(ds=>ds.map(d=>({
    sequence:Number(d.closest('[data-sic-resolution-action]').dataset.sicResolutionAction),
    linked:Array.from(d.parentElement.querySelectorAll('button')).some(b=>b.textContent.startsWith('Compare the next change'))
  })));
  const source = pairs.find(x=>x.linked);
  if (!source) return;
  const row = n=>page.locator('[data-sic-resolution-action="'+n+'"]');
  const frames = [];
  for (const n of [source.sequence,source.sequence+1]) {
    const detail = row(n).locator('[data-sic-phase="'+level+':'+n+':comparison"]');
    if (n===source.sequence) await openDetails(detail);
    else assert.ok(await detail.evaluate(d=>d.open));
    const op=data.actions[n-1], shown=await images(detail.locator('canvas'));
    assert.deepEqual(shown,[op.before,op.after].map(rows=>rgba(rows,data.palette)));
    frames.push(shown);
    if (n===source.sequence) {
      await row(n).screenshot({path:join(directory,report.game+'-L'+level+'-comparison.png')});
      await row(n).getByRole('button',{name:'Compare the next change · action '+(n+1),exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.sicResolutionAction),String(n+1));
    }
  }
  assert.equal(frames[0][1],frames[1][0]);
  report.links.push({level,from:source.sequence,to:source.sequence+1,frames});
}

// Compare every displayed board and crop against the sealed native viewer.
// A link can change both the level and the page within it. Use the public jump
// control to return to its source, including across a Full timeline page break.
async function inspectTimelineProof(page, data, report, level, probe) {
  const timeline = data.levels.find(entry=>entry.level===level).timeline;
  const row = n=>page.locator('[data-sic-resolution-action="'+n+'"]');
  const phase = (n,suffix)=>row(n).locator('[data-sic-phase="'+level+':'+n+suffix+'"]');
  const select = page.locator('.sic-resolution-level');
  const jump = page.locator('#sic-summary-pane .sic-resolution-jump');
  const locate = async n => {
    if (Number(await select.inputValue())!==level) await select.selectOption(String(level));
    if (!await row(n).count()) {
      await jump.locator('input').fill(String(n));
      await jump.locator('button').click();
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.sicResolutionAction),String(n));
    }
    assert.equal(await row(n).count(),1,'timeline A'+n);
  };
  const links=[];
  report.visual ??= [];
  for (const {action:n,proof,decisionBoard} of timeline) {
    await locate(n);
    links.push(...await row(n).locator('.sic-resolution-evidence-link').evaluateAll(nodes=>
      nodes.map(b=>({from:Number(b.closest('[data-sic-resolution-action]').dataset.sicResolutionAction),
        label:b.textContent,title:b.title}))));
    const op=data.actions[n-1];
    const decision=phase(n,':decision-board');
    const observation=await phase(n,':observation').count() ? phase(n,':observation') : phase(n,'');
    const before=await images(decision.locator('canvas'));
    const crop=await images(observation.locator('canvas'));
    // Retain both measured images on a mismatch for a complete diagnostic.
    // Any mismatch still fails qualification at the end of the passage.
    try {
      if (probe && !decisionBoard && !before.length) {
        // The original trace lacks captured choices on these two returns.
        assert.ok(n===83 || n===84,'unexplained missing board A'+n);
      } else assert.deepEqual(before,[rgba(op.before,data.palette)],'decision A'+n);
      if (probe && !proof) {
        // The new still-board receipt can explicitly show both equal boards.
        assert.equal(n,32);
        assert.deepEqual(op.before,op.after);
        assert.equal(measureChangedRegions(op.before,op.after).totalPixels,0);
        assert.deepEqual(crop,crop.length ? [op.before,op.after].map(x=>rgba(x,data.palette)) : [],'unchanged A'+n);
      } else if (probe && proof.label==='Piece moved by the previous control') {
        // A decision crop may be stationary. The ordinary browser shows the
        // first measured return patch, which is a different piece of evidence.
        assert.deepEqual(proof.before,proof.after);
        const sample=report.nativeChanges[n-1];
        const measured=measureChangedRegions(op.before,op.after).regions[0];
        assert.deepEqual(measured.box,sample.box);
        assert.equal(measured.pixels,sample.pixels);
        const [l,t,u,v]=sample.box;
        const cut=rows=>rows.slice(t,v+1).map(row=>row.slice(l,u+1));
        assert.deepEqual([cut(op.before),cut(op.after)],[sample.before,sample.after]);
        assert.deepEqual(crop,[sample.before,sample.after].map(x=>rgba(x,data.palette)),'changed region A'+n);
      } else assert.deepEqual(crop,[proof.before,proof.after].map(x=>rgba(x,data.palette)),'animation A'+n);
    } catch (error) {
      if (!probe) throw error;
      report.errors.push(String(error).slice(0,480));
    }
    const pair=phase(n,':comparison');
    const comparison=await images(pair.locator('canvas'));
    if (await pair.count()) {
      assert.deepEqual(comparison,[op.before,op.after].map(x=>rgba(x,data.palette)),'comparison A'+n);
    }
    report.visual.push({action:n,before:before[0]??null,crop,comparison});
    if(probe ? n===16 || n===47 : n===63) {
      await openDetails(decision);
      await openDetails(observation);
      if (await pair.count()) await openDetails(pair);
      await row(n).screenshot({path:join(directory,report.game+'-A'+n+'.png')});
    }
  }
  for (const {from,label,title} of links) {
    const next=label==='See what SIC tried next';
    const to=next ? from+1 : Number(/action (\d+)/i.exec(label)?.[1]);
    const target=data.actions[to-1];
    assert.ok(target,'target of '+label);
    const forward=/^(Compare the next change|See the movement test)/.test(label);
    if (forward || next) assert.equal(to,from+1);
    if (title) assert.ok(to<=from,'future evidence A'+from);
    if (probe && title) {
      const prior=label.startsWith('Board before action ');
      if (!prior) assert.ok(to<from,'return used before command A'+from);
      const fingerprint=symbolicDigest(prior ? target.before : target.after).slice(0,16);
      assert.ok(title.endsWith(':frame:'+fingerprint),'evidence pixels A'+from+' → A'+to);
    }
    await locate(from);
    const button=row(from).getByRole('button',{name:label,exact:true});
    assert.equal(await button.count(),1,label+' A'+from);
    // Exercise every listener. Use pointer activation for each level's first
    // witness and the timing example, avoiding repeated smooth scrolls otherwise.
    if (from===63 || !report.links.some(x=>data.actions[x.from-1].level===level)) await button.click();
    else await button.evaluate(b=>b.click());
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.sicResolutionAction),String(to),label);
    assert.equal(await page.locator('.sic-resolution-level').inputValue(),String(target.level));
    if (forward) {
      assert.ok(await phase(to,':comparison').evaluate(d=>d.open));
      assert.equal(report.visual[from-1].comparison[1],report.visual[to-1].before);
    }
    report.links.push({from,to,label,title});
  }
}

async function inspect(page, game, report) {
  const session=pinned(game), data=reference(game);
  const reviewedDigests=new Set([...read('src/sic/decision-reading-reviews.json'),...read('src/sic/spatial-reading-reviews.json')]);
  const temporal = game==='EVAS' ? read(root+'campaign-12/request.json') : null;
  const probe = game==='REGN' ? read(root+'campaign-13/request.json') : null;
  if (probe) {
    const source=readFileSync(corpus+game+'-source-proof.json.gz');
    const seal=JSON.parse(gunzipSync(readFileSync(corpus+'tenth/'+game+'.json.gz')));
    assert.equal(digest(source),seal.proofSha256);
    report.nativeChanges=JSON.parse(gunzipSync(source)).examples.map(x=>x.receipt.changes?.samples[0]);
  }
  const signatures = temporal?.signed ? read('src/sic/temporal-reading-reviews.json')
    : probe?.signed ? read('src/sic/probe-reading-reviews.json') : [];
  for (const digest of signatures) reviewedDigests.add(digest);
  assert.equal(data.sourceSha,session.sourceSha);
  report.start=Date.now();
  report.url='/?game='+game+'&runThrough='+session.target+'#playground';
  report.budgets=session.levelStats.map(x=>({level:x.level,actions:x.actions,activeMs:x.activeMs,budget:x.budget}));
  report.trace=session.trace;
  report.effectsSha256=digest(JSON.stringify(session.effects.map(x=>x.slice(0,4))));
  await page.goto('http://127.0.0.1:5198'+report.url);
  const q=selector=>page.locator(selector);
  await page.waitForFunction(target=>Number(document.querySelector('#agent-level-count')?.textContent)===target
    || ['error','stopped'].includes(document.querySelector('#agent-message')?.dataset.status)
    || document.querySelector('#game-availability')?.textContent==='Unavailable',session.target,{timeout:2_400_000,polling:500});
  report.replayEnd=Date.now();
  assert.equal(await q('#agent-planning').inputValue(),'sic');
  assert.equal(await q('#game-select').inputValue(),game);
  assert.equal(await q('#agent-tab').getAttribute('aria-selected'),'true');
  assert.equal(Number(await q('#agent-level-count').textContent()),session.target,await q('#agent-message').textContent());
  assert.equal(Number(await q('#agent-action-count').textContent()),session.actions);
  assert.equal(new URL(page.url()).searchParams.has('campaign'),false);
  report.verdict=await q('#win-title').textContent();
  assert.ok(await q('#win-overlay').isVisible(),game+' expected victory');
  await q('#sic-objectives-tab').click();
  await q('#sic-summary-tab').click();
  await page.waitForFunction(n=>document.querySelectorAll('.sic-resolution-level option').length===n
    && !!document.querySelector('[data-sic-summary-pending]')?.hidden,session.target,{timeout:120000});
  const selector=q('.sic-resolution-level');
  const options=await selector.locator('option').allTextContents();
  assert.deepEqual(options,session.levelStats.map(({level})=>'Level '+level+' · completed'));
  const coverage=await q('[data-sic-coverage-field]').evaluateAll(rows=>rows.map(row=>[row.dataset.sicCoverageField,
    ...Array.from(row.cells).slice(1).map(c=>Number(c.textContent))]));
  report.coverage=coverage;
  console.log("VISIBLE",game,JSON.stringify(coverage));
  const controls=q('#sic-summary-pane .sic-resolution-controls').first();
  await controls.locator('select').nth(1).selectOption('full');
  for (const {level,actions} of session.levelStats) {
    await selector.selectOption(String(level));
    const initial=report.rows.length;
    for (;;) {
      const rows=await q('[data-sic-resolution-action]').evaluateAll(items=>items.map(row=>({
        sequence:Number(row.dataset.sicResolutionAction),command:row.querySelector(':scope > strong').textContent,
        fields:Array.from(row.querySelectorAll('[data-sic-explanation-field]'),node=>({
          field:node.dataset.sicExplanationField,status:node.dataset.sicExplanation,
          variant:node.dataset.sicReviewVariant,text:node.textContent,color:getComputedStyle(node).color,
          visible:node.getClientRects().length>0,
          composed:node.dataset.sicComposition==='clause',orange:node.classList.contains('sic-prewritten-explanation'),
          recovery:node.closest('[data-sic-resolution-recovery]')?.dataset.sicResolutionRecovery??null,
        })),
      })));
      assert.ok(rows.length && rows[0].sequence===report.rows.length+1);
      report.rows.push(...rows.map(x=>({...x,level})));
      if (game==='SS04' && rows.some(x=>x.sequence===130)) {
        const reset=q('[data-sic-resolution-recovery="reset:130:1"]');
        const detail=reset.locator('details').filter({hasText:'Compare the recovery'});
        await openDetails(detail);
        const boards=await images(detail.locator('canvas'));
        const frames=boards.slice(-2);
        const ref=data.actions[129].recoveries[0];
        assert.deepEqual(frames,[ref.before,ref.after].map(x=>rgba(x,data.palette)));
        assert.equal(boards.length,3);
        assert.equal(boards[0],boards[2]);
        const start=data.levels.find(l=>l.level===level).timeline[0].action;
        assert.equal(boards[0],rgba(data.actions[start-1].before,data.palette));
        const back=reset.getByRole('button',{name:'See the expected arrangement before action '+start,exact:true});
        await reset.screenshot({path:join(directory,'SS04-reset.png')});
        await back.click();
        assert.equal(await page.evaluate(()=>document.activeElement.dataset.sicResolutionAction),String(start));
        report.reset={after:130,before:131,frames,target:boards[0],link:start};
      }
      const next=page.getByRole('button',{name:'Next actions',exact:true});
      if (!await next.count() || await next.isDisabled()) break;
      await next.click();
    }
    assert.equal(report.rows.length-initial,actions,game+' L'+level);
    if (temporal || probe) await inspectTimelineProof(page,data,report,level,probe);
    if (game==='DC22' && level===5) await proof(page,data,report);
    if (['ISOS','GIGO'].includes(game)) await inspectSpatialProof(page,data,report,level);
  }
  assert.equal(report.rows.length,session.actions);
  const counts=Object.fromEntries(channels.map(field=>[field,[0,0,0]]));
  const labels=['','Up','Down','Left','Right','Space','Click','Action 7'];
  for (const [i,row] of report.rows.entries()) {
    const op=data.actions[i];
    assert.deepEqual([row.sequence,row.level,row.command],[op.sequence,op.level,'Action '+op.sequence+' · '+labels[op.command.id]]);
    const expected=[op,...op.recoveries??[]];
    assert.equal(row.fields.length,expected.length*3);
    for (const [k,span] of row.fields.entries()) {
      const channel=channels[k%3],j=Math.floor(k/3), ref=expected[j].fields[channel];
      const at=game+' A'+row.sequence+' '+channel;
      assert.equal(span.recovery,j?[expected[j].operation,row.sequence,j].join(':'):null,at);
      assert.equal(span.field,channel,at);
      assert.ok(span.visible && span.text.trim(),at);
      assert.ok(['composed_qualified','prewritten'].includes(span.status),at);
      const white=span.status==='composed_qualified';
      assert.equal(span.composed,white,at);
      assert.equal(span.orange,!white,at);
      assert.equal(span.color==='rgb(232, 149, 56)',!white,at);
      if (temporal || probe) {
        if (white) assert.equal(span.color,'rgb(227, 225, 223)',at);
        else assert.match(span.text,/^Prewritten explanation · .+/,at);
      }
      counts[channel][white?0:1]++;
      if (white) {
        assert.equal(ref.verdict,'approved',at);
        if (normalize(span.text)!==normalize(ref.candidate)) {
          report.variants.push({at,variant:span.variant,text:span.text,review:ref.candidate});
          if (j && channel==='reason' && span.variant?.startsWith('recovery-')) {
            assert.equal(game,'SS04');
            assert.equal(row.sequence,130);
            assert.equal(span.variant,'recovery-'+read('src/sic/recovery-budget-reviews.json')[0]);
            assert.equal(span.text,'The game ended the trial after Right. SIC has 589 remaining actions. SIC resets level 4 to restore the initial arrangement because it cannot undo the last command.');
            assert.equal(ref.candidate,span.text.replace('589 remaining','45 remaining'));
            continue;
          }
          assert.match(span.variant??'',/^(reading|exact)-[0-9a-f]{64}$/,at);
          const [kind,digest]=span.variant.split('-');
          assert.ok(reviewedDigests.has(digest),at);
          if(kind==='exact') {
            const native=read(root+'ordinary-pairs.json').find(x=>x.source===kind && x.digest===digest);
            assert.deepEqual([native.game,native.action,native.field,native.text,native.review],
              [game,row.sequence,channel,span.text,ref.candidate],at);
          }
        }
      }
    }
  }
  assert.deepEqual(coverage,channels.map(k=>[k,...counts[k]]));
  const expectedCounts=read(root+'ordinary-admissions.json').find(x=>x.game===game);
  const target = temporal ?? probe ?? read(root+'campaign-11/qualified.json')[game];
  if (temporal || probe) {
    assert.equal(report.visual.length,session.actions);
    if (temporal) assert.ok(report.links.some(x=>x.from===63 && x.to===59));
    if (probe) {
      delete report.nativeChanges;
      const before=read(root+'campaign-13/REGN-before.json');
      assert.deepEqual(before.coverage.map(row=>row[2]),probe.before);
      assert.deepEqual(before.budgets,report.budgets);
      const records=read(join(directory,'probe-proposals.json'));
      for (const [i,row] of report.rows.entries()) for (const [j,shown] of row.fields.entries()) {
        const former=before.rows[i].fields[j];
        const proposal=records.find(x=>x.action===row.sequence && x.field===shown.field);
        if (!proposal || !signatures.includes(proposal.digest)) assert.deepEqual(JSON.parse(JSON.stringify(shown)),former);
        else {
          assert.equal(former.text,'Prewritten explanation · '+proposal.legacy);
          assert.equal(shown.variant,'reading-'+proposal.digest);
          assert.equal(shown.text,proposal.text);
          assert.notEqual(shown.text,proposal.legacy);
        }
      }
      assert.ok(report.links.some(x=>x.from===47 && x.to===7 && x.title));
      assert.ok(report.links.some(x=>x.from===16 && x.to===12 && x.title));
      assert.ok(report.links.some(x=>x.from>=60 && x.from<=78 && x.to>=20 && x.to<60));
      if (probe.signed) assert.ok(report.links.some(x=>x.label.startsWith('Compare the next change')));
    }
    const bound=report.rows.flatMap(x=>x.fields.filter(f=>signatures.includes(f.variant?.replace(/^reading-/,''))));
    assert.equal(bound.length,target.signed);
    assert.deepEqual(bound.map(f=>f.variant.slice(8)).sort(),[...signatures].sort());
    console.log(probe ? 'PROBE' : 'TEMPORAL',game,bound.length,report.links.length);
  } else if (target) {
    assert.ok(report.links.length>0,game+' comparison links');
    const spatial = new Set(read('src/sic/spatial-reading-reviews.json'));
    const bound=report.rows.flatMap(x=>x.fields.filter(f=>spatial.has(f.variant?.replace(/^reading-/,''))));
    console.log('SPATIAL',game,bound.length,report.links.length);
    assert.equal(bound.length,target.signed);
    for(const row of report.rows) {
      const fallback=row.fields.filter(f=>f.orange);
      for(const field of fallback) assert.match(field.text,/^Prewritten explanation · .+/);
      if(fallback.length) console.log('RETAINED',game,row.sequence,fallback.map(f=>f.field).join(','));
    }
  }
  for (const [j,field] of channels.entries()) {
    const sum=['prior','exact','reading','variant'].reduce((s,k)=>s+expectedCounts[k][j],0);
    assert.deepEqual(counts[field],target ? [session.actions-target.orange[j],target.orange[j],0] : [sum,expectedCounts.orange[j],0],game+' '+field);
  }
  if (game==='SS04') {
    assert.ok(report.reset);
    const recovery=report.rows[129].fields.filter(x=>x.recovery);
    assert.deepEqual(recovery.map(x=>x.status),Array(3).fill('composed_qualified'));
  }
  if (game==='DC22') {
    const [confirmed,uncertain]=report.links;
    for (const x of [confirmed,uncertain]) assert.deepEqual(x.states,Array(3).fill('composed_qualified'));
    assert.match(uncertain.text[2],/outline|shape|clos/i);
    assert.match(uncertain.text[2],/uncertain|unconfirmed|unknown|unclear|not yet|does not|cannot|can't|still|no proof|doesn't/i);
    assert.match(confirmed.text[2],/together|follow|both|shared|same|with|also|each/i);
    assert.match(confirmed.text[2],/grip|hold|held|attach|grasp/i);
    assert.match(confirmed.text[2],/leftward shift of 4 pixels|4 pixels left/i);
    assert.match(confirmed.text[2],/confirms the grip/i);
  }
  assert.deepEqual(report.errors,[]);
  const receipts=report.rows.filter(row=>row.fields.some(f=>f.status==='composed_qualified'));
  const example=receipts.find(row=>row.fields.every(f=>f.status==='composed_qualified'))??receipts[0];
  console.log('EXAMPLE',game,JSON.stringify(example));
  const stats={game,sha,start:report.start,replayEnd:report.replayEnd,end:Date.now(),
    chromium:report.chromium,verdict:report.verdict,levels:session.target,actions:session.actions,
    counts,variants:report.variants.length,links:report.links.length,reset:!!report.reset};
  writeFileSync(join(directory,game+'-stats.json'),JSON.stringify(stats,null,2));
  console.log('ORDINARY '+JSON.stringify(stats));
}

if (task==='plan') {
  console.log(JSON.stringify({include:allocation()}));
} else if (task==='browser') {
  mkdirSync(directory,{recursive:true});
  const { preview } = await import('vite');
  const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
  const server = await preview({preview:{host:'127.0.0.1',port:5198,strictPort:true}});
  const browser = await chromium.launch({headless:true});
  let failures=0;
  try {
    for (const game of assignment.split(',')) {
      assert.ok(scope.includes(game));
      const report={sha,game,chromium:browser.version(),rows:[],links:[],variants:[],errors:[]};
      const page=await browser.newPage({viewport:{width:1440,height:1100}});
      page.on('pageerror',error=>report.errors.push(error.message));
      page.on('request',r=>{
        if (/\/sic-lot-1-review\/|[?&]campaign=/.test(r.url())) report.errors.push('Unexpected review request '+r.url());
      });
      page.setDefaultTimeout(60000);
      try {
        await inspect(page,game,report);
      } catch(error) {
        failures++;
        report.failure=error.stack??String(error);
        report.status=await page.locator('#agent-message').textContent({timeout:1500}).catch(()=>null);
        console.error(game,report.status,report.failure.slice(0,850));
        await page.screenshot({path:join(directory,game+'-failure.png'),timeout:5000}).catch(()=>{});
      } finally {
        writeFileSync(join(directory,game+'-browser.json'),JSON.stringify(report));
        await page.close();
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }
  assert.equal(failures,0);
} else if (task==='audit') {
  const results = readdirSync(directory).filter(x=>x.endsWith('-stats.json')).sort().map(file=>read(join(directory,file)));
  assert.deepEqual(results.map(x=>x.game),scope);
  const total={levels:0,actions:0,reset:0,composed:0,orange:0,absent:0,variants:0};
  const events=[];
  let replayMs=0,peak=0,running=0;
  for (const row of results) {
    assert.equal(row.sha,sha);
    total.levels+=row.levels;
    total.actions+=row.actions;
    total.reset+=Number(row.reset);
    total.variants+=row.variants;
    for (const [c,p,a] of Object.values(row.counts)) {
      total.composed+=c; total.orange+=p; total.absent+=a;
    }
    replayMs+=row.replayEnd-row.start;
    events.push([row.start,1],[row.replayEnd,-1]);
  }
  for (const [,d] of events.sort(([a],[b])=>a-b)) peak=Math.max(peak,running+=d);
  assert.deepEqual([total.levels,total.actions,total.reset,total.composed+total.orange,total.absent],
    request.mode==='pilot'?[6,630,0,1890,0]:[136,3886,1,11661,0]);
  if(request.mode==='all') {
    const gain=read(root+'campaign-12/request.json').signed+read(root+'campaign-13/request.json').historicalGain;
    assert.deepEqual([total.composed,total.orange],[6868+gain,4793-gain]);
  }
  const output={sha,request,total,peak,replayMs,wallMs:Math.max(...results.map(x=>x.end))-Math.min(...results.map(x=>x.start)),results};
  writeFileSync(join(directory,'ordinary.json'),JSON.stringify(output,null,2));
  console.log('LOT1_TOTAL '+JSON.stringify({...output,results:undefined}));
  for (const x of results) console.log('LOT1_COUNTS '+JSON.stringify([x.game,...Object.values(x.counts)]));
} else throw Error('Use plan, browser or audit');
