import { expectedCoherences, type VisibleRelation } from './expected-coherences.ts';
import { anticipateUse, type Link } from './inner-voice-prerequisite.ts';

export type AccessQuestion = ReturnType<typeof expectedCoherences> extends Generator<infer T> ? T : never;
export type AccessRule = 'C09' | 'C21' | 'C26' | 'C28';
export function accessQuestions(
  source: string,
  relations: readonly (readonly string[])[],
  without?: AccessRule,
) {
  const facts: VisibleRelation[] = relations.map((terms) => ({ source, terms }));
  return [...expectedCoherences(source, facts)].filter((q) => q.id !== without);
}

// Keep the distinction between a possible sequence and the stronger claim
// that the second operation needs the first. The reader supplies the state,
// including null when no reliable observation of the condition is available.
export function preparation(
  source: string,
  consumer: string,
  required: string,
  present: boolean | null,
  offer: { producer: string; produces: string } | undefined,
  without?: AccessRule,
) {
  const facts = [['requiert', consumer, required]];
  if (offer) facts.push(['produit', offer.producer, offer.produces]);
  if (present === false) facts.push(['manque', required]);
  const questions = accessQuestions(source, facts, without);
  if (!offer) return { questions };
  const producer = offer.producer;
  const links: Link[] = questions.map((q) => ({
    id: q.id,
    contexte: source,
    roles: { T: producer, X: required, U: consumer },
    attendu: q.forecasts[0]!,
    sources: [q.evidence.map((e) => JSON.stringify([source, ...e.terms]))],
  }));
  const use = anticipateUse({ scope: source, start: source, producer, condition: required, consumer }, links);
  return { questions, ...(use ? { use } : {}) };
}

export function opening(
  source: string,
  blocked: readonly string[],
  commands: readonly string[],
  links: readonly (readonly [string, string])[],
  without?: AccessRule,
) {
  const facts = [
    ...blocked.map((p) => ['bloqué', p]),
    ...commands.map((c) => ['commande', c]),
    ...links.map(([c, p]) => ['indiceLien', c, p]),
  ];
  return accessQuestions(source, facts, without);
}

export function opportunity(
  source: string,
  opened: readonly string[],
  interactions: readonly (readonly [string, string])[],
  without?: AccessRule,
) {
  return accessQuestions(
    source,
    [...opened.map((a) => ['nouvelAccès', a]), ...interactions.map(([t, a]) => ['interaction', t, a])],
    without,
  );
}
