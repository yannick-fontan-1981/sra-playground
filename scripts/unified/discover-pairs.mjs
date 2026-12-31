// Offline discovery on finite alphabets. No episode and no game
// observation enters this pass. Reject an operator on its first failure.
import {applyForm} from '../../src/gsa/knowledge/atlas/contracts.mjs';
import {compileAtlas} from '../../src/gsa/knowledge/atlas/catalogue.mjs';
import {pathToFileURL} from 'node:url';
const rules=compileAtlas().rules;
function* partitions(n,s=[]){
  if(!n){yield s;return}
  for(let i=0;i<=Math.max(-1,...s)+1;i++)yield* partitions(n-1,s.concat(i));
}
const columns=f=>f.effect.type==='edges'&&f.roles.length>0&&f.roles.length<=3&&f.roles.every(t=>['seq','sets','rows'].includes(t.type))&&!f.guards.length;

const signature=f=>({out:f.effect.key,roles:f.roles.map(k=>k.key)});
const marked=pairs=>pairs.map(p=>p.join()).sort().join('|');
function answers(f,values,n,tally){
  tally.tests++;
  try{
    const r=applyForm(f,values);
    if(r.status==='found'&&r.value.every(([u,v])=>u<n&&v<n))return marked(r.value.filter(([i,j])=>i<j));
  }catch{}
}
function encode(f,slots,cols,tally){
  const args=slots.map((id,i)=>f.roles[i].type==='seq'?cols[id]:cols[id].map(p=>[p]));
  return answers(f,args,cols[0].length,tally);
}
function* fields(width,n,base,level=0){
  for(let code=0;code<base**(width*n);code++){
    yield Array.from({length:width},(_,i)=>Array.from({length:n},
      (_,j)=>level+Math.floor(code/base**(i*n+j))%base));
  }
}
function predict(cols,mask){
  return marked(cols[0].flatMap((_,i)=>cols[0].flatMap((_,j)=>
    i<j&&cols.every((v,c)=>(v[i]===v[j])===!!(mask&(1<<c)))?[[i,j]]:[])));
}
function detect(f,s,tally){
  const width=1+Math.max(...s),possible=new Set(Array.from({length:1<<width},(_,i)=>i));
  // The first phase learns an equality pattern, the second can only
  // reject it. Include relabelling, repeated rows and degenerate columns.
  for(const cols of fields(width,2,2)){
    const actual=encode(f,s,cols,tally);
    if(actual===undefined)return;
    for(const mask of possible)if(predict(cols,mask)!==actual)possible.delete(mask);
    if(!possible.size)return;
  }
  if(possible.size!==1)return;
  const [mask]=possible;
  for(const [n,b,offset]of [[1,3,0],[2,3,31],[3,3,0],[4,2,31],[5,2,1]]){
    for(const cols of fields(width,n,b,offset)){
      if(encode(f,s,cols,tally)!==predict(cols,mask))return;
    }
  }
  const agree=Array.from({length:width},(_,i)=>!!(mask&(1<<i)));
  return {...signature(f),slots:s,agree};
}
function* graphs(){
  for(let n=1;n<=4;n++){
    const all=Array.from({length:n},(_,i)=>i).flatMap(i=>Array.from({length:i},(_,j)=>[j,i]));
    for(const classes of partitions(n)){
      // The left input must be the complete equality relation, represented
      // once per unordered pair. The right one is an arbitrary subset.
      const left=all.filter(([i,j])=>classes[i]===classes[j]);
      for(let k=0;k<2**all.length;k++){
        const right=all.filter((_,i)=>k&(1<<i));
        yield {left,right,n,expected:marked(right.filter(([i,j])=>classes[i]===classes[j]))};
      }
    }
  }
}
function join(f,transpose,tally){
  for(const {left,right,n,expected}of graphs()){
    const intersection=answers(f,[left,transpose?right.map(([i,j])=>[j,i]):right],n,tally);
    if(intersection!==expected)return;
  }
  return {...signature(f),transpose};
}
export function discover(){
  const tally={producers:0,bindings:0,connectors:0,orientations:0,tests:0};
  const pairs=[],joins=[];
  for(const f of rules){
    if(columns(f)){
      tally.producers++;
      for(const slots of partitions(f.roles.length)){
        tally.bindings++;
        const match=detect(f,slots,tally);
        if(match)pairs.push(match);
      }
    }else if(!f.guards.length&&f.roles.length===2&&f.roles.every(t=>t.type==='edges')&&f.effect.type==='edges'){
      tally.connectors++;
      for(const transposed of [false,true]){
        tally.orientations++;
        const match=join(f,transposed,tally);
        if(match)joins.push(match);
      }
    }
  }
  return {pairs,joins,tally};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  console.log(JSON.stringify(discover()));
