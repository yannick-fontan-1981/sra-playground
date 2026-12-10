# LOGI · preuves de départ du lot 01

**Préparation vérifiée le 10 décembre 2026.** Cette page suffit pour démarrer la [fiche du lot](LOT.md). Le contrôle compare des choix isolés. Seul le parcours enregistré donne le résultat du jeu.

## Deux trajectoires à expliquer

| Décision | Réglage avant | Cible du plan | Prochain réglage prévu | Clics estimés jusqu’à la cible | Hypothèses locales compatibles |
|---|---:|---:|---:|---:|---:|
| L4 A14 | 63 | 22 | 62 | 3 | 3 |
| L4 A15 | 62 | 22 | 54 | 2 | 2 |
| L4 A16 | 54 | 22 | 22 | 1 | 1 |
| L5 A20 | 28 | 19 | 29 | 4 | 10 |
| L5 A21 | 29 | 21 | 21 | 1 | 5 |

Les nombres de réglage codent des configurations de commandes. Ils ne désignent ni une position sur la grille ni un numéro d’action. Le dernier nombre additionne les modèles locaux compatibles des sorties terminales. Ce n’est pas un décompte de théories globales indépendantes.

Le geste A20 atteint le réglage intermédiaire prévu. Deux indicateurs changent en sens opposés. Au choix A21, SIC revoit sa cible. C’est seulement au retour de A21 que l’activation des trois indicateurs et la fin du niveau sont établies.

## Expérience locale à A21

Le moteur évalue chaque réglage accessible et inédit en combinant activation estimée et coût des clics supplémentaires. Le score interne peut être négatif. Pour chaque modèle local, le test autorise ou retire **le dernier échantillon dans le filtrage de son historique**. L’image courante reste visible et continue de pondérer les connexions possibles. Position 29, visites, 27 options avec leurs distances, commandes disponibles et budget sont identiques.

| Modèles dont le filtre reçoit la dernière mesure | Score de 19 | Score de 21 | Cible retenue | Prochain réglage |
|---|---:|---:|---:|---:|
| Aucun | 0,2600 | 0,2574 | 19 | 31 |
| 1 | −0,2400 | 0,2574 | 21 | 21 |
| 2 | 0,2600 | 0,4604 | 21 | 21 |
| 3 | 0,2600 | 0,5591 | 21 | 21 |
| 1 et 2 | −0,2400 | 0,4604 | 21 | 21 |
| 1 et 3 | −0,2400 | 0,5591 | 21 | 21 |
| 2 et 3 | 0,2600 | 1,0000 | 21 | 21 |
| 1, 2 et 3 | −0,2400 | 1,0000 | 21 | 21 |

**Lecture.** La mise à jour du premier modèle seule dégrade l’ancienne cible. Chacune des deux autres, prise seule, améliore la nouvelle. Chaque mise à jour suffit ici à inverser le choix. Aucune n’est individuellement indispensable. Ces interventions portent sur le calcul de chaque modèle. Elles ne permettent pas d’isoler la cause physique de chaque pixel, de conclure que le trajet vers 19 aurait échoué ou d’attribuer cette analyse au texte produit par SIC.

Le même retrait global, effectué indépendamment au point réel de chaque décision, conserve la cible à A18 et la change à A19, A20 et A21. On ne déroule jamais une trajectoire fictive d’une ligne à l’autre. Le premier échantillon A17 sert d’ancrage. Le budget analytique reprend 80 moins l’indice de l’image, avec zéro commande bloquée. La correspondance des sorties avec les traces ne valide pas à elle seule tout l’état natif du moteur.

## Vérifier avec peu de contexte

Depuis la racine de la branche documentaire, utiliser Node 24. Le contrôle fonctionne hors ligne sans installation de dépendances.

```sh
node docs/diagnostics/sic-explanation-generalisation/lots/01-logi/controle.mjs
```

La commande vérifie les empreintes Git des sources et de la reconstruction, les cinq SHA-256 des images de décision, les lectures et les choix complets de L5. Elle compare aussi la version instrumentée à la version originale, les options et distances de chaque intervention, puis le résultat au [témoin chiffré](reference.json). Elle imprime une ligne. L’option `--json` produit les mesures sans les comparer au témoin. Écrire cette sortie dans un autre fichier pour examiner une divergence. La copie instrumentée est temporaire.

Pour récupérer uniquement les cinq extraits de lecture depuis le dossier du lot, sans imprimer les historiques ni les images, utiliser la commande suivante.

```sh
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
const data = JSON.parse(readFileSync('donnees.json','utf8'))
for (const a of data.actions.filter(a => data.selection.includes(a.sequence))) {
  console.log('A'+a.sequence, a.why, a.check, a.observedFromLot2)
}
JS
```

## Provenance et périmètre

- [Données extraites](donnees.json) · A14–16 et A20–21 pour la lecture. Les décisions A17–19 complètent le contrôle de L5. Les SHA complets et les références des actions permettent de remonter aux sources. Le contrôle de L4 repose sur les traces archivées.
- [Décisions, Why et Check](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-clarity-lot-2/logi-field-review-a988df13.json) · source native `a988df13`, run `48483478029`. [Observed du lot 2](https://github.com/yannick-fontan-1981/sra-playground/blob/7576efdb6a6cf08755e43a14c8e11c0f26736b0a/docs/diagnostics/sic-clarity-lot-2/campaign-3/reviews/LOGI.json) · source `01422dd5`, run `48634502982`. Les huit lignes correspondent sur le niveau, l’action, la commande, la référence préalable, l’empreinte des faits et celle de l’image finale. Les textes restent issus de deux exécutions et ne préjugent d’aucune admission sur main.
- [Images reconstruites](../../analyses/contraintes/logi-l5-source-fixtures.json) · analyse 01, source `6f7c4cda`. Le contrôle utilise les pixels avant chaque décision. La description interne du jeu et l’image suivant A21 sont exclues du calcul.
- [Fonction de choix sur le main examiné](https://github.com/yannick-fontan-1981/sra-playground/blob/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/src/sic/logic-cascade.ts) · les sept fichiers exécutés ont les mêmes empreintes Git sur la base documentaire `fbc0faac` et sur `1e48ce6c`. En accès GitHub sans checkout, les chemins de `blobs`, la reconstruction et les trois fichiers `controle.mjs`, `donnees.json`, `reference.json` suffisent pour reproduire le contrôle en gardant l’arborescence.

Ces preuves établissent une dépendance locale du calcul. Le transfert entre jeux et la capacité de SIC à découvrir seul un principe restent à tester.
