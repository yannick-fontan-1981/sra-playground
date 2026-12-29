// Ground sites, carriers, receivers and switches separately. A concealed
// signal can be reconstructed from fragments at the edge of an occupant.
// Every linkage is provisional until a change in the linked site is seen.
import {unit,mode as common} from './scene.mjs';

const consistent=a=>a.every(x=>x===a[0]);
export function panel(t){
  const [a,b,c,d]=t.vertices,v=t.center;
  if(a===c&&a===v&&b!==d)return 1;
  if(b===d&&b===v&&a!==c)return -1;
  return 0;
}

export function terrain(frame,flags={}){
  const {cells,m,options,floor,dock,tones,bodies,inputs,signal,pressure,range}=frame;
  const count=cells.length,w=cells.filter(t=>!t.p[1]).length,h=count/w;
  const edges=cells.filter(t=>t.flat&&(!t.p[0]||!t.p[1]||t.p[0]===w-1||t.p[1]===h-1));
  const border=cells.some(t=>t.flat&&t.center===frame.border)?frame.border:common(edges.map(t=>t.center));
  const floorMarks=options[0],ink=floorMarks?.ink,pieces=floorMarks?.pieces??[];
  const sites=dock.sites.map(t=>t.i);
  const switches=new Map(),gates=[],obstacles=[],reflectors=[],alternatives=[];
  const engage=(t,color)=>{
    if(!switches.has(color))switches.set(color,[]);
    switches.get(color).push(t.i);
  };
  for(const t of inputs)engage(t,t.center);
  // A familiar site whose centre is filled can simultaneously mark an
  // input. Ask whether a second, remote object bears the same band.
  // Keep ordinary hollow receivers out of that conjunction.
  const marked=flags.noMarkedSites?[]:dock.sites.filter(t=>t.flat&&t.center===dock.hue);
  const dependent=pressure.some(t=>t.ends.filter(c=>c===dock.hue).length>t.ends.length/2);
  if(dependent&&marked.length<sites.length)for(const t of marked)engage(t,dock.hue);
  const taken=new Set([...pieces,...bodies]);
  for(const t of taken)if(t.corner===signal)engage(t,t.vertices.find(c=>c!==signal)??signal);
  const signatures=new Set(switches.keys());
  for(const t of pressure)if(consistent(t.ends)&&t.vertices.some(v=>v!==signal))
    signatures.add(t.vertices.find(v=>v!==signal));
  const openings=new Set(),bridges=[];
  const top=t=>t.vertices.find(c=>c!==t.corner);
  const plain=new Uint8Array(count),wall=new Uint8Array(count),water=new Uint8Array(count);
  const step=unit.map(([u,v])=>Int16Array.from(cells,t=>{
    const x=t.p[0]+u,y=t.p[1]+v;
    return x>=0&&x<w&&y>=0&&y<h?y*w+x:-1;
  }));
  for(const t of cells){
    const i=t.i;
    if(frame.view?.tracked&&t===bodies[0]&&t.flat){plain[i]=1;continue}
    if(!flags.noMarkedSites&&sites.includes(i)&&t.flat){plain[i]=1;continue}
    if(t.flat){
      if(t.center===floor)plain[i]=1;
      else if(t.center===border)wall[i]=1;
      else water[i]=1;
      continue;
    }
    plain[i]=1;
    if(taken.has(t)||inputs.includes(t))continue;
    const incline=panel(t);
    if(incline){
      let directions=t.ends.flatMap((v,j)=>v===floor||v===signal?[j+1]:[]);
      if(directions.length===1){
        const closed=common(t.ends);
        const complement=t.ends.flatMap((v,j)=>v===closed?[]:[j+1]);
        if(complement.length===2&&complement.includes(directions[0]))directions=complement;
      }
      reflectors.push({i,incline,directions:directions.length===2?directions:undefined});
      continue;
    }
    const barrier=pressure.includes(t)||t.corner===dock.hue&&t.center!==floor;
    if(barrier){
      // A contrasting band can indicate the controlling group. A gap
      // in a directed band suggests displacement along the other side.
      const votes=common(t.ends);
      const key=top(t)??(signatures.has(t.center)&&consistent(t.ends)?t.center:
        signatures.has(votes)?votes:signal);
      const band=t.ends.map(x=>x===key);
      const missing=band.indexOf(false);
      const dir=missing>=0&&band.filter(Boolean).length===band.length-1?
        (missing%2?missing:missing+2):0;
      const layered=!!dir&&t.center===key&&key!==signal;
      const open=t.center===floor||layered;
      if(layered)engage(t,key);
      const submerged=consistent(t.ends)&&t.center!==floor&&!t.enclosed&&
        cells.some(q=>q.flat&&q.center===votes&&q.center!==floor&&q.center!==border);
      // A repeated cross can cover a control. Match the exposed part
      // against a whole occurrence before assigning the control a
      // self-dependency simply because its colours coincide.
      const cover=!flags.noOccluded&&t.center===top(t)&&consistent(t.ends)&&t.center!==t.ends[0]&&
        cells.find(q=>q!==t&&q.corners&&q.center===t.center&&q.corner===q.center&&
          q.ends.every((v,j)=>v===t.ends[j])&&!q.ink.includes(ink)&&
          t.vertices.every((v,j)=>v===signal||v===q.vertices[j]));
      const moving=!cover&&signatures.has(t.center)&&consistent(t.ends)&&(!t.enclosed||!t.corners);
      if(moving&&signatures.has(top(t)))engage(t,top(t));
      const danger=top(t)!=null&&consistent(t.ends)&&t.center!==floor&&!moving;
      if(danger){engage(t,top(t));obstacles.push(t);continue}
      gates.push({i,key,dir,open,submerged,layered});
      if(open)openings.add(i);
      continue;
    }
    if(sites.includes(i))continue;
    if(t.corners&&t.corner===t.center&&consistent(t.ends)){
      if(t.ink.includes(ink)){
        openings.add(i);
        if(t.ends[0]===ink&&t.center!==floor&&t.center!==border&&step.slice(1).some(v=>{
          const u=cells[v[i]];
          return u?.flat&&u.center!==floor&&u.center!==border;
        })){
          bridges.push(i);water[i]=1;plain[i]=0;
        }
      }
      else obstacles.push(t);
      continue;
    }
    // A thin projection can leave one sample of the underlying
    // material visible in the centre or in the corners.
    const under=t.enclosed?t.center:t.corners&&t.axial===t.ends.length?t.rim:undefined;
    if(under!==floor&&under!==border&&cells.some(q=>q.flat&&q.center===under))water[i]=1;
    alternatives.push(t);
  }
  // The same actuator can cover both a hole and a filled tile.
  // An uninterrupted common border with the same control mark is
  // evidence that this member of the group starts extended.
  for(const t of gates){
    const cell=cells[t.i];
    if(t.dir||!cell.enclosed||cell.rim!==signal||cell.center!==t.key)continue;
    const loaded=(switches.get(t.key)??[]).some(i=>[...taken].some(x=>x.i===i));
    if(loaded||gates.some(u=>u.submerged&&u.key===t.key)){
      t.submerged=true;t.open=true;
    }
  }
  const agents=bodies.map(t=>t.i);
  const crates=pieces.map(t=>t.i);
  const conditions=[];
  for(const [hue,plates] of switches){
    const linked=gates.filter(g=>g.key===hue);
    conditions.push({hue,plates,linked});
  }
  // If several independent marks are connected to local effects,
  // an otherwise unexplained barrier may require the cohort.
  const loose=gates.filter(t=>!conditions.some(c=>c.linked.includes(t))&&t.key===signal);
  if(loose.length&&conditions.length>1&&conditions.every(c=>c.linked.length)){
    const plates=[...new Set(conditions.flatMap(c=>c.plates))];
    conditions.push({hue:signal,plates,linked:loose,collective:true});
  }
  const base={agents,turn:0,crates,mirrors:reflectors.map(t=>t.i),threats:obstacles.map(t=>t.i),bridges};
  return {m,cells,border,floor,ink,signal,goal:dock.hue,sites,tones,plain,wall,water,openings,
    w,h,step,count,conditions,reflectors,gates,alternatives,base,range,frame};
}
