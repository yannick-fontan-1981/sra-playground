import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,createReadStream} from 'node:fs';
import {createGunzip,gunzipSync} from 'node:zlib';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {checkBalanceReading} from '../../../../../src/sic/check-balance-reading.ts';
import {renderSentence} from '../../../../../src/sic/reasoning-english.ts';

const [corpus,receipts,output]=process.argv.slice(2);
const hash=v=>createHash('sha256').update(v).digest('hex');
const bytes=readFileSync(corpus);
assert.equal(hash(bytes),'924d378a6bad66c06ddc407e73572605c764670e07ff4a42c8050c78101ccf13');
const previous=JSON.parse(gunzipSync(bytes)).comparisons;
const windows={CWSE:[50,51,52,53,112,113,114,115],BP35:[5,6,28,47],SS07:[347,367,368]};
const replacements=[51,52,113,114],rows=[];
for(const [game,sequences] of Object.entries(windows)){
  const stream=createReadStream(join(receipts,game,'native.jsonl.audit.jsonl.gz')).pipe(createGunzip());
  for await(const line of createInterface({input:stream})){
    const row=JSON.parse(line);
    if(row.kind!=='action'||!sequences.includes(row.sequence))continue;
    assert.equal(row.sourceSha,game==='SS07'
      ? 'bfd8373355acf35ddb00ad0db7a2c67112d58462'
      : 'bdb3c184bbfdb9cd1a26e931571075f5c1c4da31');
    const old=previous.find(x=>x.game===game&&x.sequence===row.sequence);
    assert.ok(old);
    const choice=row.summary.choice,palette=row.publicBefore.palette;
    const candidate=checkBalanceReading(choice,palette,'expectation');
    assert.equal(checkBalanceReading(choice,palette,'reason'),undefined);
    const replace=game==='CWSE'&&replacements.includes(row.sequence);
    assert.equal(!!candidate,replace);
    if(replace){
      assert.equal(old.fields.expectation.display.text,renderSentence(choice.expected,palette));
      assert.equal(old.fields.expectation.candidate,null);
    }
    rows.push({game,sequence:row.sequence,level:row.level,sourceSha:row.sourceSha,
      capturedAt:choice.capturedAt,fields:Object.fromEntries(Object.entries(old.fields).map(([name,f])=>{
        const newText=name==='expectation'&&replace?candidate:f.display.text;
        return [name,{legacy:f.legacy,previous:f.display.text,previousSignature:f.display.variant??null,
          proposal:newText,decision:name==='expectation'&&replace?'replace_after_reading':'preserve',
          previousHash:hash(f.display.text),proposalHash:hash(newText),
          previousWords:f.display.text.trim().split(/\s+/).length,newWords:newText.trim().split(/\s+/).length}];
      }))});
    if(row.sequence===Math.max(...sequences))break;
  }
}
assert.equal(rows.length,Object.values(windows).flat().length);
const changed=rows.filter(r=>r.fields.expectation.decision==='replace_after_reading');
const result={corpusHash:hash(bytes),source:'f37a475fe74f4f3c4b5cb87b691b48bc0b8d566c',
  nativeReceipts:{CWSE:16460240699,BP35:16460795533,SS07:16461656309},
  counts:{reviewedActions:rows.length,checkReplacements:changed.length,
    previousWords:changed.reduce((n,r)=>n+r.fields.expectation.previousWords,0),
    newWords:changed.reduce((n,r)=>n+r.fields.expectation.newWords,0)},rows};
writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result.counts));
