// A lateral singleton is a defined loop. An absent port is not. A
// reaction belongs to its initiating instruction and inherits its
// direction even after a deflection. Only a *new* instruction resets
// the visited set.
const reverse=[0,2,1,4,3];
const roles=['surface','fatal','repeat','repel'];
export function hypotheses(inks,prior=[]){
  const result=[];
  function add(i,fields){
    if(i===inks.length){
      const variety=new Set(fields.values()).size;
      result.push({fields,weight:2**(variety-fields.size)});
      return;
    }
    const ink=inks[i];
    for(const role of roles){
      fields.set(ink,role);
      if(prior.length&&!prior.some(x=>[...fields].every(([c,r])=>!x.has(c)||x.get(c)===r)))continue;
      add(i+1,new Map(fields));
    }
  }
  add(0,new Map());
  return result;
}

export function displacement(m,fields,p,d){
  const role=q=>fields.get(m.nodes[q].ink);
  const q=m.nodes[p].ports[d];
  if(q==null||role(q)==='repel')return {end:p,path:[p],stop:q==null?'absent':'blocked'};
  let position=q;
  const path=[q],seen=new Set();
  let stop='quiet';
  for(;;){
    if(role(position)==='fatal')return {end:null,path,stop:'fatal'};
    if(seen.has(position)){stop='revisit';break}
    seen.add(position);
    const ports=m.nodes[position].ports;
    const again=role(position)==='repeat';
    const around=again?undefined:[3,4,1,2].find(i=>ports[i]!=null&&role(ports[i])==='repel');
    if(!again&&!around)break;
    const to=ports[again?d:reverse[around]];
    if(to==null||role(to)==='repel'||!again&&seen.has(to)){
      stop='guard';break;
    }
    position=to;
    path.push(position);
  }
  return {end:position,path,stop};
}
export function simulate(m,fields,p){
  const paths=[],reasons=[];
  for(const {direction} of m.icons){
    const step=displacement(m,fields,p,direction);
    paths.push(step.path);reasons.push(step.stop);
    p=step.end;
    if(p==null)break;
  }
  return {paths,reasons,final:p,success:p!=null&&m.nodes[p].ink===m.target};
}

export function predecessors(m,fields){
  const cache=new Map();
  let good=new Set(m.nodes.filter(t=>t.ink===m.target).map(t=>t.id));
  const sizes=[good.size];
  for(const {direction:d} of m.icons.slice().reverse()){
    let table=cache.get(d);
    if(!table){
      table=m.nodes.map(t=>displacement(m,fields,t.id,d).end);
      cache.set(d,table);
    }
    good=new Set(m.nodes.filter(t=>good.has(table[t.id])).map(t=>t.id));
    sizes.push(good.size);
    if(!good.size)break;
  }
  return {good,sizes};
}
export function candidates(m){
  const offers=m.nodes.filter(t=>t.ink===m.ground&&!m.rejected.has(t.id))
    .map(t=>({start:t.id,support:0,unsafe:0,votes:new Map()}));
  const mass=m.models.reduce((n,t)=>n+t.weight,0);
  for(const model of m.models){
    const {fields,weight}=model;
    const {good,sizes}=predecessors(m,fields);
    for(const p of offers){
      const trial=simulate(m,fields,p.start);
      if(good.has(p.start))p.support+=weight;
      if(trial.final==null)p.unsafe+=weight;
      const k=JSON.stringify(trial.paths);
      const vote=p.votes.get(k)??{weight:0,trial,sizes,fields};
      vote.weight+=weight;
      p.votes.set(k,vote);
    }
  }
  for(const p of offers){
    const votes=[...p.votes.values()].sort((a,b)=>Number(b.trial.success)-Number(a.trial.success)||b.weight-a.weight);
    p.vote=votes[0];
    const disagreement=1-votes.reduce((sum,v)=>sum+(v.weight/mass)**2,0);
    p.score=(p.support-0.4*p.unsafe)/mass+0.06*disagreement;
    p.coverage=p.support/mass;
  }
  return offers.sort((a,b)=>b.score-a.score||a.start-b.start);
}
export function compatible(trial,observed,credit){
  if(trial.success!==credit)return false;
  if(!observed)return true;
  return observed.endpoints.every((p,i)=>{
    if(p==null)return true;
    return trial.paths[i]?.at(-1)===p&&observed.paths[i].every((q,j)=>q==null||trial.paths[i][j]===q);
  });
}
