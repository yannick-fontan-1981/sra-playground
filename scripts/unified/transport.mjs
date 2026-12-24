import assert from 'node:assert/strict';
import { compare,casesFor } from './contrasts.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { transport,flow,shiftCarrier } from '../../src/gsa/transport.mjs';
import { complete,reveal } from '../../src/gsa/conveyor.mjs';
import { coordinates } from '../../src/gsa/visual-axes.mjs';
import { game } from './harness.mjs';

const modes=["circulation","forwardflow","onehop","onewayhop","visibleload","literalflow","elementaryflow","elementaryhop","conserving"];
const controls=[
  ['onewayhop','forwardflow','onehop','circulation'],
  ['literalflow','visibleload','onehop','circulation'],
  ['elementaryhop','elementaryflow','onehop','circulation'],
];
const views=['native','combined'];

function diagnose(r){
  const {decisions,knowledge:{journal}}=r.unified;
  const k=new Knowledge(journal),seen=new Map(),trace=[],changes=[],contrasts={};
  let expected,scene,first,route,obligations=[],left,events=0,multiple=0,preparations=0,reused=0;
  for(const [i,d]of decisions.entries()){
    const f=d.exchange.inference;
    const level=r.steps[i].level;
    const out=d.receipt.subscribers.world.transfer;
    assert.equal(f.method,'transport');
    assert.equal(f.from,d.exchange.source);
    assert.equal(f.terminal,d.receipt.credit);
    assert(out.used&&out.matched);
    if(!expected){
      left=game.get(r.code).budgets[level-1];
      assert(f.opening);
      scene=f.opening.scene;
      obligations=[];
    }else assert.deepEqual(f.before,expected);
    if(f.opening){
      first=i;
      const {steps,options,expanded,generated,discover}=f.opening;
      assert.deepEqual(f.opening.scene,scene);
      assert.deepEqual(f.opening.obligations,obligations);
      reused+=obligations.length;
      route=transport(scene,f.before,left,options);
      assert.deepEqual(route,{steps,expanded,generated,discover});
      trace.push({level,n:i+1,expanded,generated,discover,steps:steps.length,obligations:obligations.length});
    }
    assert.equal(f.origin,decisions[first].exchange.source);
    assert.equal(f.at,i-first);
    assert.deepEqual(f.step,route.steps[f.at]);
    const position=shiftCarrier(scene,f.before,f.step.i,f.step.q);
    const [x,y]=coordinates(scene.basis,64,64).point(position);
    assert.deepEqual(d.exchange.action,{action_ref:'ACTION6',data:{x,y}});
    left--;
    const result=flow(scene,f.before,f.step);
    assert.deepEqual(f.expected,result);
    events+=result.events.length;
    if(result.events.length>1)multiple++;
    if(!result.events.length)preparations++;
    assert.equal(f.terminal,complete(scene.goals,result.state));
    for(const {id,yes,no}of f.context){
      assert.equal(yes,seen.get(id)??0);
      assert.equal(no,0);
    }
    for(const rival of f.rivals){
      const counter=flow(scene,f.before,f.step,{[rival.key]:true});
      assert.deepEqual(counter.state,rival.state);
      assert.notDeepEqual(counter.state,result.state);
      assert.equal(complete(scene.goals,counter.state),rival.other);
    }
    const decisive=f.rivals.filter(t=>!f.terminal||!t.other);
    assert.deepEqual(out.proofs.map(t=>t.key),decisive.map(t=>t.key));
    const validate=(item,kind)=>{
      const p=k.beliefs.proofs.get(item.proof);
      assert.equal(p.claim,item.id);
      assert.equal(p.source.kind,kind);
      assert.equal(p.source.ref,d.receipt.after);
      assert.equal(p.source.source,d.exchange.source);
    };
    for(const x of out.proofs){
      assert(x.positive);
      validate(x,'transfer-contrast');
      seen.set(x.id,(seen.get(x.id)??0)+1);
      contrasts[x.key]=(contrasts[x.key]??0)+1;
    }
    if(f.terminal){
      expected=undefined;
      assert.equal(f.at+1,route.steps.length);
    }else{
      const {next,discovered}=reveal(scene,out);
      assert.equal(discovered.length,out.goals.length);
      for(const [j,t]of out.goals.entries()){
        validate(t,'uncovered-sign');
        assert.equal(t.slot,discovered[j].k);
        assert.equal(k.meaning(t.id).object,next.forms[discovered[j].want-1]);
        changes.push({level,n:i+1,...t});
        obligations.push(t);
      }
      expected=result.state;
      scene=next;
    }
  }
  assert.equal(expected,undefined);
  return {trace,changes,events,multiple,preparations,reused,contrasts};
}

await compare('U55k-controls',views.flatMap(v=>casesFor(['GARE'],modes,v)),'circulation',
  views.flatMap(v=>controls.map(arms=>['GARE',v,arms])),diagnose);
