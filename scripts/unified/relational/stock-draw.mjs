// Frozen generation, no ranking or filtering by solvability. Private
// mechanisms are consumed only by the constructed environment.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export const mark=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const families=['bypass','split','hold','remote'];
export const menu=Object.freeze(['live','quiet','risk','near','inspect','eager','older','direct','empty','restart']);
export const budget=56,perFamily=12;
export const prototype=[
  '#############','#.....#.#...#','#..$o.#.#...#','#@.$..~.=..!#',
  '#.....#.#...#','#.....#.#...#','#############'
];
export function draw(seed){
  assert.match(seed,/^[a-f0-9]{40}$/);
  const result=[],unique=new Set();
  for(const family of families)for(let variant=0;variant<perFamily;variant++){
    let counter=0;
    const choose=(...a)=>a[parseInt(mark([seed,family,variant,counter++]).slice(0,8),16)%a.length];
    const left=choose(6,7,8),h=choose(8,9,10);
    const split=family==='split',n=split?2:1;
    const gate=left+2+(split?2:0),w=gate+choose(4,5,6),y=choose(3,h-4);
    const sign=y*2<h?1:-1;
    const rows=Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>
      !i||!j||i===w-1||j===h-1||i===left||split&&i===left+2||i===gate?'#':'.'));
    const set=(i,j,c)=>{assert(i>0&&i<w-1&&j>0&&j<h-1);
      assert(['.','#'].includes(rows[j][i]));rows[j][i]=c};
    const extra=variant%2,load=choose(3,4,left-2),far=y+2*sign;
    const approach=choose(1,2);
    set(approach,y,'@');
    set(load,y,'$');
    set(left,y,'~');
    if(split){
      set(left+2,y,'~');
      set(choose(2,3),y-sign,'$');
    }
    const padY=y+sign;
    set(left-1,padY,'o');
    if(extra)set(choose(2,3,left-2),padY,'$');
    const socket=family==='remote'?far:y;
    set(gate,socket,'=');
    if(family==='remote')set(gate,y,'.');
    else if(family!=='hold')set(gate,far,'.');
    if(family==='hold'){
      set(choose(1,2),far,'&');
      set(left-1,far,'!');
    }
    set(w-2,y,'!');
    // Crossing at a second, more expensive place is possible in some
    // worlds. In other ones a dead-end pocket consumes a carrier.
    if(variant%3===0)set(left,far,'~');
    if(variant%3===1)set(choose(2,3),far+sign,'~');
    if(variant%3===2)set(choose(2,3),y-2*sign,'~');
    if(choose(true,false))set(gate+1,y-sign,'#');
    if(choose(true,false))set(left-1,y-sign,'#');
    if(choose(true,false))set(gate+1,y+sign,'#');
    const layout=rows.map(r=>r.join('')),id=mark(layout);
    assert(!unique.has(id),'No replacement draw');unique.add(id);
    const base={family,variant,id,layout,n,extra};
    result.push({...base,law:'fill'});
    // Same visible opening, different outcome of the first deposit.
    // No inferred credit or failure on the unseen counterfactual.
    if(variant%4===1)result.push({...base,law:'drain'});
  }
  return result;
}
