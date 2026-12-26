// Matched histories: clear and restore a visible contact, then hold
// the intervention fixed and vary the following ordinary command.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {digest,save,evidence} from './harness.mjs';
import {bench,pixels,signature} from './interventions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Formation} from '../../src/gsa/factors/joining.mjs';
import {style} from '../../src/gsa/factors/joints.mjs';
import {actions,input} from './graduate-coupling.mjs';

async function trials({source:r,trace,lessons}){
 const h=dispatcher(r.seed),b=bench(h,r),f=new Formation(lessons);
 const branches=[];
 try{
   let s=await b.prefix(0),active;
   for(const [i,e]of trace.events.entries()){
     const opening=!i||trace.events[i-1].credit;
     if(opening){
       f.boundary();f.setup(scan(s.frame),s.availableActionIds);
       assert(f.g);
     }
     const commands=actions(f,r.intents[i].inference.before,e.menu);
     const controls=commands.filter(t=>t.action===6);
     const turn=opening?f.g.start.turn:active;
     const click=controls[turn],origin=signature(s);
     assert.equal(origin,b.expected(i));
     const switched=await b.call(click);
     const changed=signature(switched)!==origin;
     const cases=[];
     const row={i,click,changed,before:origin,cases};
     if(changed){
       const toggled=signature(switched);
       row.toggled=toggled;row.frame=pixels(switched);
       const twice=await b.call(click);
       row.twice=signature(twice);
       if(row.twice!==origin)await b.prefix(i);
       const again=await b.call(click);
       assert.equal(signature(again),toggled);
       for(const c of commands){
         if(c===click)continue;
         const v=await b.call(c);
         const credit=v.levelsCompleted>s.levelsCompleted;
         const t={c,hash:signature(v),frame:pixels(v),credit};
         cases.push(t);
         let restored=false;
         if(!credit&&v.canUndo){
           const test=await b.call({action:'undo'});
           if(signature(test)===toggled){
             b.costs.undo++;restored=true;
           }
         }
         if(!restored){
           b.costs.rebuild++;
           await b.prefix(i);
           assert.equal(signature(await b.call(click)),toggled);
         }
         t.restore=restored?'undo':'prefix';
       }
       const last=await b.call(click);
       if(signature(last)!==origin)await b.prefix(i);
     }
     branches.push(row);
     const selected=r.steps[i];
     active=selected.action===6?controls.findIndex(t=>t.point.x===selected.point.x&&t.point.y===selected.point.y):turn;
     assert(active>=0);
     if(e.credit)f.known=style(f.g);
     s=await b.advance(i);
   }
   return {code:r.code,source:r.hash,branches,proof:digest(branches),cost:b.costs};
 }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [k,out]=process.argv.slice(2);
 const v=await trials(await input(k));
 console.log(v.code,v.branches.filter(t=>t.changed).length,v.branches.filter(t=>t.twice===t.before).length,
   v.branches.flatMap(t=>t.cases).length,v.cost);
 save(out??evidence+'U151b-'+k+'-links.json.gz',v);
}
