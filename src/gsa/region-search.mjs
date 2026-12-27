// Segment the *change*, not the original sprite. Footprint width and
// travel distance are independent variables.
import {scan,unit,at,key} from './factors/scene.mjs';
import {inverse} from './identity-inquiry.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';
const vec=c=>unit[+c.at(-1)];
const px=(f,[x,y])=>f[y]?.[x];
function regions(a,b,returned,budget){
  const mask=a.map((row,y)=>row.map((v,x)=>+(v!==b[y][x]&&(!returned||returned[y][x]===v))));
  return scan(mask).objects.filter(t=>t.color&&t.a===t.b&&t.a>=3&&t.a%2&&
    t.a<=budget.maxStride&&t.area>t.a*t.b/2).map(t=>({centre:t.p,width:t.a,
      points:t.mask.map(([x,y])=>[t.x+x,t.y+y])}));
}
export function pairRegions(a,b,command,budget){
  const list=regions(a,b,null,budget),models=[];
  for(const h of list)for(const t of list){
    const stride=Math.max(...t.centre.map((x,i)=>Math.abs(x-h.centre[i])));
    if(t.width!==h.width||stride<=h.width||key(at(h.centre,vec(command),stride))!==key(t.centre))continue;
    if(models.length>=budget.candidates)return [];
    models.push({...h,stride,dest:t.centre});
  }
  return models;
}

export class RegionReturn {
  constructor(models,command,original,originRef){
    Object.assign(this,{models,command,original,originRef});
  }
  offer(menu,source,_,current){
    const command=inverse(this.command);
    if(!menu.includes(command))return;
    const question=expectationFor('C17',source,['transition',this.originRef,current,this.command],
      ['opposé',this.command,command],['disponible',command]);
    if(!question)return;
    const tests=this.models.map(m=>({centre:m.centre,dest:m.dest,
      expected:m.points.map(p=>[p,px(this.original,p)])}));
    return {stage:'region-return',command,question,tests};
  }
  review(offer,rows){
    const results=offer.tests.map(t=>t.expected.filter(([p,v])=>px(rows,p)===v).length/t.expected.length);
    const hits=this.models.filter((m,i)=>results[i]>0.5&&px(rows,m.centre)===px(this.original,m.centre));
    return hits.length===1?{status:'region-supported',results,centre:hits[0].centre,model:hits[0],
      scope:'returned region'}:{status:hits.length?'ambiguous':'refuted',results};
  }
}

// If the fragment forecast failed, isolate only the points whose change
// actually reversed. Treat a unique compact region as a new hypothesis.
export function reversibleRegion(a,b,c,budget){
  const list=regions(a,b,c,budget);
  return list.length===1?list[0]:null;
}

function patch(rows,[x,y],width){
  const h=(width-1)/2;
  if(x<h||y<h||y+h>=rows.length||x+h>=rows[0].length)return;
  return rows.slice(y-h,y+h+1).flatMap(row=>row.slice(x-h,x+h+1));
}

export class SurfaceProbe {
  constructor(region,exposed,axis,budget){
    Object.assign(this,{region,exposed,axis,budget});
  }
  offer(menu,source,_,current,rows){
    const {centre,width,stride}=this.region;
    const template=patch(this.exposed,centre,width);
    const choices=[];
    for(const command of menu){
      if(command===this.axis||command===inverse(this.axis))continue;
      const range=stride>width?this.budget.maxStride:width;
      for(let d=width;d<=range;d+=width){
        const dest=at(centre,vec(command),d),candidate=patch(rows,dest,width);
        if(!candidate)break;
        choices.push({command,d,dest,score:candidate.filter((v,i)=>v===template[i]).length});
      }
    }
    const best=choices.sort((a,b)=>b.score-a.score||a.d-b.d)[0];
    if(!best?.score)return;
    const {command,dest}=best;
    const question=expectationFor('C13',source,['prévoit','surface',command,key(dest)],
      ['prévoit','stationary',command,key(centre)],['disponible',command]);
    if(!question)return;
    return {stage:'surface-probe',command,question,template,choices,origin:centre,prediction:dest,
      departure:patch(rows,centre,width),destination:patch(rows,dest,width)};
  }
  review(offer,rows){
    const {width}=this.region;
    const from=patch(rows,offer.origin,width),to=patch(rows,offer.prediction,width);
    const restored=from.filter((x,i)=>x===offer.template[i]).length;
    const arrival=to.filter((x,i)=>x!==offer.destination[i]).length;
    const mid=(to.length-1)/2;
    const hit=2*restored>from.length&&arrival>0&&to[mid]===offer.departure[mid]&&from[mid]!==offer.departure[mid];
    return {status:hit?'surface-supported':'unverified',arrival,restored,origin:offer.origin};
  }
}
