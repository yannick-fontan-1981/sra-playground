// Infer a navigable lattice from an observed displacement and a pair of
// similarly embedded marks. Represent views as distinct locations even
// when the mobile has exactly the same pixel coordinates in both.
import { PassageLaws } from './passage-laws.mjs';
import { dirs } from './causal-relations.mjs';
const isCommand=d=>Number.isInteger(d)&&d>0&&d<dirs.length;
const dir=t=>Number(t.action.action_ref?.slice(6));
const unique=a=>a.length===1?a[0]:undefined;
const inner=(e,w,h)=>e.rectangular&&e.bbox[2]-e.bbox[0]+1===w&&e.bbox[3]-e.bbox[1]+1===h;
const anchor=(b,e)=>e.bbox[0]+b.rows[0].length*e.bbox[1];
function locate(b,{ink,w,h}){
  const e=unique(b.o.entities.filter(x=>x.palette_value===ink&&inner(x,w,h)));
  return e?anchor(b,e):undefined;
}
function contour(rows,x,y,w,h){
  if(x<1||y<1||x+w>=rows[0].length||y+h>=rows.length)return;
  const a=[];
  for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++)
    if(i<0||i===w||j<0||j===h)a.push(rows[y+j][x+i]);
  return a;
}
function markers(board){
  const out=[];
  for(const e of board.o.entities){
    if(!e.rectangular)continue;
    const [x,y,r,t]=e.bbox,w=r-x+1,h=t-y+1;
    if(w!==h||w*3>Math.min(board.rows.length,board.rows[0].length))continue;
    const rim=contour(board.rows,x,y,w,h);
    if(!rim||!rim.every(c=>c===rim[0]))continue;
    out.push({ink:e.palette_value,w,h,at:anchor(board,e),ground:rim[0]});
  }
  return out;
}
function chart(board,model){
  const {marker,target,pitch,width}=model;
  const at=locate(board,marker);
  if(at===undefined||board.rows[0].length!==width)return;
  const ox=(marker.at%width)%pitch,oy=Math.floor(marker.at/width)%pitch;
  const cells=new Map(),empty=new Map();
  for(let y=oy;y<board.rows.length;y+=pitch)for(let x=ox;x<width;x+=pitch){
    const rim=contour(board.rows,x,y,marker.w,marker.h);
    if(!rim)continue;
    const p=y*width+x;
    if(rim.every(c=>c===rim[0])){
      if(rim[0]===marker.ground)cells.set(p,null);
      else empty.set(rim[0],1+(empty.get(rim[0])??0));
    }else cells.set(p,rim.join());
  }
  if(!cells.has(at))return;
  const visible=locate(board,target)===target.at;
  return {cells,at,visible,empty,key:JSON.stringify([visible,[...cells]])};
}
export function inferLattice(before,after,d){
  if(!isCommand(d)||before.o.available_action_refs.includes('ACTION6'))return;
  const width=before.rows[0].length;
  const [dx,dy]=dirs[d],fits=[];
  const entities=markers(before);
  for(const mark of entities){
    const at=locate(after,mark);
    if(at===undefined||at===mark.at||locate(before,mark)!==mark.at)continue;
    const x=(at%width)-(mark.at%width),y=Math.floor(at/width)-Math.floor(mark.at/width);
    const pitch=dx*x+dy*y;
    if(pitch<mark.w+2||dx*x+dy*y!==Math.abs(x)+Math.abs(y))continue;
    const rival=unique(entities.filter(e=>e.w===mark.w&&e.h===mark.h&&e.ink!==mark.ink&&
      e.ground===mark.ground&&(e.at%width-mark.at%width)%pitch===0&&
      (Math.floor(e.at/width)-Math.floor(mark.at/width))%pitch===0));
    if(!rival||locate(before,rival)!==rival.at)continue;
    const remaining=locate(after,rival);
    if(remaining!==undefined&&remaining!==rival.at)continue;
    const model={marker:mark,target:rival,pitch,width};
    const start=chart(before,model),end=chart(after,model);
    if(!start||!end||!start.visible||!start.cells.has(rival.at)||!start.cells.has(at))continue;
    if(Math.max(0,...start.empty.values())<4||[...start.cells.values()].filter(v=>v===null).length<3)continue;
    if(![...start.cells.values()].some(v=>v!==null))continue;
    fits.push({model,start,end});
  }
  return unique(fits);
}
const append=(record,k,value)=>{
  const list=record.get(k)??new Set();
  list.add(value);record.set(k,list);
};
const sole=(map,k)=>map.get(k)?.size===1?[...map.get(k)][0]:undefined;
const site=(z,p)=>z+'/'+p;
const label=(z,room,p)=>room.cells.get(p)?z+'/'+room.cells.get(p):undefined;
function predictions(run,entries,rooms,options){
  const specific=new Map(),byType=new Map();
  if(!entries.length)return {specific,byType};
  const observations=entries.slice(-12);
  const episodes=[],commands=[],effect=[],types=[],consequences=[];
  for(const [i,{from,to,position,d}]of observations.entries()){
    const e='observation/'+i;
    episodes.push([e,site(from,position)]);
    commands.push([e,'ACTION'+d]);
    effect.push([e,to]);
    const kind=label(from,rooms[from],position);
    if(kind){
      types.push([e,kind]);
      consequences.push([e,to]);
    }
    const inverse=label(to,rooms[to],position);
    if(inverse&&from!==to&&options.reverse){
      types.push(['converse/'+i,inverse]);
      consequences.push(['converse/'+i,from]);
    }
  }
  if(options.episodes){
    for(const [where,action,to]of run.rows('D02',{Épisode:episodes,Geste:commands,Résultat:effect}))
      append(specific,where+'/'+action,to);
  }
  if(options.similarity&&types.length){
    for(const [kind,to]of run.rows('C05',{Instance:types,Effet:consequences}))append(byType,kind,to);
  }
  return {specific,byType};
}
function routes(atlas,b,run,relax=false){
  const {rooms,current,model,options,records,stops}=atlas;
  const {pitch,width,target}=model;
  const {laws}=atlas;
  if(laws&&!relax)laws.update(run);
  const {specific,byType}=laws?{}:predictions(run,records,rooms,options);
  const {zone,position}=current;
  const queue=new Map([[site(zone,position),{zone,position,path:[]}]]);
  let probe;
  for(const node of queue.values()){
    const room=rooms[node.zone];
    if(node.path.length&&room.visible&&node.position===target.at)return {path:node.path,complete:true};
    if(node.path.length>=b.left)continue;
    for(const [d,[dx,dy]]of dirs.entries()){
      if(!isCommand(d)||!b.o.available_action_refs.includes('ACTION'+d))continue;
      const adjacent=node.position+pitch*(dx+dy*width);
      const edge=site(node.zone,node.position)+'/'+d;
      if(stops.has(edge))continue;
      let transition;
      if(laws)transition=laws.successor(node.zone,node.position,adjacent,d,relax);
      else if(room.cells.has(adjacent)){
        const mark=label(node.zone,room,adjacent);
        const previous=sole(specific,site(node.zone,adjacent)+'/ACTION'+d);
        const analog=mark&&sole(byType,mark);
        const z=previous??analog??node.zone;
        if(!rooms[z].cells.has(adjacent))continue;
        const rule=previous!==undefined?'witness':analog!==undefined?'role':mark?'unknown':'walk';
        transition={at:adjacent,zone:z,rule};
      }
      if(!transition)continue;
      const {at:p,zone:z,rule}=transition;
      const edgeAt=transition.departure??p;
      if(edgeAt!==node.position&&(edgeAt%width)-(node.position%width)!==pitch*dx)continue;
      const path=node.path.concat({d,...transition});
      const id=site(z,p);
      if(!queue.has(id))queue.set(id,{zone:z,position:p,path});
      if(rule==='unknown'&&!atlas.entered.has(site(node.zone,p))){
        const gap=Math.abs(p%width-target.at%width)+Math.abs(Math.floor(p/width)-Math.floor(target.at/width));
        const analogy=laws?.discoveries?.anticipate(node.zone,p);
        // Rank unverified discoveries by expected search cost. The
        // actual constraint on the path length above remains unaltered.
        const price=(path.length+gap/pitch)*(1-(analogy?.weight??0));
        if(!probe||price<probe.price)probe={path,complete:false,price,analogy};
      }
    }
  }
  if(!probe&&options.relax&&!relax&&laws){
    const revision=routes(atlas,b,run,true);
    if(revision)return {...revision,relax:true};
  }
  return probe;
}

export class ConnectedViews {
  constructor(world){
    this.world=world;
    this.options=world.options.charts;
    this.boundary();
  }
  boundary(){
    this.model=undefined;
    this.rooms=[];
    this.laws=this.options.incremental?new PassageLaws(this.rooms,this.options):undefined;
    this.records=[];
    this.stops=new Set();
    this.entered=new Set();
    this.current=undefined;
    this.proposed=undefined;
    this.invalid=false;
  }
  zone(view){
    const index=this.rooms.findIndex(t=>t.key===view.key);
    if(index!==-1)return index;
    this.rooms.push(view);
    return this.rooms.length-1;
  }
  propose(b,run){
    this.proposed=undefined;
    if(!this.current||this.invalid||this.current.ref!==b.o.observation_ref)return;
    const route=routes(this,b,run);
    if(!route?.path.length)return;
    const {path,complete}=route;
    const first=path[0];
    const {zone,position}=this.current;
    const command={action_ref:'ACTION'+first.d,data:{}};
    const condition=this.options.local?site(zone,position)+'/'+first.d:undefined;
    const inference={method:'connected-views',zone,position,first,condition,rooms:this.rooms.length,
      from:this.origin,pitch:this.model.pitch,goal:this.model.target.at,
      evidence:this.records.map(q=>q.ref),complete,route:path,
      ...(this.laws?{constraints:this.laws.constraints()}:{}),
      ...(route.analogy?{analogy:route.analogy}:{}),
      ...(route.relax?{revision:'alternative-approach'}:{}),
    };
    this.proposed=inference;
    return {condition,rule:complete?'chart-route':'chart-test',support:1+Number(complete)+Math.min(3,this.records.length),
      induction:{intent:{inference}},operations:[],cost:path.length,command,
      test:after=>{
        const seen=chart(after,this.model);
        if(!seen)return;
        if(seen.at!==first.at)return false;
        if(first.rule==='unknown')return;
        return this.rooms[first.zone].key===seen.key;
      }};
  }
  observe({before,after,credit,trial}){
    if(this.invalid)return;
    const d=dir(trial);
    const source=before.o.observation_ref,ref=after.o.observation_ref;
    const vote=this.proposed?.first.d===d?this.proposed:undefined;
    this.proposed=undefined;
    if(credit){
      if(vote?.complete&&vote.route.length===1){
        const k=this.world.knowledge;
        const id=k.expect({subject:this.model.target,relation:'arrival-advances',object:true,scope:this.world.scope,
          when:{zone:vote.first.zone},alternative:'incidental reward'});
        k.justify(id,true,{kind:'projected-arrival',ref,source});
        return {credit:true,id};
      }
      return;
    }
    if(!isCommand(d)){if(this.model)this.invalid=true;return}
    let next;
    if(!this.model){
      const fit=inferLattice(before,after,d);
      if(!fit)return;
      this.model=fit.model;
      this.origin=ref;
      this.current={zone:this.zone(fit.start),position:fit.start.at,ref:source};
      next=fit.end;
    }else next=chart(after,this.model);
    if(!next||this.current.ref!==source){this.invalid=true;return {lost:true}}
    const {position,zone:from}=this.current;
    const [dx,dy]=dirs[d];
    const {pitch,width}=this.model;
    const to=this.zone(next);
    if(this.rooms.length>12){this.invalid=true;return {lost:true}}
    this.current={position:next.at,zone:to,ref};
    const still=next.at===position;
    if(still&&(!this.laws||from===to)){
      const adjacent=position+pitch*(dx+dy*width);
      if(!label(from,this.rooms[from],position))this.laws?.evidence(from,adjacent,d,false);
      this.stops.add(site(from,position)+'/'+d);
      return {from,to,stationary:true};
    }
    let departure=next.at;
    const adjacent=position+pitch*(dx+dy*width);
    if(this.options.translations&&from!==to&&next.cells.get(next.at)){
      // An entry step and a transport can cancel exactly. Compare the
      // marked origin under both hypotheses, even at zero net motion.
      const sites=[position,adjacent].filter(p=>label(from,this.rooms[from],p));
      if(sites.length===1)departure=sites[0];
    }
    if((departure!==position&&departure!==adjacent)||!this.rooms[from].cells.has(departure)){
      this.invalid=true;
      return {lost:true};
    }
    const onSite=departure===position,offset=next.at-departure;
    const marked=!!label(from,this.rooms[from],departure);
    this.entered.add(site(from,departure));
    const typed=marked||from!==to;
    let claim;
    if(typed){
      const k=this.world.knowledge;
      claim=k.expect({scope:this.world.scope,subject:{from,site:departure},relation:'enters-context',
        object:vote?.first.zone??to,when:{direction:d},alternative:'unchanged scenery or another context'});
      k.justify(claim,to===(vote?.first.zone??to),{kind:'change-of-view',ref,source});
      if(this.options.translations&&from!==to){
        const prior=vote&&vote.first.rule!=='unknown';
        const predicted=prior?vote.first.offset??0:offset;
        const spatial=k.expect({scope:this.world.scope,subject:{from,site:departure},relation:'change-of-coordinates',
          object:predicted,when:{direction:d,to},alternative:'destination changes the landing point'});
        const kind=prior?'tested-displacement':'observed-displacement';
        k.justify(spatial,predicted===offset,{kind,ref,source});
      }
      this.records.push({from,to,position:departure,d,ref,claim});
      this.laws?.record(from,departure,d,to,onSite,ref,next.at);
    }
    return {from,to,position:next.at,marked,...(onSite?{reverse:true}:{}),...(offset?{departure,offset}:{}),...(typed?{claim}:{}),
      ...(vote?{predicted:vote.first.zone,correct:vote.first.zone===to&&vote.first.at===next.at}:{})};
  }
}
