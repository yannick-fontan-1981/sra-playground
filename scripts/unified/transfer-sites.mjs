import assert from 'node:assert/strict';
import {siteTransition,AttributeStudy} from '../../src/gsa/factors/site-effects.mjs';

// Independently construct entering, passing, continuing and leaving the
// same location. A charge, a permission and a tag need no shared palette.
export function siteTrials(){
  const truth={entry:[1],release:[3],occupied:[1,2],maintained:[2],
    passage:[4],contact:[1,4],edge:[1,3],constant:[0,1,2,3,4],inert:[]};
  const vectors=[[1,0],[0,1],[1,1],[-1,1],[2,-1],[-1,-3]];
  let hypotheses=0,separated=0,departures=0,missing=0,unknown=0,permanent=0;
  for(const [u,v]of vectors)for(const r of [1,3,5])for(const [before,attribute]of [[0,9],['empty','charged'],[false,true]]){
    const pt=t=>[5+r*t*u,-2+r*t*v],site=pt(0);
    const events=[[-3,-1],[-2,0],[0,0],[0,3],[-2,2]].map(([a,b])=>siteTransition(site,pt(a),pt(b)));
    for(const [law,positive]of Object.entries(truth)){
      const a=new AttributeStudy();
      for(const [ref,event]of events.entries()){
        if(ref===4&&['entry','contact'].includes(law)){
          assert(a.study.hypotheses().includes('entry')&&a.study.hypotheses().includes('contact'));
          separated++;
        }
        const current=positive.includes(ref)?attribute:before;
        const forecast=a.propose(event).probe;
        assert((positive.includes(ref)?forecast.positive:forecast.negative).includes(law));
        a.observe(event,{previous:before,current,attribute,ref});
      }
      assert.deepEqual(a.study.hypotheses(),[law]);
      hypotheses++;
    }
    for(const exposed of [true,false,undefined])for(const current of [before,attribute,null]){
      const sample=new AttributeStudy().observe(events[3],{previous:attribute,current,attribute,exposed,ref:0});
      departures++;
      if(current===null){assert(!sample);missing++;continue}
      if(exposed===undefined)unknown++;
      assert.equal(sample.persistence,exposed===true&&attribute===current);
      if(sample.persistence)permanent++;
    }
    const redirect=siteTransition(site,pt(-1),pt(-2),pt(1));
    assert.equal(redirect.through,false);
  }
  return {hypotheses,separated,departures,missing,unknown,permanent};
}
