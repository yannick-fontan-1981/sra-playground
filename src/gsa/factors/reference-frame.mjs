// An unequal end of a peripheral scale can orient both the readout
// and the space to which it refers. Use a common reading convention
// (first end to the left, content above). Preserve ambiguities.
import {meters} from './glyphs.mjs';
import {unit,move} from './scene.mjs';

const extent=(t,d)=>d?[t.y,t.s]:[t.x,t.r];
const distance=(t,d,n,sign)=>sign===1?extent(t,d)[0]:n-1-extent(t,d)[1];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];

export function landmarks(s){
  const evidence=[];
  for(const {axis,order}of meters(s,true,1)){
    const cross=axis^1,n=axis?s.h:s.w,h=axis?s.w:s.h;
    const [a,b]=extent(order[0],cross),[l,r]=extent(order[0],axis);
    const margin=Math.min(a,h-1-b),thickness=b-a+1;
    if(margin>h/16||r-l+1<thickness)continue;
    const down=a<h-1-b?-1:1;
    for(const forward of [1,-1]){
      const items=forward>0?order:order.toReversed(),first=items[0];
      const offset=distance(first,axis,n,forward);
      const pitch=distance(items[1],axis,n,forward)-offset;
      // The unique term can be a differently filled cell or a
      // multi-stroke label at one extreme of the same line.
      const tip=first.color!==items[1].color&&items.slice(1).every(t=>t.color===items[1].color);
      const labels=s.all.filter(t=>{
        const [u,v]=extent(t,cross),[x,y]=extent(t,axis);
        const start=distance(t,axis,n,forward),end=start+y-x;
        // Require a neighbour of the sequence, not a distant object on
        // its side of the board. Direction is intrinsic to the strip.
        return end<offset&&offset-end<=pitch&&u<=b&&v>=a&&
          (v-u+1>=2*thickness||y-x+1>=2*(r-l+1));
      });
      if(!tip&&!labels.length)continue;
      const right=axis?[0,forward]:[forward,0],out=axis?[down,0]:[0,down];
      evidence.push({right,out,tip,first:first.bbox,last:items.at(-1).bbox,
        marks:items.length,labels:labels.map(t=>t.bbox)});
    }
  }
  return evidence;
}

export function reference(s){
  const evidence=landmarks(s);
  if(!evidence.length)return;
  const {right,out}=evidence[0];
  if(evidence.some(q=>dot(right,q.right)!==1||dot(out,q.out)!==1))return;
  return {right,out,evidence};
}

const ref=d=>'ACTION'+d;
const code=x=>Number(x.slice(6));
const id=(x,y)=>unit.findIndex(([a,b])=>a===x&&b===y);
export function coordinates(frame,w,h){
  const {right:[a,b],out:[c,d]}=frame;
  if(Math.abs(a)+Math.abs(b)!==1||Math.abs(c)+Math.abs(d)!==1||a*c+b*d!==0||Math.abs(a*d-b*c)!==1)
    throw Error('A discrete perpendicular basis is required');
  const firstX=a+c<0?w-1:0,firstY=b+d<0?h-1:0;
  const width=a?w:h,height=a?h:w;
  const publicPoint=([x,y])=>[firstX+a*x+c*y,firstY+b*x+d*y];
  const internalPoint=([x,y])=>[0+(x-firstX)*a+(y-firstY)*b,0+(x-firstX)*c+(y-firstY)*d];
  const toPublic=unit.map(([x,y])=>id(a*x+c*y,b*x+d*y));
  const toInternal=unit.map((_,i)=>toPublic.indexOf(i));
  return {publicPoint,internalPoint,toPublic,toInternal,width,height};
}

export function inFrame(b,frame){
  if(!frame||frame.right[0]===1&&frame.out[1]===1)return b;
  const {o,rows}=b;
  const map=coordinates(frame,rows[0].length,rows.length);
  const refs=o.available_action_refs.map(x=>{
    const k=code(x);
    return move(k)?ref(map.toInternal[k]):x;
  }).sort((a,b)=>code(a)-code(b));
  const grid=Array.from({length:map.height},(_,y)=>Array.from({length:map.width},(_,x)=>{
    const [i,j]=map.publicPoint([x,y]);return rows[j][i];
  }));
  return {...b,rows:grid,o:{...o,available_action_refs:refs}};
}

export function release(decision,frame,rows){
  if(!decision?.action||!frame)return decision;
  const {action}=decision,k=code(action.action_ref);
  const map=coordinates(frame,rows[0].length,rows.length);
  let outside=action;
  if(move(k))outside={...action,action_ref:ref(map.toPublic[k])};
  else if(k===6){
    const [x,y]=map.publicPoint([action.data.x,action.data.y]);
    outside={...action,data:{...action.data,x,y}};
  }
  if(!decision.modeling?.question)return {...decision,action:outside};
  const referenceFrame={right:frame.right,out:frame.out,command:action,anchors:frame.evidence};
  const question={...decision.modeling.question,referenceFrame};
  return {...decision,action:outside,modeling:{...decision.modeling,question}};
}
