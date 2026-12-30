// A public operation is an open relation, not just a command identifier.
// Bind the address of an unknown operation between an earlier operation
// and a proposed next one. With no proposed continuation use the left
// context alone. All literals are local and vanish with the universe.
import {key,at,vector,move,locus,sameCommand,descriptive,taxicab} from './scene.mjs';
import {candidates} from './possible-addresses.mjs';

export {describe as operand,link as succession};
const group=c=>!c?'absent':c.p?'point':move(c.d)?'motion':'press';
const describe=(s,c)=>{
  if(!c.p)return {type:group(c)};
  const p=c.p,t=locus(s,p),surface=s.label(p);
  return {place:key(p),surface:surface?.color,
    ...t&&{kind:t.kind,color:t.color,form:t.shape,
      shape:t.a+'x'+t.b,
      location:key(vector(t.p,p)),hit:key(t.point)===key(p)?'representative':key(t.p)===key(p)?'middle':'other',
      profile:Object.values(descriptive(t)).map(Number).join('')}};
};
function link(s,left,right){
  if(!left||!right)return {};
  const first=group(left),second=group(right);
  if(!left.p||!right.p)return {channel:first+'/'+second,order:left.d+'/'+right.d};
  const d=vector(left.p,right.p),u=locus(s,left.p),v=locus(s,right.p);
  return {offset:key(d),side:key(d.map(Math.sign)),span:key(d.map(Math.abs)),
    distance:taxicab(left.p,right.p),row:d[1]===0,column:d[0]===0,repeat:sameCommand(left,right),
    ...u&&v&&{joint:u===v,alike:u.kind===v.kind,colors:u.color+'/'+v.color,
      forms:u.shape+'>'+v.shape,equal:u.color===v.color,contact:u.neighbors.has(v.i),
      contained:!!u.container&&u.container===v.container,
      sameSize:u.a===v.a&&u.b===v.b}};
}
// Each column asks where an earlier relation is still possible.
// Distribute the evidence for each answer over *all* its witnesses.
// Identical partitions of today's offers are counted once.
export function votes(terms,lessons){
  const names=[...new Set(terms.flatMap(t=>Object.keys(t)))];
  const values=new Float64Array(terms.length);
  if(!terms.length||!lessons.length)return values;
  const known=new Set();
  let voters=0;
  for(const name of names){
    const available=new Map(),weight=new Map();
    for(const [i,t]of terms.entries()){
      const k=t[name];
      if(k==null)continue;
      if(!available.has(k))available.set(k,[]);
      available.get(k).push(i);
    }
    if(!available.size)continue;
    let total=0;
    for(const {features,amount}of lessons){
      const k=features[name];
      if(k==null)continue;
      total+=amount;
      if(available.has(k))weight.set(k,(weight.get(k)??0)+amount);
    }
    if(!total||!weight.size)continue;
    const part=new Float64Array(terms.length);
    for(const [k,w]of weight){
      const selected=available.get(k);
      for(const j of selected)part[j]=w/(total*selected.length);
    }
    const signature=part.join(',');
    if(known.has(signature))continue;
    known.add(signature);voters++;
    for(let j=0;j<terms.length;j++)values[j]+=part[j];
  }
  if(voters)for(let j=0;j<terms.length;j++)values[j]/=voters;
  return values;
}
function add(points,s,p,origin,weight){
  if(!p.every(Number.isInteger)||!s.label(p))return;
  const existing=points.get(key(p));
  if(existing)existing.forms.add(origin);
  else points.set(key(p),{p,kind:origin,forms:new Set([origin]),worth:weight});
}
// Explicit inverses of displacement and equality. A gesture outside
// the current support is unknown. No clipping, wrap or extrapolation
// of a colour or of the consequence of a physical operation.
export function inverse(s,input,records,last,word){
  const points=new Map([...input].map(([k,t])=>[k,{...t,forms:new Set(t.forms)}]));
  const first=word[0];
  for(const r of records){
    if(r.c.p)add(points,s,r.c.p,'earlier',.15);
    if(!r.delta)continue;
    if(last?.p)add(points,s,at(last.p,r.delta),'forward',.14);
    if(first?.p)add(points,s,at(first.p,r.delta,-1),'backward',.14);
  }
  if(first?.p){
    add(points,s,first.p,'repeat',.22);
    if(word[1]?.p)add(points,s,at(first.p,vector(word[1].p,first.p)),'continuation',.22);
    if(last?.p)add(points,s,at(last.p,vector(last.p,first.p),.5),'middle',.2);
  }
  return points;
}
const normalized=values=>{
  const sum=values.reduce((s,v)=>s+v,0);
  return values.map(t=>sum?t/sum:0);
};
export class ArgumentMemory{
  constructor(limit=160){
    if(!Number.isInteger(limit)||limit<1)throw Error('Require finite memory');
    this.limit=limit;this.records=[];this.clear();
  }
  clear(){this.prior=undefined}
  observe(s,c,changed,credit){
    if(!Number.isInteger(c.d)||c.d<1||c.d>6){this.clear();return}
    const before=this.prior;
    if(before)before.record.following=link(before.scene,before.record.c,c);
    const previous=before?.record.c;
    const row={c,features:describe(s,c),preceding:link(s,previous,c),
      amount:credit||changed?1:.1};
    if(previous?.p&&c.p)row.delta=vector(previous.p,c.p);
    this.records.push(row);
    if(this.records.length>this.limit)this.records.shift();
    this.prior=credit?undefined:{scene:s,record:row};
  }
  offer(s,menu,word=[],{learned=true,limit=8,support,explain}={}){
    const fixed=menu.filter(d=>d>0&&d<6).map(d=>({d}));
    if(fixed.length>limit)throw Error('Do not remove ordinary commands');
    if(!menu.includes(6))return fixed;
    const records=learned?this.records:[],last=learned?this.prior?.record.c:undefined;
    const choices=[...inverse(s,support??candidates(s),records,last,word).values()];
    const commands=choices.map(t=>({d:6,p:t.p}));
    const links=(field,terms)=>votes(terms,records.filter(r=>r[field]&&r.c.p)
      .map(r=>({features:r[field],amount:r.amount})));
    const concepts=links('features',commands.map(c=>describe(s,c)));
    const prior=links('preceding',commands.map(c=>link(s,last,c)));
    const future=commands.map(c=>link(s,c,word[0]));
    const next=links('following',future);
    const visible=normalized(choices.map(t=>t.worth*(1+.1*(t.forms.size-1))));
    const implied=normalized(future.map((r,i)=>{
      if(!word[0]?.p)return 0;
      return Number(r.repeat)+Number(!!r.contact)+Number(!!r.alike)+Number(!!r.contained)+
        Number(r.row||r.column)+Number(choices[i].forms.has('continuation'));
    }));
    const score=i=>visible[i]+implied[i]+concepts[i]+prior[i]+next[i];
    const ranked=commands.map((c,i)=>({c,i,score:score(i)})).sort((a,b)=>b.score-a.score);
    if(explain)for(const {c,i,score}of ranked)explain(c,{score,reference:visible[i],relation:implied[i],
      role:concepts[i],preceding:prior[i],following:next[i],forms:[...choices[i].forms]});
    return fixed.concat(ranked.slice(0,limit-fixed.length).map(t=>t.c));
  }
}
