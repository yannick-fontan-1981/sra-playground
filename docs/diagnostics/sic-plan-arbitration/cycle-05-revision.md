# Cycle 5 · Réviser un sous-but devenu répétitif

## Mesure

Le moteur de départ `05aaa4b5` atteint N7 après 287 gestes depuis N1. Il dépense les 160 gestes de N7 sans gagner. La comparaison native emploie 160 gestes et 180 secondes actives par niveau. Le test à froid de N8 reste distinct du résultat obtenu depuis N1. SS09–SS25 restent sous scellés.

Le candidat `80d7c8a2` gagne N7 en **69 gestes** sur deux départs chronologiques. Les six premières victoires conservent leurs empreintes et coûtent 287 gestes. Les deux victoires N7 ont la même empreinte et arrivent au geste cumulé 356. Le rejeu borné à N7 clôture avec une remise à zéro automatique du niveau et aucun undo. Chaque geste a été autorisé par le service SIC. Le premier changement contre la référence arrive au geste 20 de N7. Le candidat précédent, qui omet la création d’appui lors de la libération par réflexion, diverge au geste 31 et s’arrête sans résoudre N7. [Reçus compacts](cycle-05-recu.json)

| Niveau et départ | Référence | Candidat |
|---|---|---|
| N7 depuis N1 | Aucun gain en 160 gestes | **Victoire en 69 gestes** |
| N8 après N7 | Niveau non atteint | 134 gestes, limite de temps, aucun gain |
| N8 à froid | 160 gestes, aucun gain | 160 gestes, aucun gain, empreinte identique |

Le premier essai isolé de N8 en parallèle s’arrête après 154 gestes au plafond temporel. Un nouveau départ à froid lancé seul atteint 160 gestes et reproduit exactement l’empreinte du témoin.

Lors des premiers essais, le service a assimilé deux créations d’appui à une perte de matière et a annulé des transitions utiles. Le contrôle exige maintenant que le retour montre une porte fermée, le retrait d’une charge devant ce piston et un appui reconnu à la destination axiale. Il s’applique à la libération par un acteur et à la libération par réflexion d’un corps lié à la commande. Un autre essai a déclenché la remise à zéro et échoué à sérialiser la mémoire. Le test de régression passe maintenant le point de reprise dans l’encodeur natif.

## Enchaînement des décisions

1. P12 associe une commande à l’observation publique qui la précède et aux trois derniers retours effectifs. La référence d’un retour déjà compté ne crée aucune observation supplémentaire.
2. P13 retrouve une transition qui revient au même résultat après des déplacements et recherche un autre sous-but. Après le premier essai, une attente stationnaire ne déclenche plus cette révision.
3. P04 évalue une autre offre et peut vérifier un contrôle dont la position laisse prévoir un effet différent sur les portes. Dans le diagnostic N7, le retrait d’un acteur a permis d’observer la fermeture d’une porte et l’ouverture de l’autre. Chaque porte conserve sa propre polarité.
4. P15 conserve les offres précédentes et recherche un plan commun à partir des relations acquises. Le moteur essaie plusieurs interprétations des corps mobiles et autorise chaque geste sous les gardes natives. Si le déplacement d’un réflecteur rend les recherches successives infructueuses, le candidat peut revenir une fois à l’état de départ du niveau et réévaluer les observations. Il conserve les relations appui–porte mesurées dans cet épisode.

Un premier tri trop large a perturbé le parcours N1. La correction remet l’offre originale au même rang lors de l’arbitrage normal. Le diagnostic expérimental qui ne faisait que changer d’offre a commencé à diverger au geste 27 de N7 et a tout de même atteint son plafond. La révision devait donc porter aussi sur les effets que le plan représente. Sur le banc natif de mise au point, la famille qui reconstitue cet épisode à partir de la mémoire acquise sur N1–N6 gagne N7 en 92 gestes. La qualification chronologique possède son reçu propre.

## Réserve fraîche et portée

Graine 49681305. Les deux politiques disposent de 24 gestes par épisode et reçoivent les mêmes observations. Les 3 072 départs testent le choix du prochain sous-but sur un simulateur compact. Les mécanismes physiques composés de N7 ont leurs propres tests.

| Famille | Témoin | Candidat | Nouvelles victoires | Pertes |
|---|---:|---:|---:|---:|
| Choix de trajet qui referme une boucle | 0/1 024 | 963/1 024 | 963 | 0 |
| Attente avec effet retardé | 1 024/1 024 | 1 024/1 024 | 0 | 0 |
| Deux trajets avec un premier retour identique | 0/1 024 | 970/1 024 | 970 | 0 |

La première politique expérimentale abandonnait aussi les attentes stationnaires. Elle a perdu 288 victoires sur la graine de développement 58121319. Le test suivant utilise une nouvelle graine. Il atteste la préservation des attentes stationnaires de cette distribution. Les effets différés qui ne se distinguent d’un cycle qu’après plusieurs mouvements restent à éprouver. La règle d’arbitrage voit seulement les retours disponibles et n’a aucune preuve de généralité sur ces cas indiscernables.

## Articulation manquante

La révision a pu réutiliser ici P12, P13, P04 et P15. Les modèles qui testent la poussée au changement de phase et l’interaction entre corps adjacents ont été fournis par le chantier. Le moteur sélectionne leurs projections et les confronte aux retours réels. Pour mesurer une généralité plus large, il reste à lui faire proposer de nouvelles classes d’effets composés, en particulier distinguer une disparition par interaction d’une disparition par recouvrement ou par effet différé. Une famille réservée avec la même observation finale et des trames intermédiaires différentes permettrait de réfuter une attribution erronée.

## Régressions et statut

Sur `80d7c8a2`, TypeScript et 16 contrôles ciblés passent. Les six victoires précédentes de SS08 et le départ isolé de N8 ont des trajectoires identiques au témoin. Les deux campagnes de qualification générale sont en cours sur ce même moteur. Le périmètre historique comporte 107 jeux et 692 niveaux. Les résultats ciblés et la réserve établissent la portée indiquée dans ce rapport. [Campagne historique](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46278459340) · [Continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46278458951)

## Reproduction

```powershell
node scripts/sic-subgoal-reserve.mjs reserve.json 49681305
node --test tests/sic-subgoal-revision.test.ts tests/sic-revision-relay.test.ts
$env:SIC_COMPARISON_ACTION_CAP='160'
$env:SIC_COMPARISON_TIME_CAP_MS='180000'
node scripts/check-sic-chronological.mjs SS08 8 chronologique.jsonl 1 sic
```
