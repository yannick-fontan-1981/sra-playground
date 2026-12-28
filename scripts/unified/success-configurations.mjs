import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {Configurations} from '../../src/gsa/factors/versions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {learnSpace,pursuit,orient} from '../../src/gsa/factors/passages.mjs';
import {indexPairs} from '../../src/gsa/factors/pair-history.mjs';

const data=evidence+'U213a-';
const changed=t=>t?.modeling?.question?.spatial?.pairs?.some(x=>x.event==='revised');
const sample=t=>t?.modeling?.question?.spatial?.configuration;
const pilots=()=>read(data+'paired.json.gz');
const example=rows=>rows.find(t=>t.row.view==='native'&&t.decisions.some(sample));

// Replay each actual change of partner. Use the same public frame to
// learn an alternative, undo and predict the next configuration before
// paying for the operation again. Never write a prediction as a fact.
export async function tryConditions(p){
  const m=p.row,host=dispatcher(m.seed),b=bench(host,m);
  const cases=[];
  try{
    for(const [j,r] of p.decisions.entries()){
      if(!changed(r))continue;
      const i=j-1;
      const prev=await b.prefix(i-1);
      let initial=await b.advance(i-1);
      const board=new Configurations();
      let reading,trace,ref,at,n=0;
      function see(s,operation){
        const scene=scan(s.frame);
        if(!operation){
          board.interrupt();
          trace=learnSpace(scan(prev.frame),scene,{d:m.steps[i-1].action});
        }else trace.anchor=pursuit(reading,scene);
        const h=orient(trace,scene,s.availableActionIds);
        assert(h);
        at=h.x.source;
        reading=h.reading;reading.covered=at;
        const source=ref;
        ref=++n+'@'+signature(s);
        const links=indexPairs(reading,ref,{operation,source},board);
        return {ref,at,links:links.map(t=>[t.site,t.other.at]),...reading.configuration};
      }
      const start=see(initial);
      const outcomes=[];
      for(const d of initial.availableActionIds.filter(x=>x>=1&&x<=4)){
        for(let repeat=0;repeat<2;repeat++){
          const operation={at,command:{d}};
          const expected=board.predict(operation);
          const actual=await b.call({action:d});
          const observed=see(actual,operation);
          const check=d===m.steps[i].action;
          if(check)assert.equal(signature(actual),m.steps[i].after);
          assert.equal(!!expected,!!repeat);
          if(expected){
            assert.equal(expected.to,observed.version);
            assert.deepEqual(observed.transition.predicted,expected);
            assert(observed.transition.matches);
          }
          const back=await b.restore(i,actual,false,false);
          assert.equal(signature(back.state),b.expected(i));
          initial=back.state;
          const again=see(initial);
          assert.equal(again.status,'reactivated');
          assert.equal(again.version,start.version);
          assert.deepEqual(again.links,start.links);
          outcomes.push({operation,check,repeat,expected,observed,restored:back.restoration,again:again.ref});
        }
      }
      const continued=await b.advance(i);
      const after=see(continued,{at,command:{d:m.steps[i].action}});
      assert(after.transition.matches);
      const next=await b.advance(j);
      cases.push({i,level:m.steps[i].level,start,outcomes,after,next:signature(next)});
    }
    return {origin:m.hash,cases,costs:b.costs};
  }finally{host.close()}
}

if(import.meta.main&&process.argv[2]==='--replay'){
  const result=await tryConditions(example(pilots()));
  save(data+'repairs.json.gz',result);
  console.log(result.costs,result.cases.map(t=>[t.i,t.start.links.length,t.after.links.length,
    t.outcomes.map(x=>x.observed.version)]));
}

export function configurationEvidence(){
  const panel=pilots();
  const p=read(data+'paired.json'),r=read(data+'repairs.json.gz');
  assert.equal(digest(panel),p.chain);
  const m=example(panel);
  assert.equal(m.row.hash,r.origin);
  const uses=panel.map(t=>{
    assert.equal(t.row.audit,digest(t.decisions));
    assert.equal(t.row.hash,t.proof.hash);
    const events=t.decisions.map(sample).filter(Boolean);
    return {view:t.row.view,reads:events.length,transitions:events.filter(v=>v.transition).length,
      changed:events.filter(v=>v.from).length,rehits:events.filter(v=>v.transition?.matches).length};
  });
  assert.deepEqual(r.cases.map(t=>t.i),m.decisions.flatMap((t,j)=>changed(t)?[j-1]:[]));
  const controls=r.cases.map(t=>{
    assert.equal(t.next,m.row.steps[t.i+1].after);
    assert.equal(t.after.version,sample(m.decisions[t.i+1]).version);
    assert.notDeepEqual(t.start.links,t.after.links);
    const first=t.outcomes.filter(u=>!u.repeat),repeats=t.outcomes.filter(u=>u.repeat);
    for(const u of repeats){
      const prior=first.find(z=>z.operation.command.d===u.operation.command.d);
      assert.equal(u.expected.proof,prior.observed.ref);
      assert.equal(u.expected.to,u.observed.version);
      assert.deepEqual(u.observed.links,prior.observed.links);
      assert.equal(u.observed.transition.matches,true);
      assert.equal(u.check,u.observed.version!==t.start.version);
      assert.equal(u.again.split('@')[1],t.start.ref.split('@')[1]);
    }
    return {level:t.level,commands:first.length,checks:repeats.length,
      linked:[t.start.links.length,t.after.links.length],shifts:repeats.filter(u=>u.check).length};
  });
  return {proof:p.chain,pairedChanges:p.different,uses,controls,replay:digest(r),costs:r.costs};
}
