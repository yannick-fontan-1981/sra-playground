// Inspect the already inferred role domains. A nested reference may
// either return or end the enclosing sequence. A tail reference leaves
// no outstanding work in either case. This is sufficient, not necessary.
import {completion} from './alternatives.mjs';
export function relations(data,menu,cost){
  const x=data.available.get('exchange');
  if(!x)return;
  const {supply,groups}=x.e.problem;
  if(!supply.length||supply.length!==x.types.length||!cost.assess(0,supply.length*2+groups.length))return;
  const types=new Set(supply.flatMap((t,i)=>t.reference!=null?[x.types[i]]:[]));
  if(supply.some((t,i)=>(t.reference!=null)!==types.has(x.types[i])))return;
  const lists=groups.map(g=>g.body.map(t=>t.hole));
  const flat=lists.flat();
  if(flat.length!==supply.length||new Set(flat).size!==flat.length||
    flat.some(i=>!Number.isInteger(i)||i<0||i>=supply.length)||lists.some(g=>!g.length))return;
  const first=x.e.sample[0];
  const line=x.e.sample.filter(t=>t.p[1-x.axis]===first.p[1-x.axis]);
  x.anchors=line.length<2?[]:[line[0],line.at(-1)];
  x.confirmation=completion(menu);
  x.syntax={references:[...types].sort((a,b)=>a-b),groups:lists,asked:false,witness:0,
    ends:x.anchors.length===2?x.anchors.map(t=>t.p):null};
}

export function expect(x,scene,command,cost,base){
  if(!x.syntax||x.syntax.asked||x.held||x.bindings.length===x.types.length||
    command.d!==x.confirmation?.d||!x.syntax.ends)return base(x,scene,command,cost);
  return {test:true,view:{change:'distinguish-end',alternatives:[1,-1,0],
    ends:x.syntax.ends,risks:['silent','unexpected-change','premature-completion']}};
}

function inside(p,[l,t,r,b]){return p[0]>=l&&p[0]<=r&&p[1]>=t&&p[1]<=b}
export function revise(x,before,after,r,cost,base){
  if(r.view.change!=='distinguish-end')return base(x,before,after,r,cost);
  x.syntax.asked=true;
  const shape=before.rows;
  if(shape.length!==after.rows.length||shape.some((t,i)=>t.length!==after.rows[i].length))
    return {status:'unmeasured',stop:'changed-reference'};
  const n=shape.length*shape[0].length;
  if(!cost.assess(1,n))return {status:'unmeasured',stop:'inspection-capacity'};
  const changes=[];
  for(const [y,row] of shape.entries())for(const [i,v] of row.entries())
    if(v!==after.rows[y][i])changes.push([i,y]);
  const occupied=[...x.e.members,...x.e.holes];
  if(!cost.assess(0,changes.length*(occupied.length+2)))return {status:'unmeasured',stop:'contrast-capacity'};
  if(changes.some(p=>occupied.some(t=>inside(p,t.bbox))))
    return {status:'contradicted',stop:'physical-change'};
  const ends=x.anchors.flatMap(({bbox},j)=>changes.some(p=>inside(p,bbox))?[j]:[]);
  if(ends.length!==1)return {status:ends.length?'unmeasured':'contradicted',
    revision:ends.length?'indistinct-end':'no-end-measured',changes:changes.length};
  x.syntax.witness=ends[0]===0?1:-1;
  return {status:'confirmed',revision:'visible-end',sign:x.syntax.witness,reading:[x.syntax.witness],
    changes:changes.length,meaning:'provisional'};
}
