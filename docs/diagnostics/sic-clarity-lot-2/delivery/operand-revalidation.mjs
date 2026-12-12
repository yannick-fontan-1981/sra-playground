// Run from the repository root with the extracted C13 directory. No solver replay.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash,randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const load=name=>import(pathToFileURL(resolve('src/sic/'+name+'.ts')));
const [{exactFieldDigest,planReading,exactFieldPresentation},{resultClauses}]=await Promise.all(
  ['resolution-explanation-migration','resolution-language-en'].map(load));
const hash=x=>createHash('sha256').update(x).digest('hex');
const read=name=>JSON.parse(readFileSync(name));
const path=process.argv[2],bytes=readFileSync(path+'/field-review-viewer/CATR.json.gz');
const archive=JSON.parse(gunzipSync(bytes)), games=read(path+'/browser/viewer.json').cases;
const installed=read('src/sic/exact-field-reviews.json'),links=read('src/sic/operand-key-revalidations.json');
const ledger=[], sessions=['test-'+randomUUID(),'test-'+randomUUID()];
const old=archive.levels.flatMap(l=>l.timeline);
const capture=x=>({...x,knownEvidence:new Set(x.refs)});
const linked=new Set();
let negative=0;
for(const n of [109,110,111]){
  const s=old[n-1],q=s.choice, session=q.capturedAt.observationRef.split(':epoch:')[0];
  assert.equal(s.action,n);
  const original=games.find(x=>x.game===archive.game&&x.action===n).fields;
  for(const [field,clauses,legacy] of [['reason',[s.reasoning.why],s.rationale],
    ['expectation',[s.reasoning.expected],s.expected],['result',resultClauses(s),s.result]]){
    const token=installed[archive.game][field][n-1];
    const options=clauses.map(clause=>({gameCode:archive.game,field,choice:q,clause,legacy,palette:archive.palette,
      refs:[...q.evidence,s.reasoning.evidenceRef],returnedRef:s.reasoning.evidenceRef}));
    const signature=x=>field==='result'?exactFieldDigest(capture(x)):planReading(capture(x))?.signature;
    const display=x=>exactFieldPresentation(capture(x),installed);
    if(!token){
      assert.equal(original[field].status,'prewritten');
      assert.ok(!options.some(display));
      continue;
    }
    const input=options.find(x=>display(x)?.variant==='exact-'+token);
    assert.ok(input,n+'/'+field);
    const originalShown=display(input);
    assert.equal(originalShown.status,original[field].status);
    assert.equal(hash(originalShown.text),original[field].textSha256);
    for(const name of sessions){
      const rewritten=JSON.parse(JSON.stringify(input).replaceAll(session,name));
      assert.deepEqual(display(rewritten),originalShown);
      if(n===111)continue;
      assert.equal(signature(input),token);
      assert.notEqual(signature(rewritten),token);
      const projected=structuredClone(rewritten), o=projected.choice.facts.operand;
      const key=JSON.parse(o.key);
      assert.deepEqual(key[4],o.keptRefs.map(pair=>pair[0]));
      key[4]=key[4].map(ref=>ref.slice(name.length));
      o.key=JSON.stringify(key);
      assert.equal(signature(projected),links[token]);
      linked.add(token);
      const invalid=fn=>{
        const changed=structuredClone(rewritten);
        fn(changed);
        assert.equal(display(changed),undefined);
        negative++;
      };
      invalid(x=>x.choice.facts.operand.key=q.facts.operand.key);
      invalid(x=>x.choice.facts.operand.key=x.choice.facts.operand.key.replace(/:revision:\d+:/,':revision:1:'));
      invalid(x=>x.choice.facts.operand.keptRefs.reverse());
      invalid(x=>x.choice.facts.operand.steps[0].input='ACTION6:0,1');
      invalid(x=>x.refs.splice(x.refs.indexOf(x.choice.facts.operand.keptRefs[0][0]),1));
      invalid(x=>x.legacy+='!');
      invalid(x=>x.choice.facts.operand.key='bad key');
      invalid(x=>x.choice.facts.operand.target[0]++);
      if(field==='result')invalid(x=>delete x.returnedRef);
      const reduced=structuredClone(installed);
      reduced[archive.game][field][n-1]=null;
      assert.equal(exactFieldPresentation(capture(rewritten),reduced),undefined);
      negative++;
    }
    ledger.push({n,field,token,portable:links[token],textSha256:hash(originalShown.text),choiceSha256:hash(JSON.stringify(q))});
  }
}
assert.deepEqual([...linked].sort(),Object.keys(links).sort());
assert.deepEqual([ledger.length,linked.size,negative],[8,5,92]);
console.log(JSON.stringify({archive:hash(bytes),source:archive.sourceSha,matched:ledger.length,sessions:sessions.length,negative,ledger},null,2));
