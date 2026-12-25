import {act,click} from './law-program.mjs';
const ord=(a,b)=>a-b;
export function schematic(m){
  const size=m.w*m.w;
  m.terrain=new Uint8Array(size);m.receive=new Int16Array(size).fill(-1);
  for(let i=0;i<size;i++)if(m.fixed[i]===m.wall)m.terrain[i]=2;
  for(const [j,t] of m.cups.entries()){
    for(const q of t.mask)m.terrain[q]=1;
    m.receive[t.hole]=j;
  }
  for(const q of m.seeds)m.terrain[q-m.w]=1;
  m.interior=new Int32Array(size);m.solid=new Uint8Array(size);
  m.deposited=new Uint8Array(size);m.queue=new Int32Array(size*2);m.headings=new Int32Array(size*2);m.fresh=new Uint8Array(size*2);
  return m;
}
export const adjacent=(w,q,d)=>d===1?q%w<w-1:d===-1?q%w>0:q+d>=0&&q+d<w*w;
function fixed(m,s){
  m.solid.set(m.terrain);
  m.interior.fill(0);
  let obscured=false;
  for(let i=0;i<m.bodies.length;i++){
    const b=m.bodies[i],q=s.pos[i];
    for(const d of b.mask){
      if(m.solid[q+d]&&(b.corner||m.solid[q+d]===3))obscured=true;
      m.solid[q+d]=b.corner?3:1;
    }
    if(b.corner)m.interior[q+b.gap]=(b.gap%m.w?-1:1)+(b.gap>=m.w?-m.w:m.w);
  }
  return obscured;
}
// On a splitter the new front goes to the side and retains its old
// heading. In the pocket of a bent guide the heading itself changes.
export function diffuse(m,s,record=false){
  const {w,solid,interior,receive,queue,headings,deposited}=m;
  const obscured=fixed(m,s);
  deposited.fill(0);
  const snapshots=record?[]:undefined;
  let end=0,done=0,caught=0,leaks=0,crossings=0,turns=0,splits=0;
  const add=(q,d)=>{
    const axis=Math.abs(d)===1?1:2;
    if(solid[q]||deposited[q]&axis)return;
    m.fresh[end]=Number(!deposited[q]);
    deposited[q]|=axis;queue[end]=q;headings[end++]=d;
  };
  const unsupported=obscured?['mixed-contact']:[];
  for(const q of m.seeds)add(q,w);
  for(let i=0;i<m.bodies.length;i++)if(m.bodies[i].source!=null){
    const q=s.pos[i]+m.bodies[i].source+w;
    if(q>=w*w||solid[q])unsupported.push(q);
    else add(q,w);
  }
  while(end>done){
    const upper=end;
    if(record)snapshots.push({newCells:Array.from(queue.subarray(done,end)).filter((_,i)=>m.fresh[i+done]).sort(ord),caught});
    for(;done<upper;done++){
      const q=queue[done],d=headings[done],next=q+d;
      if(!adjacent(w,q,d))continue;
      if(deposited[next])crossings++;
      if(!solid[next]){add(next,d);continue}
      if(solid[next]===2){leaks++;continue}
      const j=receive[q];
      if(j>=0&&m.cups[j].d===d){caught|=1<<j;continue}
      const normal=Math.abs(d)===1?w:1,elbow=interior[q];
      if(elbow){
        const side=d-elbow;
        if(Math.abs(side)===normal&&adjacent(w,q,side)){
          add(q+side,side);turns++;continue;
        }
      }
      const start=end;
      if(adjacent(w,q,normal))add(q+normal,d);
      if(adjacent(w,q,-normal))add(q-normal,d);
      if(end-start===2)splits++;
    }
  }
  if(record)snapshots.push({newCells:[],caught});
  const won=caught+1===(1<<m.cups.length)&&!leaks&&!unsupported.length;
  return {caught,won,leaks,crossings,splits,turns,end,snapshots,unsupported};
}
export function visible(m,s){
  const owner=new Int16Array(m.w*m.w).fill(-1);
  for(let j=0;j<=m.bodies.length;j++){
    const k=j===m.bodies.length?s.focus:j;
    for(const a of m.bodies[k].mask)owner[s.pos[k]+a]=k;
  }
  return owner;
}
export function press(m,s,op){
  if(op.d)return act(m.axes[op.d-1]);
  if(op.release)return act(5);
  return click(m.point(m.cell(op.q)));
}
export const directions=m=>[0,-m.w,m.w,-1,1];
export function move(m,s,op){
  if(op.d){
    const i=s.focus,v=directions(m)[op.d],q=s.pos[i]+v;
    if(!adjacent(m.w,s.pos[i],v)||!m.bodies[i].legal.has(q))return s;
    return {...s,pos:s.pos.with(i,q)};
  }
  if(op.release)return s;
  const focus=visible(m,s)[op.q];
  return focus>=0?{...s,focus}:s;
}
