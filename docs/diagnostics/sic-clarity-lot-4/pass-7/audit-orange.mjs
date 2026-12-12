// Reconstruct the signed inputs of the P6 white fields now orange. The
// substitutions below compare digests only. No registry or runtime changes.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [old,newer]=process.argv.slice(2);
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const load=p=>JSON.parse(gunzipSync(readFileSync(p)));
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const summary=json('summary.json');
const registry=json('../../../../src/sic/exact-field-reviews.json');
const sources=[json('../pass-6/source.json'),json('source.json')];
const counts={};
function digest(row,field,choice=row.choice) {
  const session=choice.capturedAt.observationRef.split(':epoch:')[0];
  const data=['exact-field.v1',row.game,field,choice,row.clauses[field],row.composed[field],row.legacy[field],null];
  return createHash('sha256').update(JSON.stringify(data,(_,x)=>typeof x==='string'&&x.startsWith(session+':epoch:')?x.slice(session.length):x)).digest('hex');
}
function compare(game,summary){
  const rows=[old,newer].map((dir,i)=>{
    const packet=load(join(dir,game+'-review.json.gz'));
    assert.equal(packet.sourceSha,sources[i].sha);
    assert.equal(packet.sourceDirty,false);
    assert.equal(packet.game,game);
    return packet.rows;
  });
  const certificates=load(new URL('certificates/'+game+'.json.gz',import.meta.url));
  for(const category of ['lostSame','lostEdited']){
    for (const [index,list] of summary[category].entries()) for (const n of list) {
      const field=['reason','expectation','result'][index];
      assert.notEqual(field,'result');
      const [a,b]=rows.map(r=>r[n-1]);
      assert.equal(a.sequence,n);
      assert.equal(b.sequence,n);
      assert.equal(a.beforeSha256,b.beforeSha256);
      assert.equal(a.afterSha256,b.afterSha256);
      assert.equal(a.legacy[field],b.legacy[field]);
      assert.equal(a.composed[field]===b.composed[field],category==='lostSame');
      const prior=registry[game][field][n-1];
      assert.equal(digest(a,field),prior);
      const cert=certificates.find(c=>c.field===field&&c.sequence===n);
      assert.equal(digest(b,field),cert.signature);
      assert.notEqual(cert.signature,prior);
      const changed=Object.keys({...a.choice,...b.choice}).filter(k=>!equal(a.choice[k],b.choice[k]));
      const clause=!equal(a.clauses[field],b.clauses[field]);
      const key=[field,category,changed.join('+'),clause?'field clause changed':'field clause equal'].join(' / ');
      counts[key]=(counts[key]??0)+1;
      if(field==='expectation') {
        assert.equal(digest(b,field,{...b.choice,clause:a.choice.clause}),prior);
      }
    }
  }
}
for(const [g,s] of Object.entries(summary)) if([...s.lostSame,...s.lostEdited].some(ns=>ns.length))compare(g,s);
assert.equal(Object.values(counts).reduce((t,c)=>t+c,0),470);
console.log(JSON.stringify(counts));
