# I1B et I3B — Quel raisonnement a changé le résultat ?

[Moteur cb27631db](https://github.com/yannick-fontan-1981/sra-playground/commit/cb27631dbbdaff6f6c65d3d71591a83a75695f2e) · [Comparaisons et compteurs](I1B-I3B.json) · [Reçus natifs compressés](I1B-I3B.json.gz) · [Vérificateur](review-b.mjs)

## Résultat dans le joueur

Les parties chronologiques sans instrumentation confirment **trois niveaux supplémentaires** depuis I3. Chaque niveau dispose de 80 commandes et 90 secondes. Un seul travailleur, départ L1. Les deux bras des comparaisons démarrent avec une nouvelle partie, un même tirage de palette, la même observation publique complète et un préfixe L1 identique. Le premier changement de commande intervient au premier geste de L2. Les crédits sont ceux des jeux.

| Jeu | Sans changement d'hypothèse | Avec changement d'hypothèse | Effet |
|---|---|---|---|
| DIM5 | L1 en 34, arrêt L2 après 15 gestes et 90 s | L1 en 34, L2 en 70 | +1 |
| DIM6 | L1 en 50, arrêt L2 après 58 gestes et 90 s | L1 en 50, L2 en 20, L3 en 25 | +2 sur le parcours |

**Deux gains sont localisés au L2.** Sur DIM6 L3, la recherche d'un autre modèle n'a pas été retenue. Le passage de L2 autorise la tentative. L3 n'a pas de comparaison locale à départ commun après retrait. Le repérage plus long a atteint les limites de temps de DIM5 L3 en 10 commandes et DIM6 L4 en 77 commandes. Ces deux arrêts ont été mesurés en développement. Le rejeu final sans sonde couvre les cinq niveaux crédités.

Le [mécanisme de reprise](../../../../../src/sic/context-route.ts) conserve les commandes vérifiées. Si les deux recherches bornées échouent, il modifie une seule loi de contact par hypothèse sur les plateaux liés. Il teste d'abord chaque acteur par la recherche courte puis par la recherche groupée. Un trajet trouvé autorise une hypothèse provisoire. Les observations restent nécessaires pour la vérifier. Un contact contredit arrête le suffixe. L'agent ne réutilise le nouveau modèle que si la simulation reproduit l'image. Les primitives de poussée et traction sont fournies.

- Sur DIM5 L2, le premier acteur tire. Le [simulateur](../../../../../src/sic/context-delivery.ts) applique aussi le passage entre deux portes à la charge déplacée. Un acteur peut marcher sur une charge qui lui est permise. La recherche conserve les tractions qui modifient le plateau même lors d'un retour sur une case déjà visitée.
- Sur DIM6 L2, le deuxième acteur tire. Il peut monter sur un autre acteur et tirer en le quittant. La mémoire conserve le support et son sol sous la charge. Le changement de modèle fait essayer ACTION3 au lieu d'ACTION1. L'effet du retrait mesure la recherche de modèles concurrents à simulateur identique. Il ne sépare pas le poids de chaque règle physique.

## I1B — Mesurer les décisions au-delà des jeux DIM

Le [préchargement de diagnostic](native-meter.mjs) observe les appels des familles au niveau du sélecteur natif, les offres, les refus du garde, les tickets, la commande et le retour. Il compte aussi les entrées dans les fonctions de premier niveau déclarées dans les modules d'algèbre. Il n'est pas chargé par le site. Le registre rattache les événements au prochain retour exécuté. Les calculs après le dernier retour, les méthodes internes non instrumentées et une tentative interrompue avant exécution ne figurent pas dans ces comptes.

Huit jeux, **185 familles interrogées**, 9 698 consultations, 11 familles ayant proposé et exécuté, 125 tickets et 281 commandes. Les gardes ont confirmé 249 retours et contredit 3 prédictions de marche sur SS01 aux gestes 8, 12 et 25. Les 29 autres retours sont non classés ou exploratoires. Un retour confirmé n'est pas une victoire. Le nombre de familles interrogées et le nombre historique de familles ayant joué dans le [catalogue](CATALOGUE.md) ont des définitions différentes.

Cinq modules ont des appels observés, inference, relations, terms, grid-tracking et grid-permanence. Les compteurs imbriqués ne s'additionnent pas en contributions. Les six témoins hors DIM ont les mêmes commandes et empreintes de trajectoire avec et sans compteur. Les 199 gestes des cinq niveaux DIM crédités coïncident aussi avec les rejeux sans instrumentation. Les palettes peuvent varier entre ces rejeux. Les témoins et les retraits ont été recueillis pendant le développement, avant la dernière mise en forme et le réglage de clôture sur contradiction. Le contrôle final confirme les commandes DIM.

## I3B — Transfert et solutions de rechange

| Niveau | Normal | Contrôle | Lecture |
|---|---:|---:|---|
| SKBN L1 | 22 | 22 | Départ identique, trajets distincts dès le geste 14 |
| SS01 L1 | 36 | 35 | Retrait des offres de préparation, l'exploration publique suffit sur cet essai |
| LOGI L1 | 2 | 16 | Retrait du couplage des affichages, 14 commandes supplémentaires |
| AMZE L1 | 3 | 3 | Même suite avec une autre famille, aucune seconde trajectoire |
| SMLP L1 | 3 | — | Témoin passif |
| HANO L1 | 6 | — | Témoin passif |

Les retraits de familles écartent les offres après leur calcul. Ils mesurent l'effet sur le choix et ne suppriment pas le coût des consultations. Les essais sont appariés par empreinte initiale et budget. Les mêmes commandes d'un préfixe doivent produire les mêmes images.

Sur SKBN, [l'adaptateur](../../../../../src/sic/transport-stance.ts) réemploie la recherche par contacts des DIM et vérifie le résultat pas à pas dans le simulateur de transport d'origine. Il intervient après la limite de recherche interne, jamais après expiration de la session ou rejet exhaustif. Le banc provoque cette interruption pour la rendre reproductible. Une seconde expérience laisse le solveur initial agir une fois, puis force son interruption. Le relais joue les 31 commandes suivantes et obtient les crédits L1 et L2 en 22 puis 10 gestes. Les deux voies partagent perception et vérification. Ce test ne mesure pas la fréquence des coupures spontanées.

## Reproduction et suite

Depuis la racine, Node 24 et ressources habituelles du dépôt. La première commande vérifie les reçus conservés. Les suivantes montrent comment reproduire les essais avec des fichiers neufs.

```sh
lab=docs/diagnostics/gsr-algebra/cooperation/integration
node "$lab/review-b.mjs"
out=$(mktemp -d)
games=AMZE,LOGI,HANO,SMLP,SKBN,SS01
node scripts/check-sic-chronological.mjs "$games" 1 "$out/plain" 1 sic
node --import "./$lab/native-meter.mjs" scripts/check-sic-chronological.mjs "$games" 1 "$out/measure" 1 sic
GSA_REMOVE_OFFER=sic_display_coupling node --import "./$lab/native-meter.mjs" scripts/check-sic-chronological.mjs LOGI 1 "$out/remove" 1 sic
GSA_INTERRUPT_EXACT=1 GSA_AFTER_COMMANDS=1 node --import "./$lab/native-meter.mjs" scripts/check-sic-chronological.mjs SKBN 2 "$out/handover" 1 sic
node "$lab/pairs.mjs" DIM5 "$out/seriesB5" active,fixed-contact 2
node "$lab/pairs.mjs" DIM6 "$out/seriesB6" active,fixed-contact 3
```

Le [contrôle global](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50562717539) est distinct des tests ciblés. La campagne précédente a échoué sur SS09 et la réconciliation finale. La couverture causale reste partielle. Avant de généraliser I4, distinguer les hypothèses tentées, vérifiées et réfutées lors de l'enregistrement d'une méthode. Tester DIM5 L3, DIM6 L4 et le contre-exemple SS09 L4, puis élargir les retraits à d'autres familles.
