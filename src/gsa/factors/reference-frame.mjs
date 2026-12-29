// An unequal end of a peripheral scale can orient both the readout
// and the space to which it refers. Use a common reading convention
// (first end to the left, content above). Preserve ambiguities.
import {dot} from './geometry.mjs';
import {meters} from './glyphs.mjs';
import {coordinates as basis} from './cartesian.mjs';

const extent=(t,d)=>d?[t.y,t.s]:[t.x,t.r];
const distance=(t,d,n,sign)=>sign===1?extent(t,d)[0]:n-1-extent(t,d)[1];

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

export function reference(s){return agreed(landmarks(s))}

// Equal marks have no distinguished first member. Their group can
// nevertheless be attached to one end of a margin. Borrow a direction
// only if the far end has room for two additional pitches relative
// to the near end. This is a convention, not an observed law of motion.
export function offsetLandmarks(s){
  const evidence=[];
  for(const {axis,order}of meters(s,true,1)){
    const cross=axis^1,n=axis?s.h:s.w,h=axis?s.w:s.h;
    const head=order[0],tail=order.at(-1);
    if(order.some(t=>t.color!==head.color))continue;
    const [a,b]=extent(head,cross),[l,r]=extent(head,axis);
    if(Math.min(a,h-1-b)>h/16||a===h-1-b||r-l<b-a)continue;
    const pitch=extent(order[1],axis)[0]-l;
    const start=l,end=n-1-extent(tail,axis)[1];
    if(pitch<=0||Math.min(start,end)>pitch||Math.abs(end-start)<2*pitch)continue;
    const out=a<h-1-b?-1:1,sign=start<end?1:-1;
    const [first,last]=sign===1?[head,tail]:[tail,head];
    evidence.push({right:axis?[0,sign]:[sign,0],out:axis?[out,0]:[0,out],
      first:first.bbox,last:last.bbox,marks:order.length,source:'group offset',
      near:Math.min(start,end),far:Math.max(start,end),pitch});
  }
  return evidence;
}

export function offsetReference(s,stats){
  const original=landmarks(s);
  const evidence=original.length?original:offsetLandmarks(s);
  const chosen=agreed(evidence);
  if(stats){
    stats.examined++;
    if(original.length)stats.existing++;
    else if(evidence.length)stats.suggested++;
    if(!evidence.length)stats.absent++;
    else if(!chosen)stats.ambiguous++;
    else if(!original.length){
      stats.grounded++;
      if(chosen.right[0]!==1||chosen.out[1]!==1)stats.transformed++;
    }
  }
  return chosen;
}

function agreed(evidence){
  if(!evidence.length)return;
  const {right,out}=evidence[0];
  if(evidence.some(q=>dot(right,q.right)!==1||dot(out,q.out)!==1))return;
  return {right,out,evidence};
}

export function coordinates(frame,w,h){
  const {right:[a,b],out:[c,d]}=frame;
  if(![a,b,c,d].every(Number.isInteger)||Math.abs(a)+Math.abs(b)!==1||
      Math.abs(c)+Math.abs(d)!==1||a*c+b*d!==0)
    throw Error('A discrete perpendicular basis is required');
  return basis({swap:a===0,reverseX:a+b<0,reverseY:c+d<0,evidence:frame.evidence},w,h);
}

export function inFrame(b,frame){
  if(!frame||frame.right[0]===1&&frame.out[1]===1)return b;
  const {rows}=b;
  const map=coordinates(frame,rows[0].length,rows.length);
  const local=map.board(b);
  // The outer hash and the observation reference continue to identify
  // the original public packet for undo and reset. All sampled rasters
  // must agree, including transient marks that vanish before settling.
  return {...b,...local,...(b.film&&{film:b.film.map(map.raster)})};
}

export function release(decision,frame,rows){
  if(!decision?.action||!frame)return decision;
  const {action}=decision;
  const map=coordinates(frame,rows[0].length,rows.length);
  const outside=map.project({command:action}).command;
  if(!decision.modeling?.question)return {...decision,action:outside};
  const referenceFrame={right:frame.right,out:frame.out,command:action,anchors:frame.evidence};
  const question={...decision.modeling.question,referenceFrame};
  return {...decision,action:outside,modeling:{...decision.modeling,question}};
}
