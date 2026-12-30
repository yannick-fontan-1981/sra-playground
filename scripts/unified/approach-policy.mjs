// Change one decision at most, without altering the reference history.
// This assesses one-step risk, not the outcome of a replacement policy.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,digest,save,matchSet} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {validateApproaches} from '../../src/gsa/factors/approach-classes.mjs';
import {rankOptions,chooseApproach} from '../../src/gsa/factors/approach-choice.mjs';
const controls={credit:{effect:'credit'},creditStall:{effect:'credit',scope:'stalled'},
  novel:{},operation:{method:'operation'},history:{method:'history'},
  reluctant:{scope:'stalled',protect:true},repeated:{scope:'attempted',protect:true},
  same:{scope:'same',protect:true},agreement:{agreement:true,protect:true},
  conjunction:{agreement:true,protect:true,scope:'stalled'}};
const margins=[0,.05,.1,.2,.3];
export function check(packet,prior,terms){
  matchSet(packet.rows,successes);assert.equal(packet.proof,digest(packet.rows));
  assert.equal(prior.inputs,packet.previous);assert.equal(terms.inputs,packet.proof);
  const variants=Object.fromEntries(Object.keys(controls).map(k=>[k,margins.map(margin=>
    ({margin,changed:0,completed:0,cancelled:0,novel:0,repeated:0,danger:0,protected:0}))]));
  const data={checked:0,reachable:0,won:0,stalled:0};
  for(const {code,episodes}of packet.rows){
    const [a,b]=[prior,terms].map(bank=>{
      const groups=bank.folds.filter(t=>t.test.includes(code));assert.equal(groups.length,1);
      const [row]=groups;
      assert(!row.donors.includes(code));assert.equal(row.hash,digest(row.models));
      return row;
    });
    assert.deepEqual(a.donors,b.donors);
    const model=validateApproaches(b.models);
    for(const episode of episodes){
      let stalled=false;
      for(const group of episode){
        const real=group.findIndex(r=>r.real);
        if(real<0){stalled=false;continue}
        const ref=group[real],previous=stalled;stalled=!ref.novel;
        if(group.length<2)continue;
        const candidates=rankOptions(group,a.models,model);
        data.checked++;data.won+=+ref.credit;data.reachable+=+group.some(t=>t.credit);
        data.stalled+=+(previous||candidates[real].attempted);
        for(const [k,v]of Object.entries(controls)){
          const p=chooseApproach(candidates,real,previous,v);
          if(!p)continue;
          const r=group[p.i];
          for(const t of variants[k])if(p.margin>t.margin){
            t.changed++;t.completed+=+(r.credit&&!ref.credit);t.cancelled+=+(!r.credit&&ref.credit);
            t.novel+=+(r.novel&&!ref.novel);t.repeated+=+(!r.novel&&ref.novel);
            t.danger+=+(r.defeat&&!ref.defeat);t.protected+=+(!r.defeat&&ref.defeat);
          }
        }
      }
    }
  }
  return {scope:'Approved trajectories only. Compare a unique alternative with the teacher step when both commands have a bound public reading. A stalled step follows an unsuccessful recorded novelty test or repeats an action on a familiar interior. Empty groups are absent. No assumption that future history would stay the same in play. Counts are immediate public transitions only.',
    inputs:packet.proof,controls,data,variants};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=check(read(evidence+'U407a-roles.json.gz'),read(evidence+'U400b-rules.json.gz'),read(evidence+'U407b-rules.json.gz'));
  save(process.argv[2],r);console.log(r.data);
  for(const [k,v]of Object.entries(r.variants))console.log(k,v.map(t=>
    [t.changed,t.completed,t.cancelled,t.novel,t.repeated,t.danger].join('/')).join(' '));
}
