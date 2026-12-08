import type { ControlHoldingClaim } from '../logos-engine/v6-control-language.ts';
import { colorName } from './contact-discoveries.ts';

type ControlNoun = 'reflector' | 'marked square' | 'passage' | 'piece';
type ControlVerb = 'keep' | 'leave';
const pastTense: Readonly<Record<ControlVerb, string>> = { keep: 'kept', leave: 'left' };
const nounPhrase = (noun: ControlNoun, adjective?: string) => ['the', adjective, noun].filter(Boolean).join(' ');
const materialHolding = {
  subject: 'holder', verb: 'keep', object: 'passage', result: 'open',
  circumstance: { connector: 'while', subject: 'departing', verb: 'leave', object: 'control' },
} as const;

export function controlHoldingSentence(claim: ControlHoldingClaim, palette: readonly string[] = []) {
  const frame = materialHolding;
  const nouns = { holder: claim.holder.kind, passage: 'passage', departing: 'piece', control: 'marked square' } as const;
  const subject = nounPhrase(nouns[frame.subject]);
  const verb = pastTense[frame.verb];
  const object = nounPhrase(nouns[frame.object]);
  const result = frame.result;
  const { connector, subject: actor, verb: motion, object: mark } = frame.circumstance;
  const label = palette.length > claim.departingInk ? colorName(claim.departingInk, palette) : 'controlled';
  const circumstance = [connector, nounPhrase(nouns[actor], label), pastTense[motion], nounPhrase(nouns[mark])].join(' ');
  const body = [subject, verb, object, result, circumstance].join(' ');
  return { sentence: body.charAt(0).toUpperCase() + body.slice(1) + '.', subject, verb, object, result, circumstance };
}
