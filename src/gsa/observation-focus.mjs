import {at,unit} from './factors/scene.mjs';
import {stencil,verified,benefit,fields} from './observation-space.mjs';

// Resolve the interior of the already observed patches. Coordinates are in
// the transport/probe basis. A sample is an equality, not a palette value.
const offsets=stencil.slice(0,8);
export function detail({rows,h,side}){
  const front=unit[+h.command.at(-1)],across=unit[+side.at(-1)];
  const radius=(h.d-1)/2;
  return stencil.map(([i,j])=>{
    const centre=at(at(h.dest,front,i*h.d),across,j*h.d);
    const pixel=([x,y])=>rows[y]?.[x];
    const value=pixel(centre);
    return offsets.map(([a,b])=>{
      const point=at(at(centre,front,a*radius),across,b*radius);
      const other=pixel(point);
      return value===undefined||other===undefined?null:value===other;
    });
  });
}
export function validDetail(data){
  return Array.isArray(data)&&data.length===stencil.length&&data.every(row=>Array.isArray(row)&&
    row.length===offsets.length&&row.every(v=>v===null||typeof v==='boolean'));
}
export function accepts(rule,view,detail){
  return !!rule&&detail[rule.cell][rule.sample]===rule.value&&
    (!rule.guard||view[rule.guard.cell]?.[rule.guard.field]===rule.guard.value);
}
export function describe(rule){
  if(!rule)return;
  const {cell,sample,value,guard}=rule;
  return {offset:stencil[cell],point:offsets[sample],equalToCentre:value,
    ...(guard?{guard:{offset:stencil[guard.cell],field:fields[guard.field],value:guard.value}}:{})};
}
export function refine(events,unresolved,readings){
  if(!unresolved.length||readings.length!==events.length)throw Error('no matching ambiguity');
  const data=events.map((e,i)=>{
    const row=readings[i];
    if(e.source!==row.source||!validDetail(row.detail))throw Error('mismatched observation');
    return {...e,detail:row.detail};
  });
  const rows=new Map(data.map(r=>[r.source,r]));
  const candidates=[];
  let inspected=0;
  // Start with the conflicting pair. Test each separating point against
  // every other observed success, including cases outside the disputed pair.
  for(const {sources} of unresolved){
    const pair=sources.map(s=>rows.get(s));
    const wanted=pair.find(benefit),other=pair.find(r=>verified(r.usual));
    if(!wanted||!other)continue;
    for(let cell=0;cell<stencil.length;cell++)for(let sample=0;sample<offsets.length;sample++){
      inspected++;
      const value=wanted.detail[cell][sample],opposed=other.detail[cell][sample];
      if(value===null||opposed===null||value===opposed)continue;
      const point={cell,sample,value};
      const test=rule=>{
        const hits=data.filter(e=>accepts(rule,e.view,e.detail));
        const costs=hits.filter(e=>verified(e.usual)&&!verified(e.alternative));
        if(costs.length)return;
        candidates.push({rule,sources,gains:hits.filter(benefit).map(e=>e.source),
          redundant:hits.filter(e=>verified(e.usual)).map(e=>e.source)});
      };
      test(point);
      for(const [i,row] of wanted.view.entries())if(row)for(const [j,v] of row.entries()){
        if(v!==null)test({...point,guard:{cell:i,field:j,value:v}});
      }
    }
  }
  candidates.sort((a,b)=>b.gains.length-a.gains.length||a.redundant.length-b.redundant.length||
    Number(!!a.rule.guard)-Number(!!b.rule.guard));
  const winner=candidates[0];
  return {inspected,admissible:candidates.length,winner,observation:describe(winner?.rule),
    ties:candidates.filter(c=>c.gains.length===winner.gains.length&&c.redundant.length===winner.redundant.length&&
      !!c.rule.guard===!!winner.rule.guard).map(c=>c.rule)};
}
