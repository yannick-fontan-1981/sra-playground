# Algèbre commune · Lot 01 · Comparer deux épisodes

[Plan](../../../architecture/gsr-algebre-symbolique-commune.md) · [Référence du lot 00](../00/README.md) · [Tests](../../../../tests/gsr-algebra-relations.test.ts)

**Résultat.** Sur les [huit essais figés](../../../../tests/fixtures/gsr-algebra/protocol.json), le premier désaccord apparaît dès le troisième retour. Les essais 1 et 3 ont la même commande, le même rôle, la même valeur de cible (1) et la même position (2). Parmi les mesures fournies avant le clic, seul le voisin passe de 6 à 7. Les résultats passent de 3 à 4. Le calcul conserve les deux références. La différence persiste après renommage des colonnes.

Sur les 28 paires possibles, 16 ont des résultats différents. Retirer l’essai 1 en supprime quatre et conserve les douze autres à l’identique. Le résultat est comparé à l’énumération directe à chacun des neuf points de coupure, y compris avant toute observation.

## Réutilisation de Logos

- [Termes](../../../../src/sic/algebra/terms.ts) — Variables structurées pour `unify`, adaptation des liaisons pour `substitute`, scalaires portables et valeurs immuables du noyau. Une variable répétée impose la même valeur. Une chaîne littérale commençant par le signe dollar reste une mesure.
- [Relations](../../../../src/sic/algebra/relations.ts) — Sélection, projection, groupement et jointure sur clés explicites. Les autres colonnes communes doivent aussi s’accorder. Une ligne représente une dérivation avec ses sources canoniques. Deux justifications différentes restent consultables. Le [graphe existant](../../../../src/sic/inner-voice-support.ts) assure le retrait par alias.
- [Comparaison](../../../../src/sic/algebra/contrasts.ts) — Regroupement par commande et rôle dans une même session et époque. Les résultats différents déclenchent la comparaison des seules mesures antérieures. `intersection` conserve les accords et `difference` compare le domaine visible des deux côtés. Une absence de mesure ou de résultat est signalée séparément.

Les plafonds concernent les comparaisons de paires. Une interruption renvoie un calcul incomplet. Une recherche terminée conserve la liste des données manquantes. Aucune de ces situations n’autorise à conclure qu’une cause est démontrée.

## Reproduction avec Node 24

```sh
node --test tests/gsr-algebra-relations.test.ts
node docs/diagnostics/gsr-algebra/00/verify.mjs
npm run typecheck
```

Sept tests nouveaux, dont les 256 couples de sous-ensembles de deux relations binaires sur deux valeurs, et 132 tests de référence. Aucun solveur externe, aucune partie lancée. Le module reste hors du chemin de décision. Les colonnes sont issues du banc, sans extraction des pixels ni induction de règle. Pour le lot 02, comparer la lecture des épisodes par index à la lecture chronologique sur chaque préfixe. Garder la même provenance et la même séparation entre effet absent et mesure indisponible.
