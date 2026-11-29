import { familyNames, families } from './generator.mjs';
export const variants = ['optimistic-v0', 'universal'];
const sum = (values, fn) => values.reduce((total, value) => total + fn(value), 0);
const dist = values => { const sorted = values.filter(v => v !== null && v !== undefined).sort((a,b)=>a-b); return {
  count: sorted.length, minimum: sorted[0] ?? null, median: sorted.length ? sorted[Math.floor(sorted.length/2)] : null,
  maximum: sorted.at(-1) ?? null, mean: sorted.length ? sum(sorted, v=>v)/sorted.length : null }; };
function arm(rows, variant) {
  const runs = rows.flatMap(row=>row.result.worlds.map(w=>w.runs[variant]));
  return { situations: rows.length, worlds: runs.length,
    successfulSituations: rows.filter(r=>r.result.worlds.every(w=>w.runs[variant].success)).length,
    verifiedCrossings: runs.filter(r=>r.success).length, officialSimulatedWins: sum(runs,r=>r.officialSimulatedWins),
    nativeVictories: 0, failedCrossings: sum(runs,r=>r.audit.unsafeCrossings),
    predictionRefutations: sum(runs,r=>r.audit.predictionErrors.filter(e=>e.reason==='prediction-refuted').length),
    evidenceViolations: sum(runs,r=>r.audit.evidenceErrors?.length??0), replayMismatches: runs.filter(r=>!r.audit.executionValid).length,
    executedFutureValues: sum(runs,r=>sum(r.audit.predictions,p=>p.testedValues)),
    verifiedFutureValues: sum(runs,r=>sum(r.audit.predictions,p=>p.matchedValues)),
    firstUsefulPrediction: dist(runs.map(r=>r.audit.firstUsefulPrediction?.time)),
    missedWindows: sum(runs,r=>r.audit.missedWindows), actualRisksAvoided: sum(runs,r=>r.audit.actualRisksAvoided),
    episodesWithAvoidedRisk: runs.filter(r=>r.audit.actualRisksAvoided>0).length,
    preparationsWhileWaiting: sum(runs,r=>r.audit.preparationsWhileWaiting),
    suspendedThenCrossed: runs.filter(r=>r.success&&r.trace.some(t=>t.decision.suspended.length>0&&t.receipt.kind!=='cross')).length,
    unresolvedCausalClassAtFinish: runs.filter(r=>r.success&&r.causalKinds.length>1).length,
    commands: sum(runs,r=>r.commands), gameTicks: sum(runs,r=>r.gameTicks), wallMs: sum(runs,r=>r.wallMs),
    searchStates: sum(runs,r=>r.expanded), maxCommands: Math.max(0,...runs.map(r=>r.commands)),
    maxGameTicks: Math.max(0,...runs.map(r=>r.gameTicks)), maxSearchStates: Math.max(0,...runs.map(r=>r.expanded)) };
}
export function summarize(rows) {
  const positive=rows.filter(r=>!r.spec.negative), negative=rows.filter(r=>r.spec.negative);
  const ablations=positive.flatMap(r=>r.result.worlds.map(w=>({family:r.spec.family,ablation:w.ablation}))).filter(r=>r.ablation);
  const successful=ablations.filter(r=>r.ablation.changed&&r.ablation.valid);
  const report={scope:'generated component execution; prototype V0 is not frozen full native SIC',
    count:positive.length,negativeCount:negative.length,worlds:sum(positive,r=>r.spec.worlds.length),
    certified:positive.filter(r=>r.certificate.accepted).length,
    diagnosticsProvedInfeasible:negative.filter(r=>!r.certificate.accepted && r.certificate.worlds?.every(w=>!w.solvable&&!w.stateBudgetExhausted)).length,
    variants:Object.fromEntries(variants.map(v=>[v,arm(positive,v)])),
    diagnostics:Object.fromEntries(variants.map(v=>[v,arm(negative,v)])),
    byFamily:Object.fromEntries(families.filter(f=>positive.some(r=>r.spec.family===f)).map(f=>[f,{
      name:familyNames[f],...Object.fromEntries(variants.map(v=>[v,arm(positive.filter(r=>r.spec.family===f),v)]))
    }])),
    firstDifferences:positive.filter(r=>r.result.firstDifference).length,
    ablations:{attemptedWorlds:ablations.length,attempts:sum(ablations,r=>r.ablation.attempts.length),
      changed:successful.length,invalid:ablations.filter(r=>r.ablation.changed&&!r.ablation.valid).length,
      noChange:ablations.filter(r=>!r.ablation.changed).length,
      families:[...new Set(successful.map(r=>r.family))],
      preservedAccess:successful.filter(r=>r.ablation.ablatedSuccess).length,
      resumedCrossing:successful.filter(r=>r.ablation.resumedCrossing).length,
      extraCommands:dist(successful.map(r=>r.ablation.extraCommands))},
    invariance:{checked:positive.filter(r=>r.invariance).length,failed:positive.filter(r=>r.invariance&&!r.invariance.identicalPublicTrace).length},
    pairedSituations:positive.filter(r=>r.spec.worlds.length>1).map(r=>({id:r.spec.id,oracleExperiment:r.result.distinguishability,
      executedSeparation:r.executedSeparation})),
    boundedIndiscernibility:negative.filter(r=>r.spec.worlds.length>1).map(r=>({id:r.spec.id,budget:r.spec.budget,
      oracle:r.result.distinguishability,remaining:r.result.worlds.map(w=>w.runs.universal.remaining),
      safeProgress:r.result.worlds.map(w=>({prepared:w.runs.universal.trace.at(-1)?.after.prepared??0,
        commands:w.runs.universal.commands,ticks:w.runs.universal.gameTicks,terminal:w.runs.universal.terminal}))})),
    limits:{nativeIntegration:'constructed V6 tickets are tested separately; EVAS/G50T are unchanged native witnesses',
      inductive:'finite universal vocabulary with explicit bounds; surviving classes remain hypotheses',
      simulatedWins:'a simulated crossing emits score1; it is not a native game victory',
      reserves:'no reserved SS08–SS25 or independent reserve used'},
  };
  return report;
}
export function markdown(report) {
  const a=report.variants['optimistic-v0'],b=report.variants.universal;
  const lines=['# P14 — premier cycle causal','',
    `Source mesurée : \`${report.sourceSha}\`. Graine : \`${report.seed}\`.`,
    '',`**${report.certified}/${report.count} situations certifiées**, ${report.worlds} mondes de développement. ${report.negativeCount} diagnostics de budget séparés.`,
    '', 'V0 désigne le prototype optimiste du nouveau composant ; ce n’est pas le moteur SIC natif figé.',
    '', '| Famille | Quota | Franchissements V0 | Franchissements corrigés | Prévisions réfutées V0 → corrigé |',
    '| --- | ---: | ---: | ---: | ---: |'];
  for(const [f,x] of Object.entries(report.byFamily))lines.push(`| ${x.name} | ${x.universal.situations} | ${x['optimistic-v0'].verifiedCrossings}/${x.universal.worlds} | ${x.universal.verifiedCrossings}/${x.universal.worlds} | ${x['optimistic-v0'].predictionRefutations} → ${x.universal.predictionRefutations} |`);
  lines.push('', '| Mesure (mondes cumulés) | V0 | Corrigé |','| --- | ---: | ---: |');
  for(const [label,key] of [['Franchissements vérifiés','verifiedCrossings'],['Victoires du simulateur','officialSimulatedWins'],['Traversées dangereuses exécutées','failedCrossings'],['Valeurs futures vérifiées','verifiedFutureValues'],['Fenêtres exploitables ratées','missedWindows'],['Risques réels évités par décision suspendue','actualRisksAvoided'],['Préparations pendant attente','preparationsWhileWaiting'],['Suspensions suivies de franchissement','suspendedThenCrossed'],['Gestes','commands'],['Ticks de jeu','gameTicks'],['États de recherche cumulés','searchStates']]) lines.push(`| ${label} | ${a[key]} | ${b[key]} |`);
  lines.push('',`Première prédiction utile (ticks) : ${JSON.stringify(b.firstUsefulPrediction)}.`,
    '',`Ablations historiques : ${report.ablations.changed} changements exécutés validés, dans ${report.ablations.families.length} mécaniques ; ${report.ablations.preservedAccess} accès retrouvés, ${report.ablations.noChange} sans changement isolé.`,
    `L’observation courante, le checkpoint physique et le budget restant sont conservés. Un rejeu sans retrait reproduit le parcours original.`,
    '',`Invariance : ${report.invariance.checked} transformations hors quota, ${report.invariance.failed} différences de trace publique normalisée.`,
    '', `Temps mural cumulé des épisodes (hors oracle/ablations) : V0 ${(a.wallMs/1000).toFixed(3)} s ; corrigé ${(b.wallMs/1000).toFixed(3)} s. Ce temps ne remplace pas les ticks de jeu.`,
    '', '## Portée', '',
    'Les observations et franchissements sont vérifiés par un interpréteur indépendant. Les prédictions sont enregistrées avant leur retour, avec prémisses, période de validité et invalidations. Une prédiction réfutée ne supprime pas une victoire réellement obtenue.',
    `${b.unresolvedCausalClassAtFinish} épisodes réussis conservent plusieurs classes causales compatibles : leur preuve porte sur la décision sûre commune, pas sur une cause unique.`,
    'Les traces JSON conservent les expériences manquantes et le travail sûr restant dans les cas indiscernables. Les tickets V6 construits et les témoins EVAS/G50T ont des bilans distincts. Aucun jeu réservé n’est exécuté.',
    '', '## Graines de développement', '', '| Famille | Graine |','| --- | ---: |');
  for(const [f,seed]of Object.entries(report.familySeeds??{})) lines.push(`| ${f} | ${seed} |`);
  return lines.join('\n')+'\n';
}
