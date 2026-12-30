import test from 'node:test';
import assert from 'node:assert/strict';
import {alternativesOf,means} from '../../src/gsa/factors/role-substitution.mjs';
import {Contexts,examine} from '../../src/gsa/factors/conditional-means.mjs';
import {explainsDeparture} from '../../src/gsa/factors/intervention-field.mjs';

function presentation(depth=2,word=n=>'category '+n,move='next',reference=n=>'label '+n){
  const values=[],instruments=[],sites=[{id:word(0)},{id:word(2*depth+1)}],transitions=[];
  for(let i=0;i<depth;i++){
    const g=reference(i);
    for(const part of [1,2]){
      const id=word(2*i+part);
      sites.push({id});
      values.push({id,group:g,kind:'representation',signs:[part,g]});
    }
    instruments.push({input:'convert '+i,signs:[g]});
  }
  for(let i=0;i<=depth;i++)transitions.push({from:word(2*i),to:word(2*i+1),input:move});
  const q={sites,transitions,start:word(0),goal:{at:word(2*depth+1)}};
  return {q,values,instruments};
}

function investigate({q,values,instruments},{refuted,goals=[q.goal],remaining=100,limit=4096,compositions=true}={}){
  const {out}=alternativesOf({values,instruments,refuted});
  return means({start:q.start,goals,edges:q.transitions,proposals:out,remaining,limit,compositions,solve:examine(q)});
}

test('a converter may require another converter before it can be used',()=>{
  for(let d=1;d<=7;d++)for(const p of [presentation(d),presentation(d,n=>18-n,'decode',i=>0-i)]){
    const result=investigate(p);
    assert.equal(result.best.uses.length,d);
    assert.equal(result.best.steps.length,2*d+1);
    assert.equal(result.best.index,1);
    assert.equal(result.best.rivals.length,2);
    assert.equal(result.best.next.input,'convert 0');
    if(d>1)assert(!investigate(p,{compositions:false}).best);
    assert(!investigate(p,{remaining:2*d}).best);
    assert(!investigate(p,{goals:[{at:p.q.goal.at,reserve:1}],remaining:2*d+1}).best);
    const incomplete=investigate(p,{limit:1});
    assert(incomplete.cut&&!incomplete.best&&incomplete.expanded<=1);
  }
});
test('wrong kinds, broken links, impossible conditions, surplus replacements and cycles abstain',()=>{
  for(const change of [
    p=>p.values.at(-1).kind='different',
    p=>p.values.at(-1).signs=[],
    p=>p.values[0].group=null,
    p=>p.q.sites[3].need=['missing'],
    p=>p.q.transitions.push({from:p.q.start,to:p.q.goal.at,input:'free'}),
    p=>p.q.transitions.at(-1).to=p.q.start,
    p=>p.instruments.length=1
  ]){
    const p=presentation();change(p);
    assert(!investigate(p).best);
  }
  const p=presentation(3);
  assert(!investigate(p,{refuted:(_,v)=>v===p.values[2].id}).best);
  assert(investigate(p,{refuted:(_,v)=>v===p.values[3].id}).best);
  assert(alternativesOf({...p,limit:1}).cut);
});
test('simultaneous gains and losses constrain the invented sequence',()=>{
  const p=presentation(3);
  const flag='prepared';
  p.q.sites[2].avoid=[flag];
  p.q.sites[4].need=[flag];
  p.q.inputs=[{from:p.q.sites[3].id,input:'obtain',add:[flag]}];
  assert.deepEqual(investigate(p).best.steps,
    ['next','convert 0','obtain','next','convert 1','next','convert 2','next']);
  p.q.inputs[0].from=p.q.start;
  assert(!investigate(p).best);
});
test('ambiguous alternatives stay distinct and an unexpected outcome counts as a contradiction',()=>{
  const p=presentation(1);
  p.q.sites.push({id:'other'});
  p.values.unshift({...p.values.at(-1),id:'other'});
  const a=investigate(p).best;
  assert(a.rivals.includes('other'));assert.equal(a.rivals.length,3);
  const c=new Contexts(),t={...a,index:0};
  assert.equal(c.confirm(t,'convert 0',t.next.from,'other'),false);
  assert.equal(c.counts.different,1);assert.equal(c.counts.verified,0);
  assert.equal(c.confirm(t,'convert 0',t.next.from,t.next.from),false);
  assert.equal(c.counts.stationary,1);
  assert.equal(c.confirm(t,'wrong',t.next.from,t.next.to),undefined);
  c.boundary();assert.equal(c.tested.size,0);
});

function line({rotate,recolor,scale,command}){
  const p=n=>rotate?[0,n*scale]:[n*scale,0];
  const label=n=>p(n).join(',');
  const items=new Map();
  for(let n=0;n<=9;n++){
    const open=[0,1,2,7,8,9].includes(n),mark=[3,6].includes(n);
    const samples=(mark?n===3?[2,7]:[7,2]:open?[3,3]:[0,0]).map(recolor);
    items.set(label(n),{id:label(n),p:p(n),open,samples});
  }
  const field={items,start:label(0),target:label(9),stride:scale};
  const binding={field:{color:recolor(0)},signatures:[{role:command,subject:{color:recolor(2)}}]};
  const c=new Contexts(),menu=rotate?[1,2,6]:[3,4,6];
  const plan=()=>c.choose(field,binding,menu,new Map(),new Set(),20,new Set(),new Map([[command,1]]));
  return {field,plan,c,label,binding};
}
test('reach evidence distinguishes possible context changes and the prior image survives occlusion',()=>{
  for(const rotate of [false,true])for(const scale of [1,3])for(const recolor of [n=>n,n=>17-n]){
    const command=rotate?'swap':'exchange';
    const {field,c,plan,label,binding}=line({rotate,scale,recolor,command});
    assert(!plan());c.observe(command,field.start,true);
    const forward=plan();
    assert.equal(forward.index,3);assert.equal(forward.steps.length,7);
    assert.equal(forward.next.to,label(6));
    c.arrive(field,label(3),binding.field.color);
    field.start=label(3);
    field.items.set(field.start,{...field.items.get(field.start),samples:[37,37],open:true});
    const here=plan();assert.equal(here.index,0);assert.equal(here.steps[0],command);
    assert.equal(c.confirm(here,command,field.start,field.start),false);
    assert(!plan());
    assert.equal(c.counts.verified,0);assert.equal(c.counts.tests,1);
    c.boundary();assert(!plan());assert(!c.covered);
  }
});
test('a model must admit the calibration example before directing a competing decision',()=>{
  const options={rotate:false,scale:1,recolor:n=>n,command:'check'};
  const {field}=line(options);
  for(const [at,correct]of [[1,true],[3,false],[4,false],[0,false],[25,false]])
    assert.equal(explainsDeparture({departure:[at,0]},field),correct);
});

import {PersistentTerms} from '../../src/gsa/factors/persistent-terms.mjs';

test('a claim may require the stability of a role across all available observations in scope',()=>{
  const history=new PersistentTerms();
  assert.equal(history.allows('v'),null);
  history.include(['v','u']);history.include(null);history.include(['u','x','v']);
  assert.equal(history.allows('v'),true);
  history.include(['u']);history.include(['v','u']);
  assert.equal(history.allows('v'),false);
  assert.equal(history.allows('u'),true);
  assert.equal(history.seen,4);history.reset();
  assert.equal(history.allows('v'),null);
  history.include([]);assert.equal(history.allows('u'),false);
});
test('a retry control can suppress an immediate reversal while still permitting a later trial',()=>{
  for(const avoidRepeat of [false,true]){
    const c=new Contexts(undefined,{imagine:false,avoidRepeat});
    const command='activate',opt={rotate:false,scale:1,recolor:n=>n,command};
    const {binding,field,label}=line(opt);
    const ask=()=>c.choose(field,binding,[3,4,6],new Map(),new Set(),20,new Set(),new Map([[command,1]]));
    c.observe(command,field.start,true);
    c.arrive(field,label(3),binding.field.color);field.start=label(3);
    const now=ask();
    assert.equal(now.next.input,command);
    c.arrive(field,label(6),binding.field.color);
    assert(c.confirm(now,command,label(3),label(6)));field.start=label(6);
    assert.equal(!!ask(),!avoidRepeat);
    c.arrive(field,field.start,binding.field.color);
    assert(ask());
  }
});
