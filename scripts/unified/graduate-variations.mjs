// One process per seed. Use a single competence in isolation for
// stress testing. The official autonomous panel has a separate scope.
import assert from 'node:assert/strict';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {dispatcher} from '../hid/native.mjs';
import {signature,send} from './interventions.mjs';
import {save,digest,evidence,game} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Symbols} from '../../src/gsa/factors/symbols-in-use.mjs';
import {Quantity} from '../../src/gsa/factors/quantity.mjs';

function observe(counter,old,next,command,i){
 const indices=[];
 next.rows.forEach((r,y)=>r.forEach((v,x)=>{if(old.rows[y][x]!==v)indices.push([x,y])}));
 counter.observe({old,next,edits:{indices},command},i);
}
export async function run(code,seed){
 assert(Number.isSafeInteger(seed)&&seed>=0&&seed<=0xffffffff);
 const h=dispatcher(seed),limits=game.get(code).budgets;
 const learner=new Symbols({relative:true,exemplar:true,glyphs:true});
 const counter=new Quantity(),trials=[];
 try{
   let state=await h.send({type:'load',code,level:1});
   const opening=signature(state);
   let left;
   while(state.state==='NOT_FINISHED'){
     const level=state.level;
     left??=limits[level-1];if(left<1)break;
     const s=scan(state.frame),menu=state.availableActionIds;
     const proposal=learner.propose(s,menu,left,counter);
     let command=proposal?.command,rewind;
     if(learner.rewind){
       const ref=trials.length;
       const b={o:{observation_ref:ref},left,canUndo:state.canUndo};
       rewind=learner.recovery(b,trials.at(-1));
     }
     if(!rewind&&!command)break;
     let request;
     if(rewind)request={action:rewind.host};
     else{
       const {d:action,p}=command;
       assert(menu.includes(action));
       request={action,...p&&{point:{x:p[0],y:p[1]}}};
     }
     const old=signature(state);
     const next=await send(h,request);
     left--;
     const after=signature(next),credit=next.levelsCompleted>state.levelsCompleted;
     const item={level,request,old,after,credit,film:digest(next.frames)};
     trials.push(item);
     if(rewind){
       item.exact=after===rewind.before.old;
       if(!item.exact)break;
       learner.past=rewind.restoreSight;
       learner.streak=0;counter.clear();
     }else{
       const sight=credit?undefined:scan(next.frame);
       const ref=trials.length;
       item.ok=learner.observe(proposal,sight,credit,ref,next.frames);
       const proof=proposal.proof,identity=proof.identity;
       if(identity?.modes){
         const a=identity.modes.find(t=>t.key==='orbit/all');
         const b=identity.modes.find(t=>t.key==='orbit/spared');
         item.difference=a&&b&&String(a.index)!==String(b.index);
         if(item.difference||!item.ok||identity.ambiguous)item.choice={at:proof.start,
           marked:proof.marked,target:proof.target,a:a?.index,b:b?.index,experiment:proof.experiment};
       }
       if(credit){learner.boundary();counter.clear();left=undefined}
       else observe(counter,s,sight,command,ref);
     }
     state=next;
   }
   return {seed,opening,won:state.levelsCompleted,state:state.state,proof:digest(trials),trials};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [mode,code,input,...more]=process.argv.slice(2);
 if(mode==='run')console.log(JSON.stringify(await run(code,Number(input))));
 else{
   const records=[];
   for(const seed of [input,...more]){
     const r=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'run',code,seed],{encoding:'utf8'});
     if(r.status!==0)throw Error(r.stderr);
     const x=JSON.parse(r.stdout);
     console.log(seed,x.won,x.trials.length,x.trials.filter(t=>t.difference).length,x.trials.filter(t=>t.choice).length,x.proof.slice(0,12));
     records.push(x);
   }
   save(evidence+mode+'-'+code+'-variations.json.gz',{code,records,proof:digest(records)});
 }
}
