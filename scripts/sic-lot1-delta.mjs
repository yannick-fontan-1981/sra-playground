// Compare two independently captured operations. No text is written into the solver.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual as equal } from 'node:util';
import assert from 'node:assert/strict';
import { operationKey } from './sic-lot1-proof-operations.mjs';

export const hash = v => createHash('sha256').update(typeof v === 'string' || Buffer.isBuffer(v) ? v : JSON.stringify(v)).digest('hex');
const read = path => JSON.parse(path.endsWith('.gz') ? gunzipSync(readFileSync(path)) : readFileSync(path));
const base = 'docs/diagnostics/sic-clarity-lot-1/';
const clauseKey = {reason:'reasonClause',expectation:'expectedClause',result:'resultClause'};
export function compareGame(game,dir) {
  const initial = read(base+'bilan-21.json').games.find(g=>g.game===game);
  const short=initial.sourceSha.slice(0,8);
  const oldPath = base+'native-'+short+'/'+game+'-source-proof.json.gz';
  const verdictPath = base+'reviews-'+short+'/'+game+'-editorial-'+short+'.json';
  assert.equal(hash(readFileSync(oldPath)),initial.proofSha256);
  assert.equal(hash(readFileSync(verdictPath)),initial.reviewSha256);
  const old=read(oldPath), fresh=read(join(dir,game+'-source-proof.json.gz'));
  const review=read(join(dir,game+'-comparisons.pending.json'));
  assert.ok(fresh.routeVerified && !fresh.sourceDirty && review.sourceSha===fresh.sourceSha);
  const ordered=p=>[...p.examples,...p.recoveryExamples??[]].sort((a,b)=>a.operationIndex-b.operationIndex);
  const prior=new Map(ordered(old).map(e=>[operationKey(e),e]));
  const before=read(verdictPath).examples;
  const ids=new Map(before.map(r=>[operationKey(r)+'/'+r.channel,r]));
  const offered=new Map(review.examples.map(r=>[operationKey(r)+'/'+r.channel,r]));
  assert.equal(ordered(fresh).length,initial.operations);
  assert.equal(ordered(fresh).length,prior.size);
  assert.equal(offered.size,initial.fields);
  assert.equal(ids.size,initial.fields);
  const rows=[];
  for (const e of ordered(fresh)) {
    const key=operationKey(e), p=prior.get(key);
    assert.ok(p && p.level===e.level && equal(e.command,p.command),game+' '+key);
    const images=equal(p.publicBefore.frame,e.publicBefore.frame)&&equal(p.publicAfter.frame,e.publicAfter.frame)
      &&equal(p.publicAfter.frames,e.publicAfter.frames);
    assert.ok(images,game+' '+key+' same public evidence');
    const choiceSame=['facts','criterion','capturedAt','continuation','evidence'].every(k=>equal(p.choice?.[k],e.choice?.[k]));
    for(const channel of Object.keys(clauseKey)) {
      const id=key+'/'+channel;
      const row=offered.get(id), previous=ids.get(id);
      assert.ok(row && previous);
      assert.equal(row.composedText,e.phrases[channel]);
      assert.equal(row.legacyText,e.legacy[channel]);
      const sameText=row.legacyText===previous.legacyText && row.composedText===previous.composedText;
      const sameClause=equal(e[clauseKey[channel]],p[clauseKey[channel]]);
      const proofSame=choiceSame && equal(row.evidence,previous.evidence) && sameClause &&
        (channel!=='result' || (equal(p.resultFacts,e.resultFacts) && equal(p.receipt?.nativeCheck,e.receipt?.nativeCheck)
        && equal(p.physicalEvidence,e.physicalEvidence)));
      const stamp=hash([fresh.sourceSha,row.id,row.legacyText,row.composedText,row.evidence,e[clauseKey[channel]],
        e.choice?.facts,e.choice?.capturedAt,channel==='result'?e.physicalEvidence:null]);
      rows.push({id,stamp,sameText,proofSame,previous,row,measured:channel==='result'&&!!e.physicalEvidence});
    }
  }
  return {rows,review,fresh,initial};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=process.argv[2], report=read(join(dir,'route-comparison.json'));
  assert.equal(report.verified,true);
  for(const route of report.games){
    const {rows,initial}=compareGame(route.game,dir);
    const index=rows.map(({id,stamp,sameText,proofSame,measured})=>({id,stamp,sameText,proofSame,measured}));
    const summary={game:route.game,sha:report.sourceSha,levels:route.levels.length,commands:route.actions,verified:route.verified,
      fields:rows.length,previous:initial.white,unchangedWhite:rows.filter(x=>x.previous.verdict==='approved'&&x.sameText&&x.proofSame).length,
      measured:rows.filter(x=>x.measured).length,changed:rows.filter(x=>!x.sameText).length,seal:hash(index)};
    console.log('SERIES '+JSON.stringify(summary));
    writeFileSync(join(dir,route.game+'-delta.json'),JSON.stringify({summary,index},null,2)+'\n');
    for(const x of rows) if(!x.sameText||(!x.proofSame && x.previous.verdict==='approved'))
      console.log('PAIR '+JSON.stringify([route.game,x.id,x.previous.verdict==='approved',x.sameText,x.proofSame,x.measured,
        x.row.legacyText,x.row.composedText]));
  }
}
