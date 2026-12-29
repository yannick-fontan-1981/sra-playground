// Project the entire silhouette before seeing the next observation.
// Compare even the failed translations. A moved mark is not a goal.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved} from './semantic-choice-audit.mjs';
import {read,evidence,save,digest} from './harness.mjs';
import {inspect,decode} from './distill-records.mjs';
import {scan,move,key,at} from '../../src/gsa/factors/scene.mjs';
import {RelativeEdits} from '../../src/gsa/factors/relative-edits.mjs';
import {SurfaceMemory} from '../../src/gsa/factors/surface-memory.mjs';
import {translationRules,explorePlacements} from '../../src/gsa/factors/translation-rules.mjs';
const options={literal:null,place:{},colours:{locations:false},left:{arrivals:false},enter:{departures:false},both:{consensus:true}};
export function predict(s,actor,systems,c){
  const states=new Map();
  for(const ctx of systems){
    const t=ctx.rules.find(q=>q.d===c.d);
    if(!t)continue;
    const graph=explorePlacements(s,actor,{...ctx,rules:[t]},1,{limit:1});
    const reachable=graph.graph.get(graph.start).length>0;
    const destination=at(actor.p,t.vector);
    const k=key(destination)+'|'+reachable;
    states.set(k,{position:destination,clear:reachable,observed:t.observed,frontier:graph.frontier.length>0});
  }
  if(states.size===1)return [...states.values()][0];
}
function metrics(){
  return Object.fromEntries('offered clear measured inherited matches occupied invisible changed outside rejected bypassed proved gains losses reviewed advance blocked credit'.split(' ').map(k=>[k,0]));
}
export function examine(cohort){
  const labels=Object.keys(options),totals=Object.fromEntries(labels.map(k=>[k,metrics()]));
  const counts={controls:0,camera:0,identified:0,learned:0,clear:0,advance:0};
  const see=t=>scan(decode(t.frame,t.w));
  const samples=[];
  for(const {source,trace,audit}of cohort){
    inspect(source,trace);samples.push(trace.proof);
    const surface=new SurfaceMemory(),model=new RelativeEdits();let current;
    for(const [i,t]of trace.events.entries()){
      if(!move(t.d)){surface.boundary();model.boundary();current=undefined;continue}
      counts.controls++;
      const s=current??see(t),actor=model.past?.actor,c={d:t.d};
      const proposals={};
      if(actor){
        counts.identified++;
        for(const name of labels){
          const modes=options[name];
          const contexts=modes?surface.contexts(actor,[t.d],modes):
            translationRules(model,actor,[t.d],{separate:true});
          proposals[name]=predict(s,actor,contexts,c);
        }
      }
      const next=trace.events[i+1];
      const n=next&&!t.credit&&audit.rows[i].after.state!=='GAME_OVER'?see(next):undefined;
      current=n;
      if(n)counts.camera++;
      let fixed=false;
      for(const k of labels){
        const r=totals[k],p=proposals[k];
        if(p){
          r.offered++;
          if(t.credit)r.credit++;
          if(!n)r.invisible++;
        }
        let right=false;
        if(n&&p){
          const moved=n.objects.some(z=>z.kind===actor.kind&&key(z.p)===key(p.position));
          const stayed=n.objects.some(z=>z.signature===actor.signature);
          if(p.clear){
            r.clear++;r.inherited+=Number(!p.observed);r.measured+=Number(p.observed);
            if(stayed)r.occupied++;
            else if(moved){r.matches++;right=true}
            else r.changed++;
          }else{
            if(!p.frontier)r.outside++;
            if(stayed)r.rejected++;
            else if(moved)r.bypassed++;
          }
          if(moved&&!stayed)r.advance++;
          if(stayed&&!moved)r.blocked++;
          if(moved!==stayed){
            r.reviewed++;r.proved+=Number(p.clear===moved);
          }
        }
        if(k==='literal')fixed=right;
        r.gains+=Number(right&&!fixed);r.losses+=Number(!right&&fixed);
      }
      model.update(s,n,c,t.credit);
      surface.observe(s,n,c,model.past);
      if(n&&surface.samples.length)counts.learned++;
      if(actor&&n&&n.objects.some(t=>t.kind===actor.kind&&t.signature!==actor.signature)&&
         !n.objects.some(t=>t.signature===actor.signature))counts.advance++;
      if(proposals.literal?.clear)counts.clear++;
    }
  }
  return {scope:'Movement-only continuations on 60 previously admitted successes. No case identifier in output.',
    input:digest(samples),counts,totals};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=examine(approved()),file=evidence+'U370a-surfaces.json';
  console.log(r.counts);
  for(const [k,t]of Object.entries(r.totals))
    console.log(k,t.offered,t.clear,t.matches,t.gains,t.losses,t.occupied,t.changed,t.reviewed,t.proved);
  if(process.argv.includes('--save'))save(file,r);
  else assert.deepEqual(read(file),r);
}
