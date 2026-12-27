import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {panels} from '../../src/gsa/factors/setting-panels.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {readingUnderCover} from '../../src/gsa/factors/glyph-sight.mjs';
import {stateOf,transition,target,forecast,testForecast} from '../../src/gsa/factors/setting-pairs.mjs';
import {program} from '../../src/gsa/factors/setting-plans.mjs';
import {SettingStudy} from '../../src/gsa/factors/setting-study.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

function display({n=2,selected=[],enlargement=1,mirror=false,mask=false,sameInk=false,linked=false,
  repeated=false,tie=false}={}){
  const pitch=linked?17:16;
  const rows=Array.from({length:n*pitch+1},()=>Array(44).fill(0));
  const rect=(x,y,w,h,c,fill=false)=>{
    for(let u=0;u<w;u++)for(let v=0;v<h;v++)
      if(fill||!u||u===w-1||!v||v===h-1)rows[y+v][x+u]=c;
  };
  const token=(x,y,c,points)=>{
    for(const [u,v]of points)rows[y+v][x+u]=c;
  };
  // The same sign has separated strokes, unlike the connected actors.
  const stamp=[[0,0],[1,1],[2,0],[1,2]];
  const actor=[[0,0],[1,0],[2,0],[2,1],[2,2]];
  for(let i=0;i<n;i++){
    const y=pitch*i+1;
    const who=10+i,tag=6+i;
    rect(1,y,21,14,tag);
    rect(25,y+1,17,12,who);
    token(5,y+2,who,actor);
    token(15,y+2,sameInk?2:8,stamp);
    rect(15,y+6,3,3,4,true);
    rect(5,y+8,3,3,4,true);
    rect(26,y+2,5,5,1);
    rect(27,y+3,3,3,4,true);
    if(linked){
      token(32,y+3,2,[[0,0],[0,1],[0,2],[1,2],[2,2]]);
      token(32,y+8,2,repeated?[[0,0],[0,1],[0,2],[1,2],[2,2]]:[[0,0],[1,1],[2,2],[2,0]]);
      if(tie)rect(37,y+3,3,3,6+(i+1)%n,true);
      if(i+1<n)token(11,y+14,5,[[0,1],[1,0],[1,1],[2,1],[1,2]]);
    }else token(32,y+3,2,stamp);
    if(selected.includes(i))rect(31,y+2,5,5,1);
    rect(37,y+8,3,3,linked?6+(i+1)%n:tag,true);
  }
  if(mask)rows[4][32]=0;
  const repeat=v=>Array(enlargement).fill(v);
  return scan(rows.flatMap(row=>repeat((mirror?row.reverse():row).flatMap(repeat))));
}

test('resolve repeated silhouettes only when different argument types identify each function',()=>{
  const options={aliases:true,contexts:true};
  for(const n of [2,3,4])for(const mirror of [false,true])for(const enlargement of [1,2]){
    const settings={n,mirror,enlargement,linked:true,repeated:true};
    const scene=display(settings);
    assert(!ground(scene,undefined,{aliases:true}));
    const z=ground(scene,undefined,options);
    assert(z.memory.reading.scoped);
    assert.deepEqual(z.memory.symbols.map(t=>t.arity).sort(),[0,1]);
    const study=new SettingStudy(options);
    const offer=study.propose(scene,[6,5],10);
    assert(offer?.proof.complete);
    const changed=display({...settings,selected:[offer.edit.i]});
    assert(study.observe(scene,changed,offer.command,false,offer).ok);
    // With the same available arguments on both rows the address alone
    // can no longer select a unique assignment on a fresh reading.
    const tied=display({...settings,tie:true});
    assert(!ground(tied,undefined,options));
    assert(!new SettingStudy(options).propose(tied,[6,5],10));
  }
});

test('infer two absent labels on independent worlds with different actor counts and scales',()=>{
  for(const n of [2,3,4])for(const mirror of [false,true])for(const enlargement of [1,2]){
    const opts={n,mirror,enlargement,linked:true};
    const before=display(opts);
    assert(!ground(before));
    const study=new SettingStudy({aliases:true});
    const q=study.propose(before,[6,5],10);
    assert(q?.proof.complete);
    assert.equal(q.proof.dictionary.links.length,2);
    assert(q.proof.commands.every(c=>c.kind==='use'&&c.item===4));
    const selected=[q.edit.i];
    const after=display({...opts,selected});
    const result=study.observe(before,after,q.command,false,q);
    assert(result.ok);
    assert(!result.commit);
    assert.deepEqual(result.actual,q.state);
    const repeated=study.propose(after,[5,6],9);
    assert.deepEqual(repeated.proof.dictionary,q.proof.dictionary);
    assert.notEqual(repeated.edit.i,q.edit.i);
  }
});

test('a repeated drawing links controls and externally labelled agents without palette identity',()=>{
  for(const n of [2,3,4])for(const mirror of [false,true])for(const enlargement of [1,2]){
    const s=display({n,mirror,enlargement});
    const z=ground(s);
    assert(z);
    assert.equal(z.controls.length,n);
    assert.equal(z.view.signs.length,1);
    assert.equal(z.view.signs[0].sites.length,n);
    assert.deepEqual(z.controls.map(t=>t.home),Array.from({length:n},(_,i)=>6+i));
    assert(z.controls.every(c=>c.item===4&&c.mark==null));
    assert(z.stock.every(t=>t.items.length===1));
    assert.equal(ground(s,undefined,{sameInk:true}),undefined);
  }
  assert(ground(display({sameInk:true}),undefined,{sameInk:true}));
  assert.equal(ground(display({mask:true})),undefined);
  assert.deepEqual([...panels(scan([[2,2],[1,1]]))],[]);
});

test('edits leave physical inventory unchanged and the predicted group effect needs a separate trigger',()=>{
  const study=new SettingStudy(),menu=[5,6];
  const s=display({selected:[1]}),next=display({selected:[0,1]});
  assert.equal(study.propose(s,[6],3),undefined);
  const q=study.propose(s,menu,3);
  assert.deepEqual(q.command,{d:6,p:[33,5]});
  assert.equal(q.terminal,false);
  assert.equal(study.effect(next,q),true);
  assert.equal(study.effect(s,q),false);
  assert(study.observe(s,next,q.command,false,q).ok);
  const collective=study.propose(next,menu,2);
  assert.deepEqual(collective.command,{d:5});
  assert(collective.terminal);
  assert(study.observe(next,undefined,collective.command,true,collective).ok);
  assert.equal(new SettingStudy().propose(s,menu,1),undefined);
  assert(!testForecast(forecast(ground(s)),ground(s),false));
});

test('persistence requires an identified cover at the same support, never merely missing pixels',()=>{
  const slot={p:[3,7],w:3,h:3},before={...slot,ink:6},actor={...slot,ink:8};
  assert.deepEqual(readingUnderCover(before,slot,[],[actor]),{ink:6,observed:false,by:8});
  assert.equal(readingUnderCover(before,slot,[],[actor],{fresh:true}),undefined);
  assert.equal(readingUnderCover(before,slot,[],[{...actor,p:[2,7]}]),undefined);
  assert.equal(readingUnderCover(before,slot,[],[]),undefined);
  assert.equal(readingUnderCover(before,slot,[],[actor,actor]),undefined);
  assert.deepEqual(readingUnderCover(before,slot,[{...slot,ink:2}],[actor]),{ink:2,observed:true});
});

const exchange={at:5,kind:'convert',item:12,yields:4,sign:7};
const carry={at:5,kind:'carry',dest:2,sign:8};
const ship={...carry,item:4};
const consume={at:2,kind:'use',item:4,sign:1};
const model={sites:[5,2],capacity:[1,1],outputs:[exchange,carry,consume,{...carry,at:2,dest:5}]};
test('batch reservations use initial units and final capacity',()=>{
  const s={places:[5,2],bags:[[4],[12]]};
  const sent=transition(model,s,[ship,{...carry,at:2,dest:5,item:12}]);
  assert.deepEqual(sent.state,{places:[2,5],bags:[[12],[4]]});
  assert.equal(transition(model,s,[ship,null]),undefined);
  assert.equal(transition(model,{places:[5,2],bags:[[4],[]]},[ship,consume]),undefined);
  assert.equal(transition(model,{places:[5,5],bags:[[12],[]]},[exchange,ship]),undefined);
  assert.equal(transition(model,{places:[5,5],bags:[[12],[]]},[exchange,exchange]),undefined);
  assert.equal(transition(model,{places:[2],bags:[[],[4]]},[consume],[2]),undefined);
  assert.equal(transition(model,{places:[5],bags:[[4],[]]},[{...ship,dest:5}]),undefined);
});

test('plan through conversion, transit and a sink, with no screen geometry',()=>{
  const start={places:[5],bags:[[12],[]]};
  const controls=[{item:12,inputs:[{ink:12}],marks:[{row:7},{row:8,args:[{ink:2}]}]}];
  const p=program(model,start,controls);
  assert.deepEqual(p.path,[[exchange],[ship],[consume]]);
  let z=start;
  for(const batch of p.path)z=transition(model,z,batch).state;
  assert(target(z));
  assert.equal(program(model,start,controls,{rounds:2}),undefined);
  assert.equal(program({...model,outputs:[exchange,carry]},start,controls),undefined);
});

test('the prospective projection distinguishes selection, withdrawal and the delayed response',()=>{
  const cases=read(evidence+'U191r-interventions.json.gz');
  for(const row of cases){
    const z=ground(scan(row.actions.at(-2)?.after.frame??row.initial.frame));
    const t=forecast(z),n=row.actions.at(-1).after;
    assert(t);
    assert.equal(t.terminal,n.levelsCompleted>0);
    assert(testForecast(t,t.terminal?undefined:ground(scan(n.frame),z.memory),n.levelsCompleted>0));
    assert.deepEqual(t.state,stateOf(ground(scan(row.initial.frame))));
  }
});
