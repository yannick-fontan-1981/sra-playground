import {test} from 'node:test';
import assert from 'node:assert/strict';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';
import {inferSources,anticipateSign,verifySign} from '../../../src/gsa/knowledge/atlas/reflected-agents.mjs';
const book=compileAtlas();
const source=(floor,reciprocal=true)=>({floor,reciprocal});
test('Geometry disambiguates support only with an independent prediction of the location',()=>{
  const worlds=[
    [[source('ground'),source('ground')],-1],
    [[source('unknown'),source('ground')],-1],
    [[source('gap'),source('ground',false)],-1],
    [[source('gap'),source('unknown')],-1],
    [[source('gap'),source('ground'),source('ground')],-1],
    [[source('gap'),source('ground'),source('ground',false)],1],
    [[source('gap'),source('ground',false),source('ground')],2],
    [[source('gap'),source('ground')],1],
    [[source('ground'),source('gap')],0]
  ];
  for(const [rows,selected]of worlds){
    const b=structuredClone(rows);
    const proof=inferSources(rows,account(book));
    assert.equal(proof.selected,selected);
    assert.deepEqual(proof,inferSources(rows,directAccount({limit:32})));
    assert.deepEqual(rows,b);
  }
  const [ambiguous]=worlds[5];
  assert.equal(inferSources(ambiguous,account(book),{dropGeometry:true}).selected,-1);
  assert.equal(inferSources(ambiguous,account(book),{dropFooting:true}).selected,-1);
  assert.equal(inferSources(worlds[2][0],account(book),{dropGeometry:true}).selected,1);
  const disabled=account(book,{withdraw:['reasoning.deduction.contrapose']});
  assert.equal(inferSources(ambiguous,disabled),undefined);
  assert.throws(()=>createLearner({dropGeometry:true}));
});

function geometry(w,h,origin,dir,n,color=6,d=3) {
  const count=w*h;
  const step=[[0,0],[0,-1],[0,1],[-1,0],[1,0]].map(([dx,dy])=>
    Array.from({length:count},(_,i)=>{
      const x=i%w+dx,y=Math.floor(i/w)+dy;
      return x<0||x>=w||y<0||y>=h?-1:x+y*w;
    }));
  const along=k=>Array.from({length:n}).reduce(a=>step[k][a],origin);
  const start=along(dir[0]),end=along(dir[1]);
  const fill=c=>Array.from({length:d},()=>Array(d).fill(c));
  const g={w,h,step,wall:[],barrier:[],reflectors:[{directions:dir}],cells:[]};
  const state={agents:[start],turn:0,crates:[],bridges:[],mirrors:[origin],threats:[]};
  const casting={choices:[{source:0,material:color},{source:1,reciprocal:true}],selected:1};
  const m={g,surface:{casting}};
  g.cells[end]={x:0,y:0,lines:fill(9)};
  const rows=fill(9),after=fill(9);
  const mid=d>>1;
  for(const i of [0,d-1])after[i][mid]=after[mid][i]=color;
  const f={projections:[{state},{state:{...state,agents:[origin]}}],indices:[0]};
  return {m,f,rows,after,start,end};
}
test('A predicted companion sign uses only live causes, independent of orientation and pigment',()=>{
  for(const dir of [[1,3],[4,2],[2,3],[1,4]])for(const d of [3,5,7])for(const color of [0,8]){
    const {m,f,rows,after,start,end}=geometry(11,9,49,dir,2,color,d);
    const budget={tests:200};
    const probe=anticipateSign(m,f,budget,rows);
    assert.deepEqual([probe.from,probe.site,probe.hue],[start,end,color]);
    assert.equal(budget.tests,178);
    assert.equal(anticipateSign(m,f,{tests:21},rows),undefined);
    assert.equal(anticipateSign(m,f,budget,after),undefined);
    f.indices.push(1);
    assert.equal(anticipateSign(m,f,budget,rows),undefined);
    assert.equal(verifySign(m,probe,after).status,'corroborated');
    f.indices.pop();
    assert.equal(anticipateSign(m,f,budget,rows),undefined);
  }
});
test('An absent or contradicted companion is not evidence for the rival participant',()=>{
  const {m,f,rows}=geometry(9,9,40,[1,4],2);
  const probe=anticipateSign(m,f,{tests:100},rows);
  assert.equal(verifySign(m,probe),undefined);
  const result=verifySign(m,probe,rows);
  assert.equal(result.status,'unconfirmed');
  assert.equal(m.surface.casting.selected,1);
});
