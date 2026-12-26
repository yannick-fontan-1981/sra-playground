// Causal controls on a single isolated study. A stop here means no
// proposal remains from this study. The full pilot can have fallbacks.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {Survival} from '../../src/gsa/factors/survival.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {game,digest,save,evidence} from './harness.mjs';
import {sources} from './graduate-bench.mjs';

async function trial(r,flags){
 const actor=new Survival(flags),h=dispatcher(r.seed),b=bench(h,r);
 const rows=[],fees=[];
 let history=[],initial;
 try{
   let s=await b.prefix(0);
   while(s.state!=='WIN'){
     const {level,availableActionIds:menu}=s;
     const hash=signature(s);
     const left=game.get(r.code).budgets[level-1]-(fees[level-1]??0);
     if(left<1)break;
     initial??={hash};
     const back=actor.recovery({o:{frame_hash:hash},left,canUndo:s.canUndo,canReset:true},initial,history.at(-1));
     const before=scan(s.frame);
     const q=!back&&actor.propose(before,menu,left);
     if(!back&&!q)break;
     const d=back?back.host:q.command.d;
     if(!back)assert(menu.includes(d));
     const next=await b.call({action:d});
     const credit=next.levelsCompleted>s.levelsCompleted;
     const after=signature(next);
     let receipt;
     if(back){
       assert.equal(after,back.before.hash);
       const saved=actor.resume;
       actor.boundary();actor.restored(saved);
       if(d==='undo')history.pop();else history=[];
     }else{
       history.push({hash});
       receipt=actor.observe(before,credit?undefined:scan(next.frame),q.command,credit,q,next.frames);
     }
     if(credit){actor.boundary();initial=undefined;history=[]}
     fees[level-1]=1+(fees[level-1]??0);
     rows.push({level,before:hash,d,credit,after,proof:q?.proof,receipt});
     s=next;
   }
   return {flags,fees,rows,actions:b.costs.paid,won:s.levelsCompleted,proof:digest(rows)};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const r=sources.find(t=>t.code==='FITE');
 const controls=[{nearOnly:true,noHazard:true},{noHazard:true},{nearOnly:true},{},{sunk:true}];
 const arms=[];
 for(const flags of controls){
   const data=await trial(r,flags);
   arms.push(data);
   console.log(flags,data.won,data.actions,data.fees.join('.'));
 }
 save(process.argv[2]??evidence+'U149d-endurance-controls.json.gz',{code:r.code,arms});
}
