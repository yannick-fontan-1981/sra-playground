# U927d · Effet de l'anticipation d'une paire nouvelle

[Hypothèses](U927-protocole.md) · [Prévisions et ordres engagés](U927-engagements.md) · [Retours, essais et retraits](evidence/U927d-contrasts.json.gz) · [Synthèse calculée](evidence/U927d-summary.json.gz) · [Évaluateur](../../scripts/unified/relational/independent-analysis.mjs)

**Résultat de laboratoire. Sur 156 cas distincts, la présélection réussit 94 cas, contre 85 quand le même calcul ne peut plus classer le premier essai. Les neuf gains se répartissent entre trois familles. Aucune perte face à ce témoin.** Il s'agit du lecteur expérimental A3 en C. Les observations sont des contrats déjà explicités. Le lecteur doit trouver la paire, le sens, les conditions utiles et la première opération. La formation des contrats à partir de pixels reste extérieure à ce test. Aucune décision de K+ natif n'a été modifiée.

## Unités et verdicts

| Épreuve | Cas du plan /160 | Cas après regroupement /156 |
|---|---:|---:|
| Réussite robuste après projection et réception | 98 | 94 |
| Prévision calculée mais privée du droit de classer | 85 | 85 |
| Aucune opération seule ne suffit, la paire libre inédite est prévue nécessaire, son ordre est correct et son exécution réussit | 90 | 86 |
| Même critère avec un seul ordre valide | 60 | 56 |
| Bénéfice de la présélection sur ces couples nécessaires | 13 | 9 |

Un gain robuste doit tenir dans les deux présentations et tous les retours compatibles. Les 40 tirages de base et leurs quatre contrastes produisent quatre répétitions paramétriques. Après regroupement, on exige la réussite sur toutes les copies d'une même description. Les 320 présentations contiennent 312 préfixes distincts. L'extension à 368 histoires concrètes inclut des incertitudes de réception. Les répétitions concernent la famille shared. Aucune indépendance statistique des quatre contrastes n'est postulée.

- **Avant projection.** Les 320 choix principaux portent sur des formes auparavant efficaces seules. Leur association figure dans 23 structures absentes des 45 structures historiques du périmètre. Le filtre de nouveauté ignore les simples changements de noms, de coût et de délai. Il ne prétend pas déceler toute équivalence sémantique. Sur les 368 histoires, 188 annonces certaines de complémentarité stricte sont correctes. Les 40 autres complémentarités réelles étaient indécidables ou non annoncées. Les 288 prédictions d'ordre déterminées sont correctes. 80 jugements restent ouverts.
- **Simulation.** La liberté de présélection change 118 premières listes ou ordres et 32 décisions initiales, abstention comprise. 236 projets sont développés contre 320 après retrait à facture de prévision égale. Les décisions de l'implémentation directe à hypothèses égales sont identiques. Le gain relève de l'inférence disponible.
- **Retour.** Sur les 368 histoires, 228 réussites contre 202. La recherche rétrospective avec accès au retour réel en trouve 244, dont 228 exigent deux opérations. Les 16 écarts sont huit retards possibles de chain et huit de reuse. Le lecteur s'abstient également dans la jumelle défavorable, qui présente le même préfixe. Le couple lui était accessible mais le succès dépendait du temps de réception. Interdire le retour ramène les cas robustes à 8. Autoriser un troisième service n'en ajoute aucun.
- **Coût et contrôle de dommage.** 5 056 branches au total sur 320 présentations avant réception, pic 21 sur 32. 352 040 transitions de prévision, 16 564 de projection et 2 870 de réception. Après retrait du droit de classement, 352 040, 20 484 et 2 608. La prévision a donc exactement le même coût, les parcours diffèrent en aval. Une recherche de huit ordres sans présélection obtient 60 cas robustes en 1 356 projets, avec moins de transitions totales sur les deux premières phases. Le résultat de couverture ne suffit pas à démontrer un avantage de vitesse. Les essais ont partagé la machine avec le banc de développement.

## Où l'anticipation est utile

| Famille | Avec classement sur 16 | Retrait sur 16 | Paires nécessaires bien anticipées |
|---|---:|---:|---:|
| Préserver la seconde sortie, carry | 8 | 8 | 8 |
| Produire deux sorties avec un intermédiaire, chain | 8 | 8 | 4 |
| Partager une ressource, shared | 16 | 8 | 16 |
| Préserver par substitution, keep | 8 | 8 | 8 |
| Rétablir une origine, restore | 14 | 13 | 14 |
| Deux résultats à durées différentes, split | 16 | 12 | 16 |
| Retour sous contrainte, return | 4 | 4 | 4 |
| Origines distinctes, sources | 12 | 12 | 12 |
| Maintenir l'intermédiaire, reuse | 4 | 4 | 4 |
| Retour par un autre appui, residual | 8 | 8 | 4 |

Sur les cas paramétriques distincts les gains sont de quatre dans shared, quatre dans split et un dans restore. Sept tirages de base sont concernés avant regroupement. Les premières paires effectivement nécessaires réalisent 14 signatures. L'action utile peut changer même si les deux rangements retrouvent le même couple.

**Exemple vérifiable.** Présentation 14 et histoire 16, indices commençant à zéro. Deux opérations ont besoin d'une même preuve. L'opération 85 la consomme, 83 la laisse disponible. Avant toute projection commune, le lecteur annonce qu'il faut inverser sa paire 85 puis 83. L'ordre 83 puis 85 réussit en cinq unités de temps. L'inaction et les deux opérations seules échouent. Avec l'autre classement, la seule projection disponible est consacrée à l'ordre commençant par 85. Il échoue en prévision et aucun geste n'est émis. Les quatre droits donnent 0, 0, 0, 1. L'effet conjoint est +1. Sur huit autres histoires, forcer les deux opérations est dommageable alors qu'une seule aurait réussi. La disponibilité d'une paire doit rester distincte de l'obligation de l'appliquer.

Les retraits de la force, des pertes intermédiaires, de l'identité, de la durée ou de la réception prévue laissent respectivement 55, 82, 89, 94 et 94 cas robustes sur 160. Ces écarts se recouvrent. Ils ne s'additionnent pas. Les 98 cas robustes obtenus égalent le nombre de cas où une suite de deux opérations existe dans toutes les histoires. La réussite n'est pas universelle, y compris sur les retours favorables.

## Traçabilité

[Gel du générateur](https://github.com/yannick-fontan-1981/sra-playground/commit/f82031c9cdbe9366552c041d676c3b1b85f59fab) · [T0](https://github.com/yannick-fontan-1981/sra-playground/commit/33f72ed1fdecce4e212e88d4d5505d5aa7b86bd0) · [T1](https://github.com/yannick-fontan-1981/sra-playground/commit/991af30434b81396ac77a2b03046903ef2a863ff). Reproduction à froid des trois archives et du bilan, empreintes identiques, 15 tests réussis. Aucune diffusion de résultats de C vers un épisode natif.

~~~sh
node --test --test-concurrency=1 tests/unified/contract-apparatus.test.mjs tests/unified/anticipate-services.test.mjs tests/unified/contract-ledger.test.mjs tests/unified/independent-vocabulary.test.mjs tests/unified/independent-analysis.test.mjs
node scripts/unified/relational/independent-forecast.mjs f82031c9cdbe9366552c041d676c3b1b85f59fab
node scripts/unified/relational/independent-decision.mjs f585a360936a88cbb3bcf1dc00d15e7e407fe7d9771323dd5bf351b4f57de8dd
node scripts/unified/relational/independent-verdict.mjs eee2ec4486e540ce23e6e40a06466d6fc849168a24a1fb6ef366a856cc6d02b6
node scripts/unified/relational/independent-analysis.mjs
~~~
