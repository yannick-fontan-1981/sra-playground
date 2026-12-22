import { buildLibrary } from '../../../../../src/gsa/contrast-analogy.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
const library = buildLibrary(unpack('AN469'));
const counts = library.map((a) => ({
  roles: a.length,
  specific: a.filter((e) => e.specific).length,
  expressible: a.filter((e) => e.laws.length).length,
}));
publish('AN472.json', { digest: store('AN472', library), counts });
console.log(counts);
