// Predict what a first action will do to the *description of using*
// another. Transfer only the difference from the no-change forecast.
// An association is local, tentative and can be contradicted.
import {move,sameCommand,at,key,unit,scan,displacements} from './scene.mjs';
import {opKey} from './effects.mjs';
import {readContributions,representatives} from './credited-relations.mjs';
import {relations} from './changed-use.mjs';

export const axes=['role','relation','delta'];
const categories=c=>c.p?'point':move(c.d)?'motion':'press';
const channel=(a,b)=>categories(a)+'/'+categories(b)+(sameCommand(a,b)?'/self':'');
const uniq=v=>[...new Set(v)];
const membership=(a,b)=>a.filter(k=>!b.includes(k));
export function difference(initial,after){
  return Object.fromEntries(axes.map(k=>[k,{
    add:membership(after[k],initial[k]),remove:membership(initial[k],after[k])
  }]));
}
export function applyDifference(parent,diff){
  return Object.fromEntries(axes.map(k=>[k,
    uniq(membership(parent[k],diff[k].remove).concat(diff[k].add))
  ]));
}
export function contextFor(history,s,b){
  const presume=readContributions(s,{s,command:b,motion:history.motion},history.motion);
  const read=history.read(s),first=read(b).role;
  return a=>{
    const parent=presume(a);
    // The control places both commands in the current situation.
    const features=parent.relation.filter(v=>v.startsWith('rel/')&&relations.includes(v.slice(4)));
    return {parent,kind:channel(b,a),axes:[first,parent.role,features]};
  };
}
export const overlap=(a,b)=>{
  const missing=membership(a,b).length;
  const combined=missing+b.length;
  return combined?(a.length-missing)/combined:1;
};
const similarity=(a,b)=>a.reduce((s,x,j)=>s+overlap(x,b[j]),0)/a.length;
const average=xs=>xs.length?xs.reduce((s,x)=>s+x,0)/xs.length:0;
const sameMap=t=>JSON.stringify(t);
function aliases(entries,view){
  let top=-1;
  const votes=new Map();
  for(const t of entries){
    const score=similarity(t.axes,view.axes);
    if(score<top-1e-8)continue;
    if(score>top+1e-8){top=score;votes.clear()}
    votes.set(t.fingerprint,t);
  }
  return {top,values:[...votes.values()]};
}
// One preparation has one weight, however many equivalent recipients
// were present. No gesture at the future endpoint is used as a teacher.
export class OpportunityMemory{
  constructor(cap=128,neighbors=5){
    if(!Number.isSafeInteger(cap)||cap<1||!Number.isSafeInteger(neighbors)||neighbors<1)throw Error('Memory bounds');
    this.cap=cap;this.neighbors=neighbors;this.records=[];
  }
  observe(history,s,b,next,menu){
    if(!next)return;
    const before=contextFor(history,s,b),after=history.branch(s,b,next);
    const actions=new Map(representatives(s,menu).map(a=>[opKey(a),a]));
    if(menu.includes(b.d))actions.set(opKey(b),b);
    const kinds=new Map();
    for(const a of actions.values()){
      const sample=before(a),answer=after(a);
      const effect=difference(sample.parent,answer);
      const {kind,axes}=sample;
      if(!kinds.has(kind))kinds.set(kind,new Map());
      const fingerprint=sameMap([effect,answer]);
      kinds.get(kind).set(sameMap(axes)+fingerprint,{axes,effect,answer,fingerprint});
    }
    this.records.push(kinds);
    if(this.records.length>this.cap)this.records.shift();
  }
  predict(view){
    const options=[];
    for(let i=this.records.length-1;i>=0;i--){
      const group=this.records[i].get(view.kind);
      if(!group)continue;
      const row=aliases(group.values(),view);
      if(row.top>0)options.push(row);
    }
    options.sort((a,b)=>b.top-a.top);
    // Tied scores between preparations are settled by recency.
    const nearest=options.slice(0,this.neighbors);
    const total=nearest.reduce((s,r)=>s+r.top*r.top,0);
    const values=nearest.flatMap(r=>r.values.map(t=>({
      transform:applyDifference(view.parent,t.effect),copy:t.answer,
      weight:r.top*r.top/(total*r.values.length)
    })));
    return {donors:nearest.length,fit:nearest[0]?.top??0,values};
  }
}
// Hypothesis of a further free translation. The ground underneath the
// moving object is reconstructed only from cells it actually vacated.
export function translatedScene(memory,s,b){
  if(!move(b.d)||!memory.prior||!memory.motion)return;
  const {s:before,command}=memory.prior;
  if(!move(command.d))return;
  const {members,step}=memory.motion;
  const pairs=displacements(before,s).pairs;
  const rows=s.rows.map(r=>Array.from(r));
  const placed=new Map(),vacated=new Map();
  for(const actor of members){
    const old=pairs.find(t=>t.now===actor)?.old;
    if(!old||!step||key(at(old.p,unit[command.d],step))!==key(actor.p))return;
    const exposed=old.mask.map(([x,y])=>s.rows[y+old.y][x+old.x]).filter(c=>c!==actor.color);
    if(!exposed.length||new Set(exposed).size!==1)return;
    for(const [u,v]of actor.mask){
      const p=[u+actor.x,v+actor.y],q=at(p,unit[b.d],step);
      if(placed.has(key(q))||s.rows[q[1]]?.[q[0]]==null)return;
      const hit=s.label(q);
      if(hit!==actor&&hit?.color!==exposed[0])return;
      vacated.set(key(p),{p,color:exposed[0]});
      placed.set(key(q),{p:q,color:actor.color});
    }
  }
  if(!placed.size)return;
  for(const group of [vacated,placed])for(const {p:[x,y],color}of group.values())rows[y][x]=color;
  const simulated=scan(rows);
  for(const t of members){
    const p=at(t.p,unit[b.d],step);
    if(!simulated.kinds.get(t.kind)?.some(x=>key(x.p)===key(p)))return;
  }
  return simulated;
}
// The receiver supplies the property it wants, not the action which
// should produce it. Replacing a consumer therefore changes the query.
export function expected(options,which,read,parent){
  if(!options.values.length)return read(parent);
  return options.values.reduce((s,v)=>s+v.weight*read(v[which]),0);
}
export function fidelity(a,b){
  return average(axes.map(k=>overlap(a[k],b[k])));
}
