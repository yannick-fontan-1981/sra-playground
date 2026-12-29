// A region separates two places if deleting its contacts disconnects
// them. The outside is represented by all visible boundaries. Components
// inside a cavity can have several colours, sizes and shapes.
import {by,key,inside,midpoint,encloses} from './scene.mjs';
import {assign,evidence,learnScope} from './interventions.mjs';
import {translateContours,impliedFrame} from './enclosure-inference.mjs';
import {reconsiderRoute,confirmScope,observeDuration} from './crossing-plan.mjs';
import {labels,readChoice} from './symbols.mjs';
import {matchCases} from './cases.mjs';
import {accumulate} from './portability.mjs';
import {contingent} from './transfer-scope.mjs';
export function cavities(s,t){
  if(t.rectangular||t.neighbors.size<1)return [];
  const seen=new Set([t.i]),result=[];
  for(const i of t.neighbors){
    if(i<0||seen.has(i))continue;
    const island=new Set([i]);
    let boundary=false;
    for(const id of island){
      const part=s.all[id];
      if(!part||!inside(part.bbox,t.bbox)){boundary=true;break}
      for(const j of part.neighbors){
        if(j===t.i)continue;
        if(seen.has(j)){boundary=true;break}
        if(j>=0)island.add(j);
      }
      if(boundary)break;
    }
    for(const id of island)seen.add(id);
    if(!boundary)result.push([...island].map(j=>s.all[j]));
  }
  return result;
}
export function inventory(s,frame){
  const members=s.all.filter(t=>t!==frame&&encloses(frame.bbox,t));
  const parent=new Map(),byPart=new Map();
  for(const t of members){
    const groups=cavities(s,t);
    byPart.set(t,groups);
    for(const child of groups.flat()){
      const earlier=parent.get(child);
      if(!earlier||inside(t.bbox,earlier.bbox))parent.set(child,t);
    }
  }
  return {members,parent,byPart,roots:members.filter(t=>!parent.has(t))};
}

const outside=(a,b)=>a[0]>b[2]||a[1]>b[3]||a[2]<b[0]||a[3]<b[1];
function sample(subject,parts,implicit=false){
  const colors=parts.map(items=>[...new Set(items.map(t=>t.color))]);
  const values=colors.map(t=>t.length===1?t[0]:null);
  // A proposed key is chosen by comparing *all* the measurements
  // below on both sides. Material itself would be a circular label.
  const fields={interiors:values};
  if(!implicit){
    fields.filled=[subject.rectangular];
    fields.aspect=[Math.sign(subject.a-subject.b)];
    fields.adjacency=[subject.neighbors.size];
    fields.width=[subject.a];
    fields.height=[subject.b];
    fields.area=[subject.area];
  }
  return {subject,parts,implicit,fields,label:subject.color};
}
function inferMissing(reference,examples,axis,symbols){
  const children=examples.flatMap(t=>t.parts.flat());
  if(!children.length||!symbols.groups.has(reference.color))return;
  const compatible=by(children,t=>t.shape);
  const rest=[],eligible=[];
  for(const entry of examples){
    if(!entry.parts.length&&compatible.has(entry.subject.shape))eligible.push(entry);
    else rest.push(entry);
  }
  if(eligible.length<2)return;
  const others=rest.filter(t=>t.parts.length);
  if(others.length<2)return;
  const side=1-axis;
  const axisWidth=t=>side?t.b:t.a;
  const peers=others.map(t=>t.subject);
  if(!peers.every(t=>axisWidth(t)===axisWidth(peers[0])&&t.p[side]===peers[0].p[side]))return;
  // Restore a hidden outline only if the surviving marks agree
  // with the spacing, cross-section and margins of visible siblings.
  const kids=e=>e.parts.flat().sort((a,b)=>a.p[axis]-b.p[axis]);
  const margins=new Set(),gaps=new Set();
  for(const t of others){
    const a=kids(t);
    if(!a.every(v=>v.p[side]===peers[0].p[side]))return;
    margins.add(a[0].bbox[axis]-t.subject.bbox[axis]);
    margins.add(t.subject.bbox[axis+2]-a.at(-1).bbox[axis+2]);
    for(let i=1;i<a.length;i++)gaps.add(a[i].p[axis]-a[i-1].p[axis]);
  }
  if(margins.size!==1||gaps.size!==1)return;
  const margin=[...margins][0],gap=[...gaps][0];
  const members=eligible.map(t=>t.subject).sort((a,b)=>a.p[axis]-b.p[axis]);
  if(!members.every((t,i)=>t.p[side]===peers[0].p[side]&&(!i||t.p[axis]-members[i-1].p[axis]===gap)))return;
  const bbox=peers[0].bbox.slice();
  bbox[axis]=members[0].bbox[axis]-margin;
  bbox[axis+2]=members.at(-1).bbox[axis+2]+margin;
  if(!inside(bbox,reference.bbox)||rest.some(t=>!outside(t.subject.bbox,bbox)))return;
  const subject={bbox,p:midpoint(bbox),color:reference.color};
  return [...rest,sample(subject,members.map(t=>[t]),true)];
}
function derivedSources(a,b,rows,words,options){
  const queries=b.roots.map(t=>sample(t,b.byPart.get(t)));
  const found=[];
  const tree=translateContours(a,rows,b,queries);
  if(tree)found.push({a,b,words,exemplars:rows,queries,model:tree});
  if(options.noClosure)return found;
  for(const axis of [0,1]){
    const inferred=impliedFrame(a.frame,rows,axis,words);
    if(!inferred)continue;
    // All alternatives have the same visible members. Never send a click
    // to the interior of a hypothesized box, or depend on its exact size.
    const {peers,choices,question,floating}=inferred;
    const exemplars=peers.concat(sample(choices[0],floating.map(x=>[x]),true));
    const model=matchCases(exemplars,queries,{...options,noAmount:options.noCardinality,
      quantities:['width','height','area','adjacency']});
    if(!model||model.conflicts||model.claim.left.field!=='interiors')continue;
    found.push({a,b,words,exemplars,queries,axis,model:{...model,
      hidden:{alternatives:choices.map(t=>t.bbox),question}}});
  }
  return found;
}

export function sources(s,options={}){
  const result=[],inferred=[];
  for(const words of labels(s)){
    if(words.emphasis==null)continue;
    const frames=s.all.filter(f=>!f.rectangular&&words.locations.every(box=>outside(f.bbox,box))&&
      f.area>=words.items[0].area);
    const populations=frames.map(frame=>({frame,...inventory(s,frame)})).filter(x=>x.roots.length>=2);
    for(const a of populations){
      const {frame,roots,byPart}=a;
      if(roots.length>words.labels.length*2||!roots.every(t=>words.groups.has(t.color)))continue;
      const rows=roots.map(t=>sample(t,byPart.get(t)));
      if(options.enclosureLaws)for(const b of populations){
        if(outside(frame.bbox,b.frame.bbox))inferred.push(...derivedSources(a,b,rows,words,options));
      }
      for(let axis=0;axis<2;axis++){
        if(!roots.every(t=>t.p[1-axis]===roots[0].p[1-axis]))continue;
        const examples=[rows];
        const extra=!options.noClosure&&inferMissing(frame,rows,axis,words);
        if(extra)examples.push(extra);
        for(const b of populations){
          if(!outside(frame.bbox,b.frame.bbox))continue;
          const queries=b.roots.map(t=>sample(t,b.byPart.get(t)));
          for(const exemplars of examples){
            const model=matchCases(exemplars,queries,{...options,noAmount:options.noCardinality,
              quantities:['width','height','area','adjacency']});
            if(!model||model.conflicts)continue;
            result.push({a,b,words,axis,exemplars,queries,model});
          }
        }
      }
    }
  }
  return result.length?result:inferred;
}

function footprint(t){
  // Keep a point in the material even if the bounding-box centre is empty.
  if(t.point)return t.point;
  let point,dist=Infinity;
  for(const [u,v] of t.mask){
    const p=[t.x+u,t.y+v],d=Math.abs(p[0]-t.p[0])+Math.abs(p[1]-t.p[1]);
    if(d<dist){point=p;dist=d}
  }
  return point;
}
export function compile(link,options={}){
  const {a,b,words,model,queries,exemplars}=link;
  const {claim}=model;
  const atoms=[b.frame,...b.members],index=new Map(atoms.map((t,i)=>[t.i,i]));
  const needs=atoms.map(()=>null),roles=atoms.map(()=>'open');
  const demand=(t,k,role)=>{
    const i=index.get(t.i);
    if(i==null)return;
    if(words.groups.has(k)){needs[i]=k;roles[i]=role}
    else{needs[i]=t.color;roles[i]='preserve'}
  };
  demand(b.frame,a.frame.color,'context');
  for(const [i,t] of queries.entries()){
    const source=exemplars[claim.indices[i]];
    demand(t.subject,source.label,'example');
    const hue=new Set(source.fields.interiors);
    if(options.noInterior||hue.size!==1)continue;
    const [value]=hue;
    for(const v of t.parts.flat())demand(v,value,'inside');
  }
  const neighbors=atoms.map(t=>[...t.neighbors].flatMap(i=>index.has(i)?[index.get(i)]:[]));
  const points=atoms.map(footprint);
  return {atoms,points,roles,needs,neighbors,alphabet:words.labels,controls:words.locations,
    reference:a.frame.bbox,domain:b.frame.bbox,model,
    examples:exemplars.map(t=>({box:t.subject.bbox,label:t.label,implicit:t.implicit,fields:t.fields})),
    queries:queries.map(t=>({box:t.subject.bbox,fields:t.fields}))};
}
export function read(s,spec){
  const signs=readChoice(s,spec.controls);
  if(!signs||signs.emphasis==null||signs.labels.join()!==spec.alphabet.join())return;
  const values=[];
  for(const t of spec.atoms){
    const [u,v]=t.mask[0];
    const value=s.rows[t.y+v]?.[t.x+u];
    if(value==null||t.mask.some(([x,y])=>s.rows[t.y+y]?.[t.x+x]!==value))return;
    values.push(value);
  }
  return {values,active:signs.emphasis};
}
export function propose(s,menu,options,e,plans){
  if(!options.correspond||!menu.includes(6))return;
  const bank=e.assignment;
  let record=bank?.record;
  const current=bank?.spec;
  let state=current&&read(s,current);
  let spec=current;
  if(!state){
    const candidates=sources(s,options);
    if(candidates.length!==1)return;
    spec=compile(candidates[0],options);
    record=evidence();
    if(options.transferTests)record.prior=e.transmitted?.assignment;
    state=read(s,spec);
  }
  if(!state)return;
  const original=options.transferTests&&!options.noSpread?
    contingent(spec,state,record,options,record.prior):assign(spec,state,record,options);
  const response=options.enclosureLaws?
    reconsiderRoute(spec,state,record.extras??={},original,options):original;
  if(!response)return;
  if(e.enclosures){
    const t=e.enclosures;t.proposed++;
    if(spec.model.claim.left?.op==='nesting')t.nested++;
    if(spec.model.hidden){t.inferred++;t.alternatives+=spec.model.hidden.alternatives.length}
    if(response.forecast){
      t.revised++;t.reduced+=Number(response.path.length<response.forecast.previous);
      t.changed+=Number(JSON.stringify(response.path[0])!==JSON.stringify(original?.path[0]));
    }
  }
  const {path,next,op,...study}=response,choice=path[0];
  const from=choice.select!=null?midpoint(spec.controls[spec.alphabet.indexOf(choice.select)]):spec.points[choice.variable];
  const t=s.label(from);
  const {atoms,...claim}=spec;
  const proof={...claim,state,path,next,...study,before:record.samples.map(x=>x.ref)};
  const command={d:6,p:from},tried=e.tried.get('6@'+key(from))??0;
  const utility=Math.log2(1+spec.model.claim.coverage)+.25*Math.log2(1+spec.needs.length)-2*tried;
  plans.push({command,terms:t?.bounded?[t]:[],utility,relation:'assignment',
    assignment:{record,spec,proof,op}});
}
export function bind(plan,ask){
  if(!plan.assignment)return;
  const {spec,proof}=plan.assignment;
  const t=plan.terms[0];
  ask('currentSetting',t,proof.next.active,'the input chooses a different property',n=>read(n,spec)?.active);
  ask('jointAssignment',t,proof.next.values,'a different set receives the new value',n=>read(n,spec)?.values);
  if(proof.done)ask('allObligations',t,true,'another constraint remains',()=>false);
}
export function observe(e,p,n,credit,ref){
  const task=p.plan.assignment;
  if(!task)return;
  const {spec,record,op,proof}=task;
  const counts=e.enclosures;
  if(counts)counts.checks++;
  if(credit){if(counts)counts.credit++;return {credit}}
  const now=read(n,spec);
  if(!now){if(counts)counts.unread++;e.assignment=undefined;return {broken:true}}
  e.assignment={spec,record};
  const audit={before:proof.state,now};
  if(record.extras){
    const step=proof.path[0],previous=proof.state;
    audit.scope=confirmScope(record.extras,spec,previous,step,now,ref);
    audit.duration=observeDuration(record.extras,previous,step,now,ref);
    if(counts){
      counts.scopes+=Number(!!audit.scope);
      counts.expired+=Number(!!audit.duration?.expired);
      counts.survived+=Number(!!audit.duration?.survived);
      const predicted=proof.next;
      counts[JSON.stringify(predicted.values)===JSON.stringify(now.values)&&
        predicted.active===now.active?'verified':'refuted']++;
    }
  }
  if(op)audit.consequence=learnScope(record,op,proof.path[0].variable,proof.state.values,now.values,ref);
  if(proof.transfer&&e.transmitted&&audit.consequence){
    const {kept}=audit.consequence;
    const prior=record.prior;
    e.transmitted.assignment=accumulate(prior,kept);
    audit.transfer={prior,local:kept,retained:e.transmitted.assignment};
  }
  return audit;
}
