import test from 'node:test';
import assert from 'node:assert/strict';
import {residuals,replayResidual,traceDifference} from '../../src/gsa/factors/residuals.mjs';
import {provision,optimizeQueues,reduceFront} from '../../src/gsa/factors/ordered-resources.mjs';
import {reserve,selectionTest,allocationTests} from '../../src/gsa/factors/reservations.mjs';
import {predictBalance} from '../../src/gsa/factors/material-flow.mjs';

function finite(edges,terminals){
  return {initial:'start',terminal:v=>terminals[v],choices:v=>Object.keys(edges[v]??{}),step:(v,a)=>edges[v]?.[a]};
}
test('equal completion languages can hide a difference in the measure conserved',()=>{
  const graph=finite({start:{cold:'a',dry:'b',wet:'c',rest:'d'},a:{ship:'low',hold:'lost'},
    b:{hold:'lost',ship:'high'},c:{ship:'high',hold:'lost'},d:{keep:'e'},e:{ship:'peak'}},
    {low:{won:true,value:2},high:{won:true,value:3},peak:{won:true,value:90},lost:{won:false}});
  const {moves,root,report}=residuals(graph);
  assert.deepEqual(moves,['dry','ship']);
  assert.equal(report.successes,'4');
  assert.equal(report.equivalent,1);
  assert.equal(report.caution,1);
  const along=x=>replayResidual(root,[x,'ship']);
  assert.equal(traceDifference(along('cold'),along('wet')).creditOnly,1);
  const comparison=traceDifference(along('wet'),along('dry'));
  assert.equal(comparison.sameFuture,1);
  assert.equal(comparison.again,2);
  assert.equal(along('rest').blocked,1);
});
test('no claim under ambiguity, missing transitions, cycles or incomplete budgets',()=>{
  const graph=finite({start:{skip:'a',via:'b'},b:{go:'a'},a:{finish:'t'}},{t:{won:true,value:1}});
  assert.equal(residuals(graph,{maxDepth:2}).incomplete,'depth');
  assert.equal(residuals(graph,{limit:3}).incomplete,'limit');
  assert.equal(residuals({...graph,step:()=>null}).incomplete,'unknown');
  assert.equal(residuals({...graph,step:()=>graph.initial}).incomplete,'cycle');
  assert.equal(residuals({...graph,choices:()=>[]}).incomplete,'dead end');
  assert.equal(residuals({...graph,choices:s=>graph.choices(s).flatMap(a=>[a,a])}).incomplete,'ambiguous');
  assert.equal(residuals(graph).report.cost,2);
});
test('sharing states never loses multiplicities of histories',()=>{
  const r=residuals({initial:0,choices:()=>['wait','observe'],step:n=>n+1,
    terminal:n=>n===80?{won:true,value:0}:null});
  assert.equal(r.report.successes,String(2n**80n));
  assert.equal(r.report.edges,160);
});
test('independent enumeration checks words, order, quota, neutral moves and outcome',()=>{
  let verified=0,better=0,required=0;
  for(const labels of [[0,1,2],['r','s','t']]){
    const [a,b,c]=labels,rel=[[a,b],[b,c],[c,a]];
    for(const mode of [{},{reverse:true},{tie:'keep'},{consume:true}])
    for(const first of labels)for(const second of labels)for(const last of labels){
      const stages=[{left:[a,b,a,c],right:[first],supply:2},{right:[second,b],supply:1},{right:[last,a,b],supply:0}];
      const values=[];
      for(const x of labels)for(const y of labels)for(const z of labels){
        const seq=[[x,y],[z],[]];
        let left=stages[0].left;
        for(const [i,s]of stages.entries()){
          left=reduceFront(left,s.right,rel,mode).left;
          if(!left.length)break;
          left=left.concat(seq[i]);
        }
        if(left.length)values.push(left.length);
      }
      const start=provision(stages,rel,labels,mode);
      assert.equal(!!start,!!values.length);
      if(!start)continue;
      const {analysis:q}=optimizeQueues(stages,rel,labels,mode,start);
      assert.equal(q.value,Math.max(...values));
      assert.equal(q.successes,String(values.length));
      assert.equal(q.variants.length,3);
      verified++;
      better+=Number(q.changed);
      required+=q.variants.filter(t=>t.omit!=null).length;
      assert.equal(optimizeQueues(stages,rel,labels,mode,start,{limit:1}),undefined);
    }
  }
  assert.ok(verified>100&&better>0&&required===verified*3);
});
test('replacement and release are distinct hypotheses and a suppressed conversion may be dispensable',()=>{
  const scene={rules:[{from:[2,2],to:[3,1],slots:0}],goals:[{c:3}]};
  const state={stock:[[2,2],[3,0],[1,1]],given:[false],loads:[[null,null]],hand:null};
  const actions=[{op:'take',c:2},{op:'place',rule:0,seat:0,c:2},{op:'take',c:2},
    {op:'place',rule:0,seat:1,c:2},{op:'operate',rule:0},{op:'take',c:3},{op:'deliver',c:3,i:0}];
  let next=state;
  const path=actions.map(action=>{
    const state=next;
    next=predictBalance(scene,state,action);
    return {state,action,expected:next};
  });
  const q=selectionTest(scene,path);
  assert.ok(q.returns&&q.alternate.rejoined);
  assert.equal(q.trials.trials[0].stopped,1);
  assert.equal(q.trials.trials[1].changes.complete,'same');
  const held=path[0].expected;
  assert.equal(reserve(held,2,{release:false}),undefined);
  assert.equal(reserve(held,1,{replace:false}),undefined);
  assert.deepEqual(reserve(held,2),state);
  assert.equal(reserve(held,3),undefined);
  assert.deepEqual(allocationTests(scene,path)[0].missing,[[3,1]]);
  assert.ok(allocationTests(scene,[{...path[0],state:{...state,stock:[[2,2],[3,1],[1,1]]}},...path.slice(1)])[0].covered);
});
