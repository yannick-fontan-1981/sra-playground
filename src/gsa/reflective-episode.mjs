import {IdentityEpisode,localBook} from './identity-episode.mjs';
import {residual,deficit,policy} from './model-deficit.mjs';
import {OrbitSearch,FragmentSearch,orbitCandidates,fragmentCandidates} from './representation-search.mjs';
import {key} from './factors/scene.mjs';

const same=(a,b)=>a.length===b.length&&a.every((row,y)=>row.length===b[y].length&&row.every((v,x)=>v===b[y][x]));
export class ReflectiveEpisode extends IdentityEpisode {
  constructor(search=policy){
    super(localBook);
    this.search=search;
    this.extra=0;
  }
  suggest(b,available,prior){
    if(!this.repair)return super.suggest(b,available,prior);
    if(this.pending||b.left<1||this.extra>=this.search.budget.experiments||!same(b.rows,this.expected)){
      this.repair=undefined;
      return;
    }
    const menu=available.filter(c=>/^ACTION[1-4]$/.test(c));
    this.pending=this.repair.offer(menu,b.o.observation_ref,this.sourceHash,b.o.frame_hash);
    return this.pending;
  }
  review(b,command,next,credit){
    const offer=this.pending;
    if(!this.repair){
      const result=super.review(b,command,next,credit);
      if(!['end','unverified'].includes(result.status))return result;
      const event=residual(b.rows,next.rows,command);
      const gap=deficit(result,event,this.search);
      if(!gap)return result;
      gap.forecast=offer?.prediction;
      gap.anchor=this.plan.anchor;
      this.sourceHash=b.o.frame_hash;
      const attempts=[];
      for(const operator of gap.operators){
        const models=operator==='orbit'?orbitCandidates(event,next.rows,this.search.budget):
          fragmentCandidates(event,b.rows,next.rows,this.plan.anchor,this.search.budget);
        attempts.push({operator,models});
        if(!models.length)continue;
        this.repair=operator==='orbit'?new OrbitSearch(models,command):new FragmentSearch(models,command);
        break;
      }
      return {...result,gap,attempts,continueSearch:!!this.repair};
    }
    this.extra++;
    this.pending=undefined;
    const search=this.repair;
    this.repair=undefined;
    if(!offer||offer.command!==command||credit||!same(b.rows,this.expected)||
       next.rows?.length!==b.rows.length||b.rows.some((r,i)=>next.rows[i]?.length!==r.length))
      return {status:'interrupted'};
    const verdict=offer.stage==='orient'?search.review(offer,residual(b.rows,next.rows,command)):
      search.review(offer,next.rows);
    if(verdict.status==='testing'&&this.extra<this.search.budget.experiments)this.repair=search;
    this.expected=next.rows;
    const old=this.plan.anchor;
    if(verdict.centre){
      this.representation=verdict;
      verdict.revision={previous:old?.centre,current:verdict.centre,
        changed:!!old&&key(old.centre)!==key(verdict.centre)};
    }
    return {...verdict,continueSearch:!!this.repair};
  }
}
