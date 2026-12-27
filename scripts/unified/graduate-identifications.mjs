// Compare an identified shape with every other entry of its observed
// deck. Replace exactly one answer. All subsequent physical controls
// are fixed in advance. Trial observations never enter the pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {loadRegister,verifiedSources} from './graduate-register.mjs';
import {unpack,bundle} from './graduate-extensions.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {displays} from '../../src/gsa/factors/partial-figures.mjs';
import {candidates} from '../../src/gsa/factors/glyph-sight.mjs';

export function prepare({source:r,trace}){
  const proposals=[],records=new Map();
  let level;
  for(const [i,v]of r.intents.entries()){
    const s=r.steps[i],f=v.inference;
    if(level!==s.level){level=s.level;records.clear()}
    if(f?.law!=='partialFigure')continue;
    const event=trace.events[i];
    const d=displays(scan(decode(event.frame,event.w)));
    assert.equal(d.length,1);
    const g=d[0];
    assert.equal(g.ink,f.ink);
    const keys=g.choices.map(c=>c.glyph.shape);
    assert.deepEqual(keys,f.offers);
    const visible=new Set(candidates(g).map(t=>keys[t.id]));
    const history=records.get(g.ink)??keys;
    const eligible=history.filter(key=>visible.has(key));
    records.set(g.ink,eligible);
    assert.deepEqual([...eligible].sort(),f.surviving.slice().sort());
    if(f.phase!=='identify')continue;
    assert.equal(eligible.length,1);
    const end=r.reached[level-1];
    for(const [j,t]of g.choices.entries()){
      const point={x:t.p[0],y:t.p[1]};
      const retain=eligible[0]===keys[j];
      if(retain)assert.deepEqual(s.point,point);
      proposals.push({i,level,end,ink:g.ink,j,point,retain,visible:visible.has(keys[j]),n:visible.size});
    }
  }
  return proposals;
}
async function collect(r,plan){
  const h=dispatcher(r.seed),b=bench(h,r),rows=[];
  try{
    let state=await b.prefix(0);
    for(const [i,command]of r.steps.entries()){
      for(const exp of plan.filter(q=>q.i===i&&!q.retain)){
        const {level,end,point}=exp,start=level>1?r.reached[level-2]:0;
        assert.equal(signature(state),b.expected(i));
        const receipts=[];
        for(let j=i;j<end;j++){
          if(state.levelsCompleted!==level-1||state.state!=='NOT_FINISHED')break;
          const act=j===i?{action:6,point}:r.steps[j];
          assert(state.availableActionIds.includes(act.action));
          state=await b.call(act);
          receipts.push(signature(state));
        }
        const credit=state.levelsCompleted===level,terminal=state.state;
        const restored=[];
        if(!credit){
          for(let step=receipts.length;step>0&&state.canUndo;step--){
            state=await b.call({action:'undo'});restored.push('undo');b.costs.attempted++;
            const prior=step===1?b.expected(i):receipts[step-2];
            if(signature(state)!==prior)break;
            b.costs.undo++;
          }
          if(signature(state)!==b.expected(i)){
            state=await b.call({action:'reset'});restored.push('reset');b.costs.attempted++;
            if(signature(state)===b.expected(start)){
              b.costs.reset++;
              for(let j=start;j<i;j++){state=await b.advance(j);b.costs.repeated++}
            }
          }
        }
        if(credit||signature(state)!==b.expected(i)){
          restored.push('prefix');b.costs.rebuild++;
          state=await b.prefix(i);
        }
        assert.equal(signature(state),b.expected(i));
        rows.push({i,alternative:exp.j,receipts,credit,terminal,restored,back:signature(state)});
      }
      state=await b.advance(i);
      assert.equal(state.levelsCompleted,command.level-1+Number(r.reached.includes(i+1)));
    }
    assert.equal(state.state,'WIN');
    return {source:r.hash,plan:digest(plan),rows,costs:b.costs};
  }finally{h.close()}
}
export function results(r,plan,experiment){
  assert.equal(experiment.source,r.hash);
  assert.equal(experiment.plan,digest(plan));
  const alternatives=plan.filter(t=>!t.retain);
  assert.equal(experiment.rows.length,alternatives.length);
  const changes=experiment.rows.map(({i,alternative,receipts,credit,back},j)=>{
    const q=alternatives[j];
    assert.equal(q.i,i);assert.equal(q.j,alternative);
    assert.equal(back,i?r.steps[i-1].after:r.opening);
    assert(receipts.length&&receipts.length<=q.end-i);
    const shared=receipts.filter((hash,k)=>hash===r.steps[i+k].after).length;
    return {at:i+1,alternative,credit,shared,visible:q.visible,changed:receipts[0]!==r.steps[i].after};
  });
  const accepted=plan.filter(t=>t.retain);
  return {positives:accepted.length,changed:changes.filter(t=>t.changed).length,alternatives:changes.length,
    refuted:changes.filter(t=>t.credit).length,initiallyCompatible:changes.filter(t=>t.visible).length,
    memory:accepted.filter(t=>t.n>1).map(t=>t.i+1),measured:sum(experiment.rows,t=>t.receipts.length),
    ...experiment.costs,changes};
}
export function inputs(tag){
  const entries=loadRegister().filter(t=>t.tag===tag);
  const cases=unpack(read(bundle(tag)),verifiedSources(entries));
  return cases.filter(q=>q.source.intents.some(t=>t.inference?.law==='partialFigure'));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,tag]=process.argv.slice(2);
  assert(['--run','--check','--replay'].includes(mode));
  const cases=inputs(tag);
  assert(cases.length);
  for(const item of cases){
    const {source:r}=item,p=prepare(item);
    const f=evidence+tag+'-'+r.code+'-answers.json.gz';
    const experiment=mode==='--check'?read(f).experiment:await collect(r,p);
    const summary=results(r,p,experiment);
    const packet={plan:p,experiment,summary};
    if(mode==='--run')save(f,packet);
    else assert.equal(digest(packet),digest(read(f)));
    const {changes,...score}=summary;
    console.log(r.code,score);
  }
}
