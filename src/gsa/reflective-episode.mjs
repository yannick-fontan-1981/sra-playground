import {IdentityEpisode,localBook} from './identity-episode.mjs';
import {residual,deficit,policy} from './model-deficit.mjs';
import {OrbitSearch,FragmentSearch,orbitCandidates,fragmentCandidates} from './representation-search.mjs';
import {RegionReturn,pairRegions,reversibleRegion,SurfaceProbe} from './region-search.mjs';
import {key} from './factors/scene.mjs';

const same=(a,b)=>a.length===b.length&&a.every((row,y)=>row.length===b[y].length&&row.every((v,x)=>v===b[y][x]));
import {Application,MovingOrigin,lift} from './revised-frames.mjs';
export const composed={...policy,compose:true,apply:true};

export const extended={...composed,revisePartition:true,repairs:[...composed.repairs,
  {id:'separate-scale',needs:['visible-change'],operator:'regions',cost:3}]};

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
    this.pending=this.repair.offer(menu,b.o.observation_ref,this.sourceHash,b.o.frame_hash,b.rows);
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
      this.incident={before:b.rows,exposed:next.rows,command};
      for(const operator of gap.operators){
        if(operator==='regions'){
          const models=pairRegions(b.rows,next.rows,command,this.search.budget);
          attempts.push({operator,models});
          if(!models.length)continue;
          this.repair=new RegionReturn(models,command,b.rows,b.o.frame_hash);
          break;
        }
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
    if(verdict.status==='refuted'&&offer.stage==='orient'&&this.search.compose){
      const alternatives=lift(offer,next.rows,this.search.budget);
      verdict.reconsider={assumption:'constant centre',retained:['axes','marker','body'],alternatives};
      if(alternatives.length)this.repair=new MovingOrigin(alternatives,command,b.o.frame_hash);
    }
    if(verdict.centre&&this.search.apply&&['orient','separate'].includes(offer.stage))
      this.repair=new Application(verdict,search,offer,b.rows);
    if(this.search.revisePartition&&offer.stage==='separate'&&verdict.status==='refuted'){
      const {before,exposed}=this.incident;
      const region=reversibleRegion(before,exposed,next.rows,this.search.budget);
      verdict.reconsider={assumption:'single transported colour',region};
      if(region)this.repair=new SurfaceProbe(region,exposed,command,this.search.budget);
    }
    if(offer.stage==='region-return'&&verdict.centre&&this.search.apply)
      this.repair=new SurfaceProbe(verdict.model,this.incident.exposed,command,this.search.budget);
    if(offer.stage==='surface-probe'&&verdict.status==='surface-supported'){
      verdict.centre=offer.prediction;
      verdict.origin=offer.origin;
    }
    if(this.extra>=this.search.budget.experiments)this.repair=undefined;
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
