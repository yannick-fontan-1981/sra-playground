import {ObservationEpisode} from './observation-episode.mjs';
import {ObserverMethod} from './observer-method.mjs';
import {PrincipleMemory} from './principle-episode.mjs';
import {sample} from './method-memory.mjs';
import {inverse} from './identity-inquiry.mjs';
import {at,unit} from './factors/scene.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';
import {agenda,complete,derive,generate,predict,remaining,roles,symbol,verifyRow} from './response-program.mjs';

const equal=(a,b)=>symbol(a)===symbol(b);
const steps=[[0,0],[1,0],[0,1],[0,-1],[-1,0],[-1,-1],[-1,1],[1,-1],[1,1]];
const axis=c=>unit[+c.at(-1)];
const relative=(h,side)=>({advance:h.command,probe:side,across:inverse(side),back:inverse(h.command)});
function patch(rows,site,h,side){
  const radius=(h.d-1)/2;
  return steps.map(([a,b])=>{
    const [x,y]=at(at(site,axis(h.command),a*radius),axis(side),b*radius);
    return rows[y]?.[x];
  });
}
const partition=values=>values.map(v=>values.indexOf(v));

// A second region that performs the same response makes attribution
// ambiguous, even when its palette is different.
export function rival(before,after,h,side){
  const a=patch(before,h.dest,h,side),b=patch(after,h.dest,h,side);
  if(equal(a,b))return false;
  const i=a.findIndex((v,k)=>v!==b[k]);
  if(i<1)return true;
  const [u,v]=steps[i],r=(h.d-1)/2;
  const [dx,dy]=at(at([0,0],axis(h.command),u*r),axis(side),v*r);
  const signature=partition(a.concat(b));
  for(let y=r;y<before.length-r;y++)for(let x=r;x<before[y].length-r;x++){
    if(x===h.dest[0]&&y===h.dest[1]||before[y+dy][x+dx]===after[y+dy][x+dx])continue;
    const raw=patch(before,[x,y],h,side).concat(patch(after,[x,y],h,side));
    if(!raw.includes(undefined)&&equal(partition(raw),signature))return true;
  }
  return false;
}
function read(session,b,role){
  const {h,side,colours}=session;
  const raw=patch(b.rows,h.dest,h,side);
  if(raw.includes(undefined))return;
  return {role,ref:b.o.frame_hash,patch:raw.map(v=>{
    if(!colours.has(v))colours.set(v,colours.size);
    return colours.get(v);
  })};
}

export class ResponseMemory extends PrincipleMemory {
  #archive;
  #study;
  #mask;
  constructor(snapshot,{study=false,frozen=false,mask=false}={}){
    if(snapshot?.version!==8||snapshot.response?.version!==1)throw Error('expected response checkpoint');
    super(snapshot.methods,new ObserverMethod(snapshot.observer,{mode:frozen?'frozen':'live'}));
    this.#archive=snapshot.response.rows.map(verifyRow);
    derive(this.#archive);
    this.#study=study;
    this.#mask=mask;
  }
  policy(){
    const state=derive(this.#archive);
    return {...state,enabled:!this.#mask&&(state.phase==='adopted'||this.#study&&state.phase!=='conflict')};
  }
  learnResponse(row){
    const state=this.policy();
    if(!this.#study||state.phase==='adopted'||state.proofs.includes(row.source))return;
    const next=[...this.#archive,verifyRow(row)];
    derive(next);
    this.#archive=next;
  }
  checkpoint(){
    const {methods,principles:observer}=super.checkpoint();
    return {version:8,methods,observer,response:{version:1,rows:structuredClone(this.#archive)}};
  }
}

export class ResponseEpisode extends ObservationEpisode {
  suggest(b,menu,prior){
    const s=this.probing;
    if(!s)return super.suggest(b,menu,prior);
    if(this.pending||b.left<1||this.extra>=this.search.budget.experiments||b.o.frame_hash!==s.history.at(-1).ref)
      return;
    const available=roles.filter(role=>menu.includes(s.commands[role]));
    const options=agenda(s.history,available,s.history.length===2?s.policy.blocked:[]);
    const selected=options[0];
    if(!selected)return;
    const {role}=selected,command=s.commands[role];
    const forecast=s.policy.program?predict(s.policy.program,s.history,role):undefined;
    const question=expectationFor('C13',b.o.observation_ref,
      ['prévoit','change-at-site',command,s.h.dest.join()],
      ['prévoit','passive',command,s.h.dest.join()],['disponible',command]);
    const response={role,options,forecast,history:structuredClone(s.history)};
    return this.pending={command,stage:'response-test',question,response};
  }
  review(b,command,next,credit){
    if(this.probing)return this.reviewProbe(b,command,next,credit);
    const local=this.local,offer=this.pending;
    const result=super.review(b,command,next,credit);
    if(!local||local.out||offer?.stage!=='local-contrast'||result.status!=='local-unverified'||
       credit||b.left<4||this.extra+3>this.search.budget.experiments||!next.o?.frame_hash)return result;
    const policy=this.memory.policy();
    if(!policy.enabled)return result;
    const h=local.h,side=command;
    const s={h,side,policy,colours:new Map(),commands:relative(h,side),source:b.o.frame_hash,
      origin:patch(b.rows,h.centre,h,side)};
    const a=read(s,b,'advance'),p=read(s,next,'probe');
    if(!a||!p||a.ref===p.ref||s.origin.includes(undefined)||!equal(s.origin,patch(next.rows,h.centre,h,side))||
       !equal(sample(b.rows,h.dest,h.d,h.command),h.carried))
      return result;
    const operators=generate(a.patch,p.patch);
    if(!operators.length||policy.program&&!operators.some(op=>equal(op,policy.program))||
       rival(b.rows,next.rows,h,side))return result;
    s.history=[a,p];
    this.probing=s;
    return {...result,status:'response-ambiguous',continueSearch:true,
      response:{cause:result.status,operators,history:structuredClone(s.history)}};
  }
  reviewProbe(b,command,next,credit){
    const s=this.probing,offer=this.pending;
    this.probing=this.pending=undefined;
    if(!offer||command!==offer.command||credit||b.o.frame_hash!==s.history.at(-1).ref||
       !next.o?.frame_hash||next.rows?.length!==b.rows.length||b.rows.some((row,i)=>row.length!==next.rows[i]?.length))
      return {status:'interrupted'};
    this.extra++;
    const {role,forecast}=offer.response;
    const reading=read(s,next,role);
    if(!reading)return {status:'interrupted'};
    s.history.push(reading);
    const viable=remaining(s.history);
    const response={observed:reading,viable,forecast};
    const row={source:s.source,history:s.history};
    if(!viable.length||forecast&&!equal(forecast,reading.patch)){
      if(s.history.length===3&&!viable.length&&!s.policy.program)this.memory.learnResponse(row);
      return {status:'response-refuted',response};
    }
    if(!equal(s.origin,patch(next.rows,s.h.centre,s.h,s.side))||rival(b.rows,next.rows,s.h,s.side))
      return {status:'response-contested',response};
    if(complete(s.history)){
      this.memory.learnResponse(row);
      this.representation={origin:s.h.centre,centre:s.h.dest,scope:'isolated action-conditioned response'};
      return {status:'response-supported',...this.representation,response};
    }
    if(s.history.length>=5)return {status:'response-inconclusive',response};
    this.probing=s;
    return {status:'response-testing',continueSearch:true,response};
  }
}
