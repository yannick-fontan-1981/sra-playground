// Force the closest wrong crop in each recalled display. The teacher
// chooses the perturbation, never the repair. Keep the live model that
// witnessed the preview and ask it to plan from the resulting image.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {game,save,digest,evidence} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {sources} from './graduate-bench.mjs';
import {dispatcher} from '../hid/native.mjs';
import {scan,key,midpoint,contains} from '../../src/gsa/factors/scene.mjs';
import {Symbols} from '../../src/gsa/factors/symbols-in-use.mjs';
import {controls,indexEffect} from '../../src/gsa/factors/index-actions.mjs';

const click=([x,y])=>({action:6,point:{x,y}});
export function closest(model,entry){
  const {display,hits}=entry,{box:[a,b],sample}=model;
  const area=sample.flat(),w=sample[0].length,h=sample.length;
  let best;
  for(let y=0;y<=display.length-h;y++)for(let x=0;x<=display[y].length-w;x++){
    const p=midpoint([x+a,y+b,x+a+w-1,y+b+h-1]);
    if(hits.some(t=>contains(t,p)))continue;
    const delta=[];
    for(let i=0;i<area.length;i++)if(area[i]!==display[y+Math.floor(i/w)][x+i%w])delta.push(i);
    if(!delta.length)continue;
    if(!best||delta.length<best.delta.length)best={x,y,p,delta};
  }
  return best;
}
export async function undoErrors(ref){
  const h=dispatcher(ref.seed),b=bench(h,ref),cases=[];
  try{
    for(const [i,t]of ref.steps.entries()){
      if(i&&t.level===ref.steps[i-1].level)continue;
      let extent=1;
      for(let j=0;j<extent;j++){
        const learner=new Symbols({relative:true,glyphs:true,exemplar:true});
        let previous=await b.prefix(i),left=game.get(ref.code).budgets[t.level-1];
        const propose=()=>learner.propose(scan(previous.frame),previous.availableActionIds,left);
        const act=async proposal=>{
          const {d,p}=proposal.command;
          assert(previous.availableActionIds.includes(d));
          const next=await b.call(d===6?click(p):{action:d});
          const credit=next.levelsCompleted>previous.levelsCompleted;
          const ok=learner.observe(proposal,credit?undefined:scan(next.frame),credit,b.costs.paid,next.frames);
          previous=next;left--;
          return {command:proposal.command,mode:proposal.proof.mode,credit,ok,after:signature(next)};
        };
        const preview=await act(propose());
        assert(preview.ok&&preview.mode==='observe');
        const {model,maps}=learner.active,row=maps[0];
        extent=row.marks.length;
        const mark=row.marks[j],entry=row.slots.get(key(mark));
        const pointed=await b.call(click(mark)),before=signature(pointed);
        const rival=closest(model,entry);
        const panel=controls(scan(pointed.frame),model,row.marks);
        const forecast=indexEffect(model,row,panel,j,{d:6,p:rival.p});
        assert.equal(forecast?.event,'refuse');
        const n=await b.call(click(rival.p));
        left-=2;
        const same=before===signature(n);
        assert(same&&n.frames.length>1);
        previous=n;
        const repair=[];
        while(left>0&&!repair.at(-1)?.credit){
          const q=propose();
          if(!q)break;
          if(!repair.length)assert.notDeepEqual(q.command.p,rival.p);
          const observed=await act(q);
          repair.push(observed);
          if(!observed.ok)break;
        }
        cases.push({i,level:t.level,j,mark,possible:!!entry.hits.length,before,rival,
          forecast,same,film:digest(n.frames),repair,won:!!repair.at(-1)?.credit});
      }
    }
    return {source:ref.hash,cost:b.costs,cases,proof:digest(cases)};
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const ref=sources.find(t=>t.code===process.argv[2]);
  const r=await undoErrors(ref);
  console.log(r.cost,r.cases.length,r.cases.filter(t=>t.won).length);
  save(evidence+'U155b-'+ref.code+'-recovery.json.gz',r);
}
