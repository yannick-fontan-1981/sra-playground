// Relative translation may be transmitted by a visible connection.
// The direction of the contact is measured in the acting body's frame.
import {slot,put,sides,spin,reverse,turnPorts} from './joints.mjs';
import {unit} from './scene.mjs';
import {mechanisms} from './relativity.mjs';
import {applies,Connections} from './cohorts.mjs';
import {relayReach,supportsWave} from './variations/recursion.mjs';
import {jointlyAvailable} from './admission.mjs';

const count=(a,f)=>a.reduce((v,x)=>v+Number(f(x)),0);
export function actuator(stencil,horizontal=true){
 const pixels=[];
 for(let i=0;i<9;i++)if(stencil&(1<<i))pixels.push([i%3-1,(i/3|0)-1]);
 const centered=!!(stencil&(1<<4));
 let h=0,v=0;
 for(let [x,y] of pixels){h+=x;v+=y}
 if(!pixels.length)return;
 if(pixels.length===4&&!centered&&h&&v)return {rotate:true};
 if(pixels.length===3&&!centered&&h&&v){
   const side=horizontal?h<0?3:4:v<0?1:2;
   const [x,y]=unit[side];
   return {side,shape:x*v-y*h>0?5:4,elbow:true};
 }
 const along=pixels.reduce((a,[x,y])=>a+x*x-y*y,0);
 const axis=along>0?3:2;
 let side=h?h<0?3:4:v?v<0?1:2:0;
 if(centered&&pixels.length===4)return {side,shape:3};
 if(!centered&&pixels.length>=4)return {side:side||(along<0?3:2),shape:2,ambiguous:!side};
 if(centered)return {side:side||axis,shape:1,ambiguous:!side};
}
export function connect(g,prior=[],evidence=new Connections(prior),polarity=new Map()){
 const contacts=prior.find(t=>t.op==='relative')?.contacts??[];
 const paired=g.start.hands.some(Boolean)||g.start.grip.some(b=>sides.some(d=>slot(b,d)>8));
 const techniques=mechanisms(contacts).filter(t=>t.translation);
 const commands=new Map();
 const signatures=g.start.grip.concat(g.start.hands);
 const weight=d=>count(signatures,t=>!!slot(t,d));
 const horizontal=weight(3)+weight(4)>=weight(1)+weight(2);
 for(let [i,t] of g.stations){
   let x=actuator(t.stencil,horizontal);
   if(x)commands.set(i,{...x,ink:t.color});
 }
 // A surface shared by complementary marks may distinguish a
 // protrusion from its negative. Prefer earlier observed effects.
 for(let op of commands.values()){
   if(op.rotate||!paired)continue;
   const side=reverse[op.side];
   const available=signatures.map(h=>slot(h,side)).filter(k=>(k&7)===op.shape);
   op.hollow=polarity.get(op.ink)??(available.length>0&&available.every(k=>k<8));
 }
 // An axial mark without an arrowhead admits both signs. Opposing
 // positions are initially treated as complementary, subject to observation.
 for(let [i,v]of commands){
   if(!v.ambiguous)continue;
   const axis=unit[v.side];
   let facing=0;
   for(let [q,t]of commands)if(t.ambiguous&&t.shape===v.shape){
     const [a,b]=g.m.cells[i].p,[x,y]=g.m.cells[q].p;
     facing+=(x-a)*axis[0]+(y-b)*axis[1];
   }
   if(facing<0)v.side=reverse[v.side];
 }
 const leads=new Map();
 for(let [i,c]of g.plates){
   if(!leads.has(c))leads.set(c,[]);
   leads.get(c).push(i);
 }
 g.ports=commands;g.paired=paired;g.leads=leads;g.techniques=techniques;g.relation=evidence.relation();g.op=g.relation.op;
 g.need=g.hues.map(()=>1);g.checked=new Set();
 g.selectContact=!paired;
 g.turned=false;
 for(let [p,gate]of g.locks){
   const controls=g.leads.get(gate.key)??[];
   const held=controls.filter(t=>g.start.a.includes(t)||g.start.b.includes(t)).length;
   gate.inverse=applies(g.op,held,controls.length)!==gate.open;
 }
 const destinations=Array.from({length:g.n},()=>-1);
 if(g.swaps.length===2){
   const [u,v]=g.swaps;destinations[u]=v;destinations[v]=u;
 }
 g.exits=destinations;
 g.coords=g.m.cells.map(t=>t.p);
 return g;
}
export function blocked(g,s,i){
 if(i<0||g.wall[i])return true;
 const gate=g.locks.get(i);
 if(!gate)return false;
 const controls=g.leads.get(gate.key)??[];
 if(!controls.length)return !gate.open;
 const on=sum=>count(controls,p=>sum.a.includes(p)||sum.b.includes(p));
 return applies(g.op,on(s),controls.length)===gate.inverse;
}
export function contact(g,s,j,d,hand){
 const one=slot(s.grip[j],d);
 if(!one)return 0;
 if(!g.paired)return one;
 const two=slot(hand,reverse[d]);
 return (one^two)===8?one:0;
}
// A contact and an engaged contact can have the same geometry.
// Suppression is attached to a pair and ceases when they separate.
export const pair=(s,k,j)=>j*s.a.length+k;
export function attachments(g,s,j,includeReleased=false){
 const p=s.b[j],out=[];
 for(let d of sides){
   const k=s.a.indexOf(g.steps[d][p]);
   if(k<0)continue;
   const form=contact(g,s,j,d,s.hands[k]);
   if(form&&(includeReleased||!s.free?.includes(pair(s,k,j))))out.push({j,k,d,form});
 }
 return out;
}
export function connected(g,s,k=s.turn){
 return s.b.flatMap((_,j)=>attachments(g,s,j,true).filter(t=>t.k===k));
}
export function uncouple(g,s){
 const affected=connected(g,s);
 if(!affected.length||g.paired)return;
 const freed=new Set(s.free);
 for(const {j,k}of affected){
   const key=pair(s,k,j);
   if(freed.has(key))freed.delete(key);
   else freed.add(key);
 }
 const next={...s};
 if(freed.size)next.free=[...freed].sort((a,b)=>a-b);
 else delete next.free;
 return next;
}
function retention(g,v){
 if(!v?.free)return v;
 const free=v.free.filter(t=>{
   const j=Math.floor(t/v.a.length),k=t%v.a.length;
   return attachments(g,v,j,true).some(q=>q.k===k);
 });
 if(free.length===v.free.length)return v;
 const next={...v,free};
 if(!free.length)delete next.free;
 return next;
}
// Competing physical expectations from contact geometry. Opposite
// recesses interlock. Without a matching slot, try sliding across a
// bar, compressing a fork and pulling an undercut. Admission alone
// never supplies the displacement rule (see project and trials).
export function permits(g,form,d,u){
 const shape=form&7;
 const toward=reverse[d];
 if(g.paired){
   if(shape===4||shape===5)return u!==(shape===4?reverse[spin[toward]]:spin[toward]);
   return u!==d;
 }
 if(shape===1)return u!==d&&u!==toward;
 if(shape===2)return u===toward;
 if(shape===3)return u===d;
 return false;
}
export function project(g,form,d,u){
 if(!permits(g,form,d,u))return;
 const [x,y]=unit[reverse[d]],[a,b]=unit[u];
 return g.techniques.find(r=>r.from[0]===x*a+y*b&&r.from[1]===a*y-b*x);
}
export function change(g,p,h,agent){
 const op=g.ports.get(p);
 if(!op||agent&&!g.paired)return h;
 if(op.rotate)return turnPorts(h,!g.turned);
 return put(h,op.side,op.hollow?8+op.shape:op.shape);
}
function toggle(g,s){
 const hands=s.hands.map((h,j)=>change(g,s.a[j],h,true));
 const grip=s.grip.map((h,j)=>{
   const p=s.b[j],q=change(g,p,h,false);
   if(q===h)return h;
   const clash=sides.some(d=>slot(q,d)&&slot(q,d)<8&&s.b.includes(g.steps[d][p]));
   return clash?null:q;
 });
 if(grip.includes(null))return;
 let changed=hands.some((x,i)=>x!==s.hands[i])||grip.some((x,i)=>x!==s.grip[i]);
 const r={...s,hands,grip};
 if(g.swaps.length){
   const a=s.a.slice(),b=s.b.slice();
   for(let [j,p]of s.b.entries()){
      const q=g.exits[p];if(q<0)continue;
      b[j]=q;
      for(let {k,d}of attachments(g,s,j))a[k]=g.steps[d][q];
   }
   for(let [k,p]of s.a.entries())if(g.exits[p]>=0)a[k]=g.exits[p];
   const all=a.concat(b);
   if(jointlyAvailable(all)&&!all.some(i=>blocked(g,s,i))){
     r.a=a;r.b=b;
     if(a.some((v,k)=>v!==s.a[k])||b.some((v,k)=>v!==s.b[k]))changed=true;
   }
 }
 if(changed)return compatible(g,r);
}
export function intent(g,s,u){
 const k=s.turn,p=s.a[k];
 for(let d of sides){
    const j=s.b.indexOf(g.steps[reverse[d]][p]);
    if(j<0||s.free?.includes(pair(s,k,j)))continue;
    const form=contact(g,s,j,d,s.hands[k]);
    if(!form||!project(g,form,d,u))continue;
    const links=attachments(g,s,j).filter(t=>permits(g,t.form,t.d,u));
    if(links.length<g.need[j]){
      if(g.paired||form===3)return {resisted:true};
      continue;
    }
    for(let h=0;h<s.b.length;h++){
      if(j===h)continue;
      if(attachments(g,s,h).some(t=>t.k===k&&permits(g,t.form,t.d,u)))return {resisted:true};
    }
    return {j,links};
 }
}

function compatible(g,s,previous,u){
 for(let [j,p]of s.b.entries())for(let d of sides){
   const joint=slot(s.grip[j],d);
   if(joint&&joint<8&&s.b.includes(g.steps[d][p]))return;
 }
 if(!g.paired)return s;
 for(let k=0;k<s.a.length;k++)for(let d of sides){
   const pin=slot(s.hands[k],d);
   if(pin&&pin<8&&s.a.includes(g.steps[d][s.a[k]]))return;
 }
 for(let j=0;j<s.b.length;j++)for(let d=1;d<=4;d++){
   const p=g.steps[d][s.b[j]],k=s.a.indexOf(p);if(k<0)continue;
   const a=slot(s.grip[j],d),b=slot(s.hands[k],reverse[d]);
   if((a&&a<8||b&&b<8)&&(a^b)!==8)return;
   if(previous&&(a^b)===8&&g.steps[d][previous.b[j]]!==previous.a[k]){
     const release=s.a[k]===previous.a[k]?u:reverse[u];
     if(permits(g,a,d,release))return;
   }
 }
 return s;
}
// W068. A geometric neighbour, an engaged contact and a participant
// transmitting this command are three distinct observations.
export function directedEffort(g,s,j,u){
 const near=sides.map(d=>s.a.indexOf(g.steps[d][s.b[j]])).filter(k=>k>=0);
 const possible=attachments(g,s,j,true);
 const linked=possible.filter(t=>!s.free?.includes(pair(s,t.k,j)));
 const oriented=linked.filter(t=>permits(g,t.form,t.d,u));
 const active=oriented.filter(t=>project(g,t.form,t.d,u));
 const force=[...new Set(active.map(t=>t.k))];
 const required=g.need[j];
 return {near,possible,linked,oriented,active,force,required,
    enough:supportsWave(force,required),undetermined:active.length!==oriented.length};
}
// W067. Freeze the transmitting network before the intervention. A member
// that arrives at a new neighbour cannot transmit via that neighbour yet.
export function initialTeam(g,s,u,silent){
 const links=[],channels=[];
 for(let j=0;j<s.b.length;j++){
   const e=directedEffort(g,s,j,u);
   channels.push(e);
   if(!e.enough||e.undetermined)continue;
   for(const k of e.force)links.push([k,s.a.length+j],[s.a.length+j,k]);
 }
 const set=relayReach(links,s.turn,k=>k!==silent);
 const actors=set.filter(p=>p<s.a.length);
 const loads=set.filter(p=>p>=s.a.length).map(p=>p-s.a.length);
 return {actors,loads,channels};
}
export function transmit(g,s,u,team=initialTeam(g,s,u)){
 if(team.loads.length<2)return;
 const move=(items,ids)=>items.map((v,j)=>ids.includes(j)?g.steps[u][v]:v);
 const a=move(s.a,team.actors),b=move(s.b,team.loads);
 if(!jointlyAvailable(a.concat(b)))return;
 if(team.actors.some(i=>blocked(g,s,a[i]))||team.loads.some(i=>blocked(g,s,b[i])))return;
 return retention(g,compatible(g,{...s,a,b},s,u));
}
// Each contrast switches off just the outgoing effects. The actor still
// receives the incoming push and all unrelated links remain in place.
export function relayWitnesses(g,s,u){
 const model=initialTeam(g,s,u),future=transmit(g,s,u,model);
 if(!future)return;
 const removals=[];
 for(const k of model.actors){
   const less=initialTeam(g,s,u,k);
   const lost=model.loads.filter(j=>!less.loads.includes(j));
   if(lost.length)removals.push({k,lost,still:less.actors.includes(k)});
 }
 return {future,proof:{actors:model.actors,loads:model.loads,removals,
   contacts:model.loads.map(j=>model.channels[j].force),questions:['Q14.042','Q14.049']}};
}
export function moveGroup(g,s,u){
 if(u===5)return retention(g,toggle(g,s));
 if(u<0){
   const k=-u-1;
   if(k!==s.turn&&k<s.a.length)return {...s,turn:k};
   if(k===s.turn&&g.selectContact)return uncouple(g,s);
   return;
 }
 const k=s.turn,p=s.a[k],to=g.steps[u][p];
 if(blocked(g,s,to))return;
 if(g.distributed){
   const team=initialTeam(g,s,u);
   if(team.loads.length>1)return transmit(g,s,u,team);
 }
 const active=intent(g,s,u);
 if(active?.resisted)return;
 if(active){
   const moved=carry(g,s,u,active);
   if(moved)return moved;
   // A refused collective motion can still let a tangential contact
   // slide off. A direct push or pull does not have this alternative.
   const link=active.links.find(t=>t.k===k);
   if(g.slide===false||g.paired||active.links.length<2||!link||link.d===u||reverse[link.d]===u)return;
 }
 if(s.a.includes(to)||s.b.includes(to))return;
 const a=s.a.slice();a[k]=to;
 return retention(g,compatible(g,{...s,a},s,u));
}
export function carry(g,s,u,{j,links}){
 // Two loads can share more than one contact. The same people
 // then form a closed loop. Avoid assuming that it can separate.
 if(links.length>1)for(let q=0;q<s.b.length;q++){
   if(q===j)continue;
   const shared=attachments(g,s,q).filter(v=>links.some(t=>t.k===v.k));
   if(shared.length>1)return;
 }
 const a=s.a.slice(),b=s.b.slice();
 b[j]=g.steps[u][b[j]];
 if(blocked(g,s,b[j]))return;
 for(let {k:l}of links){
   a[l]=g.steps[u][a[l]];
   if(blocked(g,s,a[l]))return;
 }
 if(!jointlyAvailable(a.concat(b)))return;
 return retention(g,compatible(g,{...s,a,b},s,u));
}
export const name=s=>String.fromCharCode(s.turn,...s.a,...s.b,...s.grip,...s.hands,...(s.free??[]));
export const utility=(g,s)=>g.sockets.reduce((total,t)=>total+Number(g.hues[s.b.indexOf(t.i)]===t.color),0);
export const goal=(g,s)=>g.sockets.length===s.b.length&&utility(g,s)===g.sockets.length;
// Relative orientation alone can expose a need for cooperation.
// Estimate the largest simultaneously useful set on each repeated
// body, then use the weakest complete instance of the class. An
// intervention may displace a body under a smaller coalition.
export function capacity(g,j){
 const s=g.start,k=s.grip[j],after=change(g,s.b[j],k,false);
 let best=0;
 for(let q of k===after?[k]:[k,after]){
   for(let u of sides){
     const able=sides.filter(d=>slot(q,d)&&permits(g,slot(q,d),d,u)).length;
     best=Math.max(best,able);
   }
 }
 return Math.min(s.a.length,best);
}
export function calibrate(g,measures=new Map()){
 g.measures=measures;
 const ranks=g.hues.map((h,j)=>capacity(g,j));
 g.available=ranks.map((v,j)=>Math.min(...ranks.filter((c,k)=>c&&g.hues[k]===g.hues[j])));
 g.need=g.hues.map((h,j)=>{
   const prior=measures.get(h);
   const least=g.available[j];
   const op=g.effort?.op??g.op;
   let likely=1;
   if(least<=g.start.a.length&&op!=='constant'){
     while(likely<least&&!applies(op,likely,least))likely++;
   }
   return Math.max(prior?.lower??1,Math.min(prior?.upper??Infinity,likely));
 });
}
