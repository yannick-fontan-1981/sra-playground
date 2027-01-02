// Examiner-only histories. No source of expected conclusions is bundled.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

function random(seed){
  let at=0;
  return n=>createHash('sha256').update(seed+'/'+at++).digest().readUInt32LE()%n;
}
function problem(labels,supply,rights='single',times,queries=3){
  const duties=labels.map((to,i)=>({id:'v'+i,to,scope:'now',effect:i%2,at:times?.[i]??0,units:1}));
  const offers=supply.map(([origin,links],j)=>({
    id:'c'+j,origin,capacity:1,causes:[],
    links:links.map(k=>{
      const i=Math.abs(k)-1,{to,scope,effect}=duties[i];
      return {to,scope,effect,before:0,until:3,observed:k>0?true:null};
    })
  }));
  return {duties,offers,complete:true,rights,queries};
}
function world(name,frame,draw,obstructed=-1){
  const {queries}=frame;
  // Alternative laws are encoded privately as nonempty sets of outcomes.
  const masks=frame.duties.map(()=>Array.from({length:queries},()=>[1+draw(7),1+draw(7)]));
  return {name,frame,masks,obstructed};
}
export function openExamples(){
  const draw=random('public-small-examples');
  const cases=[];
  function add(name,frame,obstructed=-1){
    cases.push(world(name,frame,draw,obstructed));
  }
  const pair=(rights='single',dates)=>problem([3,4],[[1,[1]],[1,[2]],[2,[1]]],rights,dates);
  add('aliases',pair());
  add('one-supply',problem([3,4],[[1,[1]],[1,[2]],[2,[]]]));
  add('dependent',problem([3,4],[[1,[1,2]]],'shared'));
  add('sequential',pair('released',[0,1]));
  add('same-period',pair('released',[1,1]));
  add('masked',problem([3,4],[[1,[1]],[1,[2]],[2,[-1]]]));
  add('masked-short',problem([3,4],[[1,[1]],[1,[-2]]]));
  const circular=pair();
  circular.offers[2].causes=['v1'];add('circular',circular);
  const expired=pair();expired.offers[2].links[0].before=1;add('future',expired);
  const other=pair();other.offers[2].links[0].to=5;add('other-recipient',other);
  add('joint-third',problem([2,3,4],[[1,[1,2]],[2,[1,3]],[3,[1]]]));
  add('reuse',problem([3,4],[[1,[1,2]]],'released',[0,1],0));
  const plain=problem([3,4],[[1,[1,2]],[2,[1]]],'single',null,0);
  add('present',plain);add('same-access-obstructed',plain,1);
  const two=pair();
  add('third-origin',problem([3,4],[[1,[1,2]],[2,[1]],[3,[2]]]));
  add('no-joint-test',two);
  cases.at(-1).masks=[[[1,2],[1,3],[1,3]],[[1,3],[1,2],[3,3]]];
  cases[0].masks=[[[1,2],[1,3],[2,4]],[[1,3],[1,2],[1,4]]];
  return cases;
}

// Fresh four-role schedules and three/four-contrast investigations.
// Seed is the protocol commit, fixed before any of these are drawn.
export function drawStudy(seed){
  assert.match(seed,/^[0-9a-f]{40}$/);
  const draw=random(seed),out={};
  for(const name of ['schedule','inference','obscured','reuse']){
    const rows=[],seen=new Set();
    for(let tries=0;rows.length<192&&tries<10000;tries++){
      const n=name==='schedule'?4:3+draw(2),m=n+1+draw(3);
      const rights=name==='schedule'?'released':name==='reuse'?['shared','released'][draw(2)]:'single';
      const times=Array.from({length:n},()=>rights==='released'?draw(3):0);
      const pool=Array.from({length:m},(_,j)=>[j<n?j:draw(n),[]]);
      for(let i=1;i<=n;i++)for(const row of pool){
        if(draw(10)<5)row[1].push(name==='obscured'&&draw(3)===0?-i:i);
      }
      // Do not count a renaming of suppliers or a permutation of
      // presentations of the same effective incidence as another draw.
      const signature=Array.from({length:n},(_,j)=>{
        const links=pool.filter(v=>v[0]===j).flatMap(v=>v[1]);
        return times.map((_,k)=>links.includes(k+1)?'+':links.includes(-k-1)?'?':'-').join('');
      }).sort();
      const key=JSON.stringify([rights,times,signature]);
      if(seen.has(key))continue;
      seen.add(key);
      for(let i=pool.length-1;i>0;i--){
        const j=draw(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];
      }
      const frame=problem(times.map((_,i)=>i+12),pool,rights,times,name==='schedule'?0:5);
      const x=world(name,frame,draw);
      if(frame.queries&&draw(2)===0){
        const column=draw(frame.queries);
        for(const r of x.masks)r[column]=draw(2)?[1,6]:[3,4];
      }
      rows.push(x);
    }
    assert.equal(rows.length,192);
    out[name]=rows;
  }
  return out;
}

// Separate reference on services, with no augmentation or reservation.
function usable(f,i,j,optimistic=false){
  const a=f.offers[j],d=f.duties[i];
  if(a.causes.some(k=>f.duties.find(t=>k===t.id)))return false;
  return a.links.some(l=>l.effect===d.effect&&l.scope===d.scope&&l.to===d.to&&
    d.at>=l.before&&d.at<=l.until&&(l.observed===true||optimistic&&l.observed===null));
}
function compatible(f,calls){
  if(f.rights==='shared')return true;
  return calls.every(({duty:i,offer:j},k)=>calls.slice(k+1).every(({duty:h,offer:l})=>
    f.offers[j].origin!==f.offers[l].origin||
    f.rights==='released'&&f.duties[i].at!==f.duties[h].at));
}
function possible(f,optimistic=false,subset=f.duties.map((_,i)=>i),calls=[]){
  if(!subset.length)return true;
  const [duty,...rest]=subset;
  for(let offer=0;offer<f.offers.length;offer++){
    if(!usable(f,duty,offer,optimistic))continue;
    const larger=[...calls,{duty,offer}];
    if(compatible(f,larger)&&possible(f,optimistic,rest,larger))return true;
  }
  return false;
}
const list=m=>[0,1,2].filter(k=>(m>>k)&1);
export function release(x,orders){
  const {frame:f}=x;
  assert.equal(orders.length,new Set(orders.map(t=>t.duty)).size);
  assert(orders.every(t=>usable(f,t.duty,t.offer)));
  assert(compatible(f,orders));
  return orders.map(({duty,offer})=>({
    duty,offer,received:x.obstructed!==duty,
    ...(f.queries&&{left:x.masks[duty].map(t=>list(t[0])),right:x.masks[duty].map(t=>list(t[1]))})
  }));
}
export function key(x){
  const {frame:f}=x;
  const feasible=possible(f);
  const tests=x.masks.map(row=>row.flatMap(([a,b],i)=>a&b?[]:[i]));
  const expected=Array.from({length:f.queries},(_,i)=>i).filter(i=>tests.every(t=>t.includes(i)));
  return {feasible,diagnosis:feasible?'offered':possible(f,true)?'observe':'shortage',
    finish:feasible&&x.obstructed===-1,tests,expected};
}
export function audit(x,y,k,full){
  const {frame:f}=x;
  const receipts=release(x,y.sent);
  assert.equal(y.proofs.length,receipts.filter(t=>t.received).length);
  for(const p of y.proofs){
    const row=receipts.find(t=>t.duty===p.duty&&t.received);
    assert(row&&f.offers[row.offer].origin===p.origin);
    if(f.queries)assert.deepEqual(p.tests,k.tests[p.duty]);
  }
  if(y.state!=='open'){
    assert(k.finish);
    assert.equal(y.proofs.length,f.duties.length);
    if(f.queries)assert.deepEqual(y.possible,k.expected);
  }
  if(full){
    assert.equal(y.state!=='open',k.finish);
    assert.equal(y.status,k.diagnosis);
    if(y.status==='shortage'){
      const {rows,slots,deficit}=y.exclusion.proof;
      assert(rows.length>slots.length&&rows.length-slots.length===deficit);
      assert(!possible(f,true,rows));
      const units=rows.flatMap(i=>f.offers.filter((_,j)=>usable(f,i,j,true))
        .map(a=>JSON.stringify([a.origin,f.rights==='shared'?i:f.rights==='single'?null:f.duties[i].at])));
      assert.equal(new Set(units).size,slots.length);
    }
    if(y.status==='observe')assert(y.exclusion.missing.length>0);
  }
  assert(y.branches<=32&&y.cuts===0);
}
