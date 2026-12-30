// Retrospective visibility study. The surface observer receives the
// current public view after each demonstrated command. No oracle of
// location or full world state is available. This isolated observer
// has no instruments identified by a parallel planner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved} from './semantic-choice-audit.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {digest,save,read} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {image} from './arrival-views.mjs';
import {key,move} from '../../src/gsa/factors/scene.mjs';
import {situate,Passage} from '../../src/gsa/factors/passage.mjs';
import {Atlas} from '../../src/gsa/factors/atlas.mjs';
import {readComparisons,ComparisonsOverTime} from '../../src/gsa/factors/condition-witness.mjs';

export function collect(){
  const rows=[];
  for(const {source,trace}of approved()){
    assert(successes.includes(source.code));
    for(const sequence of episodes(source,trace)){
      rows.push({code:source.code,observation:sequence.map(({w,frame,menu,d})=>({w,frame,menu,d}))});
    }
  }
  return {rows,hash:digest(rows)};
}

export function study(packet){
  assert.equal(digest(packet.rows),packet.hash);
  assert.equal(packet.hash,'df857ae221e04bb7eeff1d68c0c9244dde946b047657f54e6a6a5ced9473b44d');
  let trials=0;
  const rows=[];
  for(const {code,observation:seq}of packet.rows){
    assert(successes.includes(code));
    if(!seq.some(t=>move(t.d)))continue;
    let s=image(seq[0]),atlas=new Atlas(s,{});
    const tracker=new Passage(true),history=new ComparisonsOverTime(),second=new ComparisonsOverTime();
    const data={ready:0,active:0,recovered:0,registered:0,offers:0,added:0,hidden:0,agree:0,old:0,projected:0};
    trials++;
    for(const [i,t]of seq.entries()){
      const last=i===seq.length-1,n=!last?image(seq[i+1]):undefined;
      if(typeof t.d==='string'){
        tracker.reset();history.tracks.clear();second.tracks.clear();
        if(n)atlas=new Atlas(n,{});
        s=n;
        continue;
      }
      const view=tracker.read(s);
      if(view){
        data.ready++;
        const r=readComparisons(s,view.m);
        history.observe(r);
        const f=atlas.project(s,[])?.scene;
        if(f){
          data.active++;
          const world=situate(f,view.ref);
          if(world){
            data.recovered++;
            if(key(view.actor.p)===key(world.actor.p)){
              data.registered++;
              const q=readComparisons(f,world.m);
              for(const [id,o]of q)if(o.holds&&!r.has(id)){
                data.added++;
                if(f.remembered({bbox:o.area})){data.hidden++;continue}
                data.agree++;
                if(history.tracks.has(id))data.old++;
                if(second.tracks.has(id))data.projected++;
              }
              second.observe(q);
              data.offers+=+[...q.values()].some(q=>q.holds);
            }
          }
        }else second.observe(r);
      }
      if(n&&n.w===s.w&&n.h===s.h){tracker.observe(s,n,t.d,view);atlas.observe(n.rows,i)}
      s=n;
    }
    if(data.active||atlas.active)rows.push({code,size:seq.length,...data});
  }
  const totals={};
  for(const r of rows)for(const [k,n]of Object.entries(r))if(typeof n==='number')totals[k]=(totals[k]??0)+n;
  return {scope:'Public observations on teacher trajectories. Only episodes with direction commands enter the movement reader. Rows report those where reconstruction became active or was active at the end. A projected display is not a current observation.',
    source:packet.hash,population:packet.rows.length,trials,episodes:rows.length,totals,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=study(process.argv[3]?read(process.argv[3]):collect());
  save(process.argv[2],r);
  const {rows,...summary}=r;
  console.log(JSON.stringify(summary));
}
