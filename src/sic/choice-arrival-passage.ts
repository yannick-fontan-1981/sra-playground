import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import {
  action,
  noun,
  site,
  count,
  reference,
  sentences,
  relate,
  check,
  renderSentence,
  type Clause,
} from './reasoning-english.ts';
import { choiceRationale } from './choice-rationale.ts';
import type { PassageSeries } from './arrival-passage.ts';

const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const passage = (p: NativePoint) => noun('passage', { location: at(p) });
function project(times: readonly number[], actors: readonly (readonly [number, number, number])[]) {
  return times.map((steps, i) =>
    action('have', {
      subject: noun('route', {
        modifier: 'projected',
        of: noun('piece', { location: at([actors[i]![1], actors[i]![2]]) }),
      }),
      object: count('step', steps),
    }),
  );
}
export function explainPassages(
  series: PassageSeries,
  index: number,
  actors: [number, number, number][],
  target: NativePoint,
  evidence: readonly string[],
) {
  const { at: when, steps } = series.plan;
  const place = series.sites[index];
  const all = count('piece', actors.length, actors.length);
  const receiver = noun('receiver', { location: at(target) });
  const result = action('reach', {
    subject: all,
    object: receiver,
    state: 'together',
    location: reference('step', when),
  });
  const goal = place
    ? action('test', {
        object: noun('opening', { of: passage(place) }),
        purpose: action('synchronize', { object: all, location: receiver }),
      })
    : action('test', { object: noun('arrival', { modifier: 'shared', location: receiver }) });
  const why: Clause[] = [];
  if (place) {
    const subject = noun('click', { modifier: 'earlier' });
    const object = noun('passage', { article: 'a', modifier: 'matching' });
    why.push(action(series.verified ? 'open' : 'close', { subject, object, tense: 'past' }));
    const remaining = steps.length - index;
    why.push(
      action('allow', {
        subject: count('change', remaining),
        object: noun('arrival', { article: 'a', modifier: 'shared' }),
        tense: 'would',
        location: reference('step', when),
      }),
    );
  } else
    why.push(
      action('have', {
        subject: noun('route', { article: 'each' }),
        object: count('step', when),
        destination: { preposition: 'in', term: noun('model') },
      }),
    );
  const expected = place
    ? check(
        relate(
          'while',
          action('open', { subject: passage(place) }),
          action('stay', {
            subject: all,
            location: noun('position', { article: 'their', modifier: 'initial', plural: true }),
          }),
        ),
      )
    : sentences(check(result), check(action('advance', { subject: noun('game') })));
  const facts = {
    scene: { actors, receiver: target, edit: place ?? null },
    projected: place ? steps[index]!.times : steps.at(-1)!.times,
    changes: steps.length - index,
    verified: !!series.verified,
    at: when,
  };
  const choice = choiceRationale(
    'shared-arrival.transfer-passage',
    sentences(...why, goal),
    facts,
    evidence,
    { goal, expected },
  );
  return { choice, why: renderSentence(choice.clause), expected: renderSentence(expected) };
}

export function observedPassage(point: NativePoint, times: number[], actors: [number, number, number][]) {
  const changed = action('open', { subject: passage(point), tense: 'past' });
  const distances =
    new Set(times).size === 1
      ? [
          action('have', {
            subject: noun('route', { article: 'each', modifier: 'projected' }),
            object: count('step', times[0]!),
          }),
        ]
      : project(times, actors);
  return sentences(changed, ...distances);
}
