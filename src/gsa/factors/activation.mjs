// Eligibility for a local change is a separate question from its result.
// Form the question *before* the next picture. Only the observed intervention
// can update the record. Hypothetical commands share this read-only view.
import {distinct as set} from './collections.mjs';
import {key,move,taxicab,contains,by} from './scene.mjs';
import {places} from './instruments.mjs';
import {readings} from './variables.mjs';
import {form,changes,shapeChange} from './orbits.mjs';
import {encode,predict,checkTree} from './induction.mjs';
import {derive} from './substitution.mjs';

export const address=t=>[key(t.p),t.a,t.b,t.scale].join('/');
export const index=s=>by(readings(s),address);
export function uniqueChange(slots,a){
  const active=slots.get(address(a));
  if(!active?.length)return;
  if(active.some(t=>t.identity===a.identity))return a;
  if(active.length===1)return active[0];
  const exact=active.filter(t=>changes(a,t).length);
  if(exact.length===1)return exact[0];
}
export const predicates=['point','motion','near','touch','entered','contact','aligned','hasSymbol',
  'shares','copies','simple','dense','coloured','structured','nested','large','outer','fringe',
  'across','recent','responded','sustained','usual','always','denied','elsewhere','varied',
  'inHistory','present','unambiguous'];
const family=t=>[Math.min(t.a,t.b),Math.max(t.a,t.b),t.mass,t.palette.split(',').length].join('/');
const marks=a=>a.palette.split(',').map(Number);
const kinds=t=>t.split('|')[0].split('/')[0];
export const roleOf=kinds;
const recent=(h,i)=>h?.last===i-1;
export function cue(s,g,c){
  const likely=places(s,c,g);
  const symbols=likely.filter(t=>t.site);
  return a=>{
    const nearby=likely.filter(x=>contains(a.bbox,x.p));
    if(nearby.length)return c.p?'touch':'entered';
    if(symbols.length===1)return 'contact|'+symbols[0].site.structure;
    if(c.p)return 'remote';
    return 'input/'+c.d;
  };
}
export function match(rule,a){
  const exact=rule.observed.get(form(a));
  if(exact)return {known:[...exact.keys()]};
  const inferred=derive(rule,a).hypotheses;
  const select=fn=>set(inferred.filter(fn).map(t=>form(t.image)));
  const strict=set([...rule.possible.values()].map(op=>form(shapeChange(a,op))));
  const paint=select(t=>!t.op.d),turn=select(t=>!t.op.palette.length),both=select(()=>true);
  return {strict,paint,turn,both};
}
export class Condition{
  positions=new Map();
  calibration=new Eligibility();
  constructor(memory,prior){
    this.memory=memory;
    this.prior=prior&&checkTree(prior,predicates);
  }
  boundary(){this.positions.clear()}
  propose(s,g,c,i){
    const type=cue(s,g,c),nearby=places(s,c,g);
    const figures=readings(s),groups=by(figures,family);
    const tests=[];
    for(const a of figures){
      const role=type(a),r=this.memory.memory.get(role);
      const id=address(a),slot=this.positions.get(id);
      const history=slot?.responses.get(role);
      const testsHere=r?match(r,a):{};
      const t={a,role,rule:r,tests:testsHere};
      tests.push(t);
      if(!Object.values(testsHere).some(u=>u.length))continue;
      const extent=Math.min(s.w,s.h),span=Math.max(a.a,a.b)*a.scale;
      const hues=marks(a),edge=Math.min(a.bbox[0],a.bbox[1],s.w-1-a.bbox[2],s.h-1-a.bbox[3]);
      const others=groups.get(family(a));
      const mask=encode({
        point:!!c.p,motion:move(c.d),near:nearby.some(x=>taxicab(x.p,a.p)<=(span+3*x.scale)/2),
        touch:role==='touch',entered:role==='entered',contact:role.startsWith('contact|'),
        aligned:nearby.some(x=>x.p.some((z,j)=>Math.abs(z-a.p[j])<a.scale)),
        hasSymbol:nearby.some(x=>x.site),shares:nearby.some(x=>hues.includes(s.label(x.p)?.color)),
        copies:others.length>1,simple:a.a*a.b<10,dense:a.mass*2>=a.a*a.b,
        coloured:hues.length>1,structured:a.members.length>1,nested:a.members.some(j=>s.all[j].container),
        large:span>extent/8,outer:edge<extent/6,fringe:edge===0,
        across:slot?.yes>0,recent:recent(slot,i),responded:history?.yes>0,sustained:recent(history,i),
        usual:history?.yes>history?.no,always:history?.yes>0&&!history.no,denied:history?.no>0,
        elsewhere:others.some(x=>x!==a&&this.positions.get(address(x))?.yes),
        varied:(slot?.responses.size??0)>1,inHistory:r.positions?.has(id),
        present:!!testsHere.known,unambiguous:r.mode!=='other'
      },predicates);
      t.mask=mask;
      t.local=!!history?.yes;
      t.belief=predict(this.prior,mask,undefined,predicates);
      t.forecast=single(testsHere,form(a));
      if(t.forecast)t.review=this.calibration.review(mask,t.belief);
    }
    return tests;
  }
  observe(tests,slots,i){
    const changes=[];
    for(const {a,role,review,forecast} of tests){
      const v=uniqueChange(slots,a);
      if(!v)continue;
      if(review)this.calibration.update(review,forecast.result===form(v));
      const id=address(a);
      const slot=this.positions.get(id)??{yes:0,no:0,responses:new Map()};
      const h=slot.responses.get(role)??{yes:0,no:0};
      this.positions.set(id,slot);
      slot.responses.set(role,h);
      if(v===a){h.no++;slot.no++;continue}
      slot.last=h.last=i;slot.yes++;h.yes++;
      const r=this.memory.add(role,a,v,i);
      (r.positions??=new Set()).add(id);
      changes.push({i,mode:r.mode});
    }
    return changes;
  }
}
// Revise the prior using different observable aspects of one relation.
// The views are correlated. Requiring agreement avoids multiplying
// their likelihoods as if they were independent experiments.
const parts={
  form:'point touch contact entered near simple dense coloured structured large nested outer',
  interaction:'point touch contact entered hasSymbol across recent responded usual',
  history:'point touch contact entered near across sustained usual denied recent elsewhere',
  geometry:'point touch contact entered near hasSymbol aligned shares',
  reliability:'point touch contact entered usual always denied'
};
export const views=Object.fromEntries(Object.entries(parts).map(([name,fields])=>[name,
  fields.split(' ').reduce((mask,k)=>{
    const bit=predicates.indexOf(k);
    if(bit<0)throw Error('Unknown condition');
    return mask|(1<<bit);
  },0)]));
export class Eligibility{
  tally=new Map();
  review(mask,prior){
    const accounts=[];
    for(const [aspect,fields] of Object.entries(views)){
      const feature=aspect+'/'+(mask&fields);
      const h=this.tally.get(feature)??{pos:0,neg:0};
      const score=(h.pos+prior)/(h.pos+h.neg+1);
      accounts.push({aspect,feature,score,...h});
    }
    const least=Math.min(...accounts.map(t=>t.score));
    const mean=accounts.reduce((s,t)=>s+t.score,0)/accounts.length;
    return {accounts,least,mean,agrees:least>.5};
  }
  update(review,success){
    for(const {feature} of review.accounts){
      const h=this.tally.get(feature)??{pos:0,neg:0};
      h[success?'pos':'neg']++;
      this.tally.set(feature,h);
    }
  }
}
export function single(tests,before){
  for(const k of ['known','both','strict']){
    const result=tests[k];
    if(result?.length===1&&result[0]!==before)return {mode:k,result:result[0]};
  }
}
