import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { P05AcquisitionLedger } from '../src/sic/p05-acquisition.ts';
import { P05_FAMILIES, behaviorSignature, createLaboratory, generateP05Situation, publicExperiment,
  publicProjection, randomSource } from './sic-p05-laboratory.mjs';
import { certifyP05 } from './sic-p05-oracle.mjs';
import { validateClaims } from './sic-p05-compare.mjs';
import { families, generateScenario, seededDraw, structuralSignature } from './p07-access/generator.mjs';
import { planAccess } from './p07-access/candidate.mjs';
import { certify } from './p07-access/comparator.mjs';
import { executePolicy } from './p07-access/runtime.mjs';
import { oracleReplay } from './p07-access/oracle.mjs';
import { FAMILIES, generateCase, signature } from './sic-p14/generator.mjs';
import { certifyPolicy } from './sic-p14/oracle.mjs';
import { runEpisode } from './sic-p14/compare.mjs';
import { compareMechanic, development, reserved, generateMechanic, mechanicSignature, oracleMechanic } from './sic-effect-mechanics.mjs';
import { decisionAdapters } from './sic-recursive-decision-adapters.mjs';
import { observationAdapters } from './sic-recursive-observation-adapters.mjs';

export const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

const adapters = {
  ...decisionAdapters,
  ...observationAdapters,
  P05: {
    development: P05_FAMILIES.slice(0, -2).map(item => item.id),
    qualification: P05_FAMILIES.slice(-2).map(item => item.id),
    generate: (family, seed, i, draw) => generateP05Situation(family, draw, i),
    signature: behaviorSignature,
    certify: certifyP05,
    accepted: certificate => certificate.solvable,
    evaluate(spec, certificate) {
      const projection = publicProjection(spec);
      const terrain = createLaboratory(spec);
      const ledger = new P05AcquisitionLedger({ maxLatency: projection.maxLatency, priorClaims: projection.priorClaims });
      const commands = publicExperiment(projection);
      assert.deepEqual(commands, certificate.policy);
      const history = commands.map(command => terrain.step(structuredClone(command)));
      assert.deepEqual(history, certificate.history);
      for (const receipt of history) ledger.addReturn(structuredClone(receipt));
      const claims = ledger.claims();
      return { pass: validateClaims(spec, history, claims, certificate.expectedAcquisitions).complete,
        commands: commands.length, claims: claims.length };
    },
  },
  P07: {
    development: families.slice(0, -2),
    qualification: families.slice(-2),
    generate: (family, seed, i, draw) => generateScenario(family, draw, { seed, index: i }),
    signature: structuralSignature,
    certify,
    accepted: certificate => certificate.accepted,
    evaluate(spec) {
      const plan = planAccess(spec);
      const attempts = spec.initial.map((_, world) => {
        const played = executePolicy(spec, plan.policy, { world });
        const audit = oracleReplay(spec, played.steps, { world });
        return { pass: audit.valid && audit.accessVerified && audit.goalAtEnd, commands: played.commands };
      });
      return { pass: attempts.every(attempt => attempt.pass), commands: Math.max(...attempts.map(a => a.commands)),
        states: plan.explored };
    },
  },
  P14: {
    development: FAMILIES.slice(0, -2),
    qualification: FAMILIES.slice(-2),
    generate: (family, seed, i) => generateCase(family, i + 1, seed),
    signature,
    certify: spec => certifyPolicy(spec, { includePolicy: false }),
    accepted: certificate => certificate.solvable,
    evaluate(spec) {
      const episodes = spec.worlds.map((_, world) => runEpisode(spec, world, 'candidate', { meterSearch: true }));
      return { pass: episodes.every(episode => episode.success), commands: Math.max(...episodes.map(e => e.metrics.gestures)),
        temporalWitnesses: episodes.reduce((total, episode) => total + episode.metrics.confirmed, 0),
        supportedStops: episodes.filter(episode => episode.supportedStop).length };
    },
  },
  P09: {
    development, qualification: reserved,
    generate: (family, seed, i, draw) => generateMechanic(family, draw, true),
    signature: mechanicSignature,
    certify: oracleMechanic,
    accepted: certificate => certificate !== null,
    evaluate(spec, certificate) {
      const result = compareMechanic(spec, { includeBaseline: false });
      return { pass: !result.invalid && result.commands === certificate, commands: result.commands };
    },
  },
};
export const generatedPrimitives = Object.freeze(Object.keys(adapters).sort());

export function* pilotCases(primitive, split, count, seed) {
  const adapter = adapters[primitive];
  if (!adapter || !adapter[split]) throw new Error('Unknown pilot or split');
  const families = adapter[split];
  const draws = new Map(families.map((family, i) => {
    const familySeed = (seed ^ Math.imul(i + 1, 0x9e3779b5)) >>> 0;
    return [family, primitive === 'P05' ? randomSource(familySeed) : seededDraw(familySeed)];
  }));
  const seen = new Set();
  const indexes = new Map(families.map(family => [family, 0]));
  for (let ordinal = 0; ordinal < count; ordinal++) {
    const family = families[ordinal % families.length];
    for (let attempt = 0; ; attempt++) {
      if (attempt === 5000) throw new Error('Certified cases exhausted for ' + family);
      const index = indexes.get(family);
      indexes.set(family, index + 1);
      const spec = adapter.generate(family, seed, index, draws.get(family));
      const signature = digest(adapter.signature(spec));
      if (seen.has(signature)) continue;
      const certificate = adapter.certify(spec);
      if (!adapter.accepted(certificate)) continue;
      seen.add(signature);
      yield { primitive, family, index, signature, ...adapter.evaluate(spec, certificate) };
      break;
    }
  }
}
