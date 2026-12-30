import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key,unit} from '../../src/gsa/factors/scene.mjs';
import {controlledRelations} from '../../src/gsa/factors/controlled-relations.mjs';
import {reviseRelations} from '../../src/gsa/factors/variable-participants.mjs';
import {changeInParticipation} from '../../src/gsa/factors/participation-change.mjs';
import {MovingSupport} from '../../src/gsa/factors/participant-support.mjs';
import {pairedCues} from '../../src/gsa/factors/contact-alignment.mjs';
import {surveyNext} from '../../src/gsa/factors/instrument-conditions.mjs';
import {enclosedBy} from '../../src/gsa/factors/relative-alignment.mjs';
import {situatedRoute} from '../../src/gsa/factors/indirect-move.mjs';

function row(values){
  const items=new Map(values.map((v,i)=>[i+',0',{id:i+',0',p:[i,0],samples:[v],open:v===1}]));
  return {items,start:'0,0',target:(values.length-1)+',0',stride:1};
}
const options=()=>({background:0,menu:[1,2,3,4,6],links:new Map(),blocked:new Set(),barred:new Set(),local:new Set()});
const channel={input:'dial',ids:['1,0'],states:[['3'],['5']],period:2,transient:0,index:0};
function substitutions(reverse=false,duplicate=false){
  const terms=[{id:'3,0',value:'3'},{id:'6,0',value:'5'}];
  if(duplicate)terms.push({id:'9,0',value:'5'});
  const witness={input:'read',from:reverse?'3,0':'1,0',to:reverse?'1,0':'3,0'};
  return controlledRelations({terms,witnesses:[witness],processes:[channel]});
}
test('W221 M · faire varier le participant de départ ou d’arrivée et conserver les ambiguïtés',()=>{
  for(const reverse of [false,true]){
    const {edges}=substitutions(reverse);
    assert.equal(edges[1].changed,true);
    assert.equal(edges[1][reverse?'from':'to'],'6,0');
    const unsure=substitutions(reverse,true);
    assert.equal(unsure.edges.length,1);assert.equal(unsure.unresolved[0].count,2);
  }
});
test('W221 P · prédire un nouveau partenaire seulement dans la phase qui permet de le sélectionner',()=>{
  const field=row([1,3,0,3,0,0,5,1]);
  const q={...substitutions(),marked:[]};
  const run=remaining=>reviseRelations({...options(),field,channels:[channel],remaining},new Set(field.items.keys()),q);
  const {best}=run(4);
  assert.deepEqual(best.steps.slice(-2),['read',4]);assert(best.steps.indexOf('dial')<2);
  assert.equal(best.uses[0].relation.condition,1);
  assert.equal(best.uses[0].relation.to,'6,0');
  assert(!run(3).best);assert.equal(channel.index,0);
});

function change(enabled,shift=0){
  const state=(reading,subject=0,other=2)=>({subject,other,relation:'pair',reading});
  return {untreated:{input:'push',before:state(false),after:state(false,1,enabled?2:3)},
    intervention:{input:'bind',before:state(false),after:state(true)},
    treated:{input:'push',before:state(true,shift),after:state(true,1,enabled?3:2)}};
}
test('W222 M · établir attachement ou détachement à partir du même mouvement à état restauré',()=>{
  for(const v of [true,false]){
    const t=changeInParticipation(change(v));
    assert.equal(t.status,'changed');assert.equal(t.enabled,v);assert.equal(t.disabled,!v);
    assert.equal(changeInParticipation(change(v,1)).status,'unmatched');
  }
});
test('W222 P · exploiter une liaison contrôlée en intégrant le déplacement commun à un trajet',()=>{
  for(const coupled of [true,false])for(const left of [4,5]){
    const rows=[[1,9,9,7,4],[0,2,7,0,0],[0,0,0,0,0]];
    const scene=scan(rows),body=scene.label([1,1]),partner=scene.label([1,0]);
    const binding={field:{color:0,bbox:[0,0,4,2]},actor:scene.label([0,0]),goal:scene.label([4,0]),signatures:[]};
    const lesson={body,partner,sites:new Map([['1,1',[1,1]],['2,1',[2,1]]]),moves:new Map([['carry',[1,0]]])};
    const m=new MovingSupport(undefined,{coupled});
    const option=m.choose({...options(),scene,binding,lesson,field:row([1,9,9,7,1]),left,visited:new Set(),
      candidates:new Map([[4,{command:{d:4}}]]),actual:v=>v});
    assert.equal(!!option,left===5&&coupled);
    assert.equal(m.stats.plans,Number(left===5&&coupled));
    if(m.plan)assert.deepEqual(m.plan.steps,[4,4,'carry',4,4]);
  }
});

const cross=[1,2,3,4].map(i=>({heading:i,values:[0,i]}));
test('W223 M · associer des indications malgré changement de repère et réfuter une association incohérente',()=>{
  for(let scale=1;scale<=4;scale++)for(const sign of [-1,1]){
    const controls=cross.map(({heading:i})=>{
      const [x,y]=unit[i];
      return {input:'v'+i,point:[19+scale*y,13+sign*scale*x],values:[i,8,8]};
    });
    assert.deepEqual(pairedCues(cross,controls.reverse()).map(t=>t.input),['v1','v2','v3','v4']);
    controls[0].point[0]++;
    assert(!pairedCues(cross,controls));
  }
});
test('W223 P · éprouver une direction qui sépare les axes possibles et garder le coût du retour',()=>{
  const sites=cross.map(t=>({...t,input:t.heading}));
  const moves=new Map([[1,[2,0]]]),tried=new Set([1]);
  const test=surveyNext(sites,moves,tried,3);
  assert([3,4].includes(test.site.input));assert.equal(test.rivals.length,2);
  assert(!surveyNext(sites,moves,tried,2));
  moves.set(test.site.input,[0,-2]);tried.add(test.site.input);
  assert.equal(surveyNext(sites,moves,tried,3).rivals.length,1);
});
test('W224 M · distinguer un contour fermé d’une encoche à dimensions identiques',()=>{
  for(const size of [3,5,7,9])for(const opened of [false,true]){
    const rows=Array.from({length:size+4},()=>Array(size+7).fill(0));
    for(let i=1;i<=size;i++)rows[1][i]=rows[size][i]=rows[i][1]=rows[i][size]=4;
    if(opened)rows[1][2]=0;
    rows[2][size+3]=6;
    const s=scan(rows);
    assert.equal(enclosedBy(s.label([size+3,2]),s.label([1,1])),!opened);
  }
});
test('W224 P · prévoir le coût du changement de commande et conserver le premier site utilisable',()=>{
  for(const price of [1,3,7]){
    const solve=left=>situatedRoute({start:[1,1],actor:'b',directions:new Map([['a',[1,0]],['b',[0,1]]]),
      prepare:(from,to)=>({end:to,actions:from===to?[]:Array(price).fill({input:'pay'})}),
      allowed:(_,p)=>p[0]<=3&&p[1]<=3,achieved:p=>key(p)==='3,3',left});
    assert.deepEqual(solve(4+price).steps.map(u=>u.input),['b','b',...Array(price).fill('pay'),'a','a']);
    assert(!solve(3+price).steps);
  }
});
