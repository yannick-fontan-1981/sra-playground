// Examiner only. Stand-alone constructed worlds. The solver sees no map,
// coordinate system, control condition, mechanics or action annotations.
import assert from 'node:assert/strict';

export function scene(rows,{reach='all',motion='push',gaps='fill'}={}){
  const w=rows[0].length,h=rows.length;
  assert(rows.every(r=>r.length===w&&/^[@&.~!#=$o]+$/.test(r)));
  const cells=rows.join('');
  for(let i=0;i<w*h;i++)if(i<w||i>=w*(h-1)||i%w===0||i%w===w-1)assert.equal(cells[i],'#');
  const all=c=>[...cells].flatMap((t,i)=>t===c?[i]:[]);
  assert.equal(all('@').length,1);assert(all('&').length<=1);
  assert.equal(all('!').length,all('&').length+1);
  assert(['all','any','free','shut'].includes(reach)&&['push','pull','stay'].includes(motion));
  assert(['fill','drain'].includes(gaps));
  const start={turn:0,people:all('@').concat(all('&')),loads:all('$'),planks:[]};
  const plate=all('o'),target=all('!'),delta=[0,-w,w,-1,1];
  const menu=[1,2,3,4,...start.people.length>1?[6]:[]];
  const on=(s,i)=>s.loads.includes(i)||s.people.includes(i);
  const open=s=>reach==='free'||reach==='all'&&plate.every(i=>on(s,i))||
    reach==='any'&&plate.some(i=>on(s,i));
  const win=s=>target.every(i=>s.people.includes(i));
  const pit=(s,i)=>cells[i]==='~'&&!s.planks.includes(i);
  const wall=(s,i)=>cells[i]==='#'||cells[i]==='='&&!open(s);
  function move(s,c){
    assert(menu.includes(c.d));
    if(c.d===6){
      const [x,y]=c.p;
      assert(x>=0&&y>=0&&x<3*w&&y<3*h);
      const u=s.people.indexOf(Math.floor(y/3)*w+Math.floor(x/3));
      return u<0||u===s.turn?s:{...s,turn:u};
    }
    const v=delta[c.d],at=s.people[s.turn],next=at+v;
    if(wall(s,next)||pit(s,next)||s.people.includes(next))return s;
    const loads=s.loads.slice(),planks=s.planks.slice(),people=s.people.slice();
    if(loads.includes(next)){
      const b=next+v;
      if(motion!=='push'||wall(s,b)||on(s,b))return s;
      const j=loads.indexOf(next);
      if(pit(s,b)){
        loads.splice(j,1);
        if(gaps==='fill')planks.push(b);
      }else loads[j]=b;
    }else if(motion==='pull'&&loads.includes(at-v))loads[loads.indexOf(at-v)]=at;
    people[s.turn]=next;
    const t={turn:s.turn,people,loads:loads.sort((a,b)=>a-b),planks:planks.sort((a,b)=>a-b)};
    if(!open(t)&&open(s)&&[...people,...loads].some(i=>cells[i]==='='))return s;
    return t;
  }
  function frame(s){
    const image=Array.from({length:3*h},()=>Array(3*w));
    const clear=open(s);
    for(let i=0;i<cells.length;i++){
      const tag=cells[i],x=(i%w)*3,y=Math.floor(i/w)*3,a=s.people.indexOf(i);
      const b=tag==='#'?0:tag==='~'?2:1;
      let corner=b,side=b,center=b,tip;
      if(tag==='!')corner=side=4;
      if(tag==='o'){side=5;center=6}
      if(tag==='='){corner=5;side=6;center=clear?1:6}
      if(s.planks.includes(i)){corner=center=2;side=7}
      if(s.loads.includes(i)){corner=tag==='o'?5:7;side=7;center=8}
      if(a>=0){
        corner=tag==='o'?5:tag==='!'?4:1;
        side=center=a?10:9;
        if(s.turn===a)tip=11;
      }
      const row=[corner,side,corner];
      image[y].splice(x,3,corner,tip??side,corner);
      image[y+1].splice(x,3,side,center,side);
      image[y+2].splice(x,3,...row);
    }
    return image;
  }
  return {start,frame,move,win,menu,w,h,open};
}
export function shortest(g,limit=20000){
  // Exhaustive for finite positions below the bound. No projections returned
  // to the model. 'cut' is not a pronouncement of impossibility.
  const queue=[{s:g.start,n:0}],seen=new Set([JSON.stringify(g.start)]);
  for(let j=0;j<queue.length&&j<limit;j++){
    const {s,n}=queue[j];
    if(g.win(s))return {status:'reachable',length:n,visited:j+1};
    for(const d of g.menu){
      const i=s.people[1-s.turn];
      const t=g.move(s,d===6?{d,p:[3*(i%g.w)+1,3*Math.floor(i/g.w)+1]}:{d});
      const key=JSON.stringify(t);
      if(seen.has(key))continue;
      seen.add(key);queue.push({s:t,n:n+1});
    }
  }
  return {status:queue.length>limit?'cut':'impossible',visited:Math.min(limit,queue.length)};
}
