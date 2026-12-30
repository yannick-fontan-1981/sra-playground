// Requirements belong to the proposed operation. Permission, resources
// and room belong to the SAME state, after the preparation.
import {compilePremises} from './premises.mjs';
const inputs=['accessible','payment','funded','bearing','supported','clearance','space',
  'pending','sensitive','observe','predict'];
const make=(family,id,effect,needs,test,review)=>({family,id,version:1,effect,needs,test,review});
const world=(id,effect,needs,test,review)=>make('world',id,effect,needs,test,review);

export const conditions=[
  world('cost.waived','affordable',['!payment'],'check absence of debit','tariff'),
  world('cost.covered','affordable',['payment','funded'],'compare usable balance to cost','funding'),
  world('bearing.waived','stable',['!bearing'],'test independent movement','bearing'),
  world('bearing.present','stable',['bearing','supported'],'verify support after conversion','support'),
  world('space.waived','room',['!clearance'],'verify stationary operation','footprint'),
  world('space.available','room',['clearance','space'],'check swept footprint','occupancy'),
  make('reasoning','means.joint','ready',['accessible','affordable','stable','room'],
    'verify all known requirements at the same instant','dependencies'),
  make('mobilization','use.review','review',['pending','sensitive','observe'],
    'does the next choice depend on the result?','value'),
  make('mobilization','use.preview','preview',['review','predict','ready'],
    'check the forecast before committing','prediction')
];
for(const r of conditions){Object.freeze(r.needs);Object.freeze(r)}
Object.freeze(conditions);

export const continuation=compilePremises(conditions,inputs);
