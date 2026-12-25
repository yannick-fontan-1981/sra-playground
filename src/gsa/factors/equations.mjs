// A finite relation can send blocks to blocks. At every boundary all
// segmentations are possible. A proof records the chosen witnesses
// for each block, including through intermediate types.
export function paths(links,words,a,b,limit=4){
  const out=[],network=new Map();
  function offer(i,j){
    const x=words[i].kind,y=words[j].kind;
    if(!network.has(x))network.set(x,new Map());
    const edges=network.get(x);
    if(!edges.has(y))edges.set(y,[]);
    edges.get(y).push([i,j]);
  }
  for(const [i,j]of links){offer(i,j);offer(j,i)}
  function visit(x,route,seen){
    if(route.length>=limit)return;
    for(const [y,edges]of network.get(x)??[]){
      const next=route.concat([{x,y,edges}]);
      if(y===b)out.push(next);
      else if(!seen.includes(y))visit(y,next,seen.concat(y));
    }
  }
  visit(a,[],[a]);
  return out.sort((p,q)=>p.length-q.length);
}
const same=(xs,ys)=>xs.length===ys.length&&xs.every((t,i)=>t===ys[i]);
const compatible=(state,a,b)=>same(a,b)?state:undefined;
export function transduce(items,route,read,{limit=1024,width=128,match=compatible,initial=true,accept}={}){
  let work=0,cut=false;
  const answers=[];
  function expand(words,visits=[],state=initial){
    const step=route[visits.length];
    if(!step){
      if(accept)accept(state,words,visits);
      else answers.push({word:words,visits});
      return;
    }
    const cases=step.edges.map(([i,j])=>({i,j,x:read(i),y:read(j)}));
    function segmentation(pos,output,trace,bindings=state){
      if(pos===words.length){
        expand(output,visits.concat([trace]),bindings);return;
      }
      for(const {i,j,x,y} of cases){
        if(cut||++work>limit){cut=true;return}
        if(!x.length||pos+x.length>words.length)continue;
        const next=match(bindings,words.slice(pos,pos+x.length),x);
        if(next==null)continue;
        if(output.length+y.length>width){cut=true;return}
        const witness={edge:[i,j],input:pos,output:output.length};
        segmentation(pos+x.length,output.concat(y),trace.concat([witness]),next);
      }
    }
    segmentation(0,[],[]);
  }
  expand(items);
  return {work,cut,answers};
}
export function inferWord(data,letter,from,to,options={}){
  const {words,links}=data;
  const start=words[from],goal=words[to];
  const routes=paths(links,words,start.kind,goal.kind,options.noCompose?1:4);
  const get=i=>words[i].members.map(t=>t[letter]);
  const input=get(from),matches=[];
  let work=0;
  for(const route of routes){
    if(matches.length&&route.length>matches[0].visits.length)break;
    const search=transduce(input,route,get);
    if(search.cut)return;
    work+=search.work;
    for(const row of search.answers)if(row.word.length===goal.members.length)matches.push(row);
  }
  if(!matches.length)return;
  const desired=matches[0].word;
  if(matches.some(t=>!same(t.word,desired)))return;
  return {from,to,letter,work,desired,visits:matches[0].visits,explanations:matches.length};
}
