import assert from 'node:assert/strict';
import {attractionSearch} from '../../src/gsa/attraction-search.mjs';
import {baseline,save,digest,game} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {attractionField,population} from '../../src/gsa/attraction-field.mjs';
import {simulate,calibrate,reached} from '../../src/gsa/attraction-dynamics.mjs';
const [code,file]=process.argv.slice(2);
const spec=baseline.find(t=>t.code===code),host=dispatcher(spec.seed);
const out={code,autonomous:false,arms:[],undo:0};
try{
  for(let l=1;l<=spec.levels;l++){
    const b=await host.send({type:'load',code,level:l});
    const m=calibrate(attractionField(b.frame)),s=m.s;
    if(s.blocks.length!==1||s.mobiles.length!==1)continue;
    const a=s.mobiles[0],r=m.radius+Math.max(...m.hulls[a.k].map(Math.abs))+1;
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
      const p={x:i+a.x,y:j+a.y};
      if(p.x<0||p.y<m.top||p.x>=m.w||p.y>=m.h)continue;
      const z=simulate(m,s,p);
      const v=await host.send({type:'action',actionId:6,data:p});
      const observed=population(m,v.frame);
      const matched=observed&&JSON.stringify(observed)===JSON.stringify(z.s);
      out.arms.push({l,p,expected:z.s,observed,matched:matched??null,local:reached(m,a,p,true)});
      const restored=await host.send({type:'undo'});
      assert.equal(digest(restored.frame),digest(b.frame));
      out.undo++;
    }
    // Find a completely occluded pose on a branch of the agent's
    // plan, then use an unscored separation to test the prediction.
    const plan=attractionSearch(m,game.get(code).budgets[l-1]);
    let before=s;
    const act=p=>host.send({type:'action',actionId:6,data:p});
    for(const p of plan.path){
      const u=before.mobiles[0],obj=before.blocks[0];
      if(!u||!obj)break;
      const q={x:u.x,y:u.y},hide=simulate(m,before,q);
      const [a,b,c,d]=m.hulls[u.k],side=m.sizes[obj.k];
      const t=hide.s.blocks[0];
      if(t.x===u.x&&t.y===u.y&&side>=Math.max(b-a+1,d-c+1)&&
        hide.s.mobiles[0].x===t.x&&hide.s.mobiles[0].y===t.y&&!hide.won){
        const hidden=await act(q);
        const visible=population(m,hidden.frame);
        const separate={x:q.x+m.radius-2,y:q.y};
        const expected=simulate(m,hide.s,separate);
        const next=await act(separate),actual=population(m,next.frame);
        out.separation={l,before,q,hidden:visible,hypothesis:hide.s,separate,expected,actual};
        assert.equal(visible.mobiles.length,0);
        assert.deepEqual(actual,expected.s);
        break;
      }
      const z=await act(p);
      before=population(m,z.frame);
    }
  }
}finally{host.close()}
save(file,out);
console.log(out.arms.length,out.undo,out.arms.filter(t=>t.matched).length,out.arms.filter(t=>t.matched===null).length);
