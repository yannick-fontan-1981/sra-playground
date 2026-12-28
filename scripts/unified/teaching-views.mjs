// Offline replay of proposed returns to a previous viewpoint, restricted
// to games with an independently coded observer of the display.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {game,check,read,save,digest,sum} from './harness.mjs';
import {archive,reference} from './teaching-sources.mjs';
import {inspect} from './panel.mjs';
import {bench,signature} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {readDisplay,seeBoard} from '../../src/gsa/symbolic-display.mjs';
import {axesOfChange,equalFace} from '../../src/gsa/symbolic-transitions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readings} from '../../src/gsa/factors/variables.mjs';
import {form} from '../../src/gsa/factors/orbits.mjs';
import {aperture} from '../../src/gsa/factors/aperture.mjs';

const cohort=['LS19','LS20'];
const same=(a,b)=>digest(a)===digest(b);
export async function displayPrefix(b,row,index){
  let state=await b.prefix(0),m=readDisplay(state.frame)?.m;
  for(let i=0;i<index;i++){
    state=await b.advance(i);
    b.costs.repeated++;
    if(row.steps[i+1]?.level!==row.steps[i].level)m=readDisplay(state.frame,m)?.m;
  }
  assert(m);
  return {state,m};
}
export function pose(m,b){
  const a=b&&seeBoard(m,b.frame);
  if(a?.pos==null)return;
  return m.point(a.pos).map(x=>x+Math.floor((m.n-1)/2));
}
export function observation(b,r){
  const s=scan(b.frame),target=readings(s).filter(x=>same(x.p,r.target)&&aperture(s,x));
  return [...new Set(target.map(form))];
}
function recognize(m,start,end){
  const a=seeBoard(m,start.frame)?.face,b=seeBoard(m,end.frame)?.face;
  if(a&&b){
    if(equalFace(a,b))return 'fixed';
    return {paint:'paint',turn:'orient',shape:'rewrite'}[axesOfChange(a,b)]??'joint';
  }
}
export async function verify(test,{detour=false}={}){
  const {row,decisions}=test;
  check(row);
  assert(cohort.includes(row.code));
  assert.equal(row.view,'native');
  assert.equal(row.audit,digest(decisions));
  const h=dispatcher(row.seed),b=bench(h,row);
  const trials=[],comparisons=[];
  let current=await b.prefix(0),m,first=0;
  const visible=new Map();
  try{
    for(const [i,d]of decisions.entries()){
      const s=row.steps[i];
      assert.equal(signature(current),b.expected(i));
      if(i===0||s.level!==row.steps[i-1].level){
        first=i;
        visible.clear();
        m=readDisplay(current.frame,m)?.m;assert(m);
        assert(!m.basis.swap&&!m.basis.reverseX&&!m.basis.reverseY);
      }
      const r=d.modeling?.question?.calculation,q=r?.facets?.requirement;
      const at=pose(m,current);
      visible.set(d.source,{i,at,...detour&&{frame:current.frame}});
      if(q&&!q.visible){
        const proposal=detour&&r.detour;
        const variant=detour?proposal?.witness:q.returnToView??q.revisit;
        const mode=detour?'detour':q.returnToView?'observed':'simulated';
        const route=variant?.commands?.map(t=>t.d??t);
        const budget=game.get(row.code).budgets[s.level-1]-(i-first);
        const check={i,mode,budget,target:r.target,want:r.want,at,from:d.source,
          projection:variant?.at,route,prior:q.evidence?.last};
        if(detour){
          assert(proposal);
          check.prefix=proposal.through;
          check.priorSeen=!!(check.prior&&visible.has(check.prior)&&
            observation(visible.get(check.prior),r).includes(r.want));
          if(variant?.proof)check.basisSeen=observation(visible.get(variant.proof),r).includes(r.want);
          if(route)assert.deepEqual(route.slice(0,check.prefix.length),check.prefix);
        }
        if(!route)trials.push({...check,missing:true});
        else{
        assert(route.length&&route.length<=budget);
        if(variant.proof){
          const witness=visible.get(variant.proof);
          assert(witness&&witness.i<i);
          assert.deepEqual(witness.at,variant.at);
          assert.equal(route[0],s.action);
        }else{
          assert(variant.sources.every(x=>decisions.slice(0,i).some(t=>t.after===x)));
        }
        assert.deepEqual(at,r.heading);
        let tmp=current;
        const returns=[];
        for(const action of route){
          if(tmp.state!=='NOT_FINISHED'||!tmp.availableActionIds.includes(action))break;
          tmp=await b.call({action});
          const credit=tmp.levelsCompleted>=s.level;
          returns.push({hash:signature(tmp),credit,...!credit&&{at:pose(m,tmp)}});
          if(credit)break;
        }
        const count=returns.length,credit=!!returns.at(-1)?.credit;
        const last=returns.at(-1)?.at;
        const found=credit?[]:observation(tmp,r);
        const restoredBy=credit?'rebuild':'undo';
        let restoration=restoredBy;
        if(!credit&&detour&&count>3){
          // On some hosts each undo replays the history. A level reset
          // plus the local prefix is independently checkable step by step.
          b.costs.attempted++;
          tmp=await b.call({action:'reset'});
          if(signature(tmp)===b.expected(first)){
            restoration='reset';
            b.costs.reset++;
            for(let j=first;j<i;j++){tmp=await b.advance(j);b.costs.repeated++}
          }
        }else if(!credit){
          for(let j=0;j<count;j++){
            if(!tmp.canUndo)break;
            tmp=await b.call({action:'undo'});
            if(detour)b.costs.undo++;
          }
        }
        if(signature(tmp)!==b.expected(i)){
          if(detour)b.costs.rebuild++;
          tmp=await b.prefix(i);restoration='rebuild';
        }
        assert.equal(signature(tmp),signature(current));
        trials.push({...check,returns,credit,found,exact:count===route.length&&!!last&&same(last,variant.at),
          seen:found.includes(r.want),restoration,restored:signature(tmp)});
        }
      }
      const next=await b.advance(i);
      if(r?.facets?.locator){
        const actual=next.levelsCompleted===s.level?undefined:recognize(m,current,next);
        const measured=d.modelReceipt.accord?.facets?.effect;
        comparisons.push({i,expected:r.facets.axis,actual,measured,match:actual===r.facets.axis});
      }
      current=next;
    }
    assert.equal(current.state,'WIN');
    return {trials,comparisons,costs:b.costs};
  }finally{h.close()}
}
export function summary({row,trials,comparisons}){
  const groups=Object.groupBy(trials,t=>t.mode);
  return {code:row.code,visits:trials.length,effects:comparisons.length,
    role:comparisons.filter(t=>t.measured?.axis).length,independent:comparisons.filter(t=>t.match).length,
    exactValue:comparisons.filter(t=>t.measured?.exact).length,groups:Object.fromEntries(
      Object.entries(groups).map(([name,a])=>[name,{n:a.length,moves:sum(a,t=>t.returns?.length??0),
        exact:a.filter(t=>t.exact).length,seen:a.filter(t=>t.seen).length,
        together:a.filter(t=>t.seen&&t.exact).length,undo:a.filter(t=>t.restoration==='undo').length}]))};
}
if(import.meta.main){
  const [op='--check',tag='U211e',base,version='factoredwindows']=process.argv.slice(2);
  assert(['--write','--replay','--check'].includes(op));
  assert(/^U[0-9]+[a-z]+$/.test(tag));
  for(const code of cohort){
    const file=archive+'views/'+tag+'-'+code+'.json.gz';
    let test;
    if(op==='--write'){
      assert.equal(reference(code).decisions[0].strategy,'remote-display');
      const dir=join(base,'native','counted-'+version);
      const raw=read(join(dir,code+'.json.gz'));
      const row=inspect(raw,read(join(dir,'panel.json.gz')).manifest);
      test={row,decisions:raw.receipt.unified.decisions};
      Object.assign(test,await verify(test));
      save(file,test);
    }else{
      test=read(file);
      assert.equal(test.row.audit,digest(test.decisions));
      if(op==='--replay'){
        const {row,decisions,...answers}=test;
        assert.deepEqual(await verify(test),answers);
      }
    }
    console.log(JSON.stringify(summary(test)));
  }
}
