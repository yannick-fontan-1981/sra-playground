import {Investigation,act,click,licensed,numberOf} from './law-program.mjs';
import {interfaces,exchangeSide,learnedForm,nextForm,at,address,inked,articulate,pixels,pointAt,occupied,portKey} from './port-lattice.mjs';
import {displaced,junctions,connect,rotate,lateralContacts} from './junction-cover.mjs';
import {schedule} from './junction-route.mjs';

const sorted=v=>[...v].sort((a,b)=>a-b);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const highlighted=(m,v)=>sorted([...v.keys()].filter(q=>v.get(q)===m.marker));
const describe=p=>p.cells.map(t=>t.join('.')).sort().join('/');
export function discover(m,i,extend=false){
  const p=m.parts[i];
  // Prefer an interior point when the places of the controls are
  // unknown. A terminal or an exposed end can have its own action.
  const score=([x,y])=>p.cells.filter(([u,v])=>Math.abs(x-u)+Math.abs(y-v)===1).length;
  const cells=p.cells.filter(t=>t[2]==='solid'||t[2]==='unknown');
  const q=extend?p.handle:cells.sort((a,b)=>score(b)-score(a))[0];
  if(q)return click(pointAt(m,at(m,p,q)));
}
export function project(m,c){
  const n=numberOf(c),d=n===5?5:m.axes.indexOf(n)+1;
  const parts=m.parts.slice();
  const advance=i=>{
    const next=nextForm(parts[i]);
    if(next)parts[i]=next;
    return {i,parts,effect:next?'reshape':'grow'};
  };
  if(n===6){
    const q=address(m,c.data);
    const i=parts.findIndex(p=>pixels(m,p).includes(q));
    if(i<0)return;
    const p=parts[i];
    const grow=m.active===i&&p.handle&&at(m,p,p.handle)===q;
    if(grow)return advance(i);
    return {i,parts,effect:i===m.active?'release':'select',hidden:!p.seen};
  }
  if(m.active<0||!d)return;
  const i=m.active;
  if(d===5&&(parts[i].morph||parts[i].handle))return advance(i);
  parts[i]=displaced(parts[i],d,m.spin);
  return {i,d,parts,effect:d===5?'rotate':'move'};
}
export function assemble(m,limit){
  const answer=connect(m,limit,true,candidate=>{
    candidate.route=schedule(m,candidate,limit);
    return !!candidate.route;
  });
  if(!answer)return;
  const {price,jobs}=answer.route;
  const steps=[];
  let active=m.active;
  for(const {i,seq}of jobs){
    if(i!==active)steps.push({select:i});
    for(const d of seq)steps.push({d});
    active=i;
  }
  return {steps,price,nodes:answer.nodes,alignments:answer.complete,
    targets:answer.poses.map(p=>portKey(m,p)),joint: junctions(m,answer.poses).joined};
}
// Exhausted extensions are reversible. If the present combination
// cannot cover all terminals, re-evaluate previously observed forms
// together, including the price of reaching each one again.
export function revisit(m,limit){
  const queue=[{parts:m.parts,active:m.active,steps:[]}],seen=new Set();
  for(const a of queue){
    if(a.steps.length>=limit||seen.size>250)continue;
    const id=[a.active,...a.parts.map(p=>p.morph?[p.morph.index,p.morph.increment].join('/'):'')].join(':');
    if(seen.has(id))continue;
    seen.add(id);
    if(a.steps.length){
      const answer=assemble({...m,...a},limit-a.steps.length);
      if(answer)return {...answer,steps:a.steps.concat(answer.steps),price:a.steps.length+answer.price};
    }
    for(const [i,p]of a.parts.entries())if(p.morph?.closed){
      const q=nextForm(p);
      if(!q)continue;
      const parts=a.parts.with(i,q);
      if(junctions(m,parts).conflicts)continue;
      const steps=a.steps.slice();
      if(i!==a.active)steps.push({select:i});
      steps.push({d:5});
      queue.push({parts,active:i,steps});
    }
  }
}
export class PortAssembly extends Investigation{
  constructor(k){super(k,'port-assembly');this.prior={};this.extensions=new Map()}
  recognize(b){
    if(![1,2,3,4,5,6].every(i=>licensed(b,i))||licensed(b,7))return;
    const m=interfaces(b.rows,this.prior);
    if(m)this.prior.marker=m.marker;
    return m;
  }
  decide(m,b){
    if(m.unknown)return;
    const unseen=m.parts.findIndex(p=>!p.seen);
    let command,law,cost=1,why;
    if(unseen>=0){
      command=discover(m,unseen);law='occlusion';why='reveal';
    }else{
      m.plan??=assemble(m,b.left);
      if(!m.plan&&!m.parts.some(p=>p.handle&&!p.morph?.closed))m.plan=revisit(m,b.left);
      if(m.plan?.steps.length){
        const next=m.plan.steps[0];
        command=next.select!=null?discover(m,next.select):act(next.d===5?5:m.axes[next.d-1]);
        law='footprint';why='cover';cost=m.plan.steps.length;
      }else{
        const i=m.parts.findIndex(p=>p.handle);
        if(i<0)return;
        command=discover(m,i,i===m.active);
        law='preparation';why='change-internal-distance';
      }
    }
    if(!command)return;
    const z=project(m,command);
    if(!z)return;
    const {joined,open,complete}=junctions(m,z.parts);
    return {command,cost,strength:.99,law,evidence:{why,active:m.active,examined:z.i,
      ports:m.parts.map(p=>p.seen?portKey(m,p):null),handles:m.parts.map(p=>p.handle),
      spin:m.spin,targets:m.plan?.targets,required:m.plan?.joint,nodes:m.plan?.nodes},
      forecast:{effect:z.effect,joined,open,
        credit:complete&&lateralContacts(m,z.parts).length?undefined:complete,unread:z.hidden}};
  }
  foresee(m,b,c){
    const z=project(m,c);
    m.intent=z;
    if(!z)return;
    const {i,parts,effect}=z;
    const p=parts[i],growing=effect==='grow';
    const status=junctions(m,parts);
    const common=effect==='reshape'?{laws:['preparation'],coherences:['C02','C11','C21','C28']}:
      {laws:['footprint','occlusion'],coherences:['C04','C05','C06','C07','C09','C13','C23','C24']};
    const tests=[];
    if(growing){
      const growth={laws:['preparation'],coherences:['C02','C11','C21','C28']};
      const known=this.extensions.get(describe(p));
      tests.push({...growth,relation:'shape-control',expect:known??true,
        read:v=>v?.piece&&(known?describe(v.piece):describe(v.piece)!==describe(p)),
        prior:this.experience.get('grow'),
        rival:'this point merely reselects the active silhouette or translates it rigidly'});
      tests.push({...growth,relation:'preserved-incidence',expect:true,
        read:v=>v?.piece&&v.piece.ports.length>=p.ports.length&&v.piece.cells.length>p.cells.length,
        rival:'extending can remove another interface or only recolors an existing cell'});
    }else{
      tests.push({...common,relation:'rigid-union',expect:occupied(m,parts),prior:this.experience.get(effect),
        read:v=>v&&sorted(v.grid.keys()),rival:'a click moves an object or the rotation uses another corner or handedness'});
      if(z.hidden)tests.push({...common,relation:'new-interfaces',expect:true,
        read:v=>v?.piece&&v.piece.ports.length>=2,
        rival:'the unlit silhouette is a wall with no terminals of its own'});
      else{
        const visible=m.hidden?(effect==='release'?[]:portKey(m,p).filter(q=>status.open.includes(q))):status.open;
        tests.push({...common,relation:'separate-terminal-occurrences',expect:visible,
          read:v=>v&&highlighted(m,v.grid),prior:this.experience.get('terminals'),
          rival:'darkening erases a logical interface or coincident terminals remain independently visible'});
      }
    }
    if(!status.complete||!lateralContacts(m,parts).length)
      tests.push({...common,relation:'simultaneous-cover',expect:status.complete,
      read:(_,n,credit)=>credit,onCredit:true,
      rival:'one matching pair, a mere approach or a previous match that has since been broken suffices'});
    return tests;
  }
  perceive(m,b,c,n,credit){
    if(credit||!m.intent)return;
    const grid=inked(m,n.rows);
    const {i,hidden,effect}=m.intent;
    if(hidden||effect==='grow'){
      const others=new Set(occupied(m,m.parts.filter((_,j)=>j!==i)));
      const keys=[...grid.keys()].filter(q=>!others.has(q));
      if(keys.length)return {grid,piece:articulate(m,grid,keys)};
    }
    return {grid};
  }
  revise(m,b,c,next,credit,own,v,checks){
    const z=m.intent;
    if(!z)return;
    const {i,parts,effect}=z;
    m.history.push({parts:m.parts,active:m.active,hash:b.o.frame_hash});
    if(credit)return {objective:'credited'};
    const before=m.parts[i];
    if(checks[1]?.matched&&checks[1].relation==='separate-terminal-occurrences')this.experience.set('terminals',checks[1].proof);
    if(checks[0]?.matched)this.experience.set(effect,checks[0].proof);
    if(z.hidden||effect==='grow'){
      if(v?.piece?.seen&&checks[0].matched){
        if(effect==='grow')this.extensions.set(describe(before),describe(v.piece));
        parts[i]=effect==='grow'?learnedForm(before,v.piece):v.piece;
        m.parts=parts;m.active=i;m.plan=undefined;
        return {learned:true,ports:portKey(m,v.piece),geometry:v.piece.cells,handle:v.piece.handle};
      }
    }else if(checks[0].matched){
      const unassigned=effect==='select'&&!m.hidden&&m.active<0&&m.history.length===1&&
        m.parts.every((p,j)=>i===j||pixels(m,p).every(q=>m.v.get(q)===v.grid.get(q)));
      m.parts=parts;m.active=effect==='release'||unassigned?-1:i;
      if(unassigned){m.plan=undefined;return {learned:true,adjusted:'released-first-selection'}}
      if(effect==='select'&&!m.hidden){
        const q=before.cells.find(t=>t[2]==='solid');
        if(q)this.prior.selector=m.selector=v.grid.get(at(m,before,q));
      }
      if(own&&m.plan?.steps.length)m.plan.steps.shift();
      else m.plan=undefined;
      return {learned:true,joined:junctions(m,parts).joined};
    }else if(effect==='rotate'&&v){
      parts[i]=rotate(before,-m.spin);
      const opposite={...parts[i],x:before.x+before.w-before.h},other=parts.slice();
      other[i]=opposite;
      if(same(occupied(m,other),sorted(v.grid.keys()))){
        exchangeSide(m,next.rows,other);
        this.prior.reverseX=m.basis.reverseX;
        m.active=i;m.plan=undefined;
        return {learned:true,adjusted:'reflection-and-fixed-corner'};
      }
      if(same(occupied(m,parts),sorted(v.grid.keys()))){
        m.spin=this.prior.spin=-m.spin;
        m.parts=parts;m.active=i;m.plan=undefined;
        return {learned:true,adjusted:'handedness'};
      }
    }
    m.unknown=true;
    if(own)return {learned:true,blocked:true,back:1,reason:'lost shape or control correspondence'};
  }
  restore(m,b,c){
    const i=c.host==='reset'?0:m.history.length-1,h=m.history[i];
    if(h?.hash!==b.o.frame_hash)return false;
    m.parts=h.parts;m.active=h.active;m.history.length=i;m.unknown=false;m.plan=undefined;
    return true;
  }
}
