import { choiceRationale } from './choice-rationale.ts';
import type { profileTransferChoice } from './choice-visual-rationales.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

type Facts = Parameters<typeof profileTransferChoice>[0];
type Part = { box: readonly number[]; values: readonly number[]; supportOnly?: true };
type Band = { profile: Part; receiver: Part };
const same = (a: readonly number[] | null, b: readonly number[]) =>
  !!a && a.length === b.length && a.every((v, i) => v === b[i]);
const box = (b: readonly number[]) => b.length === 4 && b.every(n => Number.isSafeInteger(n) && n >= 0)
  && b[0]! < b[2]! && b[1]! < b[3]!;
const heights = (values: readonly number[]) => noun('height', {
  article: undefined, plural: true, of: termList(...values.map(n => count('pixel', n))),
});
const stableHeights = action('stay', { subject: noun('height', { plural: true }), state: 'unchanged' });
const still = action('stay', { subject: noun('profile', { modifier: 'all' }), manner: 'in place' });

/** Bind the step's own checked band order, including a projected continuation.
 * Never read the outcome of a pickup or insertion to decide its purpose. */
export function profileFitChoice(f: Facts, evidence: readonly string[], bands: readonly Band[], command: string) {
  const { phase, focus, target, receiver, movesToFit } = f;
  if (!evidence.length || evidence.some(ref => !ref) || f.probe || f.compareHeights
    || !Number.isSafeInteger(focus) || !Number.isSafeInteger(target)
    || !bands[focus] || !bands[target] || !/^ACTION[1-5]$/.test(command)
    || bands.some((b, i) => !box(b.profile.box) || !box(b.receiver.box)
      || (i > 0 && (bands[i - 1]!.receiver.box[3]! >= b.receiver.box[1]!
        || bands[i - 1]!.profile.box[3]! >= b.profile.box[1]!)))
    || !same(f.profile, bands[focus]!.profile.values) || !same(receiver, bands[target]!.receiver.values)
    || bands[target]!.receiver.supportOnly || receiver.length < 2 || !receiver.every(n => Number.isSafeInteger(n) && n > 0)
    || movesToFit !== null && (!f.preparation || !Number.isSafeInteger(movesToFit) || movesToFit < 1)) return;
  const selection = phase === 'locate_compatible_profile', pickup = phase === 'test_profile_carry';
  const carry = phase === 'carry_profile_to_receiver_band', fit = phase === 'fit_carried_profile';
  if (!selection && !pickup && !carry && !fit) return;
  const id = Number(command.slice(6)), next = focus + (id === 1 ? -1 : id === 2 ? 1 : 0);
  if (f.held !== (fit || carry) || (selection || carry) !== (id === 1 || id === 2)
    || !bands[next] || pickup && id !== 5 || fit && focus !== target
    || (pickup || fit) && f.preparation && !same(f.projectedProfile, f.profile)
    || (selection || carry) && !same(f.nextProfile, bands[next]!.profile.values)
    || carry && Math.abs(next - target) >= Math.abs(focus - target)) return;
  const source = selection ? next : focus;
  if (!same(bands[source]!.profile.values, receiver)) return;
  const receiverBox = bands[target]!.receiver.box, profileBox = bands[source]!.profile.box;
  if (fit && !(id === 4 && profileBox[2]! < receiverBox[0]! || id === 3 && receiverBox[2]! < profileBox[0]!)) return;
  const minimum = selection ? 3 + Math.abs(next - target) : (pickup ? 2 : 1) + Math.abs(focus - target);
  if (movesToFit !== null && (movesToFit < minimum || fit && movesToFit !== 1)) return;
  // Use ordinal bands where the shared vocabulary can name them. Otherwise
  // use a stable point on the receiver frame or the profile's horizontal stem.
  function row(i: number, part: 'profile' | 'receiver'): Term {
    const modifier = i === 0 ? 'first' : i === 1 ? 'second' : i === bands.length - 1 ? 'last' : undefined;
    if (i === 2 && bands.length === 4) return noun('row', {
      relativeTo: { anchor: noun('row', { modifier: 'last' }), dx: 0, dy: -1, unit: 'cell' },
    });
    if (modifier) return noun('row', { modifier });
    const b = bands[i]![part].box;
    return site(b[0]! + 1, b[part === 'profile' ? 3 : 1]! + 1, 'pixel');
  }
  const profile = noun('profile', { modifier: f.held ? 'held' : selection ? undefined : 'selected' });
  const open = noun('receiver', { modifier: 'open' });
  const destination = row(target, 'receiver');
  const where = { preposition: destination.kind === 'site' ? 'at' as const : 'in' as const, term: destination };
  const why: Clause[] = [action('need', { subject: open, object: heights(receiver), destination: where })];
  let expected: Clause;
  if (selection) {
    const to = row(next, 'profile');
    why.push(action('use', { object: input(id), purpose: action('select', { object: noun('profile', { modifier: 'matching' }),
      destination: { preposition: to.kind === 'site' ? 'at' : 'in', term: to } }) }));
    expected = check(relate('while', action('move', { subject: noun('selection'),
      destination: { preposition: 'to', term: to } }), still));
  } else if (pickup) {
    why.push(relate('so', action('match', { subject: profile, object: noun('height', { modifier: 'required', plural: true }) }),
      action('use', { object: input(id), purpose: action('hold', { object: noun('profile'),
        destination: { preposition: 'for', term: noun(focus === target ? 'fit' : 'transfer') } }) }), 'comma'));
    if (movesToFit !== null) why.push(action('reach', { subject: noun('route', { modifier: 'projected' }),
      object: noun('fit'), destination: { preposition: 'in', term: count('command', movesToFit) } }));
    expected = check(relate('while', action('appear', { subject: noun('mark', { article: 'a', modifier: 'new' }),
      destination: { preposition: 'on', term: profile } }), stableHeights));
  } else if (carry) {
    const to = row(next, 'profile');
    why.push(action('use', { object: input(id), purpose: action('carry', {
      object: noun('profile', { modifier: 'matching' }), destination: { preposition: 'to', term: to },
      ...(next !== target ? { purpose: action('approach', { object: noun('receiver') }) } : {}) }) }));
    expected = check(relate('while', action('move', { subject: profile, destination: { preposition: 'to', term: to } }), stableHeights));
  } else {
    why[0] = action('share', { subject: pair(profile, open), object: heights(receiver), destination: where });
    why.push(action('use', { object: input(id), purpose: action('insert', { object: noun('profile'),
      destination: { preposition: 'into', term: noun('receiver') } }) }));
    expected = check(relate('when', action('disappear', { subject: noun('gap', { plural: true }), destination: where }),
      action('fill', { subject: noun('profile'), object: noun('receiver') })));
  }
  return choiceRationale('profile-transfer.bound-' + phase + '.v1', sentences(...why),
    { ...f, command, source, next, bands }, evidence, { expected });
}
