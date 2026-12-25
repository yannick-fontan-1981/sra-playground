import assert from 'node:assert/strict';
import {intervene} from './intervene.mjs';
import {save,baseline,game,digest} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {TransferHierarchy} from '../../src/gsa/transfer-hierarchy.mjs';
import {act,click,numberOf} from '../../src/gsa/law-program.mjs';
import {postState,layeredPosts} from '../../src/gsa/layered-posts.mjs';
import {transaction,stamp,compileTransfers} from '../../src/gsa/ordered-transactions.mjs';
const [code,file]=process.argv.slice(2);
const point=(m,i)=>m.point([m.posts[i].x,m.bottom]);
function* alternatives(m,b){
  for(let i=0;i<m.posts.length;i++)yield click(point(m,i));
  if(b.o.available_action_refs.includes('ACTION7'))yield act(7);
}
function analyze(m,b,c,next,credit){
  const i=numberOf(c)===7?-1:m.posts.findIndex((t,j)=>point(m,j)[0]===c.data.x);
  const z=transaction(m,m.s,i);
  const v=postState(m,credit?next.film[0]:next.rows);
  return {i,kind:z.kind,before:m.s,expected:z.s,actual:v,frames:next.film.length,
    matches:[credit===z.won,v?stamp(v)===stamp(z.s):null]};
}
// Insert one or two surplus transfers that start and end at the same
// arrangement. Terminal priority is tested separately from the strict plan.
async function detour(extra){
  const g=baseline.find(t=>t.code===code),h=dispatcher(g.seed),limits=game.get(code).budgets;
  const episodes=[];
  try{
    let r=await h.send({type:'load',code,level:1});
    for(let l=1;l<=g.levels;l++){
      const m=layeredPosts(r.frame),start=digest(r.frame),memo=new Map();
      const {actions}=compileTransfers(m,m.s,memo,limits[l-1]);
      const [a,b]=actions,via=m.posts.findIndex((t,i)=>i!==a&&i!==b);
      const script=extra===1?[a,via,via,b,...actions.slice(2)]:[a,b,b,a,...actions];
      const events=[];
      let won=false,restored=false;
      for(let j=0;j<script.length;j++){
        const i=script[j],z=transaction(m,m.s,i),[x,y]=point(m,i);
        r=await h.send({type:'action',actionId:6,data:{x,y}});
        won=r.levelsCompleted===l;
        const v=postState(m,won?r.frames[0]:r.frame);
        events.push({i,kind:z.kind,won,forecast:z.won,expected:z.s,actual:v,frames:r.frames.length});
        if(won)break;
        assert(v);
        if(!v.spent&&m.s.spent&&stamp(v)===stamp(m.initial)){
          assert.equal(digest(r.frame),start);
          assert(!restored);
          restored=true;
          const replay=compileTransfers(m,v,memo,limits[l-1]-events.length);
          assert(replay);
          script.splice(j+1,script.length,...replay.actions);
        }
        m.s=v;
      }
      assert(won);
      episodes.push({l,start,extra,restored,planned:actions.length,events});
    }
  }finally{h.close()}
  return episodes;
}
const out=await intervene(code,TransferHierarchy,alternatives,analyze);
const cases=[...await detour(1),...await detour(2)];
save(file,{...out,cases});
console.log(out.path.length,out.trials.length,out.undo,out.rebuilt);
for(const [k,a] of Object.entries(Object.groupBy(out.trials,t=>t.kind)))
  console.log(k,a.length,a.filter(t=>!t.matches.every(Boolean)).length);
for(const t of cases)console.log(t.l,t.extra,t.restored,t.events.length,
  t.events.filter(e=>e.won!==e.forecast||!e.actual||stamp(e.actual)!==stamp(e.expected)).length);
