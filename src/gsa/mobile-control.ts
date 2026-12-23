import { Team } from './team.ts';
import { readActorField } from '../sic/observed-actor-composition.ts';
import type { Board, Prediction } from './autonomous.ts';
import type { NativeCommand } from '../logos-engine/v6-native-types.ts';

type Field = NonNullable<ReturnType<typeof readActorField>>;
type Actor = Field['scene']['active'];
type Cell = Actor['cell'];
type Shift = readonly [number, number];
const axes: Record<string, Shift> = { ACTION1:[0,-1], ACTION2:[0,1], ACTION3:[-1,0], ACTION4:[1,0] };
const pos = (at: Cell) => at.split(',').map(Number) as [number,number];
function move(at: Cell, [dx,dy]: Shift) {
  const [x,y] = pos(at);
  return [x+dx,y+dy].join(',') as Cell;
}
const canSelect = (b: Board) => b.o.available_action_refs.includes('ACTION6')
  && Object.keys(axes).some(a=>b.o.available_action_refs.includes(a));
const unique = (a: Actor[]) => a.length >= 2 && new Set(a.map(t=>t.ink)).size === a.length
  && new Set(a.map(t=>t.cell)).size === a.length;
const at = (f: Field, ink: number) => f.scene.actors.find(a=>a.ink===ink)?.cell;
function comparable(a: Field,b: Field) {
  return unique(a.scene.actors) && unique(b.scene.actors) &&
    a.shape.pitch===b.shape.pitch && String(a.shape.phase)===String(b.shape.phase) &&
    String(a.shape.mask)===String(b.shape.mask) &&
    a.scene.actors.length===b.scene.actors.length && a.scene.actors.every(t=>at(b,t.ink)!==undefined);
}
function changes(a: Field,b: Field) {
  return a.scene.actors.filter(t=>at(b,t.ink)!==t.cell);
}

export function readControl(b: Board, f?: Field) {
  if (!canSelect(b)) return;
  return readActorField(b.o,b.rows,f && {shape:f.shape,goals:f.scene.goals,plates:f.scene.plates});
}

// The click must actually transfer the marker to the clicked actor.
// Reject a displacement, a missing peer or a change of coordinate system.
export function switched(a: Field, b: Field, command: NativeCommand) {
  if(command.action_ref!=='ACTION6' || !comparable(a,b) || changes(a,b).length) return;
  const old=a.scene.active, selected=b.scene.active;
  if(old.ink===selected.ink) return;
  const {pitch,phase}=a.shape;
  const point=pos(selected.cell);
  if(![command.data.x,command.data.y].every((p,i)=>Number.isInteger(p)
    && Math.floor((p!-phase[i]!)/pitch)===point[i])) return;
  return {old:old.ink, selected:selected.ink};
}

export type Forecast = {
  old: number; selected: number; origin: Cell; expected: Cell; previous: Cell;
  alternative: Cell; action: string; measured: boolean;
};

export function assessControl(a: Field, b: Field | undefined, p: Forecast) {
  if(!b || !comparable(a,b) || at(a,p.old)!==p.previous ||
    at(a,p.selected)!==p.origin || a.scene.active.ink!==p.selected) return 'unreadable';
  const movers=changes(a,b);
  if(!movers.length) return 'stationary';
  if(movers.length!==1) return 'coupled';
  const mover=movers[0]!;
  if(mover.ink!==p.selected)
    return mover.ink===p.old && at(b,p.old)===p.alternative ? 'previous-moved' : 'other-moved';
  if(b.scene.active.ink!==p.selected) return 'unreadable';
  return at(b,p.selected)===p.expected ? 'selected-moved' : 'unexpected-motion';
}

function free(f: Field, cell: Cell) {
  const tile=f.scene.tiles.get(cell);
  return tile?.passable && !tile.object && !tile.mirror && !tile.gate &&
    !f.scene.actors.some(t=>t.cell===cell);
}
type Trial = {old:number;selected:number;field:Field;ref:string};

// State is local to one level. Look for a complete plan after a successful
// intervention. Otherwise keep the short, observed continuation.
export class MobileControl {
  private pursuit = new Team();
  private trial?: Trial;
  private follow?: {field:Field;ref:string;left:number};
  private tested=new Set<number>();
  private attempts=0;
  private silent=0;
  private measured=new Map<number,Map<string,Shift>>();
  private observation?: {ref:string;field?:Field};

  private field(b: Board) {
    if(this.observation?.ref!==b.o.observation_ref)
      this.observation={ref:b.o.observation_ref,field:readControl(b)};
    return this.observation.field;
  }
  private shift(ink:number,action:string) {
    return this.measured.get(ink)?.get(action) ?? axes[action]!;
  }
  forecast(b: Board, command: NativeCommand): Forecast | undefined {
    const t=this.trial, action=command.action_ref;
    if(!t || t.ref!==b.o.observation_ref || !axes[action]) return;
    const origin=at(t.field,t.selected)!,previous=at(t.field,t.old)!;
    return {old:t.old, selected:t.selected, origin, previous, action,
      expected:move(origin,this.shift(t.selected,action)),
      alternative:move(previous,this.shift(t.old,action)),
      measured:this.measured.get(t.selected)?.has(action)??false};
  }

  private options(b: Board, f: Field, actor: Actor) {
    const {scene}=f;
    const targets=[...scene.goals,...scene.plates].filter(c=>free(f,c));
    const distance=new Map<Cell,number>(targets.map(c=>[c,0]));
    for(const [site,d] of distance) {
      for (const axis of Object.values(axes)) {
        const cell=move(site,axis);
        if(!distance.has(cell) && free(f,cell)) distance.set(cell,d+1);
      }
    }
    return Object.keys(axes).filter(a=>b.o.available_action_refs.includes(a)).flatMap(action=>{
      const dest=move(actor.cell,this.shift(actor.ink,action));
      if(!free(f,dest)) return [];
      const old=this.trial?.old ?? scene.active.ink;
      const contrast=free(f,move(at(f,old)!,this.shift(old,action)));
      const prior=this.measured.get(old)?.has(action)??false;
      return [{action,dest,cost:(distance.get(dest)??Infinity)+1,priority:Number(contrast)*2+Number(prior)}];
    }).sort((a,b)=>a.cost-b.cost || b.priority-a.priority);
  }

  propose(b: Board): Prediction | undefined {
    if(!canSelect(b) || b.left<1) return;
    if(this.follow?.ref===b.o.observation_ref && this.follow.left===3){
      const f=this.follow.field;
      this.pursuit.resume(b,f,this.measured.get(f.scene.active.ink)!);
    }
    const step=this.pursuit.continueRoute(b);
    if(step) return step;
    const ref=b.o.observation_ref;
    const trial=this.trial?.ref===ref ? this.trial : undefined;
    const follow=this.follow?.ref===ref ? this.follow : undefined;
    if(trial || follow) {
      const f=(trial ?? follow)!.field;
      const active=f.scene.active;
      const option=this.options(b,f,active)[0];
      if(!option) return;
      if(!trial && (option.cost>b.left || [...f.scene.goals,...f.scene.plates].includes(active.cell))) return;
      return {rule:trial?'control-check':'control-use',cost:1,support:1,operations:['R02'],
        command:{action_ref:option.action,data:{}},
        test:next=>{
          const g=readControl(next,f);
          if(!g || !comparable(f,g) || changes(f,g).length>1) return undefined;
          return g.scene.active.ink===active.ink && at(g,active.ink)===option.dest;
        }};
    }
    // Spend a fresh selection only after a stalled fallback, with enough
    // budget for the direction and a visible free neighbour to test.
    if(this.silent<2 || this.attempts>=3 || b.left<2) return;
    const f=this.field(b);
    if(!f || !unique(f.scene.actors)) return;
    for(const actor of f.scene.actors){
      if(actor.ink===f.scene.active.ink || this.tested.has(actor.ink) ||
        f.scene.goals.includes(actor.cell) || f.scene.plates.includes(actor.cell) ||
        !this.options(b,f,actor).length) continue;
      const {phase,pitch}=f.shape;
      const [x,y]=pos(actor.cell);
      const command={action_ref:'ACTION6',data:{x:phase[0]+x*pitch+(pitch>>1),y:phase[1]+y*pitch+(pitch>>1)}};
      return {rule:'control-select',cost:2,support:1,operations:['R02'],command,
        test:next=>{
          const g=readControl(next,f);
          return g && switched(f,g,command)?.selected===actor.ink;
        }};
    }
  }

  observe(b: Board, p: Prediction, next: Board) {
    const forecast=this.forecast(b,p.command);
    const prior=this.trial?.ref===b.o.observation_ref ? this.trial.field : undefined;
    const follow=this.follow;
    this.trial=undefined;
    this.follow=undefined;
    if(!canSelect(b)) return;
    this.silent=b.o.frame_hash===next.o.frame_hash ? this.silent+1 : 0;
    const action=p.command.action_ref;
    if(action!=='ACTION6' && !axes[action]) return;
    const f=prior ?? (follow?.ref===b.o.observation_ref ? follow.field : this.field(b));
    if(!f) return;
    const g=readControl(next,f);
    if(p.rule==='control-select') this.attempts++;
    if(!g || !comparable(f,g)) return;
    if(action==='ACTION6'){
      const selected=switched(f,g,p.command);
      if(selected){
        this.tested.add(selected.selected);
        this.trial={...selected,field:g,ref:next.o.observation_ref};
      }
      return;
    }
    const active=f.scene.active, movers=changes(f,g);
    if(movers.length!==1 || movers[0]!.ink!==active.ink || g.scene.active.ink!==active.ink) return;
    const delta=Object.values(axes).find(d=>move(active.cell,d)===at(g,active.ink));
    if(!delta) return;
    const predicted=move(active.cell,this.shift(active.ink,action));
    const learned=this.measured.get(active.ink)??new Map<string,Shift>();
    for(const [key,d] of learned) if(String(d)===String(delta)) learned.delete(key);
    learned.set(action,delta);
    this.measured.set(active.ink,learned);
    if(forecast && assessControl(f,g,forecast)==='selected-moved' && p.rule==='control-check')
      this.follow={field:g,ref:next.o.observation_ref,left:3};
    else if(p.rule==='control-use' && follow && follow.left>1 && g.scene.active.cell===predicted)
      this.follow={field:g,ref:next.o.observation_ref,left:follow.left-1};
  }
}
