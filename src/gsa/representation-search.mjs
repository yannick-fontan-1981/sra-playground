import {at,unit,key} from './factors/scene.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';
import {inverse} from './identity-inquiry.mjs';
const vec=c=>unit[Number(c.at(-1))];
const px=(rows,[x,y])=>rows[y]?.[x];
const eq=(a,b)=>key(a)===key(b);
const projections=[[1,0],[0,1],[-1,0],[0,-1]];
const sign=(p,n)=>p.map(x=>x*n);
const add=(p,q)=>p.map((x,i)=>x+q[i]);
const deltaKey=changes=>changes.map(({p,from,to})=>[...p,from,to].join(',')).sort().join('|');
export const predict=(h,command)=>{
  const [a,b]=vec(command);
  return add(h.centre,add(sign(h.x,a),sign(h.y,b)));
};

// Fit position = centre + X * horizontal + Y * vertical. No preferred
// orientation, scale, marker colour, original centre or absolute coordinates.
export function orbitCandidates(event,rows,budget){
  const options=[];
  for(const {p,from,to} of event.changes){
    const old=event.changes.find(t=>t.from===to&&t.to===from);
    if(!old)continue;
    for(let radius=1;radius<=budget.maxStride;radius++)
      for(const axis of projections)for(const handedness of [1,-1]){
        const x=sign(axis,radius),y=sign([-axis[1],axis[0]],radius*handedness);
        const offset=predict({centre:[0,0],x,y},event.command);
        const centre=at(p,offset,-1);
        const h={centre,x,y,marker:to,body:from,radius};
        if(px(rows,centre)!==from)continue;
        const points=projections.map(d=>add(centre,sign(d,radius)));
        if(!points.some(q=>eq(q,old.p))||!points.every(q=>px(rows,q)===(eq(q,p)?to:from)))continue;
        options.push(h);
        if(options.length>budget.candidates)return [];
      }
  }
  return options;
}

function forecast(h,previous,command){
  const a=predict(h,previous),b=predict(h,command);
  return deltaKey(eq(a,b)?[]:[{p:a,from:h.marker,to:h.body},{p:b,from:h.body,to:h.marker}]);
}

export class OrbitSearch {
  constructor(models,command){
    this.models=models;
    this.previous=command;
    this.seen=new Set([command]);
    this.hits=[];
  }
  offer(menu,source){
    const choices=[];
    for(const command of menu){
      if(this.seen.has(command))continue;
      const tests=this.models.map(h=>forecast(h,this.previous,command));
      const pairs=[];
      // Compare to both rival maps and the hypothesis of no effect.
      const all=[...tests,''];
      for(let i=0;i<tests.length;i++)for(let j=i+1;j<all.length;j++)
        if(tests[i]!==all[j])pairs.push([i,j]);
      if(!pairs.length)continue;
      const [a,b]=pairs[0];
      const question=expectationFor('C13',source,['prévoit','map'+a,command,all[a]],
        ['prévoit',b===tests.length?'static':'map'+b,command,all[b]||'still'],['disponible',command]);
      if(question)choices.push({command,tests,question,score:pairs.length});
    }
    const best=choices.sort((a,b)=>b.score-a.score)[0];
    if(best)return {...best,stage:'orient',models:structuredClone(this.models),
      scores:choices.map(c=>[c.command,c.score])};
  }
  review(offer,event){
    const actual=deltaKey(event.changes);
    const rejected=this.models.flatMap((h,i)=>offer.tests[i]===actual?[]:[i]);
    this.models=this.models.filter((h,i)=>offer.tests[i]===actual);
    this.previous=offer.command;
    this.seen.add(offer.command);
    if(this.models.length&&actual)this.hits.push(event.command);
    const ready=this.models.length===1&&this.hits.length>=2;
    return {actual,rejected,remaining:this.models.length,status:!this.models.length?'refuted':
      ready?'pivot-supported':'testing',...(ready?{model:this.models[0],centre:this.models[0].centre,
      scope:'directional marker',unresolved:['actor or indicator','physical cause of immobility']}: {})};
  }
}

// Infer a step from the actual displacement of lost and gained pixels.
// Group by carried colour, not by connected component or whole sprite.
export function fragmentCandidates(event,before,after,anchor,budget){
  const proposals=[],dir=vec(event.command);
  for(let d=1;d<=budget.maxStride;d++){
    const groups=new Map();
    for(const {p,from} of event.changes){
      const q=at(p,dir,d);
      if(px(after,q)!==from||px(before,q)===from)continue;
      if(!groups.has(from))groups.set(from,[]);
      groups.get(from).push(p);
    }
    for(const [tone,mask] of groups){
      if(mask.length<3)continue;
      const min=[0,1].map(i=>Math.min(...mask.map(p=>p[i])));
      const max=[0,1].map(i=>Math.max(...mask.map(p=>p[i])));
      const spans=max.map((n,i)=>n-min[i]+1);
      if(Math.max(...spans)!==d||Math.min(...spans)<2)continue;
      const centres=[];
      if(spans.every(n=>n===d)&&d%2)centres.push(min.map(n=>n+(d-1)/2));
      if(anchor?.d===d&&mask.every(p=>p.every((n,i)=>Math.abs(n-anchor.centre[i])<d/2))
        &&!centres.some(p=>eq(p,anchor.centre)))centres.push(anchor.centre);
      for(const centre of centres){
        proposals.push({centre,d,tone,mask,dest:at(centre,dir,d)});
        if(proposals.length>budget.candidates)return [];
      }
    }
  }
  return proposals;
}
export class FragmentSearch {
  constructor(models,command){this.models=models;this.command=command;}
  offer(menu,source,before,current){
    const command=inverse(this.command);
    if(!menu.includes(command)||!this.models.length)return;
    const question=expectationFor('C17',source,['transition',before,current,this.command],
      ['opposé',this.command,command],['disponible',command]);
    if(!question)return;
    return {stage:'separate',question,command,tests:this.models.map(h=>({...h,
      predicted:h.mask.map(p=>({p,from:at(p,vec(this.command),h.d),tone:h.tone}))}))};
  }
  review(offer,rows){
    const results=offer.tests.map(({centre,dest,predicted})=>{
      const returned=predicted.filter(t=>px(rows,t.p)===t.tone&&px(rows,t.from)!==t.tone).length;
      return {centre,dest,returned,total:predicted.length,supported:2*returned>predicted.length};
    });
    const survivors=results.filter(r=>r.supported);
    const ready=survivors.length===1;
    return {status:ready?'fragment-supported':survivors.length?'ambiguous':'refuted',results,
      ...(ready?{centre:survivors[0].centre,displaced:survivors[0].dest,
        scope:'reversible fragment',unresolved:['direct control or passenger']}: {})};
  }
}
