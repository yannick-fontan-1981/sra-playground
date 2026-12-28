import {commands,panel} from './native-judge.mjs';
import {save,opening,training} from './principles.mjs';
import {board} from './method-trials.mjs';
import {PrincipleMemory,PrincipleEpisode} from '../../src/gsa/principle-episode.mjs';
import {PrincipleLab} from '../../src/gsa/principle-lab.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};

// Stop at the proposal, before learning either consequence. Search never
// reads target coordinates, reward except boundary, or the result of the probe.
const lab=new PrincipleLab(M33.final.principles,{frozen:true});
const candidates=M33.rows.flatMap(r=>r.live.steps.flatMap(t=>
  t.comparison?.review.candidates?.filter(c=>!c.reason&&c.when.length===1)??[]));
const cases=[],seen=new Set(),starts=new Set();
let inspected=0,duplicates=0;
for(const level of [1,2,3,4,5,6,7])for(const pre of level<=3?[0,1,2,3,4]:[0]){
  const prefix=pre?[pre]:[];
  for(const code of panel.filter(c=>!training.includes(c))){
    const create=await opening(code,level,prefix);
    for(const first of commands){
      const game=create();
      let b=board(game.frame,null,0);
      inspected++;
      const start=b.o.frame_hash+'/'+first;
      if(starts.has(start)){duplicates++;continue;}
      starts.add(start);
      const s=new PrincipleEpisode(new PrincipleMemory(M33.final.methods,lab));
      for(let i=0;i<10;i++){
        const offer=s.suggest(b,commands,first);
        if(!offer)break;
        if(offer.principle){
          const {source,facts,eligible,repeat}=offer.principle;
          const votes=candidates.map(c=>c.when.every(([k,v])=>facts[k]===v));
          if(!seen.has(source)&&!repeat){
            cases.push({code,level,prefix,first,source,facts,votes,eligible});
            seen.add(source);
            if(eligible||new Set(votes).size>1)console.log(code,level,pre,first,votes);
          }
          break;
        }
        const out=game.send(+offer.command.at(-1)),next=board(out.frame,out.frames,i+1);
        s.review(b,offer.command,next,!!out.levelsCompleted);
        if(out.levelsCompleted)break;
        b=next;
      }
    }
  }
}
console.log({inspected,duplicates,opportunities:cases.length,selected:cases.filter(c=>c.eligible).length});
save('M36',{inspected,duplicates,candidates,cases});
