# Reprise — SIC explicabilité, lot 3

## Point de reprise

- Branche : `codex/sic-clarity-lot-3`.
- Base `main` vérifiée : `966661d1a2537918c5bb9be20f980efafdabd2ef`, intégration de la PR #318.
- Dernier code exécuté pour les reçus de référence ci-dessous : F, `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.
- Aucun rejeu de ce lot n'est encore exécuté. L'exécuteur de cette conversation est hors ligne ; GitHub reste accessible.
- Aucun nouveau champ admis, aucune note réattribuée à ce nouveau SHA.
- Priorité : PRTL, KA59, LF52 ; puis AMZE, CAVA, CLRS, DAME, ELAS, LIFE, LKEY, LP85, POLA, SIGN, SMLP, SS01, SS05, STCK, SU15, SYME, TN36, WEAV.
- L'intégration `main`, la campagne complète et la publication sont réservées au rapprochement des cinq lots, conformément à la demande.

## Résultat relu

| Jeu | Niveaux F | Actions F | Why composé absent | Note F provisoire | Périmètre historique |
| --- | ---: | ---: | ---: | ---: | --- |
| PRTL | 6 | 108 | 100 | 2.2/5 | PRTL:L1:action:1, PRTL:L2:action:7, PRTL:L6:action:108 |
| KA59 | 7 | 311 | 11 | 2.1/5 | KA59:L1:action:1, KA59:L7:action:311, KA59:L5:action:145 |
| LF52 | 10 | 713 | 8 | 1.7/5 | LF52:L1:action:1, LF52:L10:action:713, LF52:L8:action:521 |

Les 119 absences sont confirmées dans les reçus natifs F. Leur correction n'est pas une admission automatique. Why, Check et Observed seront comparés séparément à l'hérité de la même action. L'orange reste requis lorsque le candidat perd un détail utile ou une preuve décisive.

## Lacunes identifiées

- **PRTL** : `sic_link_openings` émet l'hérité sans certificat de choix. Les seules huit raisons structurées de F appartiennent à `witnessedPreview`. Première correction ciblée : placement d'un symbole manquant et marche finale qui préserve les appuis, sous les gardes réellement employés. Le Check/Observed A7 perd la stabilité des autres pièces : à consigner pour l'intégration commune.
- **KA59** : relire le détour attesté A145 au niveau 5 ; les onze Why absents du niveau 7 sont A220–223, A225–229 et A288–289. Ne pas étendre sans preuve la garde du détour d'une pièce aux routes avec plusieurs corps. Les faits de la proposition native doivent être relus avant cette correction.
- **LF52** : les huit absences sont toutes au niveau 1, dans `sic_compose_visible_reductions`. Attacher le choix au triplet départ/pièce sautée/arrivée et aux nombres de pièces réellement projetés. Les questions du transport aux actions A521 et A713 restent distinctes.

## Exemple de travail, non admis

LF52 L1 A1 (référence F) : Why composé absent ; le reçu identifie un clic sur la pièce à (19,20). Le premier saut retenu passe au-dessus de (25,20) pour arriver en (31,20). La nouvelle composition doit distinguer la sélection, le saut, la pièce qui disparaît et le but d'une pièce restante. Le texte exact sera enregistré après son rendu natif ; ce paragraphe n'est pas une phrase de production ni une preuve d'exécution.

## Série priorité-01 — code candidat

- Point de reprise initial poussé : `f171bf61adfea3538b3191cc276364e025409bc5`.
- PRTL : certificat limité au placement initial et à la marche finale avec plaques chargées. Le contrôle actif et l'absence de pixels du symbole sont vérifiés dans l'observation courante.
- LF52 : certificat de sélection/saut et route complète vers une pièce restante ; repères visuels départ/pièce traversée/arrivée.
- KA59 : le détour attesté explique les positions de départ/arrivée et sépare le contre-factuel. Les onze absences L7 restent ouvertes jusqu'à lecture de la proposition native.
- Les textes composés et les tests sont préparés ; aucune exécution ni admission blanche n'est encore attestée.
- PRTL A7 : les producteurs de `main` possèdent déjà la stabilité des autres pièces ; vérifier les données `preview.peers` du nouveau reçu avant de proposer une correction commune.

## Sauvegarde et prochaine action exacte

Ce point de reprise et `baseline.json` sont sauvegardés sur la branche dédiée. Appliquer les corrections limitées aux producteurs de PRTL/LF52, avec leurs contre-exemples ciblés. Préparer un contrôle GitHub Actions propre à cette branche : jeux en série, départ L1, un worker, références d'origine explicites. Pour KA59, conserver les propositions et observations des A219–230 et A287–290 pour comprendre les onze lacunes. Comparer les parcours aux reçus F avant toute revue de couleur ou note.

## Sources relues

- `AGENTS.md` à la base ci-dessus.
- `../sic-choice-rationale-109/candidate-f-native-receipts/{PRTL,KA59,LF52}.json`.
- `../sic-choice-rationale-109/candidate-f-sampled-quality-ratings.json` : notes et champs historiques des 21 jeux du lot.
- `../sic-choice-rationale-109/candidate-f-campaign-audit.json`.
- `../sic-choice-rationale-109/explainability-rubric.md`.
- `../sic-choice-rationale-109/native-quality-progress-workflow.md`.

Les journaux et comparaisons détaillés resteront dans ce dossier ou les artefacts de validation.
