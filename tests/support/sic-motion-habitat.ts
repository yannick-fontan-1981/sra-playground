import { measureNativeObservation, publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';
type Point = readonly [number, number];
const same = (a: Point,b: Point) => a[0]===b[0] && a[1]===b[1];
const add = (a: Point,b: Point): Point => [a[0]+b[0],a[1]+b[1]];

export function habitat(pitch: number, inks: readonly number[], commands: readonly [string,Point][],
  secondary: 'withdrawal' | 'activation', options: { peerDirections?: readonly Point[]; rejectSelection?: boolean; duplicatePeer?: boolean; level?: number; offset?: Point; hideGoals?: boolean; pressure?: Point; loadPositions?: readonly Point[]; idleSolo?:boolean; destinationGroups?:readonly (readonly Point[])[];
    walls?:readonly Point[]; rejectPush?:boolean; pressureGate?:{cell:Point; unresponsive?:boolean; delay?:number};
    destinationColors?:readonly number[];
    objects?:readonly {cell:Point;paint:(x:number,y:number)=>number}[] } = {}) {
  const span = 12, alignment = 1, floor = 2, background = 3, cargoInk = 5, inset = 6;
  const marker = 7, destination = 8;
  const actorOrigins: Point[] = [[2,3],[2,7],[2,5],[2,9]];
  const actors=actorOrigins.slice(0,inks.length).map(p=>add(p,options.offset??[0,0]));
  const cargoOrigins: Point[] = [[4,3],[4,7]];
  const cargo=(options.loadPositions??cargoOrigins).map(p=>add(p,options.offset??[0,0]));
  let active = 0, facing: Point = [0,-1], revision = 0, pressedAt=Infinity;
  let present=new Set(actors.map((_,i)=>i));
  const contactCommand=commands.find(([name])=>name==='ACTION5') && !commands.find(([name])=>name==='ACTION4') ? 'ACTION4' : 'ACTION5';
  const available = [...commands.map(([name])=>name),contactCommand,'ACTION6'];
  const floorAt = ([x,y]:Point)=>x>=1&&x<=8&&y>=1&&y<=9&&!options.walls?.some(wall=>same(wall,[x,y]));
  const gateOpen=()=>!!options.pressure&&!options.pressureGate?.unresponsive
    && actors.some((actor,index)=>present.has(index)&&same(actor,options.pressure!))
    && revision>=pressedAt+(options.pressureGate?.delay??0);
  const observed = async () => {
    const edge=span*pitch+2, middle=(pitch-1)/2;
    const rows=Array.from({length:edge},()=>Array(edge).fill(background) as number[]);
    const tile=(p:Point, paint:(x:number,y:number)=>number)=>{
      for(let y=0;y<pitch;y++) for(let x=0;x<pitch;x++) {
        rows[p[1]*pitch+y+alignment]![p[0]*pitch+x+alignment]=paint(x,y);
      }
    };
    for(let y=0;y<span;y++) for(let x=0;x<span;x++) if(floorAt([x,y]))tile([x,y],()=>floor);
    const groups=options.destinationGroups??[[[10,2],[10,9]] as const];
    if(!options.hideGoals)for(const [index,group] of groups.entries())for(const p of group)
      tile(p,(x,y)=>x===middle&&y===middle?floor:options.destinationColors?.[index]??destination+index*3);
    if(options.pressure)tile(options.pressure,(x,y)=>x===middle&&y===middle?marker:x===middle||y===middle?12:floor);
    if(options.pressureGate)tile(options.pressureGate.cell,(x,y)=>{
      if(x===middle&&y===middle)return gateOpen()?floor:12;
      if(x===middle||y===middle)return x===middle&&y===0?(gateOpen()?floor:13):marker;
      return 13;
    });
    for(const p of cargo)tile(p,(x,y)=>x===middle&&y===middle?inset:cargoInk);
    for(const object of options.objects??[])tile(object.cell,object.paint);
    for(const [i,p] of actors.entries()){
      if(!present.has(i))continue;
      tile(p,(x,y)=>{
        if(x!==middle&&y!==middle)return floor;
        if(i===active&&!(options.idleSolo&&present.size===1)&&x===middle+facing[0]*middle&&y===middle+facing[1]*middle)return marker;
        return inks[i]!;
      });
    }
    if(options.duplicatePeer)tile([6,6],(x,y)=>x===middle||y===middle?inks[1]:floor);
    const level=options.level??1;
    const packet={frame_rows:rows, frame_hash:await publicFrameHash(rows), level, levels_completed:level-1,
      state:'NOT_FINISHED',available_action_refs:present.size===1?available.filter(action=>action!=='ACTION6'):available};
    return {packet, observation:await measureNativeObservation(packet,revision,'actor-fixture')};
  };
  const perform=(action: {action_ref:string;data:Readonly<Record<string,number>>})=>{
    revision++;
    const {action_ref, data}=action;
    if(action_ref==='ACTION6'){
      const address:Point=[Math.floor((data.x!-alignment)/pitch),Math.floor((data.y!-alignment)/pitch)];
      const index=actors.findIndex(p=>same(p,address));
      if(index>=0&&present.has(index)&&!options.rejectSelection)active=index;
      return;
    }
    const origin=actors[active]!;
    const button=commands.findIndex(([name])=>name===action_ref);
    const dir=(active===1?options.peerDirections?.[button]:undefined)??commands[button]?.[1];
    if(!dir){
      if(active===1&&secondary==='activation'){
        const adjacent=cargo.findIndex(p=>Math.abs(p[0]-origin[0])+Math.abs(p[1]-origin[1])===1);
        const load=cargo[adjacent];
        if(load) {
          const landing: Point = [load[0]+1,load[1]];
          if(floorAt(landing)&&!cargo.some(p=>same(p,landing))&&!actors.some(p=>same(p,landing)))cargo[adjacent]=landing;
        }
      }
      return;
    }
    facing=dir;
    const dest=add(origin,dir);
    if(!floorAt(dest)||actors.some((p,i)=>present.has(i)&&same(p,dest))||options.objects?.some(object=>same(object.cell,dest)))return;
    if(options.pressureGate&&same(dest,options.pressureGate.cell)&&!gateOpen())return;
    const load=cargo.findIndex(p=>same(p,dest));
    if(load>=0){
      const landing=add(dest,dir);
      if(options.rejectPush||active===1||!floorAt(landing)||cargo.some(p=>same(p,landing))||actors.some(p=>same(p,landing)))return;
      cargo[load]=landing;
    }else if(active===1&&secondary==='withdrawal'){
      const behind=add(origin,[-dir[0],-dir[1]]);
      const pulled=cargo.findIndex(p=>same(p,behind));
      if(pulled>=0)cargo[pulled]=origin;
    }
    actors[active]=dest;
    if(options.pressure&&same(dest,options.pressure))pressedAt=revision;
  };
  return { observed, perform, bothAt(goals:readonly Point[]) { return goals.every(goal=>actors.some(pos=>same(goal,pos))); }, setRoster(indices:number[]) {
    present=new Set(indices);
    if(!present.has(active))active=indices[0]!;
    revision++;
  } };
}

