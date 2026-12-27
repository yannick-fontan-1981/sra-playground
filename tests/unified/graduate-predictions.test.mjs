import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scopePredictions,suffix} from '../../scripts/unified/graduate-predictions.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';
import {measures} from '../../scripts/unified/graduate-measures.mjs';
import {decode} from '../../scripts/unified/distill-records.mjs';
import {anchorRows} from '../../scripts/unified/graduate-depth.mjs';

test('a hidden member is never inferred from its eventual label',()=>{
 const index={q:{colors:[2,5,8],line:[1,3,5].map(x=>({point:[x,2]}))},
    other:{line:[5,8,2].map((color,i)=>({color,point:[i,0]}))}};
 const partition=[[0,1,2],[3],[4,5]];
 const predict=candidates=>scopePredictions(index,{partition,candidates});
 const pairs=predict([0,3]);
 assert.deepEqual(pairs.map(a=>a.expected),[null,'restricted',null,null,'local','restricted']);
 assert.deepEqual(pairs[1].command.p,[2,0]);
 assert.equal(predict([3])[2].expected,'credit');
 assert.equal(predict([2])[0].expected,'global');
 assert.equal(predict([0,2])[0].expected,'global');
});

test('a different commitment preserves the subsequent orders even if they lead to depletion',()=>{
 const activate={d:5},a={d:6,p:[5,1]},b={d:6,p:[6,1]};
 const stages=[{right:[]},{right:[0,0]}];
 const model={display:{stages},legend:{rel:[[1,0]],controls:[{point:a.p},{point:b.p}]}};
 const path=[{phase:'supply',i:0,next:1,command:b,before:{left:[0]}},
   {phase:'reduce',i:1,next:1,terminal:true,command:activate}];
 const keep=digest(path);
 assert.equal(suffix({path},model,b).at(-1).expected,'credit');
 assert.equal(suffix({path},model,a).at(-1).expected,'depleted');
 assert.equal(digest(path),keep);
});

test('both retrospective reports bind exact levels and separate undecidable forecasts from successful ones',()=>{
 const tag='U162d',details=measures([tag]);
 const {records}=read(evidence+tag+'-projection.json.gz');
 for(const t of records){
   const d=read('docs/unified/distillation/graduates/'+t.code+'.json');
   const name=t.code==='DICO'?'U161j':'U162b';
   const item=read(evidence+name+'-graduates.json.gz').cases.find(g=>g.code===t.code);
   const source=read(evidence+name+'-results.json.gz').arms.at(-1).rows.find(g=>g.code===t.code);
   assert.equal(source.hash,t.source);
   assert.equal(anchorRows({...item,source},d).length,t.levels.length);
   assert.equal(details.get(t.code).source,t.source);
   assert.equal(t.rows.length,source.steps.length);
   for(const row of t.rows){
     assert.equal(row.main.signature,source.steps[row.i].after);
     const h=item.trace.events[row.i+1];
     assert.equal(row.main.film,source.steps[row.i].film??digest([decode(h.frame,h.w)]));
     assert.equal(row.branches.length,3);
     for(const trial of [row.main,...row.branches]){
       if(trial.expected===null)assert.equal(trial.verdict,'uncertain');
       if(trial.verdict==='match')assert.deepEqual(trial.actual,trial.expected);
     }
   }
 }
})
