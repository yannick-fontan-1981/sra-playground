# U899a · Ce qu’une décision laisse encore possible d’apprendre

[LS19](distillation/LS19.md) · [Transport des prévisions](U898-resultats.md) · [Expériences écartées](U897-resultats.md) · [Signification d’un retour](U894-resultats.md) · [Registre](U850-distillation.md)

## Deux incertitudes, trois verdicts

Une règle peut changer au moment où la demande change. Même avec une règle fixe, le signe d’une mesure peut être renversé ou le canal peut cesser de distinguer les cas. Le modèle peut-il encore décider, identifier la règle au-delà de ce qu’exige la décision, puis en faire usage après redémarrage ? Une bonne décision ne prouve aucune des deux étapes suivantes.

La transposition du principe de LS19 est humaine. Les hypothèses occupent ici la place des points d’un repère. Favoriser d’abord celles qui viennent de réussir change leurs indices. Pour réutiliser une expérience envisagée, transporter chaque prédiction avec son hypothèse. L’égalité des énoncés doit être bijective. Un test déplace les indices sans les relier, d’autres gardent l’ordre, le renversent, vérifient le transport ou recalculent les effets. Une projection transportée reste hypothétique tant que la mesure manque.

## Ce que reçoit K

Reprendre les 24 situations et les dix modèles de lecture appris précédemment dans C. Le lecteur isolé reçoit le premier besoin, les termes et le modèle de lecture. Il propose une expérience groupée de cinq observations s’il le peut. Le premier bit accompagne le nouveau besoin. Seul l’examinateur sait si la règle de continuité a changé et si les retours ultérieurs sont transformés. Tous les épisodes restent au dénominateur. Séparer ceux qui atteignent la deuxième demande. Les tâches, leurs variations et les lecteurs partagent leurs origines.

K conserve les lois défavorisées. Il rapproche la partition que produirait chaque expérience de celle dont dépend la conclusion. Quand la conclusion est déjà établie, il peut employer le solde pour distinguer les lois qui donneraient la même réponse ici. Une préparation nouvelle doit produire un groupe sensible à la place testée. Un étalon est recevable si les hypothèses encore vivantes s’accordent sur son résultat. Les valeurs retournées servent à réviser les hypothèses. Les valeurs simulées servent seulement à construire l’essai.

La version qui examine aussi le canal engendre les interprétations binaires d’un bit. Elle cherche une calibration qui distingue les sens possibles du retour. Si plusieurs essais séparent les mêmes désaccords, elle tente de réduire la plus grande incertitude encore accessible à une mesure ultérieure. Une réponse constante est un motif d’abstention. Une hypothèse hors de ce domaine, par exemple une inversion différente à chaque lecture, reste une limite. Le principe et les primitives sont fournis. La calibration, l’ordre des expériences et le sous-ensemble de lois conservées doivent être reconstruits.

## Contrôles et limites de coût

- Comparer la conservation de la première décision, le réexamen du seul besoin présent et la recherche d’une distinction ultérieure. Comparer aussi le seul test choisi, le retrait des propositions possibles, le retrait de la mesure après construction et l’oubli de sa réponse.
- Varier les droits, la taille disponible et la largeur du groupe. Tester séparément le maintien de la demande et le changement silencieux de la règle.
- Quatre canaux de retour, identité, inversion, constante haute et constante basse. Comparer une calibration à valeur immédiate, l’estimation des paires brutes, une seule référence admissible, l’hypothèse d’inversibilité, deux ordres fixes parmi les étalons possibles et deux préférences fixes de signal. Comparer aussi le refus de calibrer et la lecture nominale imposée. Les quatre ordres et préférences complètent les comparaisons après observation des premiers résultats de développement.
- Garder 32 branches par consultation, 4 enquêtes, 12 sondes et les mêmes plafonds de calcul par épisode, préparation incluse. Une largeur de deux permet trois retours après l’ouverture, une largeur de trois en permet deux. Évaluer les coûts réellement dépensés.
- Dans un nouveau processus restreint, ne transmettre que les termes possibles. Nouvelle demande à onze participants et sept instants avec deux directions d’autorité. Répéter à froid, après la première mesure et après le premier retour sur la nouvelle demande. Comparer les changements appariés, les erreurs et les abstentions.

Les 89 conditions de développement et les six contrôles de mémoire restent dans C. Le mode d’emploi des profils est hérité de l’ouverture. Cet essai teste la révision et la valeur ultérieure d’une expérience, sans attribuer le résultat à la taille du catalogue ni à la découverte autonome d’un principe réflexif. Aucun accès à une source native, aucun transfert vers une partie, aucun droit sur D. H, U447z, le défaut et la pause d’AC restent inchangés.

## Reproduction

```sh
node --test --test-concurrency=1 tests/unified/composed-services.test.mjs tests/unified/invent-observations.test.mjs tests/unified/service-acquisition.test.mjs tests/unified/disagreement-value.test.mjs tests/unified/prospective-inquiry.test.mjs tests/unified/forecast-report.test.mjs tests/unified/evidence-preservation.test.mjs tests/unified/measurement-report.test.mjs tests/unified/verify-reading.test.mjs tests/unified/recurring-witness.test.mjs tests/unified/resume-inquiry.test.mjs tests/unified/reconsider-report.test.mjs tests/unified/revise-authority.test.mjs
node scripts/unified/relational/revision-controls.mjs ../u-lab/U899-controls.json.gz
node scripts/unified/relational/revision-transfer.mjs ../u-lab/U899-transfer.json.gz ../u-lab/U899-controls.json.gz
```

Placer les sorties dans des fichiers neufs. La reprise s’effectue au même commit que la production des mesures, dans un second processus par condition, après vérification de l’empreinte des sources autorisées.
