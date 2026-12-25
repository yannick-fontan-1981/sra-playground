// Closed-loop navigation on a regular lattice. Inputs are public pixels,
// admissible commands and the remaining action budget, never a game identity.
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { landingReader, point, samePoint } from './landing-reader.mjs';
import { gateScene, readGate } from './mode-gates.mjs';
import { surfaceScene } from './paired-passage.mjs';
import { readPanel } from './collection-condition.mjs';
import { composeLandings } from './composed-landings.mjs';

const {projection,collectionQuestion}=landingReader();
const setKey=points=>points.map(String).sort().join('|');
const contains=(points,p)=>points.some(q=>samePoint(p,q));

// Transfer an effect by the layout of a motif, never by its palette index,
// coordinates, number of copies or position in the sequence of boards.
function motif(scene,opening,group) {
  const palette=new Map([[scene.floor,0]]);
  return scene.pattern(opening,group[0]).map(v=>{
    if (!palette.has(v)) palette.set(v,palette.size);
    return palette.get(v);
  }).join(',');
}

function effect(role,group) {
  if (role.pairs.includes(group)) return 'link';
  return contains(role.limited,group[0])?'limited':'ordinary';
}

export function readLandingWorld(rows,transfer) {
  const layout=(transfer && projection(rows,1,[],transfer.offset)) ?? projection(rows,1);
  if (!layout) return;
  const {anchor,goal,offset,choices}=layout;
  const invitations=choices.map(c=>c.site);
  const rect=geometricComponents(rows).find(p=>p.rectangular && contains(invitations,point(p)));
  if (!rect) return;
  const [x,y,r,b]=rect.bbox, width=r-x+1;
  if (r-x!==b-y || width<2 || offset[0]<width || offset[1]%offset[0]) return;
  const collection=collectionQuestion({frame:rows,step:1},undefined,transfer);
  if (collection && !samePoint(collection.goal,goal)) return;
  const barriers=gateScene(rows,{anchor,invitations,offset},width);
  const scene=surfaceScene(rows,layout,width,collection??{marks:[],goal},barriers);
  if (!scene || scene.groups.length>3) return;
  // Inset tests can miss an irregular symbol. Require all geometric seeds,
  // then check the entire observed light set against each simulated world.
  const observed=scene.invitations(rows);
  if (!invitations.every(p=>contains(observed,p))) return;
  return {scene,collection,opening:rows};
}

// Shape alone is provisional. Prefer modelling a possible link for a pair
// and preserving a scarce surface for a repeated motif. Keep ordinary floor
// as a rival. An observed mismatch can remove the preferred model.
export function landingModels(scene) {
  let roles=[{pairs:[],limited:[]}];
  for (const group of scene.groups) {
    roles=roles.flatMap(role=>[
      ...(group.length===2?[{...role,pairs:[...role.pairs,group]}]:[]),
      {...role,limited:[...role.limited,...group]},
      role,
    ]);
  }
  return roles.flatMap(role=>(scene.switches.length?[true,false]:[false]).map(toggle=>{
    const model=composeLandings({...scene,...role},{toggle});
    return {model,state:model.initial,role:{...role,toggle}};
  }));
}

function observe(world,frame) {
  const {scene,opening,collection}=world;
  const at=scene.locate(frame);
  if (!at) return;
  const panel=collection && readPanel(opening,frame,collection);
  const gates=scene.gates.filter(g=>!samePoint(g.point,at)).map(g=>({
    gate:g,now:readGate(frame,g.point,scene),
  }));
  const changed=p=>String(scene.pattern(frame,p))!==String(scene.pattern(opening,p));
  const visible=points=>points.filter(p=>!samePoint(p,at));
  return {at,offers:scene.invitations(frame),gates,panel,
    marks:visible(scene.marks).filter(p=>!changed(p)),
    spent:visible(scene.special).filter(changed)};
}

function fits(world,candidate,o) {
  const {model,state}=candidate;
  if (!o || !samePoint(o.at,state.at) || model.won(state)) return false;
  if (setKey(o.offers)!==setKey(model.highlights(state))) return false;
  if (setKey(o.spent)!==state.spent.join('|') || setKey(o.marks)!==state.left.join('|')) return false;
  if (o.gates.some(({gate,now})=>!now || now.ink!==gate.ink ||
      now.open!==(gate.open!==state.flipped))) return false;
  if (o.panel) {
    const count=world.scene.marks.length-state.left.length;
    if (o.panel.slots.includes('unknown') || o.panel.slots.filter(x=>x==='filled').length!==count) return false;
    const [x,y]=world.scene.goal;
    if ((o.panel.goalCenter===world.opening[y][x])!==!!state.left.length) return false;
  }
  return true;
}

// Update all rivals with the SAME action. Never compare a return to a
// different hypothetical intervention or reuse a suffix after a conflict.
export function reviseLandings(world,candidates,click,frame) {
  const observation=observe(world,frame);
  return candidates.flatMap(c=>{
    const state=c.model.step(c.state,click);
    const next=state && {...c,state};
    return next && fits(world,next,observation)?[next]:[];
  });
}

export {motif as surfaceMotif,effect as surfaceRole,observe as observeLanding,fits as matchesLanding};

export class LandingPolicy {
  effects=new Map();
  constructor() { this.boundary(); }

  boundary() {
    this.started=false;
    this.pending=undefined;
    this.world=undefined;
    this.candidates=[];
    this.confirmed=0;
    this.revisions=0;
  }

  propose({rows,o,left}) {
    if (!o.available_action_refs.includes('ACTION6') || left<1) return;
    if (!this.started) {
      this.started=true;
      this.world=readLandingWorld(rows,this.transfer);
      if (!this.world) return;
      const observed=observe(this.world,rows);
      const {scene}=this.world;
      const priors=scene.groups.map(g=>this.effects.get(motif(scene,rows,g)));
      const score=c=>scene.groups.filter((g,i)=>effect(c.role,g)===priors[i]).length;
      this.candidates=landingModels(scene).filter(c=>fits(this.world,c,observed))
        .sort((a,b)=>score(b)-score(a));
      this.transferred=priors.filter(Boolean).length;
    }
    if (!this.candidates.length) return;
    const scene=this.world.scene;
    const offers=scene.invitations(rows);
    for (const candidate of this.candidates) {
      const {model,state,role}=candidate;
      const {path}=model.plan(state);
      if (!path?.length || path.length>left || !contains(offers,path[0])) continue;
      const click=path[0],next=model.step(state,click);
      this.pending={candidate,click,next};
      return {click,cost:path.length,trace:{
        path,expected:next.at,offers:model.highlights(next),credit:model.won(next),
        remaining:next.left.length,spent:next.spent,flipped:next.flipped,
        gates:scene.gates.length,marks:scene.marks.length,pairs:role.pairs.length,
        limited:role.limited.length,toggle:role.toggle,models:this.candidates.length,
        confirmed:this.confirmed,revisions:this.revisions,transferred:this.transferred,
      }};
    }
    // Another policy may now act. Its return cannot validate this model.
    this.candidates=[];
  }

  feedback(rows,credit) {
    const {candidate,click,next}=this.pending;
    this.pending=undefined;
    if (credit) {
      const predicted=candidate.model.won(next);
      if (predicted && this.confirmed>=2) {
        const {scene,collection,opening}=this.world;
        this.transfer={offset:scene.offset,pair:collection?.signature??this.transfer?.pair};
        for (const group of scene.groups) {
          const surviving=new Set(this.candidates.map(c=>effect(c.role,group)));
          if (surviving.size===1) this.effects.set(motif(scene,opening,group),effect(candidate.role,group));
        }
      }
      this.candidates=[];
      return predicted?'credit':'unexpected-credit';
    }
    this.candidates=reviseLandings(this.world,this.candidates,click,rows);
    if (this.candidates.some(c=>c.model===candidate.model)) {
      this.confirmed++;
      return 'confirmed';
    }
    this.revisions++;
    return this.candidates.length?'revised':'refuted';
  }
}
