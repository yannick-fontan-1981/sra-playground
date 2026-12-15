# Suivi des 57 scénarios de RS-05K.3

[Plan du chantier](README.md) · [Données, interventions et résultats attendus](conception/RS05K3-tests.json)

Le lot indique la première étape où toutes les assertions du scénario peuvent être vérifiées. Les contrôles précédents restent applicables. K.3f consolide les 57 verdicts. Les dix critères de K.3a sont suivis dans le plan, car plusieurs traversent les lots.

« Réussi » qualifie les assertions du test indiqué. Pour T56, le protocole de gel a bien été exécuté et [la mesure de transfert est négative](RESULTATS.md). Les contrats synthétiques, les contrôles hors ligne et les parties natives ont des portées distinctes. Le [contrôle des liens et empreintes](qualification.json) recense les reçus.

| ID | Lot | Question ou situation | État | Test | Preuve |
|---|---|---|---|---|---|
| T01 | K.3a | Deux ensembles appariés et complets | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T02 | K.3b | Deux objets de même signature. Une liaison d’effet à une échéance donnée est contredite par un retour recevable. | Réussi | [Test](../../../../tests/inner-voice-experiment.test.ts) | [Reçu](unit.json) |
| T03 | K.3a | Appariement plusieurs-à-un autorisé | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T04 | K.3a | Aucun indice discriminant entre deux objets | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T05 | K.3a | Cadre public fini avec une place requise vide et entièrement visible | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T06 | K.3a | Même vide mais place optionnelle | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T07 | K.3a | Même arrangement avec espace servant au passage | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T08 | K.3a | Place masquée ou hors champ | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T09 | K.3a | Structure en cours avant sa fenêtre de complétion | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T10 | K.3a | Absence d'un lien entre objets tous présents | Réussi | [Test](../../../../tests/sic-coverage-reasoning.test.ts) | [Reçu](unit.json) |
| T11 | K.3c | Réflexion vs translation prédisant des lieux différents | Réussi | [Test](../../../../tests/inner-voice-rivals.test.ts) | [Reçu](unit-c.json) |
| T12 | K.3c | Axe choisi arbitrairement pour ajuster un objet isolé | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T13 | K.3c | Asymétrie stable encodant un rôle | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T14 | K.3c | A seul et B seul ne satisfont pas le critère à leur échéance. A+B le satisfait dans trois essais comparables. | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T15 | K.3c | A seul réussit et A+B réussit | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T16 | K.3c | A+B échoue mais B puis A réussit | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T17 | K.3c | Interaction cause un changement esthétique sans possibilité nouvelle | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T18 | K.3c | Interaction ouvre une possibilité vérifiée sans crédit immédiat | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T19 | K.3c | Deux usages concurrents, action utile pour l'un et nuisible pour l'autre | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T20 | K.3c | A→B observé, B→A testable mais sans effet | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T21 | K.3c | A→B et B→A sous condition de phase | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T22 | K.3c | Cause commune fait varier A et B | Réussi | [Test](../../../../tests/inner-voice-relations.test.ts) | [Reçu](unit-c.json) |
| T23 | K.3b | C01 et C02 activées depuis la même racine | Réussi | [Test](../../../../tests/inner-voice-support.test.ts) | [Reçu](unit.json) |
| T24 | K.3b | Deux copies de mémoire/voix sous IDs différents | Réussi | [Test](../../../../tests/inner-voice-support.test.ts) | [Reçu](unit.json) |
| T25 | K.3b | Deux preuves alternatives indépendamment suffisantes | Réussi | [Test](../../../../tests/inner-voice-support.test.ts) | [Reçu](unit.json) |
| T26 | K.3b | Deux conclusions partagent une prémisse, troisième étrangère | Réussi | [Test](../../../../tests/inner-voice-support.test.ts) | [Reçu](unit.json) |
| T27 | K.3b | Justification circulaire A dépend de B, B dépend de A sans racine | Réussi | [Test](../../../../tests/inner-voice-support.test.ts) | [Reçu](unit.json) |
| T28 | K.3b | Deux racines distinctes mais même source perceptive biaisée | Réussi | [Test](../../../../tests/inner-voice-support.test.ts) | [Reçu](unit.json) |
| T29 | K.3b | Retour du mauvais ticket, ordre inversé ou ancienne session | Réussi | [Test](../../../../tests/inner-voice-experiment.test.ts) | [Reçu](unit.json) |
| T30 | K.3b | Retour absent, illisible ou trop tôt | Réussi | [Test](../../../../tests/inner-voice-experiment.test.ts) | [Reçu](unit.json) |
| T31 | K.3b | Hypothèse n'ayant été formulée qu'après le retour | Réussi | [Test](../../../../tests/inner-voice-experiment.test.ts) | [Reçu](unit.json) |
| T32 | K.3b | Prédiction contredite avec association d'objet ambiguë | Réussi | [Test](../../../../tests/inner-voice-experiment.test.ts) | [Reçu](unit.json) |
| T33 | K.3b | Même image après deux historiques aux phases distinctes | Réussi | [Test](../../../../tests/inner-voice-rivals.test.ts) | [Reçu](unit-c.json) |
| T34 | K.3b | Nouvelle portée après contradiction locale | Réussi | [Test](../../../../tests/inner-voice-experiment.test.ts) | [Reçu](unit.json) |
| T35 | K.3d | Expérience informative dont toutes les issues conservent la même politique optimale et la même valeur sur tout l’horizon comparé. | Réussi | [Test](../../../../tests/inner-voice-policy.test.ts) | [Reçu](unit-d.json) |
| T36 | K.3d | Expérience coûteuse face à un geste commun disposant d’une politique de continuation non anticipative réalisable dans les modèles comparés. | Réussi | [Test](../../../../tests/inner-voice-policy.test.ts) | [Reçu](unit-d.json) |
| T37 | K.3d | Action préférée par trois modèles mais fatale dans un quatrième vivant | Réussi | [Test](../../../../tests/inner-voice-policy.test.ts) | [Reçu](unit-d.json) |
| T38 | K.3d | Test discriminant impossible à observer | Réussi | [Test](../../../../tests/inner-voice-policy.test.ts) | [Reçu](unit-d.json) |
| T39 | K.3d | Test court consommant la dernière ressource requise ensuite | Réussi | [Test](../../../../tests/inner-voice-policy.test.ts) | [Reçu](unit-d.json) |
| T40 | K.3d | Test suivi d'undo visuel mais état fonctionnel différent | Réussi | [Test](../../../../tests/inner-voice-policy.test.ts) | [Reçu](unit-d.json) |
| T41 | K.3d | Budget de recherche réduit à zéro | Réussi | [Test](../../../../tests/inner-voice-policy.test.ts) | [Reçu](unit-d.json) |
| T42 | K.3c | Meilleure preuve ne change pas la commande émise par SIC | Réussi | [Test](../../../../tests/inner-voice-rivals.test.ts) | [Reçu](unit-c.json) |
| T43 | K.3b | Masquage preuve étrangère réellement présente | Réussi | [Test](withdrawal.mjs) | [Reçu](withdrawal.json) |
| T44 | K.3b | Référence de retrait inexistante | Réussi | [Test](withdrawal.mjs) | [Reçu](withdrawal.json) |
| T45 | K.3c | Deux mécanismes concurrentiels prédisent correctement le même effet | Réussi | [Test](../../../../tests/inner-voice-rivals.test.ts) | [Reçu](unit-c.json) |
| T46 | K.3c | Aucune hypothèse ne prédit le retour | Réussi | [Test](../../../../tests/inner-voice-rivals.test.ts) | [Reçu](unit-c.json) |
| T47 | K.3d | Métamorphoses licites de palette, géométrie et représentation. Covariance du choix unique et équivalence par orbites en cas de symétrie. | Réussi | [Test](covariance.mjs) | [Reçu](covariance.json) |
| T48 | K.3d | Même apparence, loi fonctionnelle différente | Réussi | [Test](../../../../tests/inner-voice-reuse.test.ts) | [Reçu](unit-d.json) |
| T49 | K.3d | Apparence différente et même structure de rôles | Réussi | [Test](arbitration.mjs) | [Reçu](arbitration.json) |
| T50 | K.3d | Structure géométrique transférée à un domaine de stock ou de dépendances | Réussi | [Test](../../../../tests/inner-voice-reuse.test.ts) | [Reçu](unit-d.json) |
| T51 | K.3d | Retrait de règle EBG, faits perceptifs inchangés | Réussi | [Test](reuse-reception.mjs) | [Reçu](reuse.json) |
| T52 | K.3d | Contre-exemple au schéma EBG avec exception contextuelle | Réussi | [Test](../../../../tests/inner-voice-reuse.test.ts) | [Reçu](unit-d.json) |
| T53 | K.3a | Mode observe et restitution désactivée | Réussi | [Test](integrity.mjs) | [Reçu](integrity.jsonl) |
| T54 | K.3a | Aperçu UI réitéré avant action | Réussi | [Test](integrity.mjs) | [Reçu](integrity.jsonl) |
| T55 | K.3b | Hypothèses et supports dépassant les plafonds internes | Réussi | [Test](../../../../tests/inner-voice-rivals.test.ts) | [Reçu](unit-c.json) |
| T56 | K.3e | CGWL puis ESCT après manifeste de gel, sans réglage intermédiaire | Réussi | [Test](transfer.mjs) | [Reçu](transfer.json) |
| T57 | K.3d | Premier geste commun avec suites propres à chaque modèle, mais sans politique de continuation observable commune. Variante discriminable après ce geste. | Réussi | [Test](../../../../tests/inner-voice-policy.test.ts) | [Reçu](unit-d.json) |
