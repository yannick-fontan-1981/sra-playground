import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {identifyReceiver,refresh,consequence,problemOf} from '../../src/gsa/factors/intervention-field.mjs';
import {Boundaries} from '../../src/gsa/factors/domain-transfer.mjs';
import {acquisitionCounts,markedPlaces,investigateVisit} from '../../src/gsa/factors/instrument-discovery.mjs';
import {alternativesOf,means} from '../../src/gsa/factors/role-substitution.mjs';
import {inferOrbit,conditioned} from '../../src/gsa/factors/observed-channels.mjs';
import {combinedConsequences,examine} from '../../src/gsa/factors/conditional-means.mjs';
import {asCompletion} from '../../src/gsa/factors/completion-binding.mjs';

function surface({position=4,end=16,mirror=false,split=false,scale=1}={}){
  const rows=Array.from({length:19},()=>Array.from({length:31},(_,x)=>x<21?8:7));
  rows[8].fill(1,2,28);
  rows[8][12]=10;rows[8][14]=11;rows[8][end]=13;rows[8][position]=12;
  if(split)rows[8][21]=7;
  for(const y of [3,4,14,15])rows[y].fill(y<8?10:11,23,26);
  if(mirror)rows.forEach(r=>r.reverse());
  return scan(rows.flatMap(r=>Array.from({length:scale},()=>r.flatMap(x=>Array(scale).fill(x)))));
}
test('W215 M · retrouver le sujet et son pas avec les commandes déportées de chaque côté',()=>{
  for(const mirror of [true,false])for(const scale of [1,2,3]){
    const a=surface({mirror,scale}),b=surface({mirror,scale,position:5});
    const h=identifyReceiver(a,b,{d:mirror?3:4});
    assert.equal(h.stride,scale);
    assert.equal(h.actor.color,12);assert.equal(h.goal.color,13);
    assert(!identifyReceiver(a,b,{d:mirror?4:3}));
  }
});
test('W215 P · redéfinir le domaine sur support continu après une arrivée apprise',()=>{
  for(const mirror of [true,false]){
    const see=(position,end,split)=>surface({position,end,split,mirror});
    const command={d:mirror?3:4},m=new Boundaries();
    const initial=identifyReceiver(see(4),see(5),command);
    const a=see(4,26),b=see(5,26);
    assert(!m.recover(a,b,command));
    m.learn(refresh(see(15),initial),command);
    assert.equal(m.recover(a,b,command).goal.color,13);
    assert(!m.recover(see(4,26,true),see(5,26,true),command));
  }
});
function chain(values,stride=1){
  const points=values.map((_,i)=>[i*stride,0]),ids=points.map(key);
  const items=new Map(values.map((v,i)=>[ids[i],{id:ids[i],open:v===true,samples:Array.isArray(v)?v:[0],p:points[i]}]));
  return {items,start:ids[0],target:ids.at(-1),stride};
}
const directions=[1,2,3,4];
test('W216 M · isoler les deux changements opposés de permission et suspendre la comparaison après déplacement',()=>{
  for(const n of [1,3,9]){
    const a=chain([true,true,false,true],n),b=chain([true,false,true,true],n);
    assert.deepEqual(consequence(a,b),[n+',0',2*n+',0']);
    assert(!consequence(a,{...b,start:n+',0'}));
    b.items.delete(n+',0');
    assert(!consequence(a,b));
  }
});
test('W216 P · intercaler une intervention entre deux traversées sans franchir une transition réfutée',()=>{
  for(const n of [1,3,6]){
    const a=chain([true,true,true,false,true],n),links=new Map([['reverse',[n+',0',3*n+',0']]]);
    const plan=blocked=>asCompletion(problemOf(a,directions,links,new Set(blocked)));
    assert.deepEqual(plan([]).steps,[4,4,'reverse',4,4]);
    assert(!plan([2*n+',0/'+3*n+',0']).steps);
    assert.deepEqual(plan([3*n+',0/'+2*n+',0']).steps,[4,4,'reverse',4,4]);
  }
});
test('W217 M · réidentifier un signe par son ensemble de traits et recalculer les occurrences encore inconnues',()=>{
  for(const n of [1,5]){
    const a=chain([true,[3,2,2],[0,3],[2,3],[3],true],n);
    const all=markedPlaces(a,0,new Set());
    assert.deepEqual(all.map(t=>t.peers),[1,2,2]);
    assert.equal(all[2].cost,5);
    const rest=markedPlaces(a,0,new Set([all[1].id]));
    assert.deepEqual(rest.map(t=>t.peers),[1,1]);
  }
});
test('W217 P · choisir une visite accessible et préserver une action pour éprouver sa conséquence',()=>{
  const s=chain([true,true,true,[4],true,[8],true]);
  const ask=(budget,prior)=>investigateVisit(s,0,directions,new Map(),new Set(),
    budget,new Set(),prior,acquisitionCounts());
  assert(!ask(3));assert.deepEqual(ask(4).steps,[4,4,4]);
  assert.equal(ask(10,'5,0').id,'3,0');
  assert.equal(s.items.get('3,0').open,false);
});
function transfers(count){
  const values=Array.from({length:count},(_,id)=>({id,kind:'token',group:'parcel',signs:[id%2,9]}));
  const instruments=[{input:'shift',signs:[9]}];
  return {values,instruments};
}
test('W218 M · substituer les bénéficiaires de même rôle en conservant la portée locale du refus',()=>{
  for(let n=2;n<=9;n++){
    const p=transfers(n);
    assert.equal(alternativesOf(p).out.length,n*(n-1));
    const {out}=alternativesOf({...p,refuted:(_,id)=>id===1});
    assert.equal(out.length,(n-1)**2);
    assert(out.every(x=>x.from!==1)&&out.some(x=>x.to===1));
    p.values[0].kind='unknown';
    assert.equal(alternativesOf(p).out.length,(n-1)*(n-2));
  }
});
test('W218 P · déduire le test préparatoire utile en conservant des gestes après son arrivée',()=>{
  const q={start:'entry',sites:['entry',0,1,'out'].map(id=>({id})),
    transitions:[{from:'entry',to:0,input:'start'},{from:1,to:'out',input:'finish'}]};
  const proposals=alternativesOf(transfers(2)).out;
  const ask=reserve=>means({goals:[{at:'out',reserve}],start:q.start,edges:q.transitions,proposals,
    remaining:5,limit:128,compositions:true,solve:examine(q)});
  assert.deepEqual(ask(2).best.steps,['start','shift','finish']);
  assert(!ask(3).best);assert.equal(q.transitions.length,2);
});
test('W219 M · reconnaître un cycle après un préfixe et rejeter une violation au tour suivant',()=>{
  for(let n=2;n<=9;n++){
    const ring=Array.from({length:n},(_,i)=>[i,1]);
    const readings=[[-1,0],...ring,...ring];
    const orbit=inferOrbit(readings);
    assert.equal(orbit.transient,1);assert.equal(orbit.period,n);
    assert(!inferOrbit([...readings,[0,0]]));
  }
});
test('W219 P · prévoir le nombre exact de réglages avant le rétablissement du passage',()=>{
  const p={start:'a',sites:[{id:'a'},{id:'b'}],goal:{at:'b'},transitions:[{input:'cross',from:'a',to:'b'}]};
  for(let n=2;n<=8;n++){
    const channel={index:0,transient:0,period:n,ids:['b'],input:'tune',states:Array.from({length:n},(_,i)=>[i])};
    const choice=conditioned(p,[channel],()=>true,v=>v===n-1);
    assert.deepEqual(asCompletion(choice).steps,[...Array(n-1).fill('tune'),'cross']);
    assert.equal(channel.index,0);
  }
});
const transfer={from:'a',to:'b',input:'shift'};
function combined(n,open){
  const sites=[{id:'a'},{id:'b'},{id:'c',need:Array.from({length:n},(_,i)=>'permit'+i)}];
  return {sites,start:'a',facts:open,inputs:[{input:'shift',flip:sites[2].need}],
    transitions:[{input:'exit',from:'b',to:'c'}],goal:{at:'c'}};
}
test('W220 M · intégrer les effets concomitants en préservant le mécanisme initial hors du contexte',()=>{
  const p=combined(3,[]),q=combinedConsequences(p,[transfer]);
  assert.deepEqual(q.transitions.find(t=>t.from==='a').flip,p.inputs[0].flip);
  assert.deepEqual(q.inputs[0].except,new Set(['a']));
  assert.equal(p.inputs[0].except,undefined);
  assert.equal(combinedConsequences({...p,inputs:[]},[transfer])?.transitions.length,2);
});
test('W220 P · vérifier la conséquence conjointe et recalculer le parcours si une précondition est déjà satisfaite',()=>{
  for(const n of [2,3,4]){
    const predict=facts=>examine(combined(n,facts),true)([transfer],'c',2,100);
    assert.deepEqual(predict([]).steps,['shift','exit']);
    assert(!predict(['permit0']).steps);
  }
});
