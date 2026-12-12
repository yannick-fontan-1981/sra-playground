// Stipulated worlds for fixed-prefix comparisons. Only rows and dispatched
// points may cross to the observer. No event, state or answer is public.
import {fixture} from '../BCA-02c/montage.mjs';

// Cut corners distinguish these controls from the complete sample surrounds.
const inside=([x,y],[u,v],w,h)=>Math.abs(x-u)<=w && Math.abs(y-v)<=h;
const hit=([x,y],[u,v])=>inside([x,y],[u,v],5,4) && Math.abs(x-u)+Math.abs(y-v)<9;
function button(rows,[x,y],direction,ink) {
  for(let j=-4;j<=4;j++) for(let i=-5;i<=5;i++) {
    if(!hit([x+i,y+j],[x,y])) continue;
    const arrow=j===0 && Math.abs(i)<=3 || Math.abs(j)<=2 && direction*i===3-Math.abs(j);
    rows[y+j][x+i]=arrow?14:ink;
  }
}

export function world({request=0,cross=false,swap=false,values=[0,1],
  gate='early',shift=false,exit='works',rule='copy',change=false}={}) {
  if(!['early','late'].includes(gate) || !['works','frozen','inert','trap'].includes(exit) ||
     !['copy','exclude','passive'].includes(rule)) throw Error('Unknown world');
  const options={page:true,early:true,request,cross,swap,values};
  const {initial,reads}=fixture(options);
  const {final,choices,answer}=fixture({...options,request:shift?1-request:request});
  const first=reads.find(r=>r.source===request),other=reads.find(r=>r!==first);
  const correct=rule==='passive'?null:rule==='copy'?answer:choices.find(p=>p!==answer);
  const open=[31,31],back=[31,55],leave=[...back],visited=new Set();
  const board=structuredClone(initial);
  button(initial,open,1,3);
  button(board,open,1,11); // Visible after either first visit, even under a late gate.
  for(const r of reads) button(r.after,back,-1,6);
  button(final,leave,-1,6);
  let revised;
  if(change) {
    const changed=values.map((v,i)=>i===request?1-v:v);
    revised=fixture({...options,values:changed}).reads.find(r=>r.source===request).after;
    button(revised,back,-1,6);
  }

  let rows=initial,mode='board',state='live',frozen=false;
  function show(next,page,event) {
    rows=next;
    mode=page;
    return {rows:structuredClone(rows),event,state};
  }
  function submit(success) {
    state=success?'right':'wrong';
    return show(rows.map(row=>row.map(()=>0)),'terminal','submit');
  }
  function click(xy) {
    if(mode==='board') {
      const r=reads.find(r=>inside(xy,r.xy,11,6));
      if(r && !frozen) {
        const reread=change && r===first && visited.has(first) && visited.has(other);
        visited.add(r);
        return show(reread?revised:r.after,'receipt','read');
      }
      if(hit(xy,open)) {
        if(visited.size<(gate==='early'?1:reads.length)) return show(rows,mode,'blocked');
        return show(final,'bank','open');
      }
    } else if(mode==='receipt' && hit(xy,back)) {
      return show(board,'board','back');
    } else if(mode==='bank') {
      if(hit(xy,leave)) {
        if(exit==='trap') return submit(false);
        if(exit!=='inert') {
          frozen=exit==='frozen';
          return show(board,'board','leave');
        }
      }
      const choice=choices.find(p=>inside(xy,p,6,6));
      if(choice && correct) return submit(choice===correct);
    }
    return show(rows,mode,'inert');
  }
  return {...structuredClone({initial,first:first.xy,other:other.xy,back,open,leave,choices,correct}),click};
}
