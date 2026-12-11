# Protocole de la Bibliothèque de cohérences attendues

## Une fiche par occasion de décision

L’unité est le dernier instant **avant** la décision, dans une session et une version identifiées. Un indice peut être spatial, temporel ou issu d’une interaction passée. Une absence ne devient un indice qu’avec une raison de s’attendre à une présence et une observation capable de la détecter.

1. Décrire les observations accessibles à cet instant et l’historique strictement antérieur. Séparer ce qu’un lecteur voit de ce dont SIC fournit une preuve. Une étiquette du moteur du jeu, une solution humaine ou une connaissance du retour ne sont pas des entrées publiques.
2. Décrire une relation réutilisable entre rôles. Préciser son domaine, une explication concurrente et une situation où elles prescrivent des gestes ou des vérifications différents. Relever aussi les cas sans attente défendable.
3. Écrire le retour discriminant, la condition de réfutation et le cas illisible. Une absence de déplacement peut infirmer l’arrivée au pas suivant tout en laissant ouverte la cause du blocage.
4. Examiner à part la décision réelle, le retour et le premier usage ultérieur. Distinguer plan, commande exécutée, effet, exploitation et crédit. Relever la première divergence et une éventuelle récupération.
5. Chercher où la relation est représentée et où elle intervient. Conserver les liens vers les preuves, les inconnues et les limites de l’examen. Le libellé d’une explication ne suffit pas pour attribuer un mécanisme causal.

Un même indice peut suggérer deux attentes incompatibles. Une même attente peut avoir plusieurs indices. Les codes [C01 à C14](familles.csv) aident à chercher. Une proposition qui ne s’y rattache pas peut ouvrir une nouvelle famille. Les références Rxx sont des rapprochements à examiner.

## Format du pilote

Créer `lot-01/fiches.jsonl`, un objet JSON par ligne et par identifiant du [pilote](pilote.csv). La ligne conserve sa clé même si plusieurs hypothèses sont en concurrence. Le modèle ci-dessous donne les champs à renseigner. Utiliser `null` et une raison dans `limites` pour une pièce inaccessible. Mettre les extraits longs dans un fichier de preuves référencé.

```json
{
  "id": "PRSM-A059",
  "nature": "retrospective",
  "sources": [],
  "avant": {"observation": null, "historique": null, "faits_traces_par_sic": null},
  "hypotheses": [
    {"familles": [], "roles": [], "condition": null, "relation": null,
     "rivale": null, "essai": null, "retours_opposes": null,
     "refutation": null, "cas_illisible": null}
  ],
  "apres": {"geste_execute": null, "retour": null, "usage_suivant": null, "credit": null},
  "relation_observee": "indeterminee",
  "formalisation": "inconnue",
  "preuves_sic": {"lecture": null, "memoire": null, "choix": null, "exploitation": null},
  "limites": []
}
```

Le champ `sources` contient pour chaque affirmation vérifiable une référence stable avec SHA, fichier, repère de ligne ou de geste et type de preuve. Distinguer texte rapporté, observation visuelle, commande reçue, ticket de décision et code. Le champ `nature` du pilote vaut toujours `retrospective`. Pour un essai inédit, geler ultérieurement la prédiction sur Git **avant** de découvrir les résultats. Masquer les colonnes après consultation ne rétablit pas l’aveugle.

### Trois questions à tenir séparées

| Question | Valeurs ou preuves |
| --- | --- |
| Le retour satisfait-il la relation précise ? | `compatible`, `contredite`, `indeterminee` ou `non_testee`. En présence de plusieurs relations, préciser le verdict de chacune dans son objet. Un succès commun aux rivales ne les départage pas. |
| Où cette attente est-elle formalisée ? | `inconnue`, `proposee_par_analyste`, `locale`, `commune`. Donner les limites de la recherche et les références du producteur et du consommateur lorsqu’ils sont identifiables. Une absence de mention dans la trace ne prouve aucune absence dans SIC. |
| Quelle influence a-t-elle dans SIC ? | Pour chaque étape, référencer le fait acquis, sa disponibilité, le critère cité, le geste et l’usage vérifiables. Une citation reste distincte d’une influence mesurée. Laisser les étapes sans preuve ouvertes. |

Une relation proposée par l’analyste n’hérite jamais du degré du geste historique. Conserver [l’échelle cumulative G01–G06](../sic-generalisation/README.md) pour toute qualification ultérieure. Aucune promotion dans le pilote.

## Contrôle de lecture sur trois retours connus

Pour R11, examiner la proposition étroite « le sujet suivi couvrira la marque au retour immédiat ». La rivale autorise un déplacement dans la bonne région sans arrivée exacte.

- **ZIPP L3 A24**. Le texte rapporte la couverture. Cette observation est compatible avec l’arrivée exacte et peut aussi convenir à une hypothèse plus large.
- **WA30 L9 A548**. Le sujet bouge et manque la marque. L’arrivée exacte est contredite malgré un effet de la commande.
- **RECR L6 A90**. Le suivi est perdu. La relation reste indéterminée.

Les [19 récits](../sic-generalisation/G01/INDICES.md) ne sont pas un échantillon aléatoire des 122 usages du critère. Les 103 autres usages ne reçoivent aucun verdict par extrapolation. Pour les deux motifs, lire [la comparaison V8 et F](../sic-generalisation/G01/comparaison.csv). D63 et D78 sont des clics dont la cible V8 est inconnue. Ne fusionner ni les sessions ni leurs justifications.

## Essai discriminant à préparer après l’inventaire

Conserver la paire proposée dans le [bilan de Prismes](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/BILAN.md). Même vue au choix, même câblage courant, même source déjà lue et même coût. Une calibration visible **antérieure** permute la commande qui fournira l’information manquante. Le bon choix doit passer de répéter à changer. Écarter un repère visuel suffisant à lui seul. Distinguer deux sources même si leurs valeurs coïncident.

Sur une expérience future, vérifier que l’agent peut établir les rôles depuis L1. Observer passivement l’acquisition, le rappel, la comparaison des essais, le choix, puis la réponse effectivement fondée sur les mesures. Comparer à budget égal référence, candidat et candidat privé uniquement de la justification visée. Tracer toute décision de secours. Aucun rôle fourni par l’évaluateur, identifiant de jeu, position fixe ou réponse attendue ne doit décider pour l’agent.

| Constat à instrumentation suffisante | Interprétation à privilégier |
| --- | --- |
| La liaison n’est jamais extraite du retour public pourtant exploitable | Lecture ou représentation |
| La liaison est acquise puis indisponible au moment utile | Conservation ou rappel |
| Elle est disponible et les choix restent identiques | Construction des options ou arbitrage |
| Les choix s’inversent et l’information reste inutilisée | Réviser le diagnostic en faveur de l’exploitation après acquisition |
| Le retrait de la justification conserve le même choix et le même usage | Contribution spécifique non établie, autre preuve ou raccourci possible |

En l’absence d’observation interne suffisante, garder le diagnostic indéterminé. Le succès sur cette paire publique ne suffit pas à établir un transfert. Réserver des mécanismes indépendants pour G04.
