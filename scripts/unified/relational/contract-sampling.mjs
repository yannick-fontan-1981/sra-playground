// Examiner side only. No answer, case number, direction, certificate or
// proposed pair occurs in the public record. The draw is tied to a future
// commit. No outcomes or service transition procedure occur in this file.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {openings} from './anticipation-openings.mjs';

const digest=s=>createHash('sha256').update(s).digest('hex');
function stream(seed){
  let i=0;
  return n=>parseInt(digest(seed+'/'+i++).slice(0,12),16)%n;
}
function shuffle(v,next){
  const w=[...v];
  for(let i=w.length-1;i>0;i--){
    const j=next(i+1);
    [w[i],w[j]]=[w[j],w[i]];
  }
  return w;
}
const permutations=xs=>xs.length<2?[xs]:
  xs.flatMap((x,i)=>permutations(xs.filter((_,j)=>i!==j)).map(ys=>[x,...ys]));
const ports=['kind','role','unit','subject','scope','origin'];
const groups=['needs','removes','gives'];
function folds(rows){
  return rows.reduce((p,r)=>p.flatMap(v=>r.map(t=>[...v,t])),[[]]);
}
// Conservative structural matching. Forget prices, delays, durability,
// strength, the words used, the catalogue order and the service order.
// Retain shared references, the arities and the origin requirement.
export function shape(services){
  const signatures=[];
  for(const order of permutations(services)){
    const groupsOf=order.flatMap(s=>groups.map(k=>permutations(s[k])));
    for(const seq of folds(groupsOf)){
      const indices=new Map(ports.map(k=>[k,new Map()]));
      function atom(k,v){
        if(v==null)return '*';
        const names=indices.get(k);
        if(!names.has(v))names.set(v,names.size);
        return names.get(v);
      }
      signatures.push(seq.map(xs=>xs.map(v=>ports.map(k=>atom(k,v[k])).join('.')).join('+')).join('/'));
    }
  }
  return signatures.sort()[0];
}

export const families=['prepare','keep','restore','partition','redundancy',
  'handoff','time','distribute','third','backup'];
const requirement=n=>({kind:n,role:n,unit:n,subject:0,scope:0,power:2});
const token=(n,origin,extra={})=>({...requirement(n),origin,...extra});
const operator=(gives,needs=[],removes=[],duration=1,lag=[0,0])=>({gives,needs,removes,duration,lag});

// Isolated primitives of the vocabulary, exposed without joint behavior.
// This inventory is an examiner novelty control. It is never sent to K.
export function repertoire(){
  const z=token(0,0),x=token(1,1),y=token(2,2);
  const samples=[operator([z]),operator([x],[z]),operator([x],[z],[z]),
    operator([x,y]),operator([y],[x,z]),operator([x],[requirement(0)]),
    operator([z],[z]),operator([x],[],[z]),operator([x,y],[z],[z]),
    operator([x,y],[z]),operator([x],[z,y],[z])];
  const known=openings().flatMap(f=>f.catalog.map(s=>shape([s])));
  const pairs=openings().flatMap(f=>f.catalog.flatMap((s,i)=>
    f.catalog.slice(i+1).map(t=>shape([s,t]))));
  const unique=xs=>[...new Set(xs)].sort();
  return {previous:unique(known),individuals:unique(known.concat(samples.map(t=>shape([t])))),
    pairs:unique(pairs)};
}

function scenario(family,v,next){
  const a=1+next(2),b=1+next(2),fee=a+b+2;
  const u=token(0,0),p=token(1,1),q=token(2,2),g=token(3,3),h=token(4,4);
  const other={...p,origin:6},weak={...p,power:1},ghost=token(5,5);
  const need=requirement(3),second=requirement(4);
  let trial,y,spare=operator([other]),weakling=operator([weak]);
  let rival=operator([g],[ghost]),deadline=fee,preserve=[],stock=[u],goal=[need];
  switch(family){
    case 'prepare':
      trial=operator([{...p,...v===2&&{power:1},...v===3&&{origin:7}}],[u],[],a);
      y=operator([g],[p],[],b);
      if(v===1)stock.push(p);
      break;
    case 'keep':
      trial=operator([{...u,origin:6,ttl:b+1-Number(v===1),...v===2&&{possible:true}}],[],[],a);
      y=operator([g],[u],[u],b);
      preserve=[requirement(0)];
      spare=operator([u]);
      weakling=operator([{...u,power:1,origin:7}]);
      if(v===3)stock.push({...u,origin:8});
      break;
    case 'restore':
      trial=operator([g],[u],[u],a);
      y=operator([v===1||v===3?{...u,origin:9}:u],[],[],b);
      goal.push(v===3?requirement(0):u);
      if(v===2)preserve=[requirement(0)];
      weakling=operator([{...u,power:1}]);
      break;
    case 'partition':
      goal.push(second);
      trial=operator([g],[u],v&1?[u]:[],a);
      y=operator([h],[u],v&2?[u]:[],b);
      weakling=operator([{...h,power:1}]);
      break;
    case 'redundancy':
      trial=operator([g],[u],[],a);
      y=operator([{...g,origin:8,...v===1&&{scope:1}}],[],[],b);
      if(v===2)goal=[{...g,origin:8}];
      if(v===3)stock.push(g);
      break;
    case 'handoff':
      trial=operator([{...g,possible:true},p],[u],v===1?[u]:[],a);
      y=operator([g],v===1?[p,u]:[p],[],b);
      if(v===2)deadline--;
      if(v===3)rival=operator([g],[u],[],1);
      break;
    case 'time':
      trial=operator([p],[],[],a);
      y=operator([g],[p],[],b,[0,1]);
      deadline+=v===0?1:v===1?0:-1;
      if(v===3)spare=operator([p],[],[],a===1?1:a-1);
      break;
    case 'distribute':
      goal.push(second);
      trial=operator([g],[u],[],a);
      y=operator([h],[],[],b);
      rival=operator([g,{...h,...v===1&&{role:8},...v===2&&{power:1}}],[u],
        v===3?[u]:[],1);
      preserve=[u];
      break;
    case 'third':
      deadline+=2;
      trial=operator([p],[],[],a);
      y=operator([g],[p,q],[],b);
      spare=operator([q],[],[],1);
      if(v===1)stock.push(q);
      if(v===2)deadline--;
      if(v===3)stock.push(p);
      break;
    case 'backup':
      trial=operator([{...g,possible:true},p],[u],v===1?[u]:[],a);
      y=operator([g],[u,p],[],b);
      if(v===2)deadline--;
      if(v===3)trial.gives[1]={...p,possible:true};
      // Equivalent or weaker rivals share the same visible output
      // type, without necessarily offering the right continuation.
      rival=operator([{...g,origin:7,power:1}],[p]);
      break;
    default:throw Error('Unregistered circumstance');
  }
  const catalog=[trial,y,spare,weakling,rival];
  // Independent nuisance dimensions fixed for all four contrasts.
  const now=next(10);
  if(next(2))stock.push(token(7,12));
  const shifted=next(3);
  if(shifted===1)weakling.duration++;
  if(shifted===2)rival.duration++;
  return {now,deadline:now+deadline,stock,preserve,goal,catalog};
}

function rename(frame,next){
  const ids=shuffle(Array.from({length:100},(_,i)=>11+i),next).slice(0,frame.catalog.length);
  const keys=new Map(ports.map(k=>[k,shuffle(Array.from({length:32},(_,i)=>100+i),next)]));
  const convert=v=>Object.fromEntries(Object.entries(v).map(([k,x])=>
    [k,keys.has(k)?keys.get(k)[x]:x]));
  const catalog=frame.catalog.map((m,j)=>({id:ids[j],duration:m.duration,lag:m.lag,
    ...Object.fromEntries(groups.map(k=>[k,shuffle(m[k].map(convert),next)]))}));
  const {now,deadline}=frame;
  return {given:ids.slice(0,2),ids,frame:{now,deadline,stock:frame.stock.map(convert),
    preserve:frame.preserve.map(convert),goal:frame.goal.map(convert),catalog:shuffle(catalog,next)}};
}
export function draw(commit){
  assert.match(commit,/^[0-9a-f]{40}$/);
  const seal=digest('contracts-in-C/v1/'+commit);
  const rows=[];
  for(const family of families)for(let r=0;r<4;r++){
    const streamId=seal+'/'+family+'/'+r;
    for(let contrast=0;contrast<4;contrast++){
      const shape=scenario(family,contrast,stream(streamId));
      const token=digest(JSON.stringify(shape));
      for(const copy of [0,1]){
        const raw=rename(shape,stream(streamId+'/alias/'+copy));
        rows.push({family,r,contrast,copy,token,...raw});
      }
    }
  }
  return {seal,rows:shuffle(rows,stream(seal+'/sequence'))};
}
