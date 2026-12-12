// SIC_LOT2_RECEIPTS=/path/to/unpacked/receipts node --test physical.test.mjs
// Reads one line at a time. No game is launched and no registry is modified.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';
import { exactFieldDigest } from '../../../../../src/sic/resolution-explanation-migration.ts';
import { resolutionSentence, resultClauses } from '../../../../../src/sic/resolution-language-en.ts';
import { gridRecord, physicalResult } from './physical-results.ts';

const root = process.env.SIC_LOT2_RECEIPTS;
const baseline = JSON.parse(readFileSync(new URL('../baseline.json',import.meta.url)));
const focus = {
  SNAR:[103,104,105,106,114,115,158,159],
  RE86:[411,412,419,420,430,448,449,450,451,452,458,459,460,461,462,463,464,465,466,494,495,496,533],
  AR25:[225,226],
};
const fingerprint = frame => createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0,16);
const records = new Map();
const get = (game,n) => records.get(game+n);
const result = ({receipt,choice,boards}) => physicalResult(receipt,choice,false,boards);
const phrase = e => resolutionSentence(result(e),e.palette,e.choice);
const read = file => JSON.parse(readFileSync(file));

// The v382 receipt predates structured grid measurements. Repeat the public-frame
// checks in ../../common-candidates/snar/observed.mjs for this newer baseline only.
function snapshot(g,frame) {
  const actors=[],obstacles=[],closedDoors=[];
  for(let i=0;i<g.size;i++){
    const x=g.box[0]+(i%g.columns)*g.pitch, y=g.box[1]+Math.floor(i/g.columns)*g.pitch;
    if(frame[y][x]===g.enemy) obstacles.push(i);
    else if(i!==g.goal && g.actorPixels.every(([dx,dy])=>frame[y+dy][x+dx]===g.actor)) actors.push(i);
    const ink=g.mechanisms.doors[i];
    if(ink!==undefined && frame.slice(y+1,y+g.pitch-1).some(r=>r[x]!==ink||r[x+g.pitch-1]!==ink))closedDoors.push(i);
  }
  assert.equal(actors.length,1);
  return {position:actors[0],obstacles,closedDoors,charges:g.charges.filter(([x,y])=>frame[y][x]===g.enemy).length};
}
async function samples(code) {
  const base=join(root,code,'native.jsonl'), meta=read(base);
  const reference=baseline.rows.find(x=>x.game===code);
  assert.deepEqual([meta.startLevel,meta.actions,meta.trace,meta.sourceDirty],[1,reference.actions,reference.trace,false]);
  const fields=[],known=new Set(),levels=new Map();
  let sequence=0;
  for await(const line of createInterface({input:createReadStream(base+'.audit.jsonl.gz').pipe(createGunzip())})){
    const x=JSON.parse(line);
    if(x.kind!=='action')continue;
    const n=++sequence,{receipt,level,summary:s}=x;
    assert.deepEqual([x.code,x.sourceSha,x.sequence,receipt.sequence,x.command.id],[code,meta.sourceSha,n,n,receipt.command]);
    levels.set(n,level);
    if(s.decisionBoard)known.add(x.decisionRef);
    for(const e of s.evidence??[])if(e.observationRef && levels.get(e.beforeAction??e.action)===e.level)known.add(e.observationRef);
    const returnedRef=s.reasoning?.evidenceRef;
    if(returnedRef)known.add(returnedRef);
    if(!focus[code].includes(n) && !(code==='AR25'&&n===224))continue;
    const choice=x.decision.resolutionEvidence.choice,check=receipt.nativeCheck;
    const boards={before:x.publicBefore.frame,after:x.publicAfter.frame},palette=x.publicBefore.palette;
    assert.deepEqual(choice,s.choice);
    assert.equal(choice.capturedAt.observationRef,x.decisionRef);
    assert.equal(returnedRef,check.observationRef);
    assert.equal(choice.capturedAt.sequence,n-1);
    const previous=get(code,n-1);
    if(previous && previous.receipt.fromLevel===level)
      assert.deepEqual([previous.receipt.nativeCheck.observationRef,previous.boards.after],[x.decisionRef,boards.before]);
    if(code==='SNAR'){
      const g=x.availableDecision.proposal.local.grid, target=choice.facts.target;
      const measured=gridRecord(g,snapshot(g,boards.before),snapshot(g,boards.after),
        target[1]*g.columns+target[0],x.decisionRef,returnedRef);
      if(meta.sourceSha===baseline.replaySource) {
        assert.equal(check.observationFacts,undefined);
        check.observationFacts=measured;
      } else assert.deepEqual(check.observationFacts,measured);
    }
    const e={receipt,choice,boards,palette};
    records.set(code+n,e);
    if(!focus[code].includes(n))continue;
    const clause=result(e),composed=phrase(e),legacy=s.result;
    const old=[...new Set(resultClauses(s).map(c=>resolutionSentence(c,palette,choice)).filter(Boolean))];
    if(meta.sourceSha!==baseline.replaySource)assert.ok(old.includes(composed),code+' '+n+' absent from returned candidates');
    const token=exactFieldDigest({gameCode:code,choice,field:'result',legacy,clause,palette,knownEvidence:known,returnedRef});
    assert.ok(token && composed && legacy!==composed,code+' '+n+' missing binding');
    fields.push({sequence:n,level,criterion:choice.criterion,before:x.decisionRef,after:returnedRef,
      field:'result',legacy,old,composed,exactFieldDigest:token});
  }
  assert.equal(sequence,meta.actions);
  assert.deepEqual(fields.map(f=>f.sequence),focus[code]);
  return {code,source:meta.sourceSha,fields};
}
function reseal(e) {
  const c=e.receipt.nativeCheck;
  c.boardFingerprint=fingerprint(e.boards.after);
  c.observationRef=c.observationRef.replace(/:frame:.+$/,':frame:'+c.boardFingerprint);
  if(c.observationFacts)c.observationFacts.afterObservationRef=c.observationRef;
}

test('Public physical returns and their chronological evidence',{skip:root?false:'Set SIC_LOT2_RECEIPTS to the three extracted archives'},async t=>{
  const games=await Promise.all(Object.keys(focus).map(samples));
  await t.test('A failed entry, a pulse opening another passage and an ordinary wait have different outcomes',()=>{
    const row=n=>get('SNAR',n);
    assert.match(phrase(row(103)),/stayed at row 8, column 6.*obstacle occupied.*row 7, column 6.*unconfirmed/);
    assert.match(phrase(row(104)),/row 7, column 6 remained occupied.*row 8, column 7 opened after Space.*3 pulses to 2 pulses/);
    assert.match(phrase(row(105)),/row 8, column 6 to row 8, column 7/);
    assert.match(phrase(row(106)),/row 8, column 7 to row 8, column 8/);
    assert.match(phrase(row(114)),/left the crossing at row 7, column 12. No new passage opened/);
    assert.match(phrase(row(115)),/row 6, column 12 to row 7, column 12/);
    assert.match(phrase(row(158)),/row 5, column 12 to row 5, column 11/);
    assert.match(phrase(row(159)),/row 5, column 11 to row 4, column 11/);
    assert.equal(row(159).choice.continuation.observationRef,row(158).receipt.nativeCheck.observationRef);
    for(const [i,j] of [[104,114],[105,106]]){
      const x=structuredClone(row(i)), other=row(j);
      assert.equal(result({...x,receipt:other.receipt}),undefined);
      assert.equal(result({...x,boards:{...x.boards,after:other.boards.after}}),undefined);
      x.choice.facts.target=other.choice.facts.target;
      assert.equal(result(x),undefined);
    }
    for(const edit of [f=>f.current.charges++,f=>f.current.closedDoors=f.previous.closedDoors,
      f=>f.current.obstacles=[],f=>f.afterObservationRef=f.beforeObservationRef]){
      const e=structuredClone(row(104));
      edit(e.receipt.nativeCheck.observationFacts);
      assert.equal(result(e),undefined);
    }
  });
  await t.test('Color comes from the complete outline. Swapped public returns fail even after resealing',()=>{
    const row=n=>get('RE86',n);
    assert.match(phrase(row(411)),/orange outline changed from 16 pixels to 19 pixels.*10 pixels to 7 pixels.*43, 52/);
    assert.match(phrase(row(419)),/predicted cyan.*orange to green.*green at pixel \(32, 31\).*stopped/);
    assert.match(phrase(row(420)),/green to cyan.*cyan at pixel \(32, 31\)/);
    assert.match(phrase(row(430)),/magenta at pixel \(10, 21\)/);
    for(let i=458;i<=466;i++)assert.ok(phrase(row(i)).includes('to pixel (48, '+(21+3*(i-458))+').'));
    for(const [i,j] of [[411,430],[430,411],[419,420],[420,419],[458,459]]){
      const x=structuredClone(row(i));
      x.boards.after=row(j).boards.after;
      assert.equal(result(x),undefined);
      reseal(x);
      assert.equal(result(x),undefined);
    }
    const e=structuredClone(row(419));
    e.boards.after[30][34]++;
    reseal(e);
    assert.equal(result(e),undefined);
  });
  await t.test('Selection distinguishes requested and observed piece. A subsequent move checks the true marker',()=>{
    const row=n=>get('AR25',n);
    assert.equal(result(row(224)),undefined);
    assert.match(phrase(row(225)),/selected the piece at pixel \(41, 41\).*targeted piece at pixel \(23, 23\)/);
    assert.match(phrase(row(226)),/from pixel \(41, 41\) to pixel \(38, 41\).*0 of 60 marked cells/);
    assert.equal(row(226).choice.facts.display.returned.observationRef,row(225).receipt.nativeCheck.observationRef);
    for(const [n,x,y] of [[225,40,40],[226,37,40]]){
      const e=structuredClone(row(n));
      e.boards.after[y][x]++;
      reseal(e);
      assert.equal(result(e),undefined);
    }
    const x=structuredClone(row(225));
    x.choice.facts.display.requested.point=[40,40];
    assert.equal(result(x),undefined);
  });
  await t.test('Every reviewed field rejects foreign, stale and terminal evidence',()=>{
    for(const {code,fields} of games)for(const {sequence} of fields){
      const e=get(code,sequence);
      assert.equal(physicalResult(e.receipt,e.choice,true,e.boards),undefined);
      for(const edit of [r=>r.sequence++,r=>r.toLevel++,r=>r.sessionId+='x',r=>r.nativeCheck.boardFingerprint='']){
        const f=structuredClone(e);
        edit(f.receipt);
        assert.equal(result(f),undefined);
      }
    }
  });
  if(process.env.SIC_LOT2_PHYSICAL_OUTPUT){
    assert.ok(games.every(g=>g.source===baseline.replaySource));
    writeFileSync(process.env.SIC_LOT2_PHYSICAL_OUTPUT,JSON.stringify({run:baseline.run,
      status:'Editorial proposals on existing receipts. Grid records reconstructed for the baseline only. No admission or browser claim.',games},null,2)+'\n');
  }
});
