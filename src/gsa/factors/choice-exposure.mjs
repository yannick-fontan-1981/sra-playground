// A frequent property of successful interventions can be equally
// frequent among all alternatives. Count opportunities in the current
// public scene. No untried alternative is ever labelled a failure.
import {locus,move,unit} from './scene.mjs';
import {features,vocabulary,interior} from './response-learning.mjs';
import {readings} from './meaning-branches.mjs';
import {describeEvent} from './success-grammar.mjs';

const family=c=>c.p?'point':'key';
const distances=(s,pivot,c,signals)=>{
  if(!pivot||!move(c.d))return;
  const [x,y]=pivot.p,[dx,dy]=unit[c.d];
  // Compare each direction to the nearest instance of each role.
  // Keep the perpendicular alternatives tied in the absence of a cue.
  const part=new Map();
  for(const t of s.objects){
    if(t.i===pivot.i)continue;
    const u=t.p[0]-x,v=t.p[1]-y,dist=Math.abs(u)+Math.abs(v);
    if(!dist)continue;
    const ahead=u*dx+v*dy;
    const groups=['any',t.shape===pivot.shape?'peer':'distinct',
      t.copies===1?'single':'multiple',t.color===pivot.color?'same':'different',
      t.encloses.length?'hollow':t.rectangular?'block':'figure'];
    for(const g of groups){
      const old=part.get(g);
      if(!old||dist<old.dist)part.set(g,{dist,ahead});
      else if(dist===old.dist)old.ahead=Math.max(old.ahead,ahead);
    }
  }
  for(const [role,{ahead,dist}]of part){
    if(ahead>0)signals.add('near/'+role);
    if(ahead===dist)signals.add('axis/'+role);
  }
};
export function actionLabels(v,c,history,claims=readings(v,c)){
  const info=features(v.scene,c,history);
  const word=describeEvent(v,c,claims);
  const labels=new Set(['via/'+word.operation,'follow/'+word.from,'relative/'+word.target]);
  for(let i=0;i<vocabulary.length;i++)if(info.mask&(1<<i))labels.add('visible/'+vocabulary[i]);
  for(const {path,other}of claims){
    labels.add('family/'+path[0]);
    labels.add('cue/'+path[1]);
    labels.add('relation/'+path[2]+'/'+path[4]);
    labels.add('role/'+path[3]+'/'+path[4]);
    if(other.length)labels.add('linked/'+path[4]);
  }
  distances(v.scene,v.active,c,labels);
  return {c,labels,info};
}
const byAction=(s,c)=>{
  if(!c.p)return c.d;
  // Midpoints and strokes can point to the same body. Retain the
  // distinction between the body and another object inside it.
  const t=locus(s,c.p);return t&&'at/'+t.i;
};
export function available(v,menu,c,history,{limit=128}={}){
  const s=v.scene;
  if(!menu.includes(c.d))return;
  let options;
  if(c.p){
    if(s.objects.length>limit||c.d!==6||!byAction(s,c))return;
    const sites=new Map();
    for(const t of s.objects){
      const q={d:6,p:t.point};
      const id=byAction(s,q);
      if(id!=null)sites.set(id,q);
    }
    options=[...sites.values()];
  }else{
    options=[...new Set(menu)].filter(d=>move(d)||d===5).map(d=>({d}));
  }
  const id=byAction(s,c),chosen=options.findIndex(q=>byAction(s,q)===id);
  if(chosen<0||options.length<2)return;
  return {options:options.map(q=>actionLabels(v,q,history)),chosen};
}

// Each marginal label receives only one update per public action.
// The denominator uses a fixed opportunity set, independent of which
// counterfactual replies may have been retained in a laboratory.
export function opportunities(options,chosen){
  const n=options.length;
  if(n<2||!Number.isInteger(chosen)||chosen<0||chosen>=n)return [];
  const counts=new Map();
  for(const {labels}of options)for(const label of labels)counts.set(label,1+(counts.get(label)??0));
  return [...counts].flatMap(([name,k])=>k===n?[]:[{name,n,k,hit:options[chosen].labels.has(name)}]);
}
const entry=()=>({samples:0,selected:0,expected:0,variance:0});
export function addExposure(t,event,weight=1){
  const p=event.k/event.n;
  t.samples+=weight;
  t.selected+=weight*Number(event.hit);
  t.expected+=weight*p;
  t.variance+=weight*p*(1-p);
}
export function evidence(t,scaled=true){
  return scaled?(t.selected-t.expected)/Math.sqrt(1+t.variance):t.selected/Math.sqrt(1+t.samples);
}
export function weigh(items,model,{scaled=true,limit=8}={}){
  const scores=items.map(()=>0),equivalent=new Map();
  const names=new Set();
  for(const t of items)for(const name of t.labels)names.add(name);
  let considered=0;
  for(const name of names){
    const t=model?.get(name);if(!t)continue;
    const strength=evidence(t,scaled);
    if(!strength)continue;
    const partition=items.map(u=>u.labels.has(name));
    if(partition.every(yes=>yes===partition[0]))continue;
    considered++;
    const vote=strength>0?partition:partition.map(b=>!b);
    const key=vote.map(Number).join('');
    const old=equivalent.get(key);
    if(!old||old.strength<Math.abs(strength))
      equivalent.set(key,{vote,name,invert:strength<0,strength:Math.abs(strength),samples:t.samples});
  }
  const ordered=[...equivalent.values()].sort((a,b)=>b.strength-a.strength);
  const floor=ordered[limit-1]?.strength??0;
  let mass=0;
  // Keep a tie at the truncation boundary whole. Never use the
  // arbitrary order of candidate inputs to break that tie.
  for(const {strength,vote}of ordered){
    if(strength<floor)break;
    mass+=strength;
    for(let i=0;i<scores.length;i++)if(vote[i])scores[i]+=strength;
  }
  return {scores:scores.map(v=>v/(1+mass)),considered,distinct:ordered.length,leaders:ordered.slice(0,3)};
}
const scopes=(c,history)=>[family(c),family(c)+'/'+(!history?'start':
  family(history.command)+'/'+(history.positive?'fresh':'seen'))];
export class ChoiceExposure{
  constructor(){this.bank=new Map();this.completed=0;this.boundary()}
  boundary(){this.path=[];this.states=new Map()}
  // An undo can suspend a line of investigation. Only a path retained
  // to a public credit is committed, and not a cycle it traversed.
  resume(rows){
    const state=interior(rows),slot=this.states.get(state);
    if(slot!=null){
      for(let i=slot;i<this.path.length;i++)this.states.delete(this.path[i].state);
      this.path.length=slot;
    }
    return state;
  }
  record(rows,c,history,options,chosen,credit){
    const state=this.resume(rows);
    this.states.set(state,this.path.length);
    const data=options?opportunities(options,chosen):[];
    this.path.push({state,data,contexts:scopes(c,history),credit});
    if(!credit)return;
    for(const step of this.path)for(const context of step.contexts){
      this.teach(context,step.data);
      if(step.credit)this.teach('finish/'+context,step.data);
    }
    this.completed++;this.boundary();
  }
  teach(context,data){
    if(!data.length)return;
    if(!this.bank.has(context))this.bank.set(context,new Map());
    const table=this.bank.get(context);
    for(const e of data){
      if(!table.has(e.name))table.set(e.name,entry());
      addExposure(table.get(e.name),e);
    }
  }
  rank(items,history,options={}){
    if(!items.length||items.some(t=>family(t.c)!==family(items[0].c)))return;
    const [base,context]=scopes(items[0].c,history);
    const rank=k=>weigh(items,this.bank.get(k),options);
    const general=rank(base),specific=rank(context),final=rank('finish/'+base);
    const combine=(a,b)=>a.map((v,i)=>v+b[i]);
    return {general,specific,final,shared:combine(general.scores,specific.scores),
      composed:combine(combine(general.scores,specific.scores),final.scores)};
  }
}
