import {Evidence} from './evidence.mjs';
// A question about the motion of an already observed body. Evaluate a
// footprint even on a route that the current model considers impassable.
import {at,unit,key} from './scene.mjs';
import {frequent,refusal} from './effects.mjs';
import {encode,checkTree,predict} from './induction.mjs';

export const conditions=['refused','barrier','missing','newSurface','irregular','speckle',
  'part','majority','entire','crossed','ordinary','matching','overlap','other',
  'unbounded','large','peer','repeated','distinctive','textured','similarSize',
  'confirmed','moving','familiar','agrees','reverse','split','plural','frequent','visited'];

export function proposed(r,p,d){
  return at(p,unit[d],r.sign[+!!unit[d][1]]*r.rate);
}
export function permission(e,s,bodies,i,p,d,q,patch){
  const r=bodies[i],actor=r.t,record=r.observation;
  const u=s.label(q),axis=+!!unit[d][1],known=record.sign[axis];
  const denial=!!refusal(e,s,r,p,q);
  const pattern=encode({
    refused:denial,barrier:patch.blocked,missing:!u,newSurface:patch.unfamiliar,
    irregular:patch.irregular,speckle:patch.texture>0,part:patch.fraction>0,
    majority:patch.fraction>=.5,entire:patch.fraction===1,crossed:!!patch.traversed,
    ordinary:u&&u.color===frequent(record.floor),matching:u&&u.color===actor.color,
    overlap:u&&u.i===actor.i,other:u&&bodies.some((b,j)=>j!==i&&b.t.i===u.i),
    unbounded:u&&!u.bounded,large:u&&u.scale>r.rate*3,peer:u&&u.kind===actor.kind,
    repeated:u&&u.copies>1,distinctive:u&&u.count===1,textured:u&&u.area<u.a*u.b,
    similarSize:u&&Math.abs(u.area-actor.area)*2<=actor.area,
    confirmed:r.confidence>=1,moving:record.moves>1,familiar:record.causes.has(d),
    agrees:known[0]>0,reverse:known[1]>0,split:record.steps.size>1,
    plural:bodies.length>1,frequent:actor.copies>1,visited:e.visited.has(key(q))
  },conditions);
  return {pattern,permit:!denial&&!patch.blocked};
}

// Preserve information about the floor and occupation while allowing
// different destinations and bodies to contribute to the same test.
const material=['refused','barrier','missing','newSurface','irregular','speckle',
  'part','majority','entire','crossed','ordinary','matching'];
const mask=material.reduce((m,k)=>m|(1<<conditions.indexOf(k)),0);
export const expected=({value},permit)=>value===.5?permit:value>.5;
export function positionResponse(actor,delta,q){
  if(delta.fixed.has(actor.signature))return 'stay';
  const pair=delta.pairs.find(x=>x.old.i===actor.i);
  if(!pair)return 'untracked';
  return key(q)===key(pair.now.p)?'projected':'other';
}
export function truth(outcome){
  if(outcome==='stay')return false;
  if(outcome==='projected')return true;
}
export class PassageEvidence extends Evidence{
  constructor(root,options={}){
    super();
    this.root=root&&checkTree(root,conditions);
    this.options=options;
  }
  forecast({pattern,permit}){
    const prior=this.root?predict(this.root,pattern,undefined,conditions):(permit ? .75 : .25);
    const key=this.options.exactSupport?pattern:pattern&mask;
    return this.estimate(key,prior);
  }
}
