import test from 'node:test';
import assert from 'node:assert/strict';
import {alternatives} from '../../src/gsa/factors/search.mjs';
import {Transformations,deriveNext,inferRole,congruent} from '../../src/gsa/factors/substitution.mjs';
import {shapeChange,form} from '../../src/gsa/factors/orbits.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {inspect} from '../../src/gsa/factors/instruments.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';

const make=tokens=>({tokens,a:3,b:3,mass:tokens.filter(x=>x>=0).length});
const a=make([3,1,-1,-1,1,-1,1,1,-1]);
const b=make([3,1,-1,1,-1,1,1,1,1]);
const spin=x=>shapeChange(x,{d:5,palette:[]});
const dye=x=>shapeChange(x,{d:0,palette:[[1,7]]});
const cold=(x,p=[5,6])=>({...x,p,identity:form(x),palette:[...new Set(x.tokens.filter(t=>t>=0))].sort().join(','),scale:1});

test('a property requested by a comparison can motivate a test without supplying the answer',()=>{
  const memory=new Transformations();
  const need=spin(dye(b));
  const trial=deriveNext(memory,{role:'rewrite'},a,need);
  assert(trial.unseen);
  assert.deepEqual(trial.choices,[]);
  assert.equal(form(trial.x),form(b));
  const paint=deriveNext(memory,{role:'paint'},trial.x,need);
  assert.equal(form(paint.x),form(dye(b)));
  assert(!deriveNext(memory,{role:'orient'},a,need));
  const rotate=deriveNext(memory,{role:'orient'},paint.x,need);
  assert.equal(form(rotate.x),form(need));
  assert(rotate.unseen);
});
test('substitution on a new appearance has an older witness and can be ablated',()=>{
  const memory=new Transformations(),operator=memory.add('first',a,b,'event');
  assert.equal(inferRole(operator),'rewrite');
  const marker={operator,role:'rewrite'},x=dye(spin(a)),y=dye(spin(b));
  const next=deriveNext(memory,marker,x,y);
  assert(!congruent(x,y));
  assert.equal(next.method,'analogy');
  assert.equal(form(next.x),form(y));
  assert.deepEqual(next.related,['event']);
  assert(deriveNext(memory,marker,x,y,{noSubstitute:true}).unseen);
  memory.add('first',a,spin(b),'rival');
  const conflict=deriveNext(memory,marker,a,b);
  assert.equal(conflict.x,undefined);
  assert.equal(conflict.choices.length,2);
});
test('a faint subfigure cannot suppress a conserved attribute or an exact agreement',()=>{
  const display=cold(a),target=cold(spin(b),[9,9]);
  const piece=cold(make([-1,1,-1,1,-1,1,1,1,1])),complete=cold(b);
  const v={display,target};
  assert.equal(inspect(null,[target,piece,complete])(v).after,piece);
  assert.equal(inspect(null,[target,piece,complete],true)(v).after,complete);
  assert(inspect(null,[target,piece,complete,cold(spin(b))],true)(v).acquired);
});
test('a less direct arrival retaining a necessary resource survives beside an earlier cheaper arrival',()=>{
  const initial={p:0,left:2};
  const op=(a,b,cost,left)=>({command:b,project:t=>{
    if(t.p!==a||t.left<cost)return;
    return {state:{p:b,left:left??t.left-cost},cost};
  }});
  const ops=[op(0,2,1),op(0,1,1,3),op(1,2,1),op(2,3,2)];
  const goal={holds:t=>t.p===3,worth:()=>1,charge:()=>0};
  const options={identify:t=>t.p,remaining:4};
  assert.equal(alternatives(initial,ops,[goal],options).paths.length,0);
  const guided={...options,estimate:t=>3-t.p,complete:goal.holds,
    dominates:(a,b)=>a.cost<=b.cost&&a.state.left>=b.state.left};
  const winner=alternatives(initial,ops,[goal],guided).paths[0];
  assert.deepEqual(winner.path.map(t=>t.command),[1,2,3]);
  assert.equal(alternatives(initial,ops,[goal],{...guided,remaining:3}).paths.length,0);
});
test('the previous checkpoint, recruitment, analogy, history and search can still be tested separately',()=>{
  assert(!configuration('factoredaccord').recruit);
  assert(configuration('factoredcomposition').recruit);
  const cfg=configuration('factoredcompositionwithouttransportguiderim');
  assert(cfg.noSubstitute&&cfg.noGuide&&cfg.noRim&&!cfg.noNovel);
  assert(!configuration('factoredcompositionwithoutstructure').recruit);
  assert.deepEqual(withdrawals('factoredcompositionwithoutnovelcourseretain'),['novel','course','retain']);
});
test('changing the order of the second search need not change its allowance',()=>{
  const other=configuration('factoredcompositionwithoutestimate');
  assert(other.recruit&&other.noEstimate&&!other.noGuide&&!other.noWidth);
  const prior=configuration('factoredcompositionwithoutguidewidth');
  assert(prior.noWidth&&prior.noGuide&&!prior.noEstimate);
});
