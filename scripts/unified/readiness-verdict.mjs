import {pathToFileURL} from 'node:url';
import {evaluateRoutes,asset as previous} from './route-continuation-verdict.mjs';
import {names,policies} from './readiness-trials.mjs';

export const source='c801c2b7e995b1511abadad03fb3498c81deb164';
export const asset='docs/unified/evidence/U755b-native.json.gz';
export const settings={source,names,arms:policies,previous,factor:['late','early','guard','model']};
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  evaluateRoutes(process.argv.slice(2),{asset,names,settings});
