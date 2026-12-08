import type { ControlHoldingClaim } from '../logos-engine/v6-control-language.ts';
import { colorName } from './contact-discoveries.ts';

type ControlNoun = 'reflector' | 'marked square' | 'passage' | 'actor';
type ControlVerb = 'keep' | 'leave' | 'pull';
const pastTense: Readonly<Record<ControlVerb, string>> = { keep: 'kept', leave: 'left', pull: 'pulled' };
const nounPhrase = (noun: ControlNoun, adjective?: string) => ['the', adjective, noun].filter(Boolean).join(' ');
const materialHolding = {
  subject: 'holder', verb: 'keep', object: 'passage', result: 'open',
  circumstance: { connector: 'while', subject: 'departing', verb: 'leave', object: 'control' },
} as const;

export function controlHoldingSentence(claim: ControlHoldingClaim, palette: readonly string[] = []) {
  const frame = materialHolding;
  const nouns = { holder: claim.holder.kind, passage: 'passage', departing: 'actor', control: 'marked square' } as const;
  const accent = palette[claim.accentInk] ? colorName(claim.accentInk, palette) : undefined;
  const subject = nounPhrase(nouns[frame.subject]);
  const verb = pastTense[frame.verb];
  const object = nounPhrase(nouns[frame.object], accent);
  const result = frame.result;
  const { connector, subject: actor, verb: motion, object: mark } = frame.circumstance;
  const label = palette.length > claim.departingInk ? colorName(claim.departingInk, palette) : 'controlled';
  const actorPhrase = nounPhrase(nouns[actor], label), markPhrase = nounPhrase(nouns[mark], accent);
  const circumstance = (claim.pull ? ['when', actorPhrase, pastTense.pull, 'it', 'onto', markPhrase]
    : [connector, actorPhrase, pastTense[motion], markPhrase]).join(' ');
  const body = [subject, verb, object, result, circumstance].join(' ');
  return { sentence: body.charAt(0).toUpperCase() + body.slice(1) + '.', subject, verb, object, result, circumstance };
}
