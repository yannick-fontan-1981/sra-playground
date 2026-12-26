// The planner sees only pixels, the menu and an action budget. The
// independent checker gets the graph and decodes every proposed click.
// Each layout has two presentations with different legal transitions.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,save} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Courses} from '../../src/gsa/factors/courses.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

export function geometry(seed){
  let state=seed;
  const rand=n=>Math.floor(n*((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296));
  const size=64,step=8+2*(seed%3),max=Math.floor((size-3)/step);
  const w=3+rand(max-2),h=3+rand(max-2);
  const dx=1+rand(size-2-step*w),dy=1+rand(size-2-step*h);
  const ids=Array.from({length:w*h},(_,i)=>i);
  const x=i=>i%w,y=i=>Math.floor(i/w);
  const near=i=>ids.filter(j=>Math.abs(x(i)-x(j))+Math.abs(y(i)-y(j))===1);
  const p=i=>[dx+step*x(i)+step/2,dy+step*y(i)+step/2];
  // Start with a simple strip. Reverse a connected suffix across one
  // adjacent edge at a time. Connectivity is preserved by construction.
  let path=ids.map(i=>y(i)%2?i+w-1-2*x(i):i);
  for(let round=0;round<2*ids.length;round++){
    if(rand(2))path.reverse();
    const choices=near(path.at(-1)).filter(j=>j!==path.at(-2));
    const split=path.indexOf(choices[rand(choices.length)])+1;
    path=path.slice(0,split).concat(path.slice(split).reverse());
  }
  const order=i=>path.indexOf(i),start=path[0],goal=path.at(-1);
  const wall=ids.map(()=>new Set());
  for(const i of ids)for(const j of near(i)){
    if(j>i&&Math.abs(order(i)-order(j))!==1&&rand(3)){
      wall[i].add(j);wall[j].add(i);
    }
  }
  const reachable=ids.map(i=>{
    if(i===goal)return [];
    const n=path[order(i)+1],a=x(n)-x(i),b=y(n)-y(i);
    return ids.filter(j=>Math.sign(x(j)-x(i))===a&&Math.sign(y(j)-y(i))===b);
  });
  const distance=ids.map(()=>Infinity);
  distance[start]=0;
  const queue=[start];
  for(const i of queue)for(const j of reachable[i])if(!Number.isFinite(distance[j])){
    distance[j]=distance[i]+1;queue.push(j);
  }
  const colors=Array.from({length:16},(_,i)=>i);
  const choose=()=>colors.splice(rand(colors.length),1)[0];
  const [paper,ground,ink,marker,obstacle]=Array.from({length:5},choose);
  function picture(directed,ambiguous){
    const rows=Array.from({length:size},()=>Array(size).fill(paper));
    const r=step/2-1;
    for(const i of ids){
      const [u,v]=p(i);
      for(let k=-r;k<=r;k++)rows[v+k].fill(i===start&&directed?marker:ground,u-r,u+r+1);
      if(i===goal||ambiguous&&i===path[1]||!directed&&i===start){
        for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)
          if(Math.max(Math.abs(a),Math.abs(b))===2)rows[v+b][u+a]=ink;
        if(i===start)rows[v][u]=marker;
      }else if(directed){
        const n=path[order(i)+1],a=x(n)-x(i),b=y(n)-y(i);
        for(let k=1-r;k<r;k++)rows[v+k*b][u+k*a]=ink;
        for(let k=1;k<=2;k++)for(const z of [-k,k])
          rows[v+(r-1-k)*b-z*a][u+(r-1-k)*a+z*b]=ink;
      }
    }
    if(!directed)for(const i of ids)for(const j of wall[i]){
      const a=p(i),b=p(j),u=(a[0]+b[0])/2,v=(a[1]+b[1])/2;
      for(let k=-1;k<=1;k++)rows[v+k].fill(obstacle,u-1,u+2);
    }
    return rows;
  }
  const budget=directed=>directed?distance[goal]:ids.length-1;
  function verify(commands,directed){
    let i=start;
    const seen=new Set([start]);
    assert.equal(commands.length,budget(directed));
    for(const {d,p:point} of commands){
      assert.equal(d,6);
      const j=ids.find(k=>p(k)[0]===point[0]&&p(k)[1]===point[1]);
      assert(j!=null);
      if(directed)assert(reachable[i].includes(j));
      else assert(near(i).includes(j)&&!wall[i].has(j)&&!seen.has(j));
      seen.add(j);i=j;
    }
    assert.equal(i,goal);
    if(!directed)assert.equal(seen.size,ids.length);
  }
  const shape=digest([w,h,start,goal,reachable,wall.map(t=>[...t])]);
  return {picture,budget,verify,w,h,step,shape,
    signatures:()=>signatures(w,h,start,goal,reachable,wall)};
}

// Ignore geometry of the drawing, color, translations and the eight
// choices of axes. Compare both legal graphs, not the generating path.
export function signatures(w,h,start,goal,rays,wall){
  const keys=[[],[]];
  for(const swap of [false,true])for(const flipX of [false,true])for(const flipY of [false,true]){
    const image=rays.map((_,i)=>{
      const x=i%w,y=Math.floor(i/w);
      const a=flipX?w-1-x:x,b=flipY?h-1-y:y;
      return swap?b+h*a:a+w*b;
    });
    for(const [z,links] of [rays,wall].entries()){
      const graph=[];
      for(const [i,neighbors] of links.entries()){
        graph[image[i]]=Array.from(neighbors,j=>image[j]).sort((a,b)=>a-b);
      }
      keys[z].push(JSON.stringify([swap?h:w,image[start],image[goal],graph]));
    }
  }
  return keys.map(a=>digest(a.sort()[0]));
}

export function holdout(prior,count){
  const used=[new Set(),new Set()];
  const add=keys=>keys.forEach((k,i)=>used[i].add(k));
  for(const k of prior)add(geometry(k).signatures());
  const chosen=[];
  let tried=0;
  while(chosen.length<count){
    assert(tried<10000);
    const seed=1000000007+(++tried)*70001;
    const keys=geometry(seed).signatures();
    if(keys.some((k,i)=>used[i].has(k)))continue;
    add(keys);
    chosen.push(seed);
  }
  return {chosen,tried};
}

function offers(scene,left,policy){
  const plans=[];
  new Courses(configuration(policy)).offer(scene,[6],left,plans);
  return plans;
}

export function qualify(cases){
  const policies=['factoredfrontier','factoredseams'];
  const record=()=>({presentations:0,uniqueValid:0,invalid:0,missing:0,multiple:0,
    shortBudgetOffers:0,ambiguousOffers:0,failures:[]});
  const scores=Object.fromEntries(policies.map(p=>[p,record()]));
  const shapes=new Set();
  for(const seed of cases){
    const g=geometry(seed);
    shapes.add(g.shape);
    for(const directed of [false,true]){
      const rows=g.picture(directed,false),twin=g.picture(directed,true);
      const left=g.budget(directed);
      for(const policy of policies){
        const metrics=scores[policy],plans=offers(scan(rows),left,policy);
        const short=offers(scan(rows),left-1,policy);
        const conflict=offers(scan(twin),left,policy);
        const invalid=plans.filter(t=>{
          try{g.verify(t.course.steps.map(a=>a.command),directed);return false}
          catch(err){if(err.code!=='ERR_ASSERTION')throw err;return true}
        });
        metrics.presentations++;
        if(plans.length===1&&!invalid.length)metrics.uniqueValid++;
        if(plans.length>1)metrics.multiple++;
        if(!plans.length)metrics.missing++;
        if(invalid.length)metrics.invalid++;
        if(short.length)metrics.shortBudgetOffers++;
        if(conflict.length)metrics.ambiguousOffers++;
        if(plans.length!==1||invalid.length||short.length||conflict.length){
          const laws=a=>a.map(t=>t.receipt.law);
          metrics.failures.push({seed,directed,offered:laws(plans),invalid:laws(invalid),
            short:laws(short),ambiguous:laws(conflict)});
        }
      }
    }
  }
  return {cases:cases.length,distinctLayouts:shapes.size,digest:digest([...shapes]),scores};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [output]=process.argv.slice(2);
  const seeds=(start,n,step)=>Array.from({length:n},(_,i)=>(start+i)*step);
  const development=seeds(40,256,90271),extension=seeds(101,512,1800017);
  const earlier=[...seeds(1,36,100003),...development,...extension,1234567,56,61,88,321,2027];
  const {chosen,tried}=holdout(earlier,512);
  const known=new Set(development.map(k=>geometry(k).shape));
  const overlap=extension.filter(k=>known.has(geometry(k).shape)).length;
  const report={development:qualify(development),extension:qualify(extension),overlap,
    reserved:{tried,seedDigest:digest(chosen),...qualify(chosen)}};
  if(output)save(output,report);
  for(const group of [report.development,report.extension,report.reserved])console.log(group.scores);
  if([report.development,report.extension,report.reserved].some(t=>t.scores.factoredseams.failures.length))
    process.exitCode=1;
}
