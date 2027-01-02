// Development-only withdrawals. Preserve the ordinary public contract.
// No current or archived trajectory is provided to this chamber.
import './closed.mjs';
import {workshop} from './experiment-room.mjs';
import {config as original} from './reproject-acquisition.mjs';
const config={
  include:original.include,
  flags:[...original.flags,'omitMobileHistory','omitMaterialHistory','omitOrderHistory',
    'suppressUse','oneRevision'],
  changes:[...original.changes,
    ['admitted-relations','onlyConflict:!!options.onlyConflict}',
      `onlyConflict:!!options.onlyConflict,
       forget:!!options.omitMobileHistory,localOnly:!!options.omitMaterialHistory,
       forgetStudy:!!options.omitOrderHistory,withoutUse:!!options.suppressUse,
       once:!!options.oneRevision}`],
    ['surface-inquiry','const controls=Object.freeze({...surface,direct:!!settings.direct,',
      `const cut=settings.registration?.reprojection;
  const controls=Object.freeze({...surface,direct:!!settings.direct,
    ...cut?.forget&&{forget:true},...cut?.localOnly&&{localOnly:true},
    ...cut?.forgetStudy&&{forgetStudy:true},...cut?.withoutUse&&{withoutUse:true},`],
    ['surface-program','if(revision.valid&&revision.allowed){',
      `if(held.once&&memo.revised)revision.allowed=false;
    if(revision.valid&&revision.allowed){
      if(held.once)memo.revised=true;`]
  ]
};
export const build=()=>workshop(config);
