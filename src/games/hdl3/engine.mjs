import {DIRS,SIDES,maskFor,rotatePorts,findConnections,retainedDirections,sweptCollisionOffsets,entitiesOverlap} from './geometry.mjs';
import {render,PALETTE} from './render.mjs';

const copy=value=>JSON.parse(JSON.stringify(value));
const WEIGHT={green:1,blue:2,brown:3};
const ACTION_SIDE={1:'N',2:'S',3:'W',4:'E'};
export const MOVEMENT_OFFSETS=Object.freeze([2,3,5]);

export function initialState(level) {
  return {actors:copy(level.actors).map(e=>({...e,kind:'actor',ports:e.ports||[]})),
    crates:copy(level.crates).map(e=>({...e,kind:'crate',ports:e.ports||[]})),
    selectedId:level.selectedId||level.actors[0].id};
}

export function validateState(state,level) {
  const entities=[...state.actors,...state.crates],seen=new Set();
  for(const e of entities) {
    if(seen.has(e.id))return {reason:'duplicate-id',ids:[e.id]};
    seen.add(e.id);
    if(!Number.isInteger(e.x)||!Number.isInteger(e.y)||level.floor[e.y]?.[e.x]!=='.')return {reason:'floor',ids:[e.id]};
    if(new Set(e.ports.map(p=>p.side)).size!==e.ports.length)return {reason:'duplicate-port',ids:[e.id]};
    for(const [x,y] of maskFor(e))if(x+e.x*5+2<0||x+e.x*5+2>=64||y+e.y*5+2<0||y+e.y*5+2>=63)return {reason:'boundary',ids:[e.id]};
  }
  for(let i=0;i<entities.length;i++)for(let j=i+1;j<entities.length;j++) {
    const a=entities[i],b=entities[j];
    if(a.x===b.x&&a.y===b.y||entitiesOverlap(a,b))return {reason:'collision',ids:[a.id,b.id]};
  }
  return null;
}

export function isSolved(state,level) {
  return level.targets.length>0&&state.crates.every(c=>level.targets.some(t=>t.x===c.x&&t.y===c.y&&t.color===c.color))
    &&level.targets.every(t=>state.crates.some(c=>c.x===t.x&&c.y===t.y&&c.color===t.color));
}

function blocked(state,reason,message,ids=[],extra={}) {
  return {state,event:{kind:'blocked',blocked:true,reason,message,ids,...extra},movingIds:[]};
}

export function attemptMove(state,level,side) {
  const selected=state.actors.find(a=>a.id===state.selectedId),delta=DIRS[side];
  if(!selected||!delta)throw new Error('Invalid actor or direction');
  const entities=[...state.actors,...state.crates],byId=new Map(entities.map(e=>[e.id,e]));
  const joints=findConnections(state),moving=new Set([selected.id]);
  const retained=joints.filter(j=>retainedDirections(byId.get(j.actorId),byId.get(j.crateId),j).includes(side));
  const linked=(a,b)=>joints.some(j=>(j.actorId===a.id&&j.crateId===b.id)||(j.actorId===b.id&&j.crateId===a.id));
  const retainedByActor=id=>retained.filter(j=>j.actorId===id);
  // Start with the selected actor. Propagate only actual constraints. A free
  // exit from a socket never drags the crate along merely because it was held.
  let changed=true;
  while(changed) {
    changed=false;
    for(const id of [...moving]) {
      const body=byId.get(id);
      if(body.kind==='actor')for(const joint of retainedByActor(id))if(!moving.has(joint.crateId)) {moving.add(joint.crateId);changed=true;}
      if(body.kind==='crate')for(const joint of retained.filter(j=>j.crateId===id))if(!moving.has(joint.actorId)) {moving.add(joint.actorId);changed=true;}
      for(const other of entities)if(!moving.has(other.id)&&linked(body,other)&&sweptCollisionOffsets(body,other,delta).length) {moving.add(other.id);changed=true;}
    }
  }
  for(const c of state.crates.filter(e=>moving.has(e.id))) {
    const supporters=new Set(retained.filter(j=>j.crateId===c.id&&moving.has(j.actorId)).map(j=>j.actorId));
    const need=c.weight||WEIGHT[c.color];
    if(supporters.size<need)return blocked(state,'force',`Il faut ${need} acteurs emboîtés pouvant agir dans cette direction (${supporters.size} prêt${supporters.size>1?'s':''}).`,[c.id,...supporters],{required:need,supporters:[...supporters]});
  }
  // Check all five integer-pixel positions, including offsets 1 and 4 which
  // are intentionally not shown in the three-frame movement animation.
  for(let step=1;step<=5;step++) {
    for(const e of entities.filter(v=>moving.has(v.id))) {
      const ox=delta[0]*step,oy=delta[1]*step;
      for(let y=0;y<5;y++)for(let x=0;x<5;x++) {
        const tx=Math.floor((e.x*5+x+ox)/5),ty=Math.floor((e.y*5+y+oy)/5);
        if(level.floor[ty]?.[tx]!=='.')return blocked(state,'floor','Le corps de la pièce doit rester sur le sol.',[e.id],{collisionOffset:step});
      }
      for(const [x,y] of maskFor(e))if(x+e.x*5+ox+2<0||x+e.x*5+ox+2>=64||y+e.y*5+oy+2<0||y+e.y*5+oy+2>=63)return blocked(state,'boundary','La prise sortirait du plateau.',[e.id],{collisionOffset:step});
    }
    for(let i=0;i<entities.length;i++)for(let j=i+1;j<entities.length;j++) {
      const a=entities[i],b=entities[j],ma=moving.has(a.id),mb=moving.has(b.id);
      if(ma===mb)continue;
      if(entitiesOverlap(a,b,ma?[delta[0]*step,delta[1]*step]:[0,0],mb?[delta[0]*step,delta[1]*step]:[0,0]))return blocked(state,'collision','L’emboîtement coince sur le trajet. Il faut une autre approche.',[a.id,b.id],{collisionOffset:step});
    }
  }
  const next=copy(state);
  for(const e of [...next.actors,...next.crates])if(moving.has(e.id)){e.x+=delta[0];e.y+=delta[1];}
  const invalid=validateState(next,level);
  if(invalid)return blocked(state,invalid.reason,'Ces pièces ne peuvent pas occuper cette position.',invalid.ids);
  const after=findConnections(next),entered=after.filter(j=>!joints.some(k=>k.actorId===j.actorId&&k.crateId===j.crateId&&k.actorPortIndex===j.actorPortIndex&&k.cratePortIndex===j.cratePortIndex));
  const exited=joints.filter(j=>!after.some(k=>k.actorId===j.actorId&&k.crateId===j.crateId&&k.actorPortIndex===j.actorPortIndex&&k.cratePortIndex===j.cratePortIndex));
  const crates=next.crates.filter(e=>moving.has(e.id));
  return {state:next,movingIds:[...moving],delta,event:{kind:crates.length?'transport':entered.length?'join':exited.length?'release':'walk',blocked:false,entered,exited,movedCrates:crates.map(c=>c.id),message:crates.length?'Assemblage déplacé.':entered.length?'Prises emboîtées.':exited.length?'Prise dégagée par son ouverture.':'Déplacement libre.'}};
}

export function attemptMechanisms(state,level) {
  const next=copy(state),entities=[...next.actors,...next.crates],changedIds=[];
  const joints=findConnections(state);
  for(const m of level.mechanisms||[]) {
    const e=entities.find(v=>v.x===m.x&&v.y===m.y);
    if(!e)continue;
    if(m.kind==='rotate') {
      if(joints.some(j=>j.actorId===e.id||j.crateId===e.id))return blocked(state,'engaged-rotation','Il faut dégager la pièce avant de tourner ses prises.',[e.id]);
      e.ports=rotatePorts(e.ports,m.turns||1);
    } else if(m.kind==='stamp') {
      e.ports=e.ports.filter(p=>p.side!==m.side);
      e.ports.push({side:m.side,shape:m.shape,gender:m.gender});
    } else throw new Error(`Unknown mechanism ${m.kind}`);
    changedIds.push(e.id);
  }
  const invalid=validateState(next,level);
  if(invalid)return blocked(state,invalid.reason,'Le mécanisme créerait une collision : toutes les pièces restent en place.',invalid.ids);
  return {state:next,movingIds:[],event:{kind:'mechanisms',blocked:false,ids:changedIds,message:changedIds.length?'Les ateliers ont transformé les pièces posées dessus.':'Les ateliers s’activent. Aucune pièce ne les occupe.'}};
}

export function transition(state,level,action,data={}) {
  if(ACTION_SIDE[action])return attemptMove(state,level,ACTION_SIDE[action]);
  if(action===5)return attemptMechanisms(state,level);
  if(action===6) {
    const x=Math.floor((data.x-2)/5),y=Math.floor((data.y-2)/5),actor=state.actors.find(a=>a.x===x&&a.y===y);
    if(!actor)return {state,movingIds:[],event:{kind:'select',blocked:false,message:'Clique sur le corps orange d’un acteur.'}};
    return {state:{...state,selectedId:actor.id},movingIds:[],event:{kind:'select',blocked:false,message:`Acteur ${actor.id.toUpperCase()} sélectionné.`}};
  }
  throw new RangeError('Expected public action 1–6');
}

export class HDL3Game {
  constructor(levels) {
    this.levels=levels;
    if(!levels?.length)throw new Error('HDL3 needs levels');
    this.reset({full:true});
  }
  load(index) {
    this.index=index;this.current=initialState(this.levels[index]);
    const issue=validateState(this.current,this.levels[index]);
    if(issue)throw new Error(`HDL3 level ${index+1}: ${JSON.stringify(issue)}`);
  }
  render(state=this.current,options={}) {return render(state,this.levels[this.index],{completed:[...this.completed],levelCount:this.levels.length,...options});}
  observe() {
    const actors=copy(this.current.actors),connections=findConnections(this.current);
    for(const a of actors)a.connections=connections.filter(j=>j.actorId===a.id);
    return {game_code:'HDL3',state:this.status,level:this.index+1,levelCount:this.levels.length,levelsCompleted:this.completed.size,totalActions:this.totalActions,levelActions:[...this.levelActions],selectedId:this.current.selectedId,actors,canUndo:this.history.length>0,event:copy(this.event),frames:this.lastFrames,frameDurationsMs:this.lastDurations,startFrame:this.startFrame,movementFrames:this.movementFrames,frame:this.lastFrames.at(-1),available_actions:this.status==='WIN'?[7]:[1,2,3,4,5,6,7],palette:PALETTE};
  }
  reset(options={}) {
    if(options.full||!this.current) {
      this.mode='campaign';this.startedLevel=1;this.completed=new Set();this.totalActions=0;this.levelActions=Array(this.levels.length).fill(0);this.log=[];this.load(0);
    } else {this.completed.delete(this.index);this.load(this.index);this.log.push({control:'reset',level:this.index+1});}
    this.history=[];this.status='NOT_FINISHED';this.event={kind:'reset',blocked:false,message:'Emboîte les prises pour déplacer les caisses vers leurs cibles.'};
    this.movementFrames=[];this.startFrame=this.render();this.lastFrames=[this.startFrame];this.lastDurations=[0];return this.observe();
  }
  practice(index) {
    if(!Number.isInteger(index)||index<0||index>=this.levels.length)throw new RangeError('Unknown level');
    this.mode='practice';this.startedLevel=index+1;this.completed=new Set();this.totalActions=0;this.levelActions=Array(this.levels.length).fill(0);this.log=[];this.history=[];this.load(index);this.status='NOT_FINISHED';this.event={kind:'practice',blocked:false,message:'Entraînement indépendant : explore cette salle.'};this.movementFrames=[];this.startFrame=this.render();this.lastFrames=[this.startFrame];this.lastDurations=[0];return this.observe();
  }
  snapshot() {return {index:this.index,current:copy(this.current),completed:[...this.completed],status:this.status};}
  step(action,data={}) {
    if(typeof action==='object') {data=action.data||{x:action.x,y:action.y};action=action.id??action.action;}
    if(typeof action==='string'&&/^ACTION[1-7]$/.test(action))action=Number(action.slice(6));
    if(!Number.isInteger(action)||action<0||action>7)throw new RangeError('HDL3 actions 0–7');
    if(action===0)return this.reset();
    if(action===6&&(!Number.isInteger(data.x)||!Number.isInteger(data.y)||data.x<0||data.y<0||data.x>63||data.y>63))throw new RangeError('Click coordinates must be integer pixels 0–63');
    const before=this.snapshot(),level=this.levels[this.index],levelIndex=this.index;
    this.startFrame=this.render();this.movementFrames=[];this.lastFrames=[];this.lastDurations=[];
    this.totalActions++;this.levelActions[this.index]++;
    if(action===7) {
      if(this.history.length) {const prev=this.history.pop();this.index=prev.index;this.current=prev.current;this.completed=new Set(prev.completed);this.status=prev.status;this.event={kind:'undo',blocked:false,message:'Dernier geste annulé.'};}
      else this.event={kind:'undo',blocked:false,message:'Aucun geste à annuler.'};
      this.lastFrames=[this.render()];this.lastDurations=[0];
    } else if(this.status==='WIN') {
      this.event={kind:'complete',blocked:false,message:'Partie terminée.'};this.lastFrames=[this.startFrame];this.lastDurations=[0];
    } else {
      const result=transition(this.current,level,action,data);
      this.event=result.event;
      const mutated=JSON.stringify(result.state)!==JSON.stringify(this.current);
      if(mutated)this.history.push(before);
      if(result.event.blocked) {
        this.lastFrames=[this.render(this.current,{flashIds:result.event.ids}),this.startFrame];this.lastDurations=[75,0];
      } else {
        if(result.movingIds.length) {
          const delta=result.delta;
          this.movementFrames=MOVEMENT_OFFSETS.map(px=>px===5?render(result.state,level,{completed:[...this.completed],levelCount:this.levels.length}):this.render(this.current,{offsets:Object.fromEntries(result.movingIds.map(id=>[id,[delta[0]*px,delta[1]*px]]))}));
          this.lastFrames=[...this.movementFrames];this.lastDurations=[50,50,0];
        } else if(action===5) {
          this.lastFrames=[this.render(this.current,{stationFlash:true}),render(result.state,level,{completed:[...this.completed],levelCount:this.levels.length})];this.lastDurations=[50,0];
        }
        this.current=result.state;
        if(!this.lastFrames.length){this.lastFrames=[this.render()];this.lastDurations=[0];}
        if(isSolved(this.current,level)) {
          this.completed.add(this.index);this.event.completedLevel=this.index+1;
          // The arrival frame remains the third movement frame. A subsequent
          // native level transition is separate from that four-position strip.
          this.lastFrames[this.lastFrames.length-1]=this.render();
          if(this.movementFrames.length)this.movementFrames[2]=this.lastFrames.at(-1);
          if(this.mode==='campaign'&&this.index<this.levels.length-1) {
            this.lastDurations[this.lastDurations.length-1]=200;this.load(this.index+1);this.lastFrames.push(this.render());this.lastDurations.push(0);this.event.advanced=true;this.event.message='Salle réussie. Nouvel assemblage.';
          } else {this.status='WIN';this.event.message=this.mode==='campaign'?'WIN — Tous les assemblages sont livrés.':'WIN — Salle réussie.';}
        }
      }
    }
    this.log.push({level:levelIndex+1,action,data:action===6?{x:data.x,y:data.y}:{},result:copy(this.event)});
    return this.observe();
  }
  exportReplay() {return {schema:'hdl3-demo-replay-v1',prototype:'HDL3-03',mode:this.mode,startLevel:this.startedLevel,level:this.index+1,status:this.status,commands:copy(this.log),current:copy(this.current),levelDefinition:copy(this.levels[this.index]),totalActions:this.totalActions,levelActions:[...this.levelActions]};}
}
