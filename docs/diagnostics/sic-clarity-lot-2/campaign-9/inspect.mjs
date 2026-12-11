import {readFileSync,writeFileSync,createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {createGunzip,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {resultClauses,resolutionSentence} from '../../../../src/sic/resolution-language-en.ts';
const [dir,out]=process.argv.slice(2);
const reviews=readFileSync(join(dir,'reviews-c8.json.gz'));
assert.equal(createHash('sha256').update(reviews).digest('hex'),'c67494ecd53412f1972e2cc83166091a6a25f8aa72db9d26b30484cf450db978');
const previous=JSON.parse(gunzipSync(reviews)).comparisons;
const cases=JSON.parse(readFileSync(join(dir,'field-review-viewer.json'))).cases;
const range=(first,last)=>Array.from({length:last-first+1},(_,i)=>i+first);
const scope={RE86:[...range(1,40),...range(74,78),...range(135,139),...range(263,265),...range(269,274),356],
 CWSE:range(112,115),BP35:range(4,7),SK48:[51,52,53,92,93,94,95,220],SS07:[347,367,368]};
for(const [game,window] of Object.entries(scope)){
 const stream=createReadStream(join(dir,game,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip());
 const results=[];
 for await(const line of createInterface({input:stream})){
  const row=JSON.parse(line), n=row.sequence;
  if(row.kind!=='action'||!window.includes(n))continue;
  const {summary:s,publicBefore:b,publicAfter:a,receipt:r}=row;
  const {choice:c}=s, f=c.facts;
  const shown=cases.find(x=>x.game===game&&x.sequence===n).expected;
  const prior=previous.find(x=>x.game===game&&x.sequence===n);
  if(prior)for(const [k,v] of Object.entries(prior.fields))assert.deepEqual(v.display,shown[k]);
  const deltas=b.frame.flatMap((l,j)=>l.flatMap((v,i)=>v===a.frame[j][i]?[]:[[i+1,j+1,v,a.frame[j][i]]]));
  const item={n,level:row.level,criterion:c.criterion,guard:r.nativeCheck,frames:a.frames?.length,changed:deltas.length,
    texts:[s.rationale,s.expected,s.result],display:Object.values(shown).map(v=>v.text),facts:f,
    older:resultClauses(s).map(x=>resolutionSentence(x,b.palette,c)),deltas,receipt:r};
  results.push(item);
  if(!['SS07'].includes(game)){
    const detail={...item,receipt:undefined,guard:[r.nativeCheck?.reason,r.nativeCheck?.matched],deltas:deltas.length<6?deltas:undefined,
      facts:game==='RE86'&&![8,15,74,135].includes(n)?[f.mode,f.display?.pieceInk,f.cursor,f.to,f.from,f.knownSelector]:[8,15,74,135,113,114,5,6,52,93,94].includes(n)?f:undefined};
    if(game==='RE86'&&n>=263)continue;
    console.log('WINDOW',game,JSON.stringify(detail));
  }
 }
 assert.deepEqual(results.map(r=>r.n),window);
 writeFileSync(join(out,game+'.json'),JSON.stringify(results));
}
