import assert from 'node:assert/strict';
import { compare,casesFor } from './contrasts.mjs';
import { SignMemory } from '../../src/gsa/sign-memory.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { translate,shift,chooseEdits } from '../../src/gsa/word-relations.mjs';

const modes=["lexical","interacting","exactsigns","directwords","frozenwords","literalwords","freshcycle","freshfrozen","freshdirect"];
const controls=[
  ['literalwords','frozenwords','directwords','lexical'],
  ['freshfrozen','frozenwords','freshcycle','lexical'],
  ['freshdirect','directwords','freshcycle','lexical'],
];
const views=['native','combined'];
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);

function verifyGoal(scene,items){
  const s=structuredClone(scene);
  if(s.edit==='phrase')s.to.tokens=items.flat();
  else for(const [j,r]of s.rules.entries()){
    r.from.tokens=items[2*j];
    r.to.tokens=items[2*j+1];
  }
  assert(translate(s).answers.some(x=>same(x.out,s.to.tokens)));
}

function diagnose(r){
  const {decisions,knowledge:{journal}}=r.unified;
  const k=new Knowledge(journal),copy=new Knowledge(),memory=new SignMemory(copy,'universe');
  const trace=[],first=new Map();
  let probes=0,witnesses=0,reused=0,opening,items,cursor,cycles,start;
  for(const [i,d]of decisions.entries()){
    const f=d.exchange.inference;
    assert.equal(f.method,'word-relation');
    assert.equal(f.from,d.exchange.source);
    const out=d.receipt.subscribers.world.language;
    assert(out.used&&out.matched);
    assert.equal(f.terminal,d.receipt.credit);
    if(f.opening){
      start=f.from;
      opening=f.opening;
      const {scene,prior,...choice}=opening;
      const read=memory.read(scene.items);
      assert.equal(read.unknown,undefined);
      cycles=read.cycles;
      assert.deepEqual(read.prior.map(x=>copy.meaning(x)),prior.map(x=>k.meaning(x)));
      assert.deepEqual(chooseEdits(scene,cycles),choice);
      const level=r.steps[i].level;
      const previous=prior.filter(x=>first.has(x)&&first.get(x)<level).length;
      reused+=previous;
      trace.push({n:i+1,level,previous,consulted:prior.length,work:choice.work,
        feasible:choice.feasible,steps:choice.actions.length,mode:scene.edit,
        derivation:choice.stages.map(t=>t.taken)});
      items=scene.items.map(x=>x.tokens);
      cursor=scene.cursor;
    }
    if(f.investigate){
      assert.equal(f.opening,undefined);
      assert(!f.terminal);
      probes++;
    }else{
      assert.equal(f.origin,start);
      assert.equal(opening.actions[f.at],f.local);
      assert.equal(opening.scene.axes[f.local-1],Number(d.exchange.action.action_ref.slice(6)));
      assert.equal(f.cursor,cursor);
      assert.deepEqual(f.before,items[cursor]);
      if(f.local<3){
        const next=shift(f.before,cycles.get(f.alphabet),f.local===1?1:-1);
        assert.deepEqual(f.effect,next);
        items[cursor]=next;
      }else cursor=(cursor+(f.local===4?1:-1)+items.length)%items.length;
      assert.equal(f.position,cursor);
      if(f.terminal){
        assert.equal(f.at+1,opening.actions.length);
        verifyGoal(opening.scene,items);
      }
    }
    if(f.terminal||f.local>2)continue;
    const next=decisions[i+1].exchange.inference;
    assert.equal(next.cursor,f.cursor);
    assert.equal(next.alphabet,f.alphabet);
    if(!f.investigate)assert.deepEqual(next.before,items[cursor]);
    const events=memory.record(f.alphabet,f.before,next.before,f.local===1,f.from,d.receipt.after);
    assert.equal(events.length,out.events.length);
    for(const [j,q] of out.events.entries()){
      const proof=k.beliefs.proofs.get(q.proof);
      assert.equal(proof.source.kind,'sign-edit');
      assert.equal(proof.source.source,f.from);
      assert.equal(proof.source.ref,d.receipt.after);
      assert.deepEqual(copy.meaning(events[j].id),k.meaning(q.id));
      if(!first.has(q.id))first.set(q.id,r.steps[i].level);
      witnesses++;
    }
  }
  const distinct=[...k.beliefs.proofs.values()].filter(p=>p.source.kind==='sign-edit').length;
  return {trace,probes,witnesses,distinct,edges:first.size,reused};
}

await compare('U55e-controls',views.flatMap(v=>casesFor(['TR87'],modes,v)),'lexical',
  views.flatMap(v=>controls.map(arms=>['TR87',v,arms])),diagnose);
