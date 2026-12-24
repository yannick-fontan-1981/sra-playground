// Transfer goal roles across changes in the number of participants.
// A successful prediction, not a repeated colour, licenses a template.
import { readActorField } from '../sic/observed-actor-composition.ts';

export class Roster {
  constructor(k) {
    this.k=k;
    this.accepted=new Map();
  }
  boundary(){this.candidate=undefined;this.using=undefined;}
  propose(f,source) {
    const {scene,shape}=f;
    if(scene.goals.length!==scene.actors.length||!scene.goals.length)return;
    const tiles=scene.goals.map(p=>scene.tiles.get(p));
    if(tiles.some(t=>!t||t.uniform||t.gate||t.mirror||t.object))return;
    const patterns=new Set(tiles.map(t=>t.pixels.join('.')));
    if(patterns.size!==1)return;
    this.candidate={pattern:[...patterns][0],shape,source};
  }
  credit(prediction,ref) {
    if(!this.candidate||prediction?.intent?.win!==true)return;
    const {pattern,shape,source}=this.candidate;
    const id=this.k.expect({subject:pattern,relation:'joint-destination',object:'selectable participants',
      scope:'universe',when:{pitch:shape.pitch,mask:shape.mask},alternative:'decoration near the goal'});
    this.k.justify(id,true,{kind:'arrival-credit',source,ref,count:shape.inks.length});
    this.accepted.set(pattern,{shape,id});
  }
  recover(o,rows){
    const results=[];
    for(const [pattern,{shape,id}] of this.accepted){
      if(this.k.status(id).state!=='supported')continue;
      const {pitch:p,phase:[dx,dy]}=shape;
      const goals=[];
      for(let y=dy;y+p<=rows.length;y+=p)for(let x=dx;x+p<=rows[0].length;x+=p){
        const pixels=rows.slice(y,y+p).flatMap(r=>r.slice(x,x+p));
        if(pixels.join('.')===pattern)goals.push([(x-dx)/p,(y-dy)/p].join());
      }
      if(!goals.length||goals.length>=shape.inks.length)continue;
      const n=shape.inks.length;
      for(let bits=1;bits<1<<n;bits++){
        const inks=shape.inks.filter((_,i)=>bits&(1<<i));
        if(inks.length!==goals.length)continue;
        const field=readActorField(o,rows,{shape:{...shape,inks},goals,plates:[]});
        if(field&&field.scene.actors.every(a=>!goals.includes(a.cell)))results.push({field,id});
      }
    }
    if(results.length!==1)return;
    this.using=results[0].id;
    return results[0].field;
  }
}
