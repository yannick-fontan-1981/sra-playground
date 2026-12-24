// Find the reachable first experiments, then share the backwards search
// across all of them. The set of alternate effects comes from other
// observations. No world identity, click coordinates or target response
// is included in an example.
const id=s=>s.at+'/'+s.boxes.join('|');
export function theories(examples){
  const states=new Map();
  for(const {kind,reach,spread}of examples){
    if(kind!=='displacement'||!Number.isSafeInteger(reach)||reach<=0||typeof spread!=='boolean')
      throw Error('Malformed contact observation');
    states.set(reach+'/'+spread,{reach,spread,vacate:false,follow:false});
  }
  return [...states.values()];
}

// A finite obstruction is only reported after the whole reachable part
// has been expanded. On resource exhaustion all comparisons are dropped.
function distances(roots,targets,successors,cap){
  const graph=new Map(),terminals=[];
  function insert(pose){
    const key=id(pose);
    if(!graph.has(key)){
      const node={pose,pre:[],left:Infinity};
      graph.set(key,node);
      if(pose.boxes.every(p=>targets.has(p))){node.left=0;terminals.push(node)}
    }
    return graph.get(key);
  }
  for(const r of roots)insert(r);
  for(const node of graph.values()){
    if(graph.size>cap)return;
    if(!node.left)continue;
    for(let d=0;d<4;d++){
      const after=successors(node.pose,d);
      if(after)insert(after).pre.push(node);
    }
  }
  for(const dest of terminals)for(const p of dest.pre)if(!Number.isFinite(p.left)){
    p.left=1+dest.left;
    terminals.push(p);
  }
  return {states:graph.size,to:s=>graph.get(id(s)).left};
}

function approaches(start,budget,unit){
  const choices=[],queue=new Map([[start.at,{pose:start,path:[]}]]);
  for(const {pose,path}of queue.values()){
    if(path.length>=budget)continue;
    for(let d=0;d<4;d++){
      const after=unit(pose,d);
      if(!after)continue;
      if(after.boxes!==pose.boxes){
        const steps=path.concat({d,after,interaction:'push'});
        choices.push({pose,d,path:steps,estimates:[],outcomes:new Set()});
      }else if(!queue.has(after.at)){
        queue.set(after.at,{pose:after,path:path.concat({d,after})});
      }
    }
  }
  return choices;
}
export function contactChoice(field,start,budget,original,models,predict,cap=26000){
  if(!original.length||models.length<2||!start.boxes.length||
      field.targets.size!==start.boxes.length)return;
  const basis=models.find(t=>!t.spread&&t.reach===1);
  if(!basis)return;
  const first=original.findIndex(t=>t.interaction==='push');
  if(first<0)return;
  const prior=first?original[first-1].after:start;
  const choices=approaches(start,budget,(s,d)=>predict(s,d,basis));
  const old=choices.find(t=>t.pose.at===prior.at&&t.d===original[first].d);
  if(!old||choices.length<2)return;
  const volumes=[];
  for(const m of models){
    const transition=(s,d)=>predict(s,d,m);
    const outcomes=choices.map(x=>transition(x.pose,x.d));
    if(outcomes.some(s=>!s))return;
    const map=distances(outcomes,field.targets,transition,cap);
    if(!map)return;
    volumes.push(map.states);
    for(const [i,x]of choices.entries()){
      const n=map.to(outcomes[i])+x.path.length;
      x.estimates.push(n<=budget?n:null);
      x.outcomes.add(id(outcomes[i]));
    }
  }
  const describe=x=>{
    const times=x.estimates.filter(n=>n!==null);
    return {at:x.pose.at,d:x.d,approach:x.path.length,estimates:x.estimates,
      feasible:times.length,distinguished:x.outcomes.size,worst:Math.max(0,...times)};
  };
  const options=choices.filter(x=>x===old||x.estimates[models.indexOf(basis)]!==null);
  options.sort((a,b)=>{
    const u=describe(a),v=describe(b);
    return v.feasible-u.feasible||v.distinguished-u.distinguished||
      +(b===old)-+(a===old)||u.worst-v.worst||u.approach-v.approach;
  });
  const best=options[0];
  const record={models,volumes,trials:choices.length,selected:describe(best),prior:describe(old),
    changed:best!==old};
  return {path:best===old?original:best.path,record};
}
