import assert from 'node:assert/strict';
import { compare,casesFor } from './contrasts.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { compilePlan,predictBalance,locate } from '../../src/gsa/workshop.mjs';
import { coordinates } from '../../src/gsa/visual-axes.mjs';
import { game } from './harness.mjs';

const modes=["conserving","nojoin","nosplit","unchangedsize","oneproduct","unsharedsplit","immediate","immediatesingle","fixedcatalogue","functional"];
const controls=[
  ['unchangedsize','nosplit','nojoin','conserving'],
  ['unsharedsplit','oneproduct','nosplit','conserving'],
  ['immediatesingle','oneproduct','immediate','conserving'],
];
const views=['native','combined'];

function diagnose(r){
  const {decisions,knowledge:{journal}}=r.unified;
  const k=new Knowledge(journal);
  const ids=new Map(),trace=[],counts={};
  let track,plan,first,expected,used=0,priorLevels=0,relocated=0,confirmed=0;
  for(const [i,d]of decisions.entries()){
    const f=d.exchange.inference;
    assert.equal(f.method,'resource-balance');
    assert.equal(f.from,d.exchange.source);
    assert.equal(f.terminal,d.receipt.credit);
    const level=r.steps[i].level;
    const event=d.receipt.subscribers.world.balance;
    assert(event.used&&event.matched);
    if(f.opening){
      first=i;
      plan=f.opening;
      const {scene,search,actions}=plan;
      assert.deepEqual(compilePlan(scene,f.before,game.get(r.code).budgets[level-1]),{search,actions});
      track={level,first:i+1,steps:actions.length,operations:search.route.map(j=>{
        const {from,to}=scene.rules[j];
        return {from,to};
      }),expanded:search.expanded,generated:search.generated};
      trace.push(track);
    }
    if(expected)assert.deepEqual(expected,f.before);
    const {scene,actions}=plan;
    assert.equal(f.origin,decisions[first].exchange.source);
    assert.equal(f.at,i-first);
    assert.deepEqual(f.act,actions[i-first]);
    assert.deepEqual(predictBalance(scene,f.before,f.act),f.next);
    const read={positions:new Map(f.positions),lit:f.lit,point:coordinates(scene.basis,64,64).point};
    assert.deepEqual(locate(scene,read,f.act),d.exchange.action);
    if(f.act.op==='take'){
      const original=locate(scene,read,f.act,{fixed:true}).data;
      const current=d.exchange.action.data;
      if(original.y!==current.y||original.x!==current.x)relocated++;
    }
    const op=f.act.op;
    counts[op]=(counts[op]??0)+1;
    const id=f.id;
    const past=ids.get(id)??[];
    assert.equal(f.prior.yes,past.length);
    assert.equal(f.prior.no,0);
    assert.equal(k.meaning(id).relation,'resource-balance');
    assert.equal(k.meaning(id).subject.op,op);
    if(past.length)used++;
    if(past.some(x=>x<level))priorLevels++;
    if(f.terminal){
      assert.equal(f.at+1,actions.length);
      assert.equal(event.proof,undefined);
      expected=undefined;
    }else{
      expected=f.next;
      assert.deepEqual(event.actual,expected);
      const p=k.beliefs.proofs.get(event.proof);
      assert.equal(p.claim,id);
      assert.equal(p.source.kind,'observed-balance');
      assert.equal(p.source.ref,d.receipt.after);
      assert.equal(p.source.source,d.exchange.source);
      past.push(level);
      ids.set(id,past);
      confirmed++;
    }
  }
  assert.equal(expected,undefined);
  return {trace,counts,claims:ids.size,confirmed,used,priorLevels,relocated};
}

await compare('U55i-controls',views.flatMap(v=>casesFor(['CRAF'],modes,v)),'conserving',
  views.flatMap(v=>controls.map(arms=>['CRAF',v,arms])),diagnose);
