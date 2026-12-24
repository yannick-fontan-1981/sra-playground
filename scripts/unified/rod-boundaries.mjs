// Generate previously unvisited near-boundary trials from supported
// intermediate poses. Check the observed opening and the prefix before
// analyzing a new contrast. No game constants are supplied to the model.
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,game,save} from './harness.mjs';
import {linkages} from '../../src/gsa/bar-readout.mjs';
import {matching,wiring,response,end} from '../../src/gsa/linked-rods.mjs';
import {measure,depict,projection} from '../../src/gsa/bar-images.mjs';
const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),collection=[];
const key=s=>s.map(t=>[t.dx,t.dy,t.len]).join();
const side=(m,x,y)=>x<m.r?'left':x>=m.width-m.r?'right':y<m.r?'up':y>=m.height-m.r?'down':null;
function variants(m){
  const visited=new Map([[key(m.rods),{s:m.rods,path:[]}]]),seeds=new Map();
  let examined=0;
  for(const {s,path} of visited.values()){
    if(path.length>=13||examined++>17000)break;
    for(const op of m.operations){
      const a=response(m,s,op);
      if(a.blocked||matching(m,a.s))continue;
      let off=false;
      for(const id of op.affected){
        const t=a.s[id],root=side(m,t.x,t.y),tip=side(m,...end(m,t));
        if(!root&&!tip)continue;
        off=true;
        const kind=[root?'root':'tip',root??tip,op.sign?'length':'turn'+a.quarters,
          t.marked?'marked':op.sources.includes(id)?'actuator':'follower'].join('/');
        const key=kind+'/'+(path.length%3);
        if(!seeds.has(key))seeds.set(key,{path,op:op.idx,kind,s,a});
      }
      if(!off&&!visited.has(key(a.s)))visited.set(key(a.s),{s:a.s,path:path.concat(op.idx)});
    }
  }
  return [...seeds.values()];
}
try{
  for(let level=1;level<=g.levels;level++){
    const load=()=>host.send({type:'load',code,level}),b=await load();
    const m=wiring(linkages(b.frame));projection(m);m.visibleTips=false;
    const go=k=>{
      const {x,y}=m.operations[k];
      return host.send({type:'action',actionId:6,data:{x,y}});
    };
    const cases=[];
    for(const {path,op,kind,s,a} of variants(m)){
      let z=await load();
      for(const k of path)z=await go(k);
      const before=digest(measure(m,z.frame));
      if(before!==digest(depict(m,s)))continue;
      const expected=digest(depict(m,a.s));
      const predicted=digest(depict(m,response({...m,visibleTips:true},s,m.operations[op]).s));
      z=await go(op);
      const observed=digest(measure(m,z.frame));
      const result=before===observed?'stay':expected===observed?'pass':'other';
      cases.push({path,op,kind,result,before,expected,predicted,observed,n:z.frames?.length});
    }
    console.log(level,cases.length,cases.filter(t=>t.predicted!==t.observed).map(t=>t.kind+'='+t.result).join(' '));
    collection.push({level,cases});
    if(file)save(file,{code,autonomous:false,collection});
  }
}finally{host.close()}
