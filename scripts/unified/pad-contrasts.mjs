// No target guides enter the decision or the return. Reconstruct the
// alternating substrate in non-body cells of the playing field only.
// The solver must identify all controls and positions on its own.
import assert from 'node:assert/strict';
import {baseline,digest,game,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {dialBoard,bodyPoint} from '../../src/gsa/dial-board.mjs';
import {DifferentialPads} from '../../src/gsa/differential-pads.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),log=[],lab=new DifferentialPads(new Knowledge());
function withoutHints(m,r){
  const out=r.map(row=>row.slice()),k=Math.floor(m.unit/2);
  for(let i=0;i<m.size[0];i++)for(let j=0;j<m.size[1];j++){
    const [x,y]=bodyPoint(m,[i,j]),square=[];
    for(let v=-k;v<=k;v++)for(let u=-k;u<=k;u++)square.push(m.point([x+u,y+v]));
    const body=square.map(([a,b])=>r[b][a]).filter(c=>m.inks.has(c));
    if(body.length>square.length/2)continue;
    for(const [a,b] of square)out[b][a]=m.colors[(i+j)%2];
  }
  return out;
}
try{
  let r=await host.send({type:'load',code,level:1}),ref=0;
  for(const limit of game.get(code).budgets){
    lab.boundary();
    const m=dialBoard(r.frame),events=[];
    const publicView=(v,left,credit=false)=>{
      const rows=credit?v.frame:withoutHints(m,v.frame);
      return {rows,inputs:[],left,o:{observation_ref:'v'+ ++ref,frame_hash:digest(rows),
        levels_completed:v.levelsCompleted,available_action_refs:v.availableActionIds.map(i=>'ACTION'+i)}};
    };
    let b=publicView(r,limit);
    assert.equal(dialBoard(b.rows).marks.length,0);
    for(let i=0;i<limit;i++){
      const proposal=lab.propose(b);
      assert(proposal);
      const action=proposal.command,questions=lab.issue(b,{action},proposal);
      const after=await host.send({type:'action',actionId:Number(action.action_ref.slice(6)),data:action.data});
      const credit=after.levelsCompleted>r.levelsCompleted;
      const next=publicView(after,b.left-1,credit);
      const observed=lab.observe(b,{action},next,credit,proposal);
      events.push({action,questions,observed,evidence:proposal.evidence,credit,
        before:b.o.frame_hash,after:next.o.frame_hash,physical:digest(after.frame)});
      b=next;r=after;
      if(credit)break;
    }
    assert(events.at(-1).credit);
    console.log(r.levelsCompleted,events.length,limit,events.filter(t=>t.observed.matched===false).length);
    log.push({limit,events});
  }
  assert.equal(r.state,'WIN');
} finally {host.close()}
if(file)save(file,{code,variant:'no guides, isolated pilot',log});
