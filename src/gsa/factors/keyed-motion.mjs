// The key can predict the *orientation* of an interaction. Transfer
// supplies candidate displacements. When none fits, approach a contact
// and test it locally. Both routes use the same observation and revision.
import {move} from './scene.mjs';
import {mechanisms} from './relativity.mjs';
import {Connections} from './cohorts.mjs';
import {ground,register,localKeys} from './relative-keys.mjs';
import {displace,pressure,substrate,winning,uncovered,perspectives} from './layers.mjs';
import {encounter,indication,learnObstruction}from './legend-feedback.mjs';
import {compose,select} from './cooperation.mjs';
import {panelAt,centered} from './marked-cores.mjs';
import {expectProfile,checkProfile} from './profile-view.mjs';

function changed(m,s,n,i){
 const t=m.cells[i];
 if(!t)return false;
 for(let y=t.y;y<t.y+m.stride;y++)for(let x=t.x;x<t.x+m.stride;x++)
   if(s.rows[y][x]!==n.rows[y][x])return true;
 return false;
}
function sample(g,n,i){
 const t=g.m.cells[i],d=g.m.stride>>1;
 return n.rows[t.y+d][t.x+d];
}
function visible(g,s,n,next){
 const i=next.p[next.turn];
 if(g.cores){
   const core=centered(g.m,n.rows,g.k.mark,g.roles[next.turn].a);
   if(core!=null)return i===core&&changed(g.m,s,n,i);
 }
 return sample(g,n,i)===g.k.mark&&changed(g.m,s,n,i);
}
// A support can change the visible colour of a moving object. Require
// both the loss and the gain of a public trace at the proposed offsets.
// An itinerary or a mere selection never supplies a contact example.
function pigment(g,s,i,b){
 const t=g.m.cells[i];
 if(!t)return 0;
 let size=0;
 for(let y=t.y;y<t.y+g.m.stride;y++)for(let x=t.x;x<t.x+g.m.stride;x++)
   size+=Number(s.rows[y][x]===b);
 return size;
}
export function contact(g,before,s,n,d){
 if(!move(d))return;
 const r=g.roles[before.turn],i=before.p[before.turn];
 const j=g.step[d][i],k=g.step[d][j],back=g.step[d%2?d+1:d-1][i];
 if(j<0||sample(g,n,j)!==g.k.mark||!changed(g.m,s,n,j))return;
 for(let [p,q,side]of [[j,k,1],[back,i,-1]]){
   if(!(p>=0&&q>=0))continue;
   if(!changed(g.m,s,n,p)||!changed(g.m,s,n,q))continue;
   if(pigment(g,s,p,r.b)>pigment(g,n,p,r.b)&&pigment(g,s,q,r.b)<pigment(g,n,q,r.b))
     return mechanisms([{from:[side,0],to:[side+1,0]}])[0];
 }
}
function trial(g,s,left,avoid,pads){
 let best;
 for(let [j,r]of g.roles.entries()){
   if(!pads&&r.rule)continue;
   const model={...g,roles:g.roles.map((role,h)=>h===j&&!r.rule?{...r,push:r.cue>0}:role)};
   let first=select(g,s,j);
   const queue=[{state:{...s,turn:j},path:first}],seen=new Set([s.p[j]]);
   for(let {state,path} of queue){
     if(path.length>=left||best&&path.length+1>=best.length)continue;
     for(let d=1;d<=4;d++){
       if(avoid.has([j,state.p[j],d].join()))continue;
       const next=displace(model,state,d);if(!next)continue;
       if(pads?pressure(g,next,g.plates)>pressure(g,s,g.plates):next.v!==state.v){
         best=path.concat(d);break;
       }
       if(next.v!==state.v||seen.has(next.p[j]))continue;
       seen.add(next.p[j]);queue.push({state:next,path:path.concat(d)});
     }
   }
 }
 return best;
}
function observedLinks(g,s,n,old,next,connections,profile){
 for(let t of g.conditions){
   if(!t||t.group.gates[0]!==t.i)continue;
   const {pads,gates}=t.group;
   if(gates.some(i=>old.p.includes(i)||next.p.includes(i)||old.v[i]!==next.v[i]))continue;
   const shift=profile?gates.some(i=>profile.links.find(x=>x.at===i)?.shift):gates.some(i=>changed(g.m,s,n,i));
   connections.see(pads.length,pressure(g,old,pads),pressure(g,next,pads),shift);
 }
}
export class KeyedMotion{
 constructor(memory,options={}){
   this.cores=!!options.cores;
   this.metrics=options.layerCounts;
   this.foreign=mechanisms(memory.find(x=>x.op==='relative')?.contacts??[])
     .filter(t=>t.axial&&t.translation);
   this.connections=new Connections(memory);
   this.local=new Map();
   this.boundary();
 }
 boundary(){
   this.g=this.input=this.previous=this.resume=undefined;this.newInformation=false;this.carried=0;this.path=undefined;this.started=false;
   this.expanded=0;this.cycles=0;this.revisions=0;
   this.rejected=new Set();this.halted=false;
 }
 init(s,menu){
   if(this.started)return;
   this.started=true;
   if(![1,2,3,4].every(d=>menu.includes(d))||!menu.includes(5)&&!(this.metrics&&menu.includes(6)))return;
   let g=ground(register(s));
   if(this.metrics&&!g){
     const key=localKeys(s);
     if(key)g=ground(register(s,key));
   }
   if(!g||!g.bays.length&&!g.docks.length)return;
   g.direct=menu.includes(6);
   if(!menu.includes(5))g.directOnly=true;
   if(this.cores&&centered(g.m,s.rows,g.k.mark,g.k.selected)===g.start.p[g.start.turn])g.cores=true;
   this.g=g;this.state=g.start;
 }
 bind(g){
   for(const r of g.roles){
     r.rule=this.local.get(r.cue)??this.foreign.find(t=>t.from[0]===r.cue);
     r.push=r.rule?r.rule.from[0]>0:undefined;
   }
   g.op=this.connections.relation().op;
 }
 // A contact may teach a rule while stranding its resource. Decide
 // whether to rewind by projecting from the actual previous states,
 // charging the recovery action and preferring a viable continuation.
 recovery(b,initial,previous){
   if(!this.newInformation||this.path?.length||!this.g||this.halted)return;
   this.newInformation=false;
   const g=this.g;
   this.bind(g);
   if(g.roles.some(r=>!r.rule)||g.plates.length&&g.op==='constant'||b.left<2)return;
   const now=compose(g,this.state,b.left);
   if(now.steps){
     this.path=now.steps;this.kind=now.kind;this.carried=now.expanded;
     return;
   }
   const options=[
     b.canUndo&&previous&&{host:'undo',before:previous,state:this.previous},
     b.canReset&&{host:'reset',before:initial,state:g.start}
   ].filter(t=>t&&t.state&&t.before.hash!==b.o.frame_hash);
   for(let {host,before,state} of options){
     const plan=compose(g,state,b.left-1);if(!plan.steps)continue;
     this.resume={g,state,plan};
     return {host,before,rationale:'a measured interaction enables an affordable trajectory after restoration'};
   }
 }
 restored(saved){
   if(!saved)return;
   this.started=true;this.g=saved.g;this.state=saved.state;
   this.path=saved.plan.steps;this.kind=saved.plan.kind;this.carried=saved.plan.expanded;
 }
 propose(s,menu,left){
   this.init(s,menu);this.input=s;
   const {g,state}=this;
   if(!g||this.halted||left<1)return;
   this.bind(g);
   let expanded=this.carried;this.carried=0;
   if(!this.path?.length){
     if(++this.cycles>g.roles.length*3+g.homes.filter(x=>x!=null).length)return;
     if(g.roles.some(r=>!r.rule)){
       this.path=trial(g,state,left,this.rejected,false);
       this.kind='contact';
     }
     if(!this.path?.length){
       const search=compose(g,state,left);
       this.path=search.steps;this.kind=search.kind;
       expanded=search.expanded;this.expanded+=expanded;
     }
     if(!this.path?.length&&g.plates.length&&g.op==='constant'){
       this.path=trial(g,state,left,this.rejected,true);this.kind='pressure';
     }
     if(!this.path?.length){this.halted=true;return}
   }
   if(g.directOnly&&this.path[0]===5){
     const j=(state.turn+1)%g.roles.length;
     this.path[0]=select(g,state,j)[0];
   }
   const d=this.path[0],r=g.roles[state.turn];
   const model=!r.rule&&this.kind==='contact'
     ?{...g,roles:g.roles.map(t=>t===r?{...t,push:t.cue>0}:t)}:g;
   const future=displace(model,state,d);if(!future)return;
   const command=typeof d==='object'?{d:d.d,p:d.p}:{d};
   if(!menu.includes(command.d))return;
   const activation=this.connections.relation();
   const symbol=encounter(g,state,d,future);
   const proof={law:'relative',phase:this.kind,scope:'key',activation,expanded,
     ...symbol&&{symbol},...g.cores&&{profile:expectProfile(g,state,future,command)},
     prior:g.roles.some(x=>x.rule?.sources>0)||!!(g.plates.length&&activation.sources),
     ...this.metrics&&{viewpoint:{independent:!!g.k.independent,onlyPoint:!!g.directOnly,
       interpretations:perspectives(g,state,future.p[future.turn]),exposed:uncovered(g,state,future)}},
     roles:g.roles.length,targets:g.bays.length+g.docks.length,
     rules:g.roles.map(r=>r.rule?[r.rule.from,r.rule.to]:null),
     local:g.roles.map(r=>this.local.has(r.cue)),visible:g.plates.length,
     revised:this.revisions,remaining:this.path.length,before:state.p,projection:future.p};
   return {command,proof,future,terminal:winning(g,future),utility:3+Math.log2(1+this.path.length)};
 }
 effect(n,test){return !!n&&!!this.input&&visible(this.g,this.input,n,test.future)}
 observe(s,n,c,credit,test,film){
   const {g,state}=this;
   if(!g||this.halted)return;
   if(test?.proof?.viewpoint){
     const t=test.proof.viewpoint;
     this.metrics.steps++;
     if(t.independent)this.metrics.mixed++;
     if(t.onlyPoint)this.metrics.onlyPoint++;
     if(new Set(t.interpretations.map(x=>[x.supports,x.moves,x.wall].join())).size>1)this.metrics.contrast++;
     if(credit)this.metrics.credit++;
   }
   if(credit)return {ok:!!test?.terminal,credit};
   if(!n){this.halted=true;return {ok:false}}
   const r=g.roles[state.turn],i=state.p[state.turn];
   const law=contact(g,state,s,n,c.d);
   let induced;
   if(law&&this.local.get(r.cue)?.from[0]!==law.from[0]){
     this.local.set(r.cue,law);induced=[law.from,law.to];
   }
   let next=test?.future;
   if(!test){
     this.path=undefined;
     const j=c.p?g.cores?panelAt(g.roles,c.p):g.roles.findIndex(t=>t.selectors.some(p=>p.join()===c.p.join())):-1;
     this.bind(g);
     next=displace(g,state,j>=0?{d:6,j}:c.d);
   }
   const predicted=test?.proof.symbol??encounter(g,state,c.d,next);
   const signal=indication(g,state,predicted,s.rows,n.rows,film);
   const profile=next&&g.cores?checkProfile(g,s.rows,n.rows,test?.proof.profile??expectProfile(g,state,next,c)):undefined;
   if(next&&visible(g,s,n,next)){
      observedLinks(g,s,n,state,next,this.connections,profile);
      if(this.metrics)for(const t of uncovered(g,state,next)){
        if(g.homes[t.i]!=null||g.conditions[t.i]||g.portals[t.i]!=null)continue;
        const seen=sample(g,n,t.i);
        this.metrics[seen===t.actual?'exposed':'uncertain']++;
      }
      const changedRule=g.op!==this.connections.relation().op;
      if(induced||changedRule)this.newInformation=true;
      this.previous=state;
      this.state=next;
      if(test)this.path.shift();
      if(test?.terminal||changedRule||law&&r.rule&&r.rule.from[0]!==law.from[0])
        this.path=undefined;
      return {ok:!test?.terminal,observed:next.p,induced,signal,...profile&&{profile}};
   }
   this.path=undefined;
   if(move(c.d)&&!changed(g.m,s,n,i)){
     this.rejected.add([state.turn,i,c.d].join());
     const obstacle=learnObstruction(g,state,signal);
     // The flash names a role, not necessarily the physical pigment.
     // Keep an independent hypothesis for the other actors' viewpoint.
     const detail={...obstacle&&{signal,obstruction:[state.turn,signal.at]},...profile&&{profile}};
     let j=g.step[c.d][i],k=g.step[c.d][j];
     if(g.homes[j]==null&&g.homes[k]!=null)j=k;
     if(g.homes[j]!=null){
       const v=substrate(g,state,j,state.turn);
       if(v!=null&&v!==state.v[j]){
         const values=state.v.slice();values[j]=v;this.state={...state,v:values};
         this.revisions++;
         return {ok:false,contradicted:1,revealed:[j],substrate:v,...detail};
       }
     }
     if(obstacle){this.revisions++;return {ok:false,contradicted:1,...detail}}
     if(!test||test.proof.phase==='contact')return {ok:false,contradicted:1};
   }
   this.halted=true;return {ok:false,registration:false};
 }
}
