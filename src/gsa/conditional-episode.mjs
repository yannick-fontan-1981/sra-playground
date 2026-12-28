import {ReliableEpisode,inspectReturn} from './reliable-episode.mjs';
import {ReliabilityMemory} from './reliability-memory.mjs';
import {pattern,returned,sample,transition} from './method-memory.mjs';
import {inverse} from './identity-inquiry.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';
import {at,unit} from './factors/scene.mjs';

const same=(a,b)=>a.every((v,i)=>v===b[i]);
const id=r=>JSON.stringify([r.layout,r.refs]);
const context=(h,rows)=>pattern(sample(rows,h.centre,h.d,inverse(h.command)));

// A failed return in the presence of an unchanged origin patch need not
// invalidate recognition on every surface. Keep it as a conditional failure.
export class ConditionalMemory extends ReliabilityMemory {
  #conditions=new Map();
  constructor(data){
    super(data?.version===3?{...data,version:2}:data);
    if(data?.version===3){
      if(!Array.isArray(data.conditions)||data.conditions.length>2048)throw Error('invalid conditions');
      const records=new Map(super.checkpoint().records.map(r=>[id(r),r]));
      for(const {key,patch} of data.conditions){
        const r=records.get(key);
        if(!r||r.method!=='recall'||r.hit||typeof patch!=='string'||!/^[0-4]{5}$/.test(patch)||
          pattern([...patch])!==patch)throw Error('invalid return context');
        this.#conditions.set(key,{patch,record:r});
      }
    }
  }
  localize(r,patch){
    if(r.stored&&!r.hit)this.#conditions.set(id(r),{patch,record:{gap:r.gap,layout:r.layout}});
  }
  usable(r){return !this.#conditions.has(id(r))&&super.usable(r);}
  exceptions(gap,h,rows){
    const patch=context(h,rows),refs=[];
    for(const [key,e] of this.#conditions)if(e.patch===patch&&e.record.gap===gap&&e.record.layout===h.layout)refs.push(key);
    return {patch,refs};
  }
  checkpoint(){
    return {...super.checkpoint(),version:3,
      conditions:[...this.#conditions].map(([key,{patch}])=>({key,patch}))};
  }
}

export class ConditionalEpisode extends ReliableEpisode {
  constructor(memory=new ConditionalMemory()){super(memory);}
  suggest(b,menu,prior){
    const test=this.local;
    if(!test){
      const offer=super.suggest(b,menu,prior);
      const t=offer?.transfer;
      if(t){
        const condition=this.memory.exceptions(t.gap,t.h,b.rows);
        t.condition=condition;
        if(condition.refs.length){
          const question=expectationFor('C13',b.o.observation_ref,
            ['prévoit','return',offer.command,t.h.centre.join()],
            ['prévoit','retained-position',offer.command,t.h.dest.join()],['disponible',offer.command]);
          t.alternative={centre:t.h.dest,originPattern:condition.patch,question};
        }
      }
      return offer;
    }
    if(this.pending)return;
    const {h,out}=test;
    if(b.o.frame_hash!==test.source||b.left<(out?1:2)||this.extra+(out?1:2)>this.search.budget.experiments){
      this.local=undefined;
      return;
    }
    const command=out?inverse(out.command):menu.find(c=>/^ACTION[1-4]$/.test(c)&&
      c!==h.command&&c!==inverse(h.command)&&menu.includes(inverse(c)));
    if(!command||!menu.includes(command))return;
    const prediction=out?h.dest:at(h.dest,unit[+command.at(-1)],h.d);
    const question=out?expectationFor('C17',b.o.observation_ref,
      ['transition',out.from,out.to,out.command],['opposé',out.command,command],['disponible',command]):
      expectationFor('C13',b.o.observation_ref,['prévoit','local-control',command,prediction.join()],
        ['prévoit','stationary',command,h.dest.join()],['disponible',command]);
    if(question)this.pending={stage:out?'local-return':'local-contrast',command,question,prediction,expected:h.carried};
    return this.pending;
  }
  review(b,command,next,credit){
    const offer=this.pending,test=this.local;
    if(!test){
      const r=super.review(b,command,next,credit);
      const t=offer?.transfer;
      if(!t||!r.transfer||r.transfer.hit||r.transfer.departed)return r;
      const {h}=t;
      const initial=sample(b.rows,h.centre,h.d,command);
      const still=sample(next.rows,h.dest,h.d,command);
      if(!same(initial,r.transfer.actual)||!same(still,h.carried)||same(initial,h.carried))return r;
      this.memory.localize(r.transfer,t.condition.patch);
      r.scope={patch:t.condition.patch,retained:h.dest,failed:h.centre,prior:t.condition.refs.length};
      if(!t.previous&&!r.continueSearch&&['refuted','method-miss'].includes(r.status)){
        this.local={source:next.o.frame_hash,h,patch:initial};
        r.continueSearch=true;
      }
      return r;
    }
    this.local=undefined;
    this.pending=undefined;
    const {out,h,patch}=test;
    if(!offer||offer.command!==command||credit||b.o.frame_hash!==test.source||
       next.rows?.length!==b.rows.length||b.rows.some((r,i)=>r.length!==next.rows[i]?.length))
      return {status:'interrupted'};
    this.extra++;
    const from=test.source,to=next.o.frame_hash;
    if(!same(patch,sample(next.rows,h.centre,h.d,inverse(h.command))))return {status:'origin-changed'};
    if(!out){
      const m=transition(b.rows,next.rows,h.dest,h.d,command);
      if(!m||m.support<3||!same(m.carried,h.carried))return {status:'local-unverified'};
      this.local={...test,source:to,out:{from,to,command,before:b.rows,after:next.rows,m}};
      return {status:'local-testing',continueSearch:true};
    }
    const evidence=returned(out.m,next.rows);
    if(!evidence.hit)return {status:'local-unverified',evidence};
    const path=[out,{from,to,command,before:b.rows,after:next.rows}];
    const check=inspectReturn(path,h.dest,{layout:h.layout,support:out.m.support},this.search.budget);
    if(check.state!=='isolated')return {status:'local-unverified',check};
    this.representation={origin:h.centre,centre:h.dest,scope:'local response after failed return'};
    return {status:'local-response-supported',...this.representation,check,evidence,refs:[out.from,from,to]};
  }
}
