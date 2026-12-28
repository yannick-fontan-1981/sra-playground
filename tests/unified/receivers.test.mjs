import assert from 'node:assert/strict';
import test from 'node:test';
import {peerWindows} from '../../src/gsa/factors/visible-windows.mjs';
import {relocate} from '../../src/gsa/factors/carrier.mjs';
import {deriveNext,jointEffect,Transformations} from '../../src/gsa/factors/substitution.mjs';
import {form} from '../../src/gsa/factors/orbits.mjs';

test('related windows can contain a different number of marks, tools on other supports are separate',()=>{
  const rows=[[7,1,7,0,2,3,7,0,7,4,7],
              [1,7,1,0,2,7,7,0,4,7,4]];
  const view={rows,label:([i,j])=>({i:j*11+i})};
  const glyph=(i,bg)=>{
    const tokens=rows.flatMap(r=>r.slice(i,i+3).map(t=>t===bg?-1:t));
    const r={p:[i+1,0],a:3,b:2,scale:1,bbox:[i,0,i+2,1],tokens};
    r.identity=form(r);return r;
  };
  const x=glyph(0,7),y=glyph(4,7),z=glyph(8,4);
  const variable={bbox:[0,6,8,9]};
  assert.deepEqual(peerWindows(view,variable,x,[z,y,x]),[x,y]);
  view.remembered=t=>t===y;
  assert.deepEqual(peerWindows(view,variable,x,[x,y,z]),[x]);
});
test('an actual effect can be known even if it breaks an existing agreement',()=>{
  const a={a:2,b:1,tokens:[1,2]},b={a:2,b:1,tokens:[3,2]};
  const memory=new Transformations();
  const operator={observed:new Map([[form(a),new Map([[form(b),b]])]])};
  const t={operator,role:'paint'};
  assert.equal(jointEffect(memory,t,a,[a]).x,b);
  operator.observed.get(form(a)).set(form(a),a);
  assert.equal(jointEffect(memory,t,a,[b]),undefined);
});

test('a new view must identify a single compatible public carrier independently of the desired pose',()=>{
  const prior={rate:3,sign:[1,1],parts:[{kind:'coat'},{kind:'handle'}]};
  const live={...prior,center:[9,4],parts:[{kind:'handle'}]};
  const other={...live,center:[9,7]};
  assert.deepEqual(relocate(prior,[live,{...other,rate:2}]),live.center);
  assert(!relocate(prior,[live,other]));
  assert(!relocate(prior,[{...live,parts:[{kind:'handle',assumed:true}]}]));
});
test('a rule can operate before a prerequisite change of family without imagining the result',()=>{
  const observed=new Map(),x={a:2,b:2,tokens:[3,3,3,-1]},y={...x,tokens:[3,-1,3,3]};
  const target={a:2,b:2,tokens:[5,-1,-1,5]};
  const t={role:'orient',operator:{observed}};
  const memory={predict:()=>[y]};
  assert.equal(deriveNext(memory,t,x,target),undefined);
  assert.equal(deriveNext(memory,t,x,target,{},true).x,y);
  assert.equal(deriveNext({predict:()=>[]},t,x,target,{},true),undefined);
});
