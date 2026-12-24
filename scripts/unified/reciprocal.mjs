import { compare, casesFor } from './contrasts.mjs';

const codes=['SS08','SS13'];
const modes=['reciprocal','noshape','noexchange','nojoint','nobends','nodistant',
  'nosites','nostages','noswitches','noimpulse','noclosure','nomasks','noproven'];
const factors=[
  ['nojoint','noshape','noexchange','reciprocal'],
  ['nosites','nostages','noswitches','reciprocal'],
];
await compare('U41-controls',casesFor(codes,modes),'reciprocal',
  codes.flatMap(c=>factors.map(group=>[c,'native',group])));
