// Isolated C examiner. No test of a student's solution precedes selection.
import assert from 'node:assert/strict';
import {mark,budget} from './stock-draw.mjs';
import {resourceWorld} from './resource-world.mjs';

export function cohort(seed){
  assert.match(seed,/^[a-f0-9]{40}$/);
  const rows=[],seen=new Set();
  for(let group=0;group<8;group++){
    let i=0;
    const pick=(...v)=>v[parseInt(mark([seed,group,i++]).slice(-7),16)%v.length];
    const w=14+group%4,h=9+(group>>2),y=pick(4,5),x=pick(6,7);
    const actor=pick(1,2),cargo=pick(3,4,x-1),flip=pick(true,false);
    for(const fixed of [false,true])for(const bypass of [false,true]){
      const map=Array.from({length:h},(_,j)=>Array.from({length:w},(_,k)=>
        j===0||j===h-1||k===0||k===w-1||k===x||k===x+2?'#':'.'));
      map[y][actor]='@';map[y][cargo]='$';map[y][x]='~';
      map[y][x+2]='=';map[y][w-2]='!';
      map[y-1][x-1]=fixed?'*':'o';
      if(!fixed)map[y-1][x-3]='$';
      map[y-3][1]='&';map[y-3][x-2]='!';
      if(bypass)map[y+2][x]='.';
      // This pocket identifies a recess but cannot bypass the partition.
      map[y-2][x+3]='#';
      if(flip)map.reverse();
      const layout=map.map(r=>r.join('')),id=mark(layout);
      assert(!seen.has(id));seen.add(id);
      for(const law of ['fill','drain'])rows.push({id,layout,group,bypass,fixed,law});
    }
  }
  assert.equal(rows.length,64);return rows;
}

// Examiner-only constructive feasibility from a state where the first
// load has ALREADY gone. The tested program cannot consult this path.
export function certify(row){
  const g=resourceWorld(row),flat=row.layout.join(''),w=g.w;
  const line=flat.indexOf('@'),gap=flat.indexOf('~'),x=gap%w;
  const high=flat.indexOf('&')<line?1:2,low=3-high;
  const first=gap-line-1;
  let state=g.start,steps=0;
  const advance=(d,n=1)=>{
    for(let i=0;i<n;i++){
      const next=g.move(state,{d});assert.notDeepEqual(next,state);state=next;steps++;
    }
  };
  advance(4,first);
  assert.equal(state.loads.length,g.start.loads.length-1);
  assert.equal(state.planks.includes(gap),row.law==='fill');
  const after=mark(g.frame(state));
  if(row.law==='drain'&&!row.bypass){
    // The partition has no floor, and no operation can create it.
    assert(row.layout.every(r=>'#~'.includes(r[x])));
    return {first,after,reachable:false};
  }
  if(!row.fixed){
    advance(3,3);advance(high);advance(4,2);advance(low);advance(4);
  }
  assert(g.open(state));
  if(row.law==='drain'){
    advance(low,2);advance(4,2);advance(high,2);
  }else advance(4,2);
  advance(4,w-2-(x+1));
  const a=state.people[1];
  state=g.move(state,{d:6,p:[3*(a%w)+1,3*Math.floor(a/w)+1]});steps++;
  assert.equal(state.turn,1);
  advance(4,x-3);
  assert(steps<=budget&&g.win(state));return {first,after,reachable:true,steps};
}
