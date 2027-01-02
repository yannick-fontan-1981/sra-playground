// Synthetic examiner. These parameters produce public pixels and
// transitions only. Underlying laws and siblings never reach the reader.
import assert from 'node:assert/strict';
import {mark} from './stock-draw.mjs';
import {scene} from './stock-world.mjs';

export function resourceWorld({layout,law}){
  const g=scene(layout.map(line=>line.replace('*','o')),{gaps:law});
  const flat=layout.join('');
  const anchor=flat.indexOf('*');
  if(anchor!==-1){
    assert.equal(anchor,flat.lastIndexOf('*'));
    g.start.loads.push(anchor);
    g.start.loads.sort((a,b)=>a-b);
  }
  return g;
}
export function cohort(seed){
  assert.match(seed,/^[a-f0-9]{40}$/);
  const entries=[],seen=new Set();
  for(let group=0;group<8;group++){
    let n=0;
    const pick=(...choices)=>choices[parseInt(mark([seed,group,n++]).slice(0,8),16)%choices.length];
    const h=9+(group>>2),w=15+group%4;
    const x=pick(6,7),y=pick(3,4,h-4),s=2*y<h?1:-1;
    const origin=pick(1,2),other=pick(1,2),payload=pick(3,4,x-1),stock=pick(3,x-2);
    const far=y+2*s;
    const mask=pick(true,false),flip=pick(true,false);
    const notch=pick(1,2,3);
    for(const split of [false,true])for(const held of (split?[false]:[false,true]))
      for(const bypass of [false,true]){
        const gate=x+(split?4:2);
        const rows=Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>
          i===0||j===0||j===h-1||i===w-1||i===gate||i===x||split&&i===x+2?'#':'.'));
        const put=(u,v,t)=>{
          assert(u>0&&v>0&&u<w-1&&v<h-1&&['.','#'].includes(rows[v][u]));
          rows[v][u]=t;
        };
        put(origin,y,'@');put(payload,y,'$');put(x,y,'~');
        put(x-1,y+s,held?'*':'o');
        if(!held)put(stock,y+s,'$');
        if(split)put(x+2,y,'~');
        else{put(other,far,'&');put(x-1,far,'!')}
        put(gate,y,'=');if(bypass)put(gate,far,'.');
        put(w-2,y,'!');
        // A blind pocket and one broken symmetry outside the main path.
        put(notch,y-2*s,'~');
        put(gate+1,y+(mask?1:-1),'#');
        if(flip)rows.reverse();
        const layout=rows.map(r=>r.join('')),id=mark(layout);
        assert(!seen.has(id));seen.add(id);
        const family=split?'two':held?'in-place':'mobile';
        const item={id,layout,family,group,bypass};
        entries.push({...item,law:'fill'});
        if(!split&&!bypass&&held===Boolean(group%2))entries.push({...item,law:'drain'});
      }
  }
  assert.equal(seen.size,48);assert.equal(entries.length,56);
  return entries;
}
