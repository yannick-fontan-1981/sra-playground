// Consequences in a common reference frame. The evidence for directing a
// question at a location is distinct from evidence of a useful answer.
import {sites,evaluate} from './site-roles.mjs';
import {travel,chart,possibilities,destinations,arrival,revise} from './transport.mjs';
import {contains} from './scene.mjs';

export function still(x,scene,next){
  const t=x.t;
  for(let y=t.y;y<=t.s;y++)for(let u=t.x;u<=t.r;u++)
    if(scene.rows[y][u]!==next.rows[y][u])return false;
  return true;
}
function join(scene,prior){
  const grouped=sites(scene);
  const associations=new Map();
  for(const area of grouped){
    for(const cell of area.cells){
      cell.belief=evaluate(prior,cell);
      associations.set(cell.t.i,{area,cell});
      for(const inside of cell.t.encloses)if(!associations.has(inside.i))
        associations.set(inside.i,{area,cell});
    }
  }
  return {grouped,associations};
}
export class Spatial{
  constructor(prior){
    this.prior=prior;this.memory=travel();
    this.good=0;this.bad=0;
    this.boundary();
  }
  boundary(){this.tests=new Map();this.page=chart()}
  restore(){}
  offer(e,scene,menu,left,plans,options){
    if(!menu.includes(6))return;
    const {grouped,associations}=join(scene,this.prior);
    if(!grouped.length)return;
    if(!options.noWalk&&!options.noPlan){
      for(const area of grouped)for(const h of possibilities(this.memory,area)){
        for(const p of destinations(this.memory,this.page,h,left)){
          p.field.scene=scene;
          plans.push(p);
        }
      }
    }
    const trust=(1+this.good)/(1+this.good+this.bad);
    for(const plan of plans){
      if(!plan.command.p||plan.field)continue;
      const found=associations.get(plan.terms[0].i);
      if(!found||!contains(found.cell.t.bbox,plan.command.p))continue;
      const {area,cell}=found,b=cell.belief;
      if(this.prior){
        const feedback=this.tests.get(cell.mask);
        // Use a prior on attention, discount it after seeing contrary
        // effects and let repeated local trials take precedence.
        const weight=trust/(1+(feedback?.miss??0));
        const interest=(b.point-.5)+.5*(b.shift-.5);
        plan.utility+=weight*interest;
        plan.field={area,cell,scene,receipt:{site:cell.p,belief:b,weight}};
      }
    }
  }
  bind(plan,graph,ask){
    const {cell,receipt}=plan.field;
    const trial=graph.node('address','intervention',{site:cell.p});
    const image=graph.node('support','display',{bounds:cell.t.bbox});
    const link=graph.echo(graph.link(trial,'responseTo',image));
    if(plan.field.offer){
      const {x}=plan.field.offer;
      graph.echo(graph.link('o'+x.t.i,'translation','o'+cell.t.i),[{commonOffsets:receipt.shape}]);
      ask('arrival',x.t,cell.source,'another receiver or a different destination',n=>arrival(plan.field,n));
    }
    if(receipt.belief&&Math.abs(receipt.belief.shift-.5)>=.1){
      ask('site-change',cell.t,receipt.belief.shift>.5,link.alternative,
        n=>!still(cell,plan.field.scene,n));
    }
  }
  learn(p,n,credit,ref){
    const field=p.plan.field;
    if(!field)return;
    const spatial=field.offer&&revise(this.memory,this.page,field,n,credit);
    if(credit)return spatial;
    const {cell,receipt}=field;
    const changed=!still(cell,p.s,n);
    const trials=this.tests.get(cell.mask)??{hit:0,miss:0};
    trials[changed?'hit':'miss']++;this.tests.set(cell.mask,trials);
    if(receipt.belief&&Math.abs(receipt.belief.shift-.5)>=.1)
      this[changed===(receipt.belief.shift>.5)?'good':'bad']++;
    return {changed,...spatial};
  }
}
