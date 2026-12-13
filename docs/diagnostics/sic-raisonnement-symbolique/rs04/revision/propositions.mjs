import { supposer } from '../supposer.mjs';
import { review } from '../../../../../src/sic/inner-voice-common.ts';
import { zone } from '../ss11/arbitrer.mjs';
import { projectRelayReflection, relayGateClosed } from '../../../../../src/sic/observed-relay-plan.ts';

function hypothèse(trace, source, id, prédicat, faits) {
  const indices = faits.map((fait) => ({ ref: source, fait: fait.map(String), contexte: source, instant: 1 }));
  const h = supposer(indices, { contexte: source, instant: 1 }).find(
    (h) => h.id === id && h.attendu[0] === prédicat && h.statut === 'possible',
  );
  if (!h) return false;
  trace.règles.push({ id, source, faits, attendu: h.attendu, concurrent: h.concurrent });
  return true;
}

// Chaque déduction relit les verdicts courants de ses parents. Une prémisse
// retirée suspend ses descendants, y compris un ancien conseil d'action.
export function examiner(base, propositions) {
  const faits = { ...base },
    journal = [];
  for (const { id, besoins, essai, témoin } of propositions) {
    if (Object.hasOwn(faits, id)) throw Error('Proposition dupliquée');
    const avis = review({
      premises: faits,
      claims: [{ id, needs: besoins, tested: essai, witness: témoin }],
      goal: id,
      boundary: true,
      handled: false,
    });
    faits[id] = avis.propose.keep.includes(id);
    journal.push({
      id,
      verdict: avis.verdicts[id],
      manque: avis.missing[id],
      rouvrir: avis.propose.reopen.includes(id),
    });
  }
  return { faits, journal };
}
export function anticiper(m, p, line, trace) {
  const { source } = trace;
  const change = line.find(
    (t) =>
      t.before.actors[p.z] === m.plate &&
      t.before.loads.includes(p.charge) &&
      t.after.loads.includes(m.plate) &&
      t.after.actors[p.z] === p.charge,
  );
  if (!change) return;
  const commande = 'contact@' + m.plate;
  const liens = m.gates.every((g) =>
    hypothèse(trace, source, 'C08', 'actifSousAppui', [
      ['commande', commande],
      ['variable', 'porte@' + g.cell],
      ['marque', commande, trace.preuve.teinte],
      ['marque', 'porte@' + g.cell, trace.preuve.teinte],
    ]),
  );
  const relève = hypothèse(trace, source, 'C19', 'fonctionMaintenue', [
    ['contact', commande],
    ['occupe', 'acteur@' + p.z, commande],
    ['compatible', 'charge@' + p.charge, commande],
  ]);
  const expérience = hypothèse(trace, source, 'C13', 'départage', [
    ['prévoit', 'impulsion', p.sonde, 'appui@' + p.pont],
    ['prévoit', 'inerte', p.sonde, 'charge@' + p.bloc],
    ['disponible', p.sonde],
  ]);
  const préserve = hypothèse(trace, source, 'C27', 'préserve', [
    ['satisfaite', 'accès', commande],
    ['insatisfaite', 'accès', 'but@' + p.but],
  ]);
  const base = { liens, relève, expérience, préserve };
  const propositions = [
    {
      id: 'ouverture',
      besoins: ['liens', 'relève'],
      essai: true,
      témoin: m.gates.every((g) => !relayGateClosed(g, change.after, m.plate)),
    },
    {
      id: 'essai',
      besoins: ['ouverture', 'expérience'],
      essai: true,
      témoin: line.at(-1).after.actors[p.z] === p.sonde,
    },
    { id: 'pont', besoins: ['essai'], essai: false, témoin: null },
    {
      id: 'commandeNécessaire',
      besoins: ['ouverture', 'préserve'],
      essai: true,
      témoin: !zone(m, line[0].before.actors[p.w], []).has(p.g),
    },
    { id: 'maintenir', besoins: ['commandeNécessaire'], essai: true, témoin: true },
  ];

  const avis = examiner(base, propositions);
  trace.avant = {
    base,
    propositions,
    journal: avis.journal,
    échange: line.indexOf(change),
    commande,
    charge: p.charge,
  };
  return avis.faits.essai && avis.faits.maintenir;
}

export function réexaminer(m, s, p, trace, source, mode) {
  const { base, propositions, commande } = trace.avant;
  const acteur = s.actors[p.z],
    hypothèses = structuredClone(propositions);
  const essai = hypothèses.find((c) => c.id === 'pont');
  essai.essai = true;
  essai.témoin = s.supports.includes(p.pont) && !s.loads.includes(p.bloc);
  const libre = (q) =>
    zone(m, acteur, [
      ...q.supports.map((cell) => ({ cell })),
      ...m.gates.filter((g) => g.closedWhenPressed && g.control === p.sonde),
    ]).has(p.but);
  const acquis = (q) => q.actors[p.w] === p.g;
  const projection = projectRelayReflection(m, s, m.activeActor);
  const fermeture =
    projection && m.gates.filter((g) => g.control === m.plate && relayGateClosed(g, projection.after, m.plate));
  const réemploi =
    projection &&
    s.loads.includes(m.plate) &&
    !projection.after.loads.includes(m.plate) &&
    !s.supports.includes(p.appui) &&
    projection.after.supports.includes(p.appui) &&
    projection.projected.includes(p.appui);
  const lien =
    fermeture?.length > 0 &&
    fermeture.every((g) =>
      hypothèse(trace, source, 'C25', 'désactivation', [
        ['actif', 'porte@' + g.cell],
        ['actif', commande],
        ['libérable', commande],
        ['indiceLien', commande, 'porte@' + g.cell],
      ]),
    );
  const moyen =
    réemploi &&
    !libre(s) &&
    hypothèse(trace, source, 'C28', 'admisAprès', [
      ['requiert', 'franchir@' + p.but, 'appui@' + p.appui],
      ['manque', 'appui@' + p.appui],
      ['produit', 'transférer@' + m.plate, 'appui@' + p.appui],
    ]);
  // Comparaison à pose identique. Un accès déjà consommé peut perdre sa
  // fonction, même si le lien de causalité avec le dispositif reste vrai.
  const retrait = projection && {
    depuis: acteur,
    conserver: libre(s),
    retirer: libre(projection.after),
    butsConservés: acquis(s) && acquis(projection.after),
    fermetures: fermeture.map((g) => g.cell),
  };
  if (mode !== 'sans-révision') {
    const ancien = hypothèses.find((c) => c.id === 'commandeNécessaire');
    ancien.essai = !!retrait;
    ancien.témoin = retrait ? !retrait.butsConservés || !retrait.retirer : null;
  }
  const bilan = examiner(base, hypothèses);
  const révoqué = bilan.journal.some((c) => c.id === 'commandeNécessaire' && c.verdict === 'contradicted');
  const ressources = {
    ...bilan.faits,
    révoqué,
    lien,
    moyen,
    successif: mode !== 'sans-réaffectation' && !!réemploi,
  };
  const suite = [
    {
      id: 'réaffecter',
      besoins: ['pont', 'révoqué', 'lien', 'moyen', 'successif'],
      essai: !!retrait,
      témoin: retrait ? retrait.retirer && !retrait.conserver && retrait.butsConservés : null,
    },
  ];
  const choix = examiner(ressources, suite);
  trace.après = { source, retrait, hypothèses, ressources, suite, journal: [...bilan.journal, ...choix.journal] };
  return choix.faits;
}
