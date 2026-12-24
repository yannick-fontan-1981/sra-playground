import { coordinates } from './visual-axes.mjs';

const orient=(rows,swap,reverseX,reverseY)=>{
  const map=coordinates({swap,reverseX,reverseY},rows[0].length,rows.length);
  const local=map.board({rows,o:{available_action_refs:[]}}).rows;
  return {local,axes:[1,2,3,4].map(d=>map.external(d))};
};
function* views(rows){
  for(const swap of [false,true])for(const y of [false,true])for(const x of [false,true]){
    yield orient(rows,swap,x,y);
  }
}

// The sign is an orbit of a binary mask. The paper colour is an
// independent attribute, so identical signs need not mean the same thing.
export function sign(mask,exact=false){
  const raw=m=>m.map(t=>t.join('')).join('/');
  return exact?raw(mask):[...views(mask)].map(x=>raw(x.local)).sort()[0];
}

function strips(rows,exact){
  const sets=new Map();
  const w=rows[0].length,h=rows.length;
  for(let y=0;y<h;y++)for(let x=0,end;x<w;x=end){
    const c=rows[y][x];
    end=x+1;
    while(end<w&&rows[y][end]===c)end++;
    const span=end-x;
    if(span===w)continue;
    for(let s=5;s<=span&&y+s<=h;s++){
      if(span%s||!rows[y+s-1].slice(x,end).every(v=>v===c))continue;
      const tokens=[];
      let ink,valid=true;
      for(let k=x;k<end;k+=s){
        const mask=[];
        for(let i=1;i<s-1;i++){
          const row=rows[y+i];
          if(row[k]!==c||row[k+s-1]!==c){valid=false;break}
          mask.push(row.slice(k+1,k+s-1).map(t=>{
            if(t===c)return 0;
            ink??=t;
            if(ink!==t)valid=false;
            return 1;
          }));
        }
        if(!valid||!mask.some(r=>r.includes(1))){valid=false;break}
        tokens.push(sign(mask,exact));
      }
      if(valid){
        const key=s+'/'+ink;
        if(!sets.has(key))sets.set(key,[]);
        sets.get(key).push({x,y,c,end,s,tokens});
      }
    }
  }
  return [...sets.values()].filter(x=>x.length>=6).sort((a,b)=>b.length-a.length);
}

function selected(rows,p,word=false){
  const {x,y,s}=p;
  const span=word?p.end-x:s;
  for(let i=0;i<(word?1:p.tokens.length);i++){
    const lo=x+s*i+1,hi=lo+span-3;
    for(let gap=1;gap<=Math.floor(s/2);gap++){
      const a=y-gap-1,b=y+s+gap;
      if(a<0||b>=rows.length)continue;
      const edge=rows[a][lo];
      if(rows[a+1][lo+1]===edge||rows[b-1][lo+1]===edge)continue;
      if([lo,hi].every(k=>rows[a+1][k]===edge&&rows[b-1][k]===edge)&&
        [a,b].every(j=>rows[j].slice(lo,hi+1).every(k=>k===edge)))return i;
    }
  }
}

// A common crossbar between two words is the evidence for a relation.
// Isolated words form a separate question. The cursor may mark a rule
// rather than a symbol of the result.
export function readSigns(rows,exact=false){
  for(const {local,axes}of views(rows))for(const parts of strips(local,exact)){
    const rules=[],lone=[],marks=[];
    for(let i=0;i<parts.length;i++){
      const a=parts[i],b=parts[i+1];
      const mid=a.y+Math.floor(a.s/2);
      const bar=local[mid][a.end];
      const links=b&&a.y===b.y&&a.end<b.x&&bar!==local[mid-1][a.end]&&
        local[mid].slice(a.end,b.x).every(v=>v===bar);
      if(!links){lone.push(a);continue}
      const u=selected(local,a,true),v=selected(local,b,true);
      if(u!==undefined)marks.push(rules.length*2);
      if(v!==undefined)marks.push(rules.length*2+1);
      rules.push({from:a,to:b});
      i++;
    }
    if(rules.length<2||lone.length!==2)continue;
    const [from,to]=lone;
    if(from.y>=to.y||rules.some(r=>r.from.y>=from.y))continue;
    if(!rules.some(r=>r.from.c===from.c)||!rules.some(r=>r.to.c===to.c))continue;
    const chosen=selected(local,to);
    if(marks.length+(chosen!==undefined?1:0)!==1)continue;
    const edit=marks.length?'rules':'phrase';
    const cursor=marks[0]??chosen;
    const items=edit==='rules'?rules.flatMap(r=>[r.from,r.to]):
      to.tokens.map(t=>({c:to.c,tokens:[t]}));
    return {from,to,rules,items,cursor,edit,axes};
  }
}
