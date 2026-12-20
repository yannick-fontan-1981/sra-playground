// node i3c-demo.mjs [path to standalone gsa.mjs]
import { pathToFileURL } from 'node:url';
const { routing, evidenceRouter, observationStream } = await import(
  process.argv[2] ? pathToFileURL(process.argv[2]).href : '../../../../../src/sic/gsa-catalog.mjs'
);
const records = {
  1: {
    left: ['a'],
    right: ['x', 'y'],
    allowed: [
      ['a', 'x', 0],
      ['a', 'y', 0],
    ],
    enter: [
      ['x', 0, 'apparition'],
      ['y', 0, 'apparition'],
    ],
  },
};
console.log('Interprétations possibles', routing.orient({ records }).choices);
for (const wants of [['identité', 'correspondance'], ['ambiguïté'], ['affectation']]) {
  const answer = routing.orient({ records, wants });
  console.log(wants.join(', '), answer.status, answer.steps);
}
const stream = observationStream(),
  second = evidenceRouter();
for (const [frame, observed] of [
  ['a', 'change'],
  ['b', 'still'],
  ['a', 'change'],
  ['b', 'still'],
  ['a', 'credit'],
]) {
  const forecast = stream.predict(frame, 'geste');
  const state = second.assess(forecast);
  console.log('Avant', frame, state.state, forecast.guess ?? 'abstention');
  console.log('Retour', observed, second.verify(forecast, observed) ?? 'aucun précédent');
  stream.observe(observed);
}
console.log('Opérations appelées', stream.counts(), second.counts());
