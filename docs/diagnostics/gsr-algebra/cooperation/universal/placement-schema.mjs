import { schemaRecall } from '../../../../../src/sic/algebra/schema-recall.ts';
export function placementSchema(cases) {
  return schemaRecall(
    cases,
    'cover',
    (f) => ({
      effect: { process: f.transport, entity: f.pushed, site: f.landing },
      objective: { entity: f.mustArrive, site: f.mustCover },
      ['completion/' + f.end]: { site: f.mustCover },
    }),
    ['count', 'assign'],
  );
}
