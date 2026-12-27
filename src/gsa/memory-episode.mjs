import {CriticalEpisode} from './critical-episode.mjs';
import {MethodMemory,returned} from './method-memory.mjs';
import {residual} from './model-deficit.mjs';
import {inverse} from './identity-inquiry.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';

const same=(a,b)=>a?.join()===b?.join();
export class MemoryEpisode extends CriticalEpisode {
  constructor(memory=new MethodMemory(),recall=true,adapt=false){
    super();
    this.memory=memory;
    this.recall=recall;
    this.adapt=adapt;
    this.path=[];
  }
  suggest(b,menu,prior){
    const test=this.test;
    if(!test)return super.suggest(b,menu,prior);
    if(this.pending)return;
    const command=inverse(test.h.command);
    if(b.left<1||b.o.frame_hash!==test.to||!menu.includes(command)){
      this.test=undefined;
      return super.suggest(b,menu,prior);
    }
    // Use the planned return if it exists. A failed prediction must
    // neither erase the local experiment nor silently validate the loan.
    const base=super.suggest(b,menu,prior);
    if(base&&base.command!==command){this.test=undefined;return base;}
    const question=expectationFor('C17',b.o.observation_ref,['transition',test.from,test.to,test.h.command],
      ['opposé',test.h.command,command],['disponible',command]);
    if(!question){this.test=undefined;return base;}
    this.pending=base??{stage:'method-return',command,question,prediction:test.h.centre};
    this.pending.transfer={...test,question,prediction:test.h.centre,expected:test.h.carried};
    return this.pending;
  }
  review(b,command,next,credit){
    const offer=this.pending,test=this.test;
    this.test=undefined;
    const single=offer?.stage==='method-return';
    let result;
    if(single){
      this.pending=undefined;
      this.extra++;
      if(!test||offer.command!==command||credit||test.to!==b.o.frame_hash||
         next.rows?.length!==b.rows.length||b.rows.some((r,i)=>r.length!==next.rows[i]?.length))
        return {status:'interrupted'};
      result={status:'method-miss'};
    }else result=super.review(b,command,next,credit);
    if(!offer||result.status==='interrupted'){this.path=[];return result;}
    const from=b.o.frame_hash,to=next.o.frame_hash;
    this.path.push({from,to,before:b.rows,after:next.rows,command,motion:this.motion});
    this.path=this.path.slice(-2);
    const learn=()=>{
      const learned=this.memory.learn(this.path,result);
      if(learned)result.learned=learned;
    };
    if(test&&offer.transfer&&from===test.to){
      const {h,gap}=test;
      const evidence=returned(h,next.rows);
      const r={support:h.support,layout:h.layout,method:'recall',gap,refs:[test.from,from,to],hit:evidence.hit};
      const current=result.centre??result.actor;
      // Never teach a local candidate that this very decision withdraws.
      if(!evidence.hit||(current&&same(current,h.centre)))learn();
      const stored=this.memory.record(r);
      result.transfer={...r,...evidence,stored};
      if(!evidence.hit)return result;
      if(current&&same(current,h.centre))return result;
      // An unchanged symmetric patch cannot displace a rival attribution.
      if(gap==='rival'&&h.carried[1]===h.carried[2])return result;
      this.repair=undefined;
      this.stage='end';
      this.representation={centre:h.centre,displaced:h.dest,scope:'command-relative return'};
      return {...this.representation,status:'method-supported',transfer:result.transfer,
        local:result,withdraw:test.previous,continueSearch:false};
    }
    learn();
    if(!this.recall||!['start','vary'].includes(offer.stage)||
      !['end','reverse'].includes(result.status)||!from||!to||from===to)return result;
    const previous=result.diagnosis?.actor?.centre;
    const gap=previous?'rival':result.diagnosis?.conflict?'multiple-sources':'no-source';
    const search=this.memory.seek(residual(b.rows,next.rows,command),b.rows,next.rows,gap,this.search.budget,this.adapt);
    result.recall={gap,...search};
    const directional=search.matches.filter(h=>h.carried[1]!==h.carried[2]);
    // A smaller oriented feature inside an independently tracked body
    // can also reverse. Require agreement with the coarser motion there.
    const body=result.status==='reverse'?this.motion:result.diagnosis?.actor;
    const aligned=search.matches.filter(h=>same(h.centre,body?.centre)&&h.d===body.d);
    const distinct=directional.filter(h=>!body||h.centre.some((n,i)=>Math.abs(n-body.centre[i])>=(body.d+h.d)/2));
    const options=distinct.length?distinct:body?aligned:search.matches;
    if(result.status!=='reverse'&&options.some(h=>same(h.centre,previous)))return result;
    if(options.length===1){
      const h=options[0];
      const adapted=search.rules.find(r=>r.layout===h.layout)?.adapted;
      this.test={h,gap,previous,from,to,...(adapted?{adapted}:{})};
      result.continueSearch=true;
    }
    return result;
  }
}
