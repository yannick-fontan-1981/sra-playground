import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewAddress} from '../../src/gsa/factors/field-review.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {edition} from '../../scripts/unified/address-pilot.mjs';

const p=[12,6],cmd=p=>({d:6,p});
function ask({reading={},peer=true,mode='renew',incumbent=cmd([36,11]),busy=false,plan={}}={}){
  const project={observed:1,scope:'restored',choices:[p],site:1,goal:3,
    continuation:[2,3],revalidated:2,region:[9,3,15,9],origin:[1,3,7,9],
    forecast:{target:2,arrivals:[{id:0}]},...reading};
  const candidate={command:cmd(p),proof:{field:{project}}};
  const {fieldMode}=configuration(edition(mode,'intact').slice('counted-'.length));
  return reviewAddress({candidate,incumbent,plan:{relation:'responseTo',...plan},
    context:{busy,measuredByPeer:peer},mode:fieldMode,remaining:10});
}
const delivery={available:.61,vote:0,witness:{occurred:0,refused:0}};

test('an observed feasible continuation may challenge a prediction without support',()=>{
  const decision=ask({plan:{delivery}});
  assert.equal(decision.reason,'supported-continuation');
  assert.equal(decision.boundary.advice.reason,'untried alternative');
  for(const mode of ['strict','guard','own'])
    assert(!ask({mode,plan:{delivery}}).eligible);
  assert(ask({mode:'own',peer:false,plan:{delivery}}).eligible);
  assert(!ask({reading:{revalidated:1},plan:{delivery}}).eligible);
  assert(!ask({reading:{observed:0},plan:{delivery}}).eligible);
  const weak={...delivery,available:.02};
  assert(ask({mode:'strict',plan:{delivery:weak}}).eligible);
  assert(!ask({mode:'guard',plan:{delivery:weak}}).eligible);
});

test('positive evidence, uncertainty and live projects remain protected',()=>{
  for(const rival of [{vote:.01},{witness:{occurred:1,refused:0}},{available:undefined},{vote:NaN}])
    assert(!ask({plan:{delivery:{...delivery,...rival}}}).eligible);
  for(const ob of [{route:[3,4]},{instrumental:true},{receipt:{}},{classification:true},
    {trialInference:{}},{possibleEnd:true},{sequence:{verified:true}},{agreement:true}]){
    assert(!ask({plan:{delivery,...ob}}).eligible);
  }
  assert(!ask({busy:true}).eligible);
});

test('a nearby point can test the same region, a point on the current carrier cannot test the expected arrival',()=>{
  assert.equal(ask({incumbent:cmd([13,6])}).reason,'shared-region');
  assert(ask({incumbent:cmd([13,6]),mode:'pixel'}).eligible);
  const initial={reading:{observed:0,revalidated:undefined},incumbent:cmd([4,5])};
  assert.equal(ask(initial).reason,'test-arrival');
  assert(!ask({...initial,mode:'wait'}).eligible);
  assert(!ask({...initial,plan:{study:{}}}).eligible);
  assert(!ask({...initial,incumbent:cmd([20,7])}).eligible);
});
