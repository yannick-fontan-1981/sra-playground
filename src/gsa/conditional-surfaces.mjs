// Reuse observed supporting surfaces where an intermittent passage is
// marked. The objective is to preserve access even after a control is free.
import { bestFirst } from './best-first.ts';
import { walks, crossing } from './crossing.mjs';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { relayAxes } from '../sic/observed-relay-plan.ts';

const index=k=>{const [x,y]=k.split(',').map(Number);return x+64*y;};
const label=p=>[p%64,p>>6].join();
const pattern=(f,p)=>f.scene.tiles.get(label(p))?.pixels.join('.');
const distance=(a,b)=>Math.abs((a%64)-(b%64))+Math.abs((a>>6)-(b>>6));
export const stepsUsed=(p,active)=>p.reduce((v,t,i)=>v+1+Number(t.actor!==(i?p[i-1].actor:active)),0);

export class SupportEvidence {
  constructor(k) {
    this.k=k;
    this.patterns=new Map();
    this.substrates=new Map();
    this.boundary();
  }
  boundary() {
    this.waiting=new Map();
  }
  witness(previous,actual,field,ref,prior) {
    for(const [p,trial] of this.waiting){
      if(actual.actors.includes(p)){trial.occupied??=ref;continue;}
      if(!trial.occupied)continue;
      this.waiting.delete(p);
      if(pattern(field,p)!==trial.pattern)continue;
      const id=this.k.expect({scope:'universe',subject:trial.pattern,relation:'supports-crossing',
        object:'mover',when:{pitch:field.shape.pitch},alternative:'transient or unsafe surface'});
      this.k.justify(id,true,{ref,kind:'entry-and-release',formed:trial.start,entered:trial.occupied});
      this.patterns.set(trial.pattern,id);
      if(trial.substrate){
        const transfer=this.k.expect({subject:trial.substrate,relation:'receives-load',
          object:trial.pattern,scope:'universe',when:{cargo:trial.cargo},alternative:'local or transient support'});
        this.k.justify(transfer,true,{ref,kind:'observed-conversion',formed:trial.start,
          entered:trial.occupied,site:p},[id]);
        this.substrates.set(trial.substrate,{id:transfer,cargo:trial.cargo});
      }
    }
    for(const p of actual.supports) {
      if(previous.supports.includes(p)||actual.actors.includes(p))continue;
      const tile=field.scene.tiles.get(label(p));
      if(!tile||tile.uniform||tile.gate||tile.plate)continue;
      const old=prior?.scene.tiles.get(label(p));
      const moved=previous.loads.filter(q=>!actual.loads.includes(q)&&relayAxes.includes(q-p));
      const evidence=old?.uniform&&moved.length===1?{substrate:pattern(prior,p),cargo:pattern(prior,moved[0])}:{};
      this.waiting.set(p,{pattern:pattern(field,p),start:ref,...evidence});
    }
  }
  available(m,s,f){
    const sites=[...m.water].filter(p=>!s.supports.includes(p));
    if(!sites.length)return;
    const hits=sites.map(p=>this.substrates.get(pattern(f,p)));
    if(!hits.every(t=>t&&this.k.status(t.id).state==='supported'&&
      s.loads.every(p=>pattern(f,p)===t.cargo)))return;
    return [...new Set(hits.map(t=>t.id))];
  }
  apply(m,s,field){
    const forms=[];
    for(const [k,t] of field.scene.tiles){
      const p=index(k);
      const id=this.patterns.get(t.pixels.join('.'));
      if(!id||m.floor.has(p)||s.supports.includes(p)||this.k.status(id).state!=='supported')continue;
      m.water.add(p);
      s.supports.push(p);
      forms.push({id,at:p});
    }
    return forms;
  }
}

// Repeated marks carrying the centre of an observed control compete with
// permanent-obstacle and independent-button interpretations.
export function conditionalField(m,s,f,canDisplace) {
  const areas=new Map();
  for(const [k,t] of f.scene.tiles){
    const p=index(k);
    if(t.uniform||m.floor.has(p)||m.water.has(p)||f.scene.plates.includes(k))continue;
    const controls=f.scene.plates.filter(c=>f.scene.tiles.get(c)?.plateAccent===t.pixels[t.pixels.length>>1]);
    if(controls.length!==1)continue;
    const control=index(controls[0]);
    if(!areas.has(control))areas.set(control,[]);
    areas.get(control).push(p);
  }
  const platforms=[];
  for(const [control,marks] of areas){
    for(const cell of marks)if(relayAxes.some(d=>marks.includes(cell+d)))
      platforms.push({cell,control,activeWhenPressed:true});
  }
  if(!platforms.length)return;
  m.platforms=platforms;
  for(const mark of platforms)m.water.add(mark.cell);
  const links=f.scene.plates.map(index).filter(p=>!platforms.some(t=>t.control===p)&&
    !m.gates.some(g=>g.control===p));
  const blocked=s.loads.filter(q=>!relayAxes.some(d=>m.floor.has(q+d)));
  const moves=blocked.flatMap(q=>platforms.filter(t=>relayAxes.includes(q-t.cell)).map(t=>({q,p:t.cell})));
  let effect;
  if(canDisplace&&moves.length===1&&links.length===1){
    const [{p,q}]=moves;
    m.observedPistons={...m.observedPistons,[q]:p-q};
    m.gates.push({cell:q,control:links[0],closedWhenPressed:true});
    effect={origin:q,target:p,control:links[0]};
  }
  return {platforms,effect};
}

// A control may fill the background of a whole marked region. Its
// resulting silhouette can match an object. Infer the paint from the
// fixed marks, not from a forecast of how many objects should remain.
export function surfacePaint(m,f){
  const samples=new Map();
  for(const {cell:p} of m.platforms??[]){
    const pixels=f.scene.tiles.get(label(p)).pixels;
    const center=pixels.length>>1;
    const pigment=pixels[0];
    if(pixels[center]===pigment)continue;
    const signature=pixels.map((x,i)=>i===center?x:pigment).join('.');
    if(!samples.has(signature))samples.set(signature,{cells:[],witnessed:false});
    samples.get(signature).cells.push(p);
  }
  return samples;
}
export function distinguishPaint(samples,f,objects){
  for(const [signature,sites] of samples){
    const same=sites.cells.filter(p=>pattern(f,p)===signature);
    if(same.length>=2)sites.witnessed=true;
    if(!sites.witnessed)continue;
    for(const p of same)if(objects.includes(p))objects.splice(objects.indexOf(p),1);
  }
}

export function prepareSurface(m,s,active,left,guard,limit=12000) {
  const slots=m.platforms.map(q=>q.cell);
  if(!slots.length||s.loads.length+s.supports.filter(p=>slots.includes(p)).length<slots.length)return;
  const faces=slots.map(t=>new Map([...m.floor,...slots].map(x=>[x,distance(x,t)])));
  const expand=walks({...m,trigger:''},guard);
  const rank=({s:x})=>{
    const cost=minimumAssignment([...x.loads,...x.supports.filter(q=>slots.includes(q))],faces,80);
    const free=x.loads.filter(q=>!slots.includes(q)&&!m.gates.some(g=>g.cell===q));
    const access=m.platforms.some(t=>x.actors.includes(t.control));
    const trapped=free.filter(q=>!relayAxes.some(a=>m.floor.has(q+a)&&m.floor.has(q-a))).length;
    const paid=slots.filter(q=>x.loads.includes(q)||x.supports.includes(q)).length;
    return cost*4+trapped*10-paid*13+(access?0:12);
  };
  const key=({s:x,who})=>[x.actors,x.loads,x.supports,x.reflectors,who].join('/');
  let nodes=0;
  const plan=bestFirst({s,who:active},key,rank,({s:x})=>slots.every(p=>x.loads.includes(p)||x.supports.includes(p)),
    x=>{
      nodes++;
      return expand(x).filter(e=>e.pose.s.loads.length+
        e.pose.s.supports.filter(p=>slots.includes(p)).length>=slots.length);
    },left,limit);
  const prefix=plan?.flat();
  if(!prefix?.length)return {nodes};
  const last=prefix.at(-1);
  const finish=crossing(m,last.after,last.actor,left-stepsUsed(prefix,active),guard,{cap:15000});
  return {nodes:nodes+finish.nodes,path:finish.path&&prefix.concat(finish.path)};
}
