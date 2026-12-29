// Re-read the admitted observed transitions using the same first
// hypothesis. Measure the effect of keeping co-moving alternatives.
// The extra label may extend visibility, it cannot prove identity.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,save,evidence,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {passageData} from './reception-audit.mjs';
import {approved} from './semantic-choice-audit.mjs';
const stats=()=>({first:0,second:0,opened:0,closed:0,changed:0,additional:0,noLonger:0,
  same:0,read:0,compatible:0,diverged:0,different:0,interventions:0,credited:0});
export function contrast(baseline,newer){
  for(const a of [baseline,newer])matchSet(a.rows,successes);
  const summary=stats();
  const rows=baseline.rows.map(({code,episodes})=>{
    const other=newer.rows.find(t=>t.code===code);
    assert.equal(other.episodes.length,episodes.length);
    const t=stats();
    for(const [i,episode]of episodes.entries()){
      const {origins:a}=episode,{origins:b}=other.episodes[i];
      t.first+=a.length;t.second+=b.length;
      for(const x of a)if(!b.some(y=>y.position===x.position))t.closed++;
      for(const x of b){
        const initial=a.find(y=>y.position===x.position);
        if(!initial){t.opened++;continue}
        assert.equal(initial.choices.length,x.choices.length);
        for(const [j,y]of x.choices.entries()){
          const old=initial.choices[j];
          assert.equal(y.d,old.d);
          t.interventions++;
          if(old.kind===y.kind){t.same++;continue}
          t.changed++;
          if(old.kind==='absent'){
            t.additional++;
            if(y.kind==='moves'||y.kind==='stays')t.compatible++;
            else t.diverged++;
          }else if(y.kind==='absent')t.noLonger++;
          else t.different++;
        }
      }
      for(const x of b)if(!a.some(y=>y.position===x.position)){
        t.read+=x.choices.filter(q=>['moves','stays'].includes(q.kind)).length;
        t.credited+=x.choices.filter(q=>q.kind==='credit').length;
      }
    }
    for(const [k,v]of Object.entries(t))summary[k]+=v;
    return {code,...t};
  });
  return {scope:'Admitted gestures only. Additional readability does not establish true identity. The original action alone can add witnesses after scoring.',
    initial:baseline.proof,parts:newer.proof,before:baseline.summary,after:newer.summary,summary,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=contrast(read(evidence+'U396a-passages.json.gz'),passageData(approved(),true));
  save(process.argv[2],r);console.log(JSON.stringify(r.summary));console.log(JSON.stringify(r.after));
}
