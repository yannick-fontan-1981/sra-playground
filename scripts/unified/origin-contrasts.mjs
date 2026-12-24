// Deliberate interventions by an external evaluator. Each opening is
// independently requested for each origin. None of these outcomes are
// supplied to the policy. A retained explanation must agree with every
// observed instruction, not just with the level counter.
import assert from 'node:assert/strict';
import {baseline,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {diagram,activation,readFlight} from '../../src/gsa/port-diagram.mjs';
import {hypotheses,simulate,compatible} from '../../src/gsa/word-preimage.mjs';
const code=process.argv[2],file=process.argv[3];
const game=baseline.find(t=>t.code===code),host=dispatcher(game.seed);
const load=level=>host.send({type:'load',code,level});
const click=([x,y])=>host.send({type:'action',actionId:6,data:{x,y}});
const launch=()=>host.send({type:'action',actionId:5});
const results=[];
let period;
try{
  for(let l=1;l<=game.levels;l++){
    const opening=await load(l),m=diagram(opening.frame);
    const at=t=>m.point([t.x+Math.floor(t.n/2),t.y+Math.floor(t.n/2)]);
    const input=t=>click(at(t));
    const empty=m.nodes.filter(t=>t.ink===m.ground);
    const a=activation(m,(await input(empty[0])).frame);
    m.target=a.color;m.period=period;
    const b=activation(m,(await input(empty[1])).frame);
    assert.equal(b.p,empty[1].id);
    const models=hypotheses(m.accents.filter(t=>t!==a.color));
    let common=new Set(models.keys()),observations=[],alternate=false;
    let unsupported=0,unreadable=0,roleErrors=0;
    for(const t of m.nodes){
      const predictions=models.map(x=>simulate(m,x.fields,t.id));
      const allowed=t.ink===m.ground;
      await load(l);
      const posed=await input(t);
      m.arm=activation(m,posed.frame);
      if(!!m.arm!==allowed)roleErrors++;
      if(!m.arm){observations.push({id:t.id,selected:false});continue}
      assert.equal(m.arm.p,t.id);
      const out=await launch(),credit=out.levelsCompleted>posed.levelsCompleted;
      const v=readFlight(m,out.frames);
      const good=predictions.map((p,i)=>compatible(p,v,credit)?i:-1).filter(i=>i>=0);
      if(!v||v.endpoints.includes(undefined))unreadable++;
      if(v?.periods.length===1)period=m.period=v.unit;
      if(!good.length)unsupported++;
      common=new Set([...common].filter(i=>good.includes(i)));
      observations.push({id:t.id,selected:true,flight:v,film:digest(out.frames),credit,
        compatible:good.length,creditVotes:predictions.filter(t=>t.success).length});
      if(!alternate&&credit){
        await load(l);await input(t);
        const icon=m.icons[0];
        const via=await click(m.point([icon.x,icon.y]));
        assert.equal(via.levelsCompleted,out.levelsCompleted);
        assert.deepEqual(readFlight(m,via.frames),v);
        alternate=true;
      }
    }
    const result={level:l,initial:digest(opening.frame),replaced:[a.p,b.p],alternate,
      candidates:models.length,origins:m.nodes.length,legal:observations.filter(t=>t.selected).length,
      successes:observations.filter(t=>t.credit).length,roleErrors,unsupported,unreadable,
      surviving:[...common].map(i=>[...models[i].fields])};
    console.log(l,result.legal,result.successes,roleErrors,unsupported,unreadable,common.size);
    results.push({...result,observations});
  }
}finally{host.close()}
if(file)save(file,{code,autonomous:false,results});
