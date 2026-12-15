import document from './v6/handle.drm.json' with { type: 'json' };
import { isJsonObject } from './canonical.ts';
import { NativeDrmRegistry, projectDeclaredAlternatives } from './v6-drm-projector.ts';

export type HandlePredicate =
  | 'candidate'
  | 'coupled'
  | 'separated'
  | 'stationary'
  | 'rotated'
  | 'extended'
  | 'fixed'
  | 'carried'
  | 'joint';
export type HandleFact = {
  predicate: HandlePredicate;
  site: number;
  body: number;
  source: string;
  rule: string;
};
type Bindings = { site: number; body: number; source: string };
const hash = '3173d1fbb2bcd2949970738f5a7c68a8aa384fa3e6ee1982d6caff8556a1819f';
async function register() {
  const drm = new NativeDrmRegistry();
  await drm.registerSource(JSON.stringify(document), hash);
  drm.seal();
  return (
    predicate: HandlePredicate,
    b: Bindings,
    facts: Record<string, boolean>,
  ): HandleFact | undefined => {
    const { site, body, source } = b;
    if (!source || ![site, body].every((n) => Number.isSafeInteger(n) && n >= 0 && n < 4096)) return;
    const id = 'sic.handle.' + predicate,
      rule = id + '.visible';
    const result = projectDeclaredAlternatives({
      drm,
      selection_policy_ref: id,
      alternative_refs: [],
      descriptive_facts: { ...facts, observed_body: body, observed_site: site, observed_ref: source },
    });
    const a = result.alternative_facts.handle_reading;
    if (
      !result.has_declared_eligibility_matches ||
      !result.projection_refs.includes(rule) ||
      !isJsonObject(a) ||
      a.predicate_ref !== id ||
      a.site_cell !== site ||
      a.body_cell !== body ||
      a.evidence_ref !== source
    )
      return;
    return { predicate, site, body, source, rule };
  };
}
let loaded: ReturnType<typeof register> | undefined;
export const loadHandlePolicy = () => (loaded ??= register());
export type HandlePolicy = Awaited<ReturnType<typeof register>>;
export function observeHandle(
  policy: HandlePolicy,
  link: HandleFact,
  transition: {
    before: string;
    after: string;
    sameLevel: boolean;
    actor: number;
    nextActor: number;
    nextBody: number;
    unique: boolean;
    contact: boolean;
    contactAfter: boolean;
  },
) {
  const t = transition;
  if (
    link.predicate !== 'candidate' ||
    link.source !== t.before ||
    t.actor !== link.site ||
    ![t.nextActor, t.nextBody].every((n) => Number.isInteger(n) && n >= 0 && n < 4096)
  )
    return;
  const displacement = (from: number, to: number) =>
    [(to % 64) - (from % 64), (to >> 6) - (from >> 6)].join(',');
  const facts = {
    same_level: t.sameLevel,
    distinct_observations: t.before !== t.after,
    confirmed_contact: t.contact,
    actor_moved: t.actor !== t.nextActor,
    body_moved: link.body !== t.nextBody,
    unique_return: t.unique,
    contact_after: t.contactAfter,
    same_vector: displacement(t.actor, t.nextActor) === displacement(link.body, t.nextBody),
  };
  const matches = (['coupled', 'separated', 'stationary'] as const).flatMap(
    (predicate) => policy(predicate, { site: link.site, body: link.body, source: t.after }, facts) ?? [],
  );
  if (matches.length === 1) return matches[0];
}
