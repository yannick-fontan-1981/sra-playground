// A separate C examiner. Old individual success and pair exposure are
// screens used for analysis. They never enter the public packet.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {directory,versioned} from './anticipation-log.mjs';
import {shape,repertoire} from './contract-sampling.mjs';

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
const ports=['kind','role','unit','subject','scope','origin'];
const groups=['needs','removes','gives'];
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

export function history(){
  const a=versioned(directory+'U925b-proposals.json.gz'),c=versioned(directory+'U925d-contrasts.json.gz');
  assert.equal(a.hash,'a88c5c91f1ebefdbe9ad061cb8c76d6a4b63ccfd1d651dba481e5283d636b196');
  assert.equal(c.hash,'d6cb4f1bee031621a8fe8e6b5a5523295e259dcc50ff44086716ef2577596ebb');
  const {rows}=a.record,{worlds,observed}=c.record;
  const vintage=repertoire(),pairs=new Set(vintage.pairs);
  const individuals=new Set(vintage.previous),credits=new Map();
  for(const {frame:{catalog}}of rows)for(const [j,s] of catalog.entries()){
    individuals.add(shape([s]));
    for(const t of catalog.slice(j+1))pairs.add(shape([s,t]));
  }
  for(const [j,{index}]of worlds.entries()){
    const {solved,orders}=observed.ranked[j].actual;
    if(!solved||orders.length!==1)continue;
    assert(!c.record.measures[j].search.available.some(t=>!t.path.length));
    const signature=shape([rows[index].frame.catalog.find(t=>t.id===orders[0])]);
    if(!credits.has(signature))credits.set(signature,[]);
    credits.get(signature).push(j);
  }
  assert.equal(credits.size,5);
  assert.equal(pairs.size,45);
  return {previous:[...credits.keys()].sort(),individuals:[...individuals].sort(),pairs:[...pairs].sort(),
    credits:Object.fromEntries(credits)};
}

// needed token, consumes it?, one or two delivered tokens.
// A token numbered i+10 has a separate provenance for the role of i.
// No column specifies a successful order.
export const families={
  carry:[[0,1,1,2],[1,1,3]],
  chain:[[0,1,1],[1,1,3,4]],
  shared:[[0,0,3,1],[0,1,4,2]],
  keep:[[5,1,10,4],[0,1,3]],
  restore:[[0,1,3],[5,1,0,4]],
  split:[[0,1,3,2],[5,1,4,1]],
  return:[[0,1,1,3],[1,0,0,4]],
  sources:[[0,1,2,1],[1,1,12,3]],
  reuse:[[0,1,1,2],[1,1,3,4]],
  residual:[[0,1,1,2],[2,0,0,1]]
};
function item(i,extra={}){
  const kind=i%10;
  return {kind,role:kind,unit:kind,subject:0,scope:0,origin:i,power:2,...extra};
}
const any=i=>{const {origin,...q}=item(i);return q};
function capability([input,uses,...results],duration){
  return {needs:[item(input)],removes:uses?[item(input)]:[],
    gives:results.map(n=>item(n)),duration,lag:[0,0]};
}
export function layout(family,v,next){
  assert(Object.hasOwn(families,family)&&[0,1,2,3].includes(v));
  const now=next(8),a=1+next(3),b=1+next(3);
  const [l,r]=families[family],x=capability(l,a),y=capability(r,b);
  let deadline=now+a+b+2;
  const stock=[item(0)],preserve=[];
  let goal=[any(3),any(4)];
  if(l[0]===5||r[0]===5)stock.push(item(5));
  switch(family){
    case 'carry':
      goal=[any(2),any(3)];
      x.gives[1].ttl=b+1-Number(v===1);
      if(v===2)x.gives[1].possible=true;
      if(v===3)stock.push(item(2));
      break;
    case 'chain':
      if(v===1)preserve.push(any(0));
      if(v===2)stock.push(item(1));
      if(v===3)y.lag=[0,1];
      break;
    case 'shared':
      if(v&1)x.removes=[item(0)];
      if(v===1||v===3)y.removes=[];
      if(v===2)y.removes=[item(0)];
      if(v===3)x.gives[0].ttl=b;
      break;
    case 'keep':
      preserve.push(any(0));
      if(v===1)x.gives[0].power=1;
      if(v===2)x.gives[0].ttl=b;
      if(v===3)stock.push(item(20));
      break;
    case 'restore':
      goal.push(item(0));
      if(v===1)preserve.push(any(0));
      if(v===2)y.gives[0]=item(10);
      if(v===3){y.gives[0]=item(10);goal[2]=any(0)}
      break;
    case 'split':
      if(v&1)x.gives[0].ttl=b;
      if(v&2)y.gives[0].ttl=a;
      break;
    case 'return':
      goal.push(any(0));
      if(v===1)preserve.push(any(0));
      if(v===2)y.gives[0].possible=true;
      if(v===3)x.gives[0].power=1;
      break;
    case 'sources':
      goal=[v===1?item(2):v===2?item(12):any(2),item(3)];
      if(v===1||v===2)x.gives[0].ttl=b;
      if(v===3)y.gives[0].possible=true;
      break;
    case 'reuse':
      goal.push(item(2));
      if(v===1)goal.push(item(1));
      if(v===2)x.gives[1].ttl=b+1;
      if(v===2)y.lag=[0,1];
      if(v===3)deadline--;
      break;
    case 'residual':
      goal=[item(1),item(2),item(0)];
      if(v===1)x.gives[1].power=1;
      if(v===2)y.gives[0].possible=true;
      if(v===3)stock.push(item(2));
      break;
  }
  // Confusable references, lower strength and an alternative needing
  // absent material. None is distinguished for the chooser.
  const wrong=capability([l[2]%10===0?5:0,0,l[2]+10],1+next(2));
  const weak=capability([r[2]%10===0?5:0,1,r[2]],1);weak.gives[0].power=1;
  const rival=capability([6,0,r[2],r[3]??7],1+next(2));
  if(next(2))stock.push(item(8));
  return {now,deadline,stock,preserve,goal,catalog:[x,y,wrong,weak,rival]};
}

export function draw(commit,vocabulary){
  assert.match(commit,/^[0-9a-f]{40}$/);
  const seal=digest('independent-shapes-in-C/v1/'+commit),rows=[];
  for(const family of Object.keys(families))for(let r=0;r<4;r++){
    const k=seal+'/'+family+'/'+r;
    for(let contrast=0;contrast<4;contrast++){
      const frame=layout(family,contrast,stream(k));
      const token=digest(JSON.stringify(frame));
      for(const copy of [0,1]){
        const raw=rename(frame,stream(k+'/view/'+copy));
        const actual=raw.frame.catalog;
        const pair=raw.given.map(id=>actual.find(t=>t.id===id));
        assert(actual.every(m=>vocabulary.previous.includes(shape([m]))));
        assert(!vocabulary.pairs.includes(shape(pair)));
        rows.push({family,r,contrast,copy,token,...raw});
      }
    }
  }
  return {seal,rows:shuffle(rows,stream(seal+'/order'))};
}
