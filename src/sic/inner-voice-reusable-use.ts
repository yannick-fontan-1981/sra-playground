import { learnRole, transferRole } from './inner-voice-role-transfer.ts';
import type { Preparation } from './inner-voice-use-chain.ts';

export type Interface = { shape: string; port: string; mark?: string };
function describe(use: Preparation, profile: Interface) {
  const { producer, condition, consumer } = use;
  const subject = JSON.stringify([use.start, consumer]);
  return {
    appearance: { ...profile, subject },
    input: producer,
    site: consumer,
    relations: [
      ['supplies', producer, condition],
      ['requires', subject, condition],
      ['targets', consumer, subject],
    ],
  };
}

// Generalize the premises at the time of the offer, only after a
// verified use has also shown that the produced condition persists.
export function learnReusableUse(read: Preparation, present: boolean | null, profile: Interface) {
  if (
    !profile.shape ||
    !profile.port ||
    !read.start ||
    !read.sources.includes(read.start) ||
    read.observations.some((x) => !x || x === read.start) ||
    new Set(read.observations).size !== read.observations.length ||
    present !== true ||
    read.status !== 'used' ||
    !read.priorMissing ||
    read.observations.length < 2 ||
    read.last !== read.observations.at(-1) ||
    !read.links.includes('C21') ||
    !read.links.includes('C28')
  )
    return;
  const { appearance, input, site, relations } = describe(read, profile);
  const before = read.start;
  const rule = learnRole(before, { input, subject: appearance.subject, site }, relations);
  return { rule, appearance, before, after: read.last, acquisition: read.observations[0]! };
}

export type LastingUse = NonNullable<ReturnType<typeof learnReusableUse>>;

export function tryReusableUse(learned: LastingUse | undefined, current: Preparation, profile: Interface) {
  if (
    !learned ||
    current.status !== 'proposed' ||
    !current.priorMissing ||
    !current.sources.includes(current.start) ||
    !current.links.includes('C21') ||
    !current.links.includes('C28') ||
    current.start === learned.before ||
    !learned.acquisition ||
    learned.acquisition === learned.before ||
    learned.acquisition === learned.after
  )
    return;
  return transferRole(learned, { ...describe(current, profile), source: current.start }, [
    { fact: 'acquired/' + learned.appearance.subject, ref: learned.acquisition },
  ]);
}
