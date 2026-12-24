// The observer sees only the common public event. It never proposes an
// action. Probe an identity-preserving displacement before seeing the result.
// Absolute sites, pigments, commands and trajectory ids stay in the journal.
import { readActorField } from '../sic/observed-actor-composition.ts';

const directions={ACTION1:[0,-1],ACTION2:[0,1],ACTION3:[-1,0],ACTION4:[1,0]};
const match=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const site=(a,d)=>[a[0]+d[0],a[1]+d[1]];
const tile=(scene,p)=>scene.tiles.get(p.join());
const free=(cell,ground)=>cell?.uniform&&cell.pixels[0]===ground;
const present=cell=>cell?.object&&!cell.gate&&!cell.plate&&!cell.preview;
const active=(scene,p)=>scene.active?.cell===p.join();

export function predictContact(field,action){
  if(!Object.hasOwn(directions,action))return;
  const step=directions[action];
  const {scene,shape}=field??{};
  if(!step||!scene?.active)return;
  const rear=scene.active.cell.split(',').map(Number);
  const middle=site(rear,step),front=site(middle,step);
  const body=tile(scene,middle);
  if(!present(body)||!free(tile(scene,front),shape.floor))return;
  return {step,rear,middle,front,pitch:shape.pitch,
    prediction:'advance-together',alternatives:['remain','identity-lost']};
}

export function compareContact(before,after,trial){
  if(!after?.scene||!trial||before.shape.pitch!==after.shape.pitch||
    !match(before.shape.phase,after.shape.phase))return 'unresolved';
  const {rear,middle,front}=trial;
  const actor=before.scene.active;
  if(!active(before.scene,rear)||actor.ink!==after.scene.active?.ink)return 'unresolved';
  const body=tile(before.scene,middle);
  if(!present(body)||!free(tile(before.scene,front),before.shape.floor))return 'unresolved';
  const same=cell=>present(cell)&&match(body.pixels,cell.pixels);
  const receiver=tile(after.scene,front),old=tile(after.scene,middle);
  if(active(after.scene,rear)&&same(old)&&free(receiver,after.shape.floor))return 'remain';
  if(!active(after.scene,middle)||!free(tile(after.scene,rear),after.shape.floor)||
    same(old))return 'unresolved';
  if(!same(receiver))return free(receiver,after.shape.floor)?'identity-lost':'unresolved';
  // A second moving body or the simultaneous growth of a collection
  // makes the identity of the transported object uncertain.
  for(const key of new Set([...before.scene.tiles.keys(),...after.scene.tiles.keys()])){
    if(key===middle.join()||key===front.join())continue;
    if(!!same(before.scene.tiles.get(key))!==!!same(after.scene.tiles.get(key)))return 'unresolved';
  }
  return 'advance-together';
}

export class EpisodeMemory {
  constructor(reader=readActorField){
    this.reader=reader;
    this.events=[];
    this.pending=undefined;
  }
  predict(board,trial){
    if(this.pending)throw Error('The preceding contact still awaits a return');
    if(trial.source!==board.o.observation_ref)throw Error('Stale episode request');
    const action=trial.action.action_ref;
    if(!Object.hasOwn(directions,action))return;
    const field=this.reader(board.o,board.rows);
    const test=predictContact(field,action);
    if(!test)return;
    const {source,seq}=trial;
    this.pending={source,seq,test,field};
    return structuredClone(test);
  }
  receive({before,after,trial,credit}){
    const p=this.pending;
    if(!p)return;
    if(trial.source!==p.source||trial.seq!==p.seq||before.o.observation_ref!==p.source||
      p.source===after.o.observation_ref)throw Error('Unmatched contact observations');
    this.pending=undefined;
    const field=credit?undefined:this.reader(after.o,after.rows,p.field);
    const result=credit?'unresolved':compareContact(p.field,field,p.test);
    const event={source:p.source,ref:after.o.observation_ref,seq:p.seq,...p.test,result};
    this.events.push(event);
    return {result,record:this.events.length-1};
  }
  export(){return structuredClone(this.events)}
}

// A persisted relation has incidence but no board coordinates or action ids.
// The receiver's existing structural compiler can still require variation
// before discarding an orientation qualifier.
export function projectEpisodes(events,group,offset=0){
  if(!Number.isSafeInteger(group)||group<=0||!Number.isSafeInteger(offset)||offset<0)
    throw Error('Invalid episode partition');
  const samples=[];
  for(const e of events){
    if(e.result!=='advance-together')continue;
    if(!Object.values(directions).some(d=>match(d,e.step))||
      !match(site(e.rear,e.step),e.middle)||!match(site(e.middle,e.step),e.front)||
      !e.source||!e.ref||e.source===e.ref)throw Error('Invalid displacement evidence');
    const d=e.step[0]+64*e.step[1],i=offset+samples.length;
    samples.push({group,ticket:i,from:'before/'+i,to:'after/'+i,kind:'contact',
      actor:0,end:d,body:d,dest:2*d});
  }
  return samples;
}
