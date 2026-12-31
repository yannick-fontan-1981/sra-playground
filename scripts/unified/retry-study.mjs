import {pathToFileURL} from 'node:url';
import {compare} from './open-reader-study.mjs';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';
import {arms as prior} from './return-study.mjs';
const after=retry=>({...prior.full,retry});
export const arms={
  full:prior.full,direct:prior.direct,forget:prior.forget,
  same:after('same'),avoid:after('avoid'),
  precaution:after('precaution'),decorations:after('decorations')
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[3]!=='active')throw Error('Free starts only');
  await compare(createAddressReader,arms,process.argv.slice(2));
}
