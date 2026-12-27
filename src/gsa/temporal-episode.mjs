// A null transition on stable images may hide a response at another time scale.
import {scan,key} from './factors/scene.mjs';
import {predict} from './representation-search.mjs';
import {expectationFor} from '../sic/expected-coherences.ts';
import {ReflectiveEpisode,composed} from './reflective-episode.mjs';

const same=(a,b)=>a.length===b.length&&a.every((row,j)=>row.length===b[j]?.length&&row.every((v,i)=>v===b[j][i]));
const commands=['ACTION1','ACTION2','ACTION3','ACTION4'];
export function pulse(before,next){
  if(!same(before,next.rows)||!next.film?.length||next.film.length>64||!same(before,next.film.at(-1)))return;
  const frames=next.film;
  if(frames.some(f=>f.length!==before.length||f.some((r,j)=>r.length!==before[j].length)))return;
  const mask=before.map((row,j)=>row.map((v,i)=>+frames.some(f=>f[j][i]!==v)));
  return mask.some(row=>row.includes(1))?mask:undefined;
}
function coverage(mask,model,point){
  const h=(model.d-1)/2,[x,y]=point;
  let n=0;
  for(let j=-h;j<=h;j++)for(let i=-h;i<=h;i++)n+=mask[y+j]?.[x+i]??0;
  return n/(model.d*model.d);
}
function test(mask,m,command){
  const body=coverage(mask,m,m.centre);
  const arms=commands.map(c=>coverage(mask,m,predict(m,c)));
  const active=arms[commands.indexOf(command)];
  const rival=Math.max(...arms.filter((_,i)=>commands[i]!==command));
  return {body,active,rival,hit:body>0.5&&active>0.5&&rival<0.5};
}
export function temporalModels(samples,budget){
  if(new Set(samples.map(s=>s.command)).size<2)return [];
  const common=samples[0].mask.map((r,y)=>r.map((_,x)=>+samples.every(s=>s.mask[y][x])));
  const models=[];
  for(const t of scan(common).objects){
    if(!t.color||t.a!==t.b||t.a%2===0||t.a<3||t.a>budget.maxStride)continue;
    for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])for(const n of [-1,1]){
      const d=t.a;
      const m={centre:t.p,d,x:[a*d,b*d],y:[-b*d*n,a*d*n]};
      const evidence=samples.map(s=>test(s.mask,m,s.command));
      if(evidence.every(e=>e.hit))models.push({...m,evidence});
      if(models.length>budget.candidates)return [];
    }
  }
  return models;
}
export class TemporalEpisode extends ReflectiveEpisode {
  samples=[];
  constructor(search=composed){super(search);}
  suggest(b,available,prior){
    if(!this.temporal)return super.suggest(b,available,prior);
    if(this.pending||!same(b.rows,this.expected)||b.left<1)return;
    const options=[];
    for(const command of commands){
      if(!available.includes(command)||this.samples.some(s=>s.command===command))continue;
      const predictions=this.temporal.map(m=>predict(m,command));
      const unique=new Set(predictions.map(key));
      const [first,second]=unique;
      const question=expectationFor('C13',b.o.observation_ref,['prévoit','directional',command,first],
        ['prévoit',second?'other-frame':'stable-only',command,second??'no-local-pulse'],['disponible',command]);
      if(question)options.push({stage:'time-contrast',question,command,predictions,score:unique.size});
    }
    this.pending=options.sort((a,b)=>b.score-a.score)[0];
    return this.pending;
  }
  review(b,command,next,credit){
    const offer=this.pending;
    if(!this.temporal){
      const result=super.review(b,command,next,credit);
      if(result.status!=='vary'||!commands.includes(command)){
        this.samples=[];
        return result;
      }
      const mask=pulse(b.rows,next);
      if(!mask){this.samples=[];return result;}
      this.samples.push({mask,command,ref:next.o.observation_ref});
      const models=temporalModels(this.samples,this.search.budget);
      if(!models.length)return result;
      this.temporal=models;
      this.stage='end';
      return {...result,timeGap:{stableChanges:0,models,
        samples:this.samples.map(s=>({command:s.command,ref:s.ref,pixels:s.mask.flat().reduce((x,y)=>x+y)}))},
        continueSearch:true};
    }
    this.pending=undefined;
    const models=this.temporal;
    this.temporal=undefined;
    if(!offer||offer.command!==command||credit||!same(b.rows,this.expected))return {status:'interrupted'};
    const mask=pulse(b.rows,next);
    if(!mask)return {status:'missing-transient'};
    const evidence=models.map(m=>test(mask,m,command));
    const survivors=models.filter((_,i)=>evidence[i].hit);
    if(!survivors.length)return {status:'transient-refuted',evidence};
    this.samples.push({mask,command,ref:next.o.observation_ref});
    this.expected=next.rows;
    const ready=survivors.length===1;
    if(ready)this.representation={...survivors[0],scope:'transient response centre'};
    if(this.samples.length<4)this.temporal=survivors;
    return {status:ready?'pulse-supported':'ambiguous',evidence,
      centre:ready?survivors[0].centre:undefined,continueSearch:!!this.temporal,
      unresolved:['actor or indicator','cause of refusal']};
  }
}
