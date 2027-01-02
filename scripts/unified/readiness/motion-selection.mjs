// Isolate the authority to apply an already matched local law.
// Discovery, storage, consultation and billing stay in the active path.
import './closed.mjs';
import {workshop} from './experiment-room.mjs';
import {config as prior} from './reproject-acquisition.mjs';
export const config={
  include:prior.include,flags:[...prior.flags,'suppressExchange','suppressTranslation','suppressOther'],
  changes:[...prior.changes,
    ['admitted-relations','onlyConflict:!!options.onlyConflict}',
      `onlyConflict:!!options.onlyConflict,
       ignoreExchange:!!options.suppressExchange,ignoreTranslation:!!options.suppressTranslation,
       ignoreOther:!!options.suppressOther}`],
    ['surface-inquiry','const controls=Object.freeze({...surface,direct:!!settings.direct,',
      `const cut=settings.registration?.reprojection;
  const controls=Object.freeze({...surface,direct:!!settings.direct,
    ignoreExchange:!!cut?.ignoreExchange,ignoreTranslation:!!cut?.ignoreTranslation,
    ignoreOther:!!cut?.ignoreOther,`],
    ['capability-recall',`if(!options.withoutUse)report.laws[actor]=live;
      accepted.push({actor,support,source,law:id,prior:local.length,applied:!options.withoutUse});`,
      `const filter=live[0].permute?options.ignoreExchange:
        live[0].translation?options.ignoreTranslation:options.ignoreOther;
      const applied=!(options.withoutUse||filter);
      if(applied)report.laws[actor]=live;
      accepted.push({actor,support,source,law:id,prior:local.length,applied});`]
  ]
};
export const build=()=>workshop(config);
