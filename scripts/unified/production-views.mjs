// Audit the same observed transaction under all reflections/rotations.
// This verifies readings and projections on a public trajectory. It is
// distinct from the autonomous run in each of the two measured views.
import assert from 'node:assert/strict';
import { replay } from './replay.mjs';
import { read,game,evidence } from './harness.mjs';
import { orientations } from '../../src/gsa/visual-axes.mjs';
import { readProduction,readStock } from '../../src/gsa/resource-display.mjs';
import { compilePlan,predictBalance,locate } from '../../src/gsa/workshop.mjs';

const path=process.argv[2]??evidence+'U55i-native-runs.json.gz';
const row=read(path).rows.find(r=>r.code==='CRAF');
const views=[];
let n=0,first=0;
const proof=await replay(row,(before,after,i,s)=>{
  if(!i||row.steps[i-1].level!==s.level)first=i;
  for(const [v,{local,point}]of [...orientations(before.frame)].entries()){
    if(i===first){
      const scene=readProduction(local);
      const {state}=readStock(local,scene);
      const {actions}=compilePlan(scene,state,game.get(row.code).budgets[s.level-1]);
      views[v]={scene,actions,expected:state};
    }
    const q=views[v],observed=readStock(local,q.scene);
    assert.deepEqual(observed.state,q.expected);
    const a=q.actions[i-first];
    const {x,y}=locate(q.scene,observed,a).data;
    assert.deepEqual(point([x,y]),[s.point.x,s.point.y]);
    q.expected=predictBalance(q.scene,observed.state,a);
    assert.equal(q.expected.given.every(Boolean),after.levelsCompleted>before.levelsCompleted);
    n++;
  }
});
assert.equal(n,proof.count*8);
console.log(proof.physical,proof.reached,n);
