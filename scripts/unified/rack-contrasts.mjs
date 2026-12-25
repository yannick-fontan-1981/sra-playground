import {game,baseline,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {rackField,observe} from '../../src/gsa/rack-field.mjs';
import {apply,command,sequences,fitsGoal,marks,bound} from '../../src/gsa/rack-motion.mjs';
import {stateKey,prepare,rackPlan} from '../../src/gsa/rack-planning.mjs';
import {numberOf} from '../../src/gsa/law-program.mjs';
import assert from 'node:assert/strict';

const [code,file]=process.argv.slice(2);
const spec=baseline.find(t=>t.code===code),host=dispatcher(spec.seed);
const log={code,autonomous:false,controls:[],rearrangements:[],extra:[]};
const open=l=>host.send({type:'load',code,level:l});
const go=c=>host.send({type:'action',actionId:numberOf(c),data:c.data});
function check(m,s,op,z,r,b){
  const won=r.levelsCompleted>b.levelsCompleted;
  const seq=sequences(m,z),expected=[fitsGoal(m,seq),z.a,z.loc,z.focus,marks(m,seq)];
  const v=won?undefined:observe(m,r.frame);
  const actual=won?[true]:[false,v?.s.a,v?.s.loc,v?.s.focus,v?.highlighted];
  const discrepancies=actual.flatMap((x,i)=>JSON.stringify(x)!==JSON.stringify(expected[i])?[i]:[]);
  return {from:digest(b.frame),before:s,op,expected,actual,discrepancies,to:digest(r.frame)};
}
try{
  for(let l=1;l<=spec.levels;l++){
    const start=await open(l),m=prepare(rackField(start.frame));
    const take=m.tools.flatMap((t,i)=>t.free?[i]:[]);
    for(const k of take)for(const d of [1,2,3,4]){
      let b=await open(l),s=m.s;
      assert.equal(digest(b.frame),digest(start.frame));
      for(const op of k===s.focus?[{d}]:[{take:k},{d}]){
        const z=apply(m,s,op),r=await go(command(m,s,op));
        log.controls.push({l,k,...check(m,s,op,z,r,b)});
        b=r;s=z;
      }
    }
    // An alternative to the scored plan. Tilt exploration toward a
    // previously unseen contact and against visits to known states.
    const seen=new Set(),kinds=new Map();
    let seed=7919;
    for(let trial=0;trial<2;trial++){
      let b=await open(l),s=m.s;
      for(let i=0;i<game.get(code).budgets[l-1];i++){
        const options=m.ops[s.focus].map(op=>{
          const z=apply(m,s,op),k=stateKey(z);
          const diff=z.loc.some((q,j)=>q!==s.loc[j]);
          const joint=z.loc.some(q=>m.tools.filter((t,j)=>bound(m,z,j,q)).length>1);
          const signature=[s.focus,op.d??'grip',diff,joint,sequences(m,z).map(a=>a.length)].join('/');
          seed=seed*16807%2147483647;
          const value=(seen.has(k)?-20:0)+(diff?1:0)+(joint?1:0)-Math.log1p(kinds.get(signature)??0)+3*seed/2147483647;
          return {op,z,k,signature,value};
        });
        const {op,z,k,signature}=options.sort((a,b)=>b.value-a.value)[0];
        seen.add(k);kinds.set(signature,(kinds.get(signature)??0)+1);
        const r=await go(command(m,s,op)),t=check(m,s,op,z,r,b);
        log.rearrangements.push({l,trial,i,signature,...t});
        if(t.actual[0]||t.discrepancies.length||r.state==='GAME_OVER')break;
        s=z;b=r;
      }
    }
    // Ask if an additional crossing after the last required rank
    // would be compatible with credit. Restore the original scoring
    // condition before the first action, including on earlier wins.
    if(take.length!==2||m.goals.length!==2)continue;
    for(const e of [0,1]){
      let b=await open(l),s=m.s;
      const {want}=m.goals[e];
      want.push(m.goals[1-e].want[0]);
      const path=rackPlan(prepare(m),80,250)?.path;
      want.pop();prepare(m);
      if(!path)continue;
      const route=[];
      for(const op of path){
        const z=apply(m,s,op),r=await go(command(m,s,op));
        const t=check(m,s,op,z,r,b);
        route.push(t);
        if(t.actual[0]||t.discrepancies.length||r.state==='GAME_OVER')break;
        s=z;b=r;
      }
      const last=route.at(-1),loads=sequences(m,{a:last.expected[1],loc:last.expected[2]});
      log.extra.push({l,e,target:m.goals.map(t=>t.want),path:route,loads,won:last.actual[0]});
    }
  }
}finally{host.close()}
save(file,log);
for(const entries of [log.controls,log.rearrangements])console.log(entries.length,entries.filter(t=>t.discrepancies.length).map(t=>[t.l,t.i,t.op,t.discrepancies]));
for(const x of log.extra)console.log(x.l,x.e,x.path.length,x.loads,x.won);
