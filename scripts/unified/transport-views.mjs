// Shadow the public replay in eight frames of reference. Each reader
// sees only the current observation when constructing a proposal.
import assert from 'node:assert/strict';
import { replay } from './replay.mjs';
import { read,game,evidence } from './harness.mjs';
import { orientations } from '../../src/gsa/visual-axes.mjs';
import { Conveyor } from '../../src/gsa/conveyor.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const file=process.argv[2]??evidence+'U55k-native-runs.json.gz';
const row=read(file).rows.find(r=>r.code==='GARE');
const subjects=Array.from({length:8},()=>new Conveyor({options:{transport:{}},knowledge:new Knowledge()}));
let n=0,left=0;
const board=(rows,i)=>({left,rows,o:{available_action_refs:['ACTION6'],observation_ref:'seen/'+i}});
const proof=await replay(row,(before,after,i,s)=>{
  if(!i||row.steps[i-1].level!==s.level){
    left=game.get(row.code).budgets[s.level-1];
    for(const bot of subjects){
      bot.boundary();
      bot.world.scope='scene/'+s.level;
    }
  }
  const future=[...orientations(after.frame)];
  for(const [v,{local,point}]of [...orientations(before.frame)].entries()){
    const bot=subjects[v],b=board(local,i);
    const p=bot.propose(b);
    assert(p);
    const {x,y}=p.command.data;
    assert.deepEqual(point([x,y]),[s.point.x,s.point.y]);
    const credit=after.levelsCompleted>before.levelsCompleted;
    assert.equal(p.induction.intent.inference.terminal,credit);
    const result=bot.observe({trial:{source:b.o.observation_ref,action:p.command},credit,
      after:board(future[v].local,i+1)});
    assert(result.used&&result.matched);
    n++;
  }
  left--;
});
assert.equal(n,8*proof.count);
console.log(proof.physical,proof.reached,n);
