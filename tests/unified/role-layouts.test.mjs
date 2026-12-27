import test from 'node:test';
import assert from 'node:assert/strict';
import {challenges,relayout,frames,addresses} from '../../scripts/unified/role-layouts.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {SettingStudy} from '../../src/gsa/factors/setting-study.mjs';

test('a layout permutation preserves every argument and translates issued coordinates exactly once',()=>{
  const geometry=frames(),cases=challenges();
  const first=read(evidence+'U191r-interventions.json.gz')[0].initial;
  const native=new SettingStudy().propose(scan(first.frame),[5,6],10);
  const expected=native.command.p;
  let changed=0;
  for(const d of cases){
    const view=relayout(d);
    const {toPhysical,toDisplay}=addresses(geometry,d.order);
    for(let y=0;y<first.frame.length;y++){
      for(let x=0;x<first.frame[y].length;x++){
        const [a,b]=toDisplay(toPhysical([x,y]));
        assert(x===a&&y===b);
      }
    }
    const scene=scan(view.render(first).frame);
    const study=new SettingStudy({aliases:true,contexts:true});
    const q=study.propose(scene,[5,6],10);
    assert(q?.proof.dictionary?.scoped);
    const [x,y]=q.command.p;
    const actual=view.physical({type:'action',actionId:6,data:{x,y}});
    assert.deepEqual([actual.data.x,actual.data.y],expected);
    if(actual.data.x!==x||actual.data.y!==y)changed++;
  }
  assert(changed>0);
  assert.equal(new Set(cases.map(d=>d.sign.to[0])).size,6);
  assert.equal(new Set(cases.map(d=>d.order.join('/'))).size,6);
  assert.equal(cases.length,36);
});

test('a contradictory arrangement defeats the previous dictionary even when all marks look alike',()=>{
  const first=read(evidence+'U191r-interventions.json.gz')[0].initial;
  const firstSign=challenges()[0].sign.to[0];
  const variants=challenges().filter(d=>d.sign.to[0]===firstSign);
  const images=variants.map(d=>scan(relayout(d).render(first).frame));
  const options={aliases:true,contexts:true};
  const fresh=images.map(s=>ground(s,undefined,options));
  const readings=z=>z.memory.symbols.map(t=>[t.row,t.arity,t.shape]).sort();
  assert.equal(new Set(fresh.map(t=>JSON.stringify(readings(t)))).size,variants.length);
  for(const {memory}of fresh)for(const [j,s]of images.entries()){
    assert.deepEqual(readings(ground(s,memory,options)),readings(fresh[j]));
  }
});
