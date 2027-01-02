# U884d · Ce qu'une opération de contact rend possible ailleurs

[Origine et protocole](U884-protocole.md) · [Premier contrôle](U884-controle.md) · [Distillation de DAME par niveau](distillation/DAME.md) · [40 départs](evidence/U884d-general.json.gz) · [270 niveaux](evidence/U884d-levels.json.gz) · [Retraits](evidence/U884d-cases.json.gz) · [Évolution et matrice](evidence/U884d-growth.json.gz)

**DAME passe de zéro à six niveaux.** Les 39 autres parcours de K conservent l’intégralité des commandes de U882b. Le nouveau lecteur est gelé à `318d24c4d61de7651d2619a916297eaa34521069`. Les 200 parcours de la comparaison représentent 21 938 gestes et les 96 parcours ciblés 2 743 gestes, contrôlés en rejeu natif. Les deux séries se recouvrent. Aucune observation de D ou des confirmations. Aucun changement du pilote d'usage.

| Lecteur | Jeux sur 40 | Niveaux sur 270 | Gestes |
|---|---:|---:|---:|
| K sans enseignement | 15 | 119 | 4 087 |
| Cours en observation seule | 15 | 119 | 4 080 |
| Liaison coupée | 15 | 119 | 4 087 |
| U882b instruit | 25 | 177 | 4 785 |
| K instruit révisé | 26 | 183 | 4 842 |
| Même cours en processus neuf | 26 | 183 | 4 842 |

L'écart de 64 niveaux face au cours vide comprend 11 premières réussites et 53 niveaux suivants rendus accessibles. Les 119 niveaux initiaux sont préservés. Le gain de cette vague est de six niveaux sur une ouverture exposée à l’examen du professeur. Le redémarrage ne conserve aucun savoir issu de la partie précédente. La répétition des décisions démontre la reproductibilité avec le même cours.

## Ce qui a causé une différence

Les 53 contrôles intermédiaires sur DAME couvrent le registre, la présence aux emplacements annoncés et les destinations offertes. Les 6 crédits terminaux vérifient l’issue. Les choix du passage principal coïncident avec H, qui n'est pas dans la salle de K. L'ordre de visite inversé diverge à la septième commande et termine aussi en 59 gestes. Accepter la première réussite simulée diverge dès la première et termine en 64 gestes. Les simulations principales ont consommé 568 développements. Les 59 cycles de décision et réception cumulent 271 160 transitions comptables.

| Intervention ciblée | DAME | Première conséquence interprétable |
|---|---:|---|
| Axes physiques | 0/6 | Le pas des carreaux ne donne pas celui des déplacements |
| Une unité fixe comme objectif | 1/6 | Le deuxième objectif accepte plusieurs porteurs |
| Portée identique et courte | 2/6 | La troisième situation exige une extension de portée |
| Attribut constant | 3/6 | Aucune acquisition de la propriété manquante n'est projetée |
| Arrivée au point demandé | 4/6 | Le geste 38 reste identique. La réception réfute l’arrivée prévue |
| Portée illimitée pour tous | 0/6 | Premier clic préservé, une destination annoncée en trop |
| Retrait des marques initiales ou de la révision | 6/6 | Aucun bénéfice marginal de ces deux indices sur ce trajet |
| Seule commande imminente publiée | 0/6 | Même projet calculé. Le classement privilégie une autre expérience au premier choix |
| Calcul direct, index à plat ou sans priorité au porteur actif | 6/6 | Décisions conservées |

L'absence de la prémisse de registre ou de celle de passage bloque l’admission par construction. L’interaction de +6 à cette entrée décrit la condition de raccordement programmée. Un second croisement enlève les effets dans la simulation elle-même. Sans érosion du destinataire, l’effectif requis est inaccessible. Sans déplacement de l’émetteur, le premier plan formé suppose sept gestes et l’observation le dément. Sans les deux, aucun succès. L'interaction est également de +6, sur les mêmes niveaux. Les deux résultats ne s’additionnent pas.

## Fécondité, croissance et limite

- **L15 et L16.** Les effets de contact de STCK gardent leur version et partagent désormais le calcul élémentaire avec DAME. Sur STCK, retirer l’érosion retire six niveaux et retirer le déplacement en retire trois. Sur DAME les deux retraits séparés coûtent les six niveaux. Ces liens guidés n'annulent pas L13. L’échec antérieur de la réciprocité d'une séquence reste exact.
- **L17 et L18.** Aucun gain sur CONN avec le registre et aucun effet supplémentaire de la nouvelle lecture du passage sur STCK. La fermeture de DAME n'autorise aucune attribution par simple ressemblance.
- **Arbre.** À extraction identique, le cours passe de 31 à 34 contrats. Une construction supplémentaire relie contact, équivalence, registre et passage. Elle est mobilisée sur les 59 gestes. Treize constructions de ce type sont recensées dans les traces actives. Le catalogue des 900 formes est inchangé, 18 formes observées. Le nombre d’usages ne mesure pas leur nécessité.
- **Audit inverse.** Les seize ruptures de U878 sont conservées avec leur état suivant. STCK et DAME se ferment. Six ruptures restent sans opérateur, trois sans différence atteignable et cinq par manque de ressources. Les 73 niveaux non atteints ne fournissent aucune observation permettant une analyse de leur mécanisme.
- **Coût.** Les 4 856 consultations actives cumulent 529 229 développements, 420 recherches, 14 864 224 transitions, 327 enquêtes, 395 sondes et 117 399 tests. Le pic de 32 branches est respecté. Temps total mesuré par consultation au p95 de 17,98 ms, conditions concurrentes. Aucun gain de vitesse revendiqué.
- **Contre-exemple.** Dans [U884b](U884-controle.md), DICO consommait 32 branches et 13 782 transitions dès l'ouverture sans proposer de geste. Avec la vérification préalable du registre, le même départ retrouve ses dix branches, 6 565 transitions contre 6 275 avant la vague et les deux gestes d’exploration antérieurs. Il reste ouvert. L’ordre des tests est fourni. L’acquisition de cette méthode de contrôle reste à éprouver.

## Reproduire

Les commandes de campagnes se lancent sur le code gelé et les vérificateurs suivants se lancent depuis la remise. Chaque série utilise un dossier de sorties neuf. La vérification des archives existantes ne relance aucun jeu.

```sh
node scripts/unified/transmission/cohorts.mjs ../u-lab/U884c-paired empty,active,passive,unlinked,restart 4
node scripts/unified/transmission/cohorts.mjs ../u-lab/U884c-contrast previous,neither,record,movement,combined,plain,flat,noorigin,nomark,common,long,noexit,static,unused,noregister,noresponse,single,earliest,unfocused,reversed,nospan,onlyloss,onlypush,nocommon 3
```

```sh
node --max-old-space-size=6212 scripts/unified/transmission/cohort-screening.mjs
node --max-old-space-size=6000 scripts/unified/transmission/cohort-growth.mjs
node --test --test-concurrency=1 tests/unified/cross-readings.test.mjs tests/unified/serial-exchange.test.mjs tests/unified/growth-inventory.test.mjs tests/unified/series-growth.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/cohort-growth.test.mjs tests/unified/composed-services.test.mjs
```
