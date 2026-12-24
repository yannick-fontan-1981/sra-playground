// Test the four outgoing arrows at every reachable pre-credit symbolic
// state. The graph is proposed without the host. Only then unfold each
// spanning tree edge, measure the public film, and restore its parent.
import {baseline,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {image,collect} from '../../src/gsa/collective-slide.mjs';
import {readCells,signature,outline} from '../../src/gsa/insertion-lattice.mjs';
import {coast,satisfied,stateKey,seating} from '../../src/gsa/terminal-slides.mjs';
import assert from 'node:assert/strict';
const [code,file]=process.argv.slice(2),g=baseline.find(t=>t.code===code);
const h=dispatcher(g.seed);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const cases=[];
async function level(l){
  const load=()=>h.send({type:'load',code,level:l});
  const root=await load(),m=outline(root.frame);
  const act=d=>h.send({type:'action',actionId:m.axes[d-1]});
  // Two visually detached actors have no observable update order
  // until they obstruct one another. Act on the shortest discriminating
  // branch before freezing a transition graph for the separate trials.
  const calibration=[];
  async function identify(role){
    if(m.s[role].length<2)return;
    const search=new Map([[stateKey(m.s),{s:m.s,path:[]}]]);
    const swap=s=>({...s,[role]:s[role].slice().reverse()});
    const project=o=>o.path.map(s=>image(m,s));
    for(const {s,path} of search.values()){
      if(search.size>25000)throw Error('calibration search limit');
      for(let d=1;d<=4;d++){
        const z=coast(m,s,d,true),a=coast(m,swap(s),d,true);
        if(!same(project(z),project(a))){
          await load();
          for(const op of path)await act(op);
          const actual=await act(d);
          const fits=o=>same(project(o),collect(m,actual.frames,o.path.length))&&
            actual.frames.length===o.path.length+(o.lost?6:satisfied(m,o.s)?3:2);
          assert.notEqual(fits(z),fits(a),'Ambiguous experiment at '+l);
          calibration.push({role,path,d,reversed:fits(a),before:project(z),alternate:project(a),
            seen:collect(m,actual.frames,Math.max(z.path.length,a.path.length)),length:actual.frames.length});
          if(fits(a))m.initial=m.s=swap(m.s);
          await load();
          return;
        }
        if(!z.lost&&!satisfied(m,z.s)&&!search.has(stateKey(z.s)))
          search.set(stateKey(z.s),{s:z.s,path:path.concat(d)});
      }
    }
  }
  await identify('actors');
  if(m.s.hazards.filter(a=>a.dx||a.dy).length>1)await identify('hazards');
  const graph=[{s:m.s,path:[],arcs:[]}];
  const to=new Map([[stateKey(m.s),0]]);
  for(const n of graph){
    assert(graph.length<25000,'Bounded graph exceeded, cannot certify completeness');
    for(let d=1;d<=4;d++){
      const o=coast(m,n.s,d,true),credit=satisfied(m,o.s),k=stateKey(o.s);
      const branch=!credit&&!to.has(k);
      if(branch){
        to.set(k,graph.length);
        graph.push({s:o.s,path:n.path.concat(d),arcs:[]});
      }
      n.arcs.push({d,o,credit,branch,index:credit?-1:to.get(k)});
    }
  }
  function minimum(permitted){
    const frontier=new Map([[0,0]]);
    for(const [i,n] of frontier)for(const e of graph[i].arcs){
      if(e.o.lost||!permitted(graph[i].s,e.o))continue;
      if(e.credit)return n+1;
      if(!frontier.has(e.index))frontier.set(e.index,n+1);
    }
    return null;
  }
  const counts={states:graph.length,arrows:0,images:0,credits:0,lost:0,prior:0,undo:0,rebuilt:0,wrong:0,
    wrongType:0,rejectedMotion:0,beacons:0};
  const data={l,counts,calibration,initial:digest(root.frame),
    fewest:minimum(()=>true),
    moving:minimum((s,o)=>o.path.length>1),
    preserve:minimum((s,o)=>seating(m,s).every((v,i)=>v<0||seating(m,o.s)[i]===v)),
    cases:[]};
  async function traverse(i,at){
    const {s,path,arcs}=graph[i],from=digest(at.frame);
    assert(same(signature(m,readCells(m,at.frame)),image(m,s)));
    for(const {d,o,credit,branch,index} of arcs){
      const z=await act(d);
      const granted=z.levelsCompleted>root.levelsCompleted;
      const observed=collect(m,z.frames,o.path.length),expected=o.path.map(p=>image(m,p));
      const retained=granted||same(image(m,o.s),signature(m,readCells(m,z.frame)));
      const actualLength=z.frames.length,expectedLength=o.path.length+(credit?3:o.lost?6:2);
      const accurate=retained&&granted===credit&&same(observed,expected);
      const wrongType=o.s.actors.some((a,k)=>m.sockets.some(t=>t.q===a.q)&&seating(m,o.s)[k]<0);
      counts.arrows++;counts.images+=o.path.length;counts.credits+=Number(granted);
      counts.lost+=Number(o.lost);counts.prior+=Number(o.lost&&o.path.length===1);
      counts.wrongType+=Number(wrongType);
      counts.rejectedMotion+=Number(!same(observed,expected));
      counts.beacons+=Number(actualLength!==expectedLength);
      const mismatch=!accurate||expectedLength!==actualLength;
      if(mismatch)counts.wrong++;
      data.cases.push({i,d,index,from,to:digest(z.frame),film:digest(z.frames),lost:o.lost,actualLength,
        ...(mismatch?{path,granted,credit,expected,observed,retained,expectedLength}:{})});
      if(!accurate&&branch)throw Error('A branch cannot be replayed '+JSON.stringify([l,path,d]));
      if(branch)await traverse(index,z);
      if(!granted&&z.canUndo){
        const back=await h.send({type:'undo'});
        if(digest(back.frame)===from&&back.levelsCompleted===at.levelsCompleted){counts.undo++;continue}
      }
      let r=await load();
      for(const op of path)r=await act(op);
      assert.equal(digest(r.frame),from);counts.rebuilt++;
    }
  }
  await traverse(0,root);
  console.log(l,JSON.stringify(counts),data.fewest,data.moving,data.preserve);
  cases.push(data);
  if(file)save(file,{code,complete:l===g.levels,scored:false,cases});
}
try{for(let l=1;l<=g.levels;l++)await level(l)}
finally{h.close()}
