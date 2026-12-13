# RS-04B · Quels usages d’une charge faut-il préserver ?

12 décembre 2026 · [Chantier](../../RS-04.md) · [Témoin RS-04A](../RS-04A.md) · [Parcours depuis L1](parcours.json) · [Comparaisons par situation](situations.json)

**Décision.** Conserver la version 398 sur le site. Les deux progrès qui résistent aux retraits concernent le coût de recherche sur SS10 L7 et la reconnaissance d’un mouvement composé. Le choix entre stratégies reste perfectible. Les essais vivent uniquement dans les processus Node du laboratoire.

## Ce que le moteur apprend et ce qu’on lui propose

Au L5 de SS11, le reçu `c502ea0803c13e6a` rattache une impulsion à une activation. Le reçu `f58173582a80e5a1` atteste ensuite un passage avec maintien. Le crédit du niveau clôt l’épisode. [L’extracteur](apprendre.mjs) réutilise `explainSuccess` du moteur. Les contrôles exigent une suite de retours concordants et ordonnés, les sites liés dans le même épisode, la clôture et le crédit. Les preuves exportées depuis [SS11](source11.json) et [SS10](source10.json) ne transportent ni trajet, ni position, ni nom de jeu. L’expérimentateur choisit le donneur opposé avant la partie.

| Relation | Indice minimal dans cette expérience | Ce qui la remet en cause |
| --- | --- | --- |
| C22 et C08 | La destination de l’impulsion est la commande qui s’active | Mouvement sans activation |
| C25, C28 et C26 | Même commande, cible liée, maintien et traversée ultérieure | Perte de l’appui ou cible toujours impraticable |
| Rappel sur une autre vue | Preuve créditée, trajet interrompu par le vide, appui supposé capable de reconnecter les régions et transmission orientée | Lien contesté, vue d’origine, preuve incomplète ou autre passage déjà praticable |
| Réemploi d’une ressource | Les charges disponibles sont aussi nombreuses que les commandes distinctes du passage et des portes isolant les buts | Un acteur peut prendre le relais, ou deux fonctions peuvent se succéder. Cette égalité signale un risque, elle ne prouve aucune impossibilité. |
| Abstention | La projection d’une relève rejoint la première offre du classement publié | Si la projection disparaît, ne plus lui attribuer l’accord |

**La relation est acquise par l’expérience.** Les stratégies de recherche et leur arbitrage sont des propositions de l’expérimentateur. Sur SS10, la relation est liée avant la recherche aux quatre cases du pont. Quatre applications sont inscrites au geste 17, avec le reçu source. Les passages sont ensuite vérifiés par les tickets. Sur SS11, le premier reflet est déjà prioritaire. Le moteur conserve son classement. Le retrait du rappel laisse possibles l’apprentissage local, la projection et toutes les transitions.

## Parcours protégés

| Banc, départ L1 | Crédits | Gestes par niveau | Dernier niveau, continus | Extractions sans rappel → maintien → secours |
| --- | ---: | --- | ---: | ---: |
| SS10 | 7 | 73, 114, 62, 40, 18, 73, 82 | 59 | 45 926 → 40 760 → 36 431 |
| SS11 | 5 | 63, 29, 17, 31, 40 | 27 | 433 → 433 → 433 |

Cinq parcours reproduisent exactement la référence publiée. Le sixième, SS10 avec secours, diverge au geste 75 du L7, après l’ouverture et le déplacement de la charge. Il prend à gauche au lieu de prendre à droite et conserve le coût, le crédit et la continuité. Il réduit de 20,7 % les extractions de file sur le L7. Le premier choix de recherche modifié intervient à l’extraction 4 304. SS10 totalise 462 gestes, avec une reprise au L4. SS11 reste à 180 sans reprise. Le contrôle des trois poussées liées est conservé. Les six relectures de rôles vérifient les retraits de chaque prémisse et l’invalidation d’un retour contradictoire. Les deux transformations du banc de transfert conservent les coûts. L’ambiguïté suspend la proposition. Après retour immobile injecté sur SS11, la reprise avec un autre acteur prend 41 gestes.

Les deux stratégies de charge étaient déjà accessibles. Depuis l’ouverture, RS-04A D réutilise la charge de la chaîne à partir du geste 21 et termine en 76 gestes avec 54 continus. La recherche publiée préfère la charge éloignée et termine en 82 avec 59 continus. Le maintien et le secours consentent donc six gestes de plus face à D et préservent les préparations protégées. Ce compromis ne suffit pas à prouver une meilleure généralisation. Sur le plateau où le couloir de la charge proche est coupé, les deux bras du premier pilote réussissent en 82 gestes. Sans réserve, la recherche publiée échoue et le réemploi réussit en 76. Ce dernier cas a servi au développement.

## 164 variantes en entrée directe

Chaque lot déplace la commande de sortie sur les 41 sols libres de la même région. Les variantes sont créées par le banc. SIC n’accède qu’aux observations publiques et aux rôles archivés. Il vérifie les commandes avant et après exécution. Un succès exige le crédit du simulateur, l’activation et au moins quatre entrées sur les plateformes. Un échec indique ici que le module n’a pas livré de plan admissible en 65 000 extractions. Le jeu libre de repli n’est pas testé dans ces variantes. Il ne s’agit ni de niveaux officiels supplémentaires, ni de 164 jeux indépendants.

| Situation | Classement publié | Priorité D seule | Avec secours | Priorité D et décomposition |
| --- | ---: | ---: | ---: | ---: |
| Trois charges | 33 | 39 | 38 | 41 |
| Deux charges | 0 | 39 | 39 | 41 |
| Trois charges, rive élargie | 33 | 39 | 35 | 41 |
| Deux charges, rive élargie | — | 39 | — | 41 |
| Total comparable | — | 156/164 | — | 164/164 |

Les tirets indiquent des bras non exécutés. Sur le dernier lot, le rappel a sélectionné D dans les 41 cas. Les 39 trajets communs ont les mêmes empreintes et le même travail de recherche que D seule. Un témoin supplémentaire avec classement publié et décomposition obtient 1/41 sur ce lot. Les huit nouveaux crédits sur l’ensemble viennent de la décomposition. Les 156 parcours déjà crédités sont identiques, gestes et retours compris. **Seul le dernier lot combine à l’aveugle deux modifications déjà connues.** Les trois autres lots ont servi au développement.

La meilleure stratégie des variantes ne remplit pas le contrat du L7 original. D ne bénéficie pas de la décomposition sur ce L7, où aucun échange contesté n’apparaît. Le bras de secours conserve les contrats, au prix d’une couverture moindre sur les variantes. Les résultats des deux bras ne sont pas cumulables dans une seule version.

**Attribution.** Lors du premier essai sur trois charges, le maintien passe de 2 519 à 2 497 gestes cumulés pour les 33 mêmes crédits. Treize parcours raccourcissent, trois s’allongent d’un geste, les autres restent égaux. Avec deux charges, le gain face au classement publié vient de la sélection de D. Utiliser D systématiquement donne les mêmes 39 crédits, gestes, vues et extractions.

Pour le bras de secours, le maintien vaut deux effets, activation et passage, au lieu d’un point par cellule. Quand une réserve existe, le moteur lui consacre au plus 39 000 extractions, puis il en reste 26 000 pour D en cas d’épuisement. Les deux changements sont mesurés ensemble. La seconde recherche repart du début. Les refus de validation n’entraînent pas de nouvelle tentative. En l’absence de réserve, D dispose de tout le budget. Le partage a sauvé des cas mais en a aussi perdu deux face au classement publié sur la rive élargie. D seul reste le concurrent à battre.

## Pourquoi la réciprocité C16 rejetait des trajets valides

La projection de deux cases n’était ni une téléportation ni une substitution sur les cas contrôlés. [Le rejeu physique indépendant](temoin.mjs) montre une marche ou une traction de 781 à 845, puis une fermeture qui pousse l’acteur de 845 à 909 dans le même geste. Ces indices de cellule servent seulement au diagnostic.

1. Le [premier contrôle](refus.mjs) isole le rejet C16. Le [test anticipé](anticiper.mjs) déplace aussi cette vérification dans la recherche en conservant le contrôle final. Il retrouve deux des six cas des premiers lots, en 83 gestes chacun.
2. La [décomposition](decomposer.mjs) prédit la case intermédiaire en neutralisant la seule porte concernée dans une projection. Il faut ensuite retrouver sa fermeture, le sens de l’impulsion, la place libre et l’état complet attendu dans la projection normale. Si ces conditions manquent, le contrôle C16 d’origine reste applicable. Si elles sont réunies, le banc exige C22 sur la seconde phase. Les tests retirent le rôle, la direction ou la commande et altèrent l’état final.
3. Les six cas ciblés obtiennent alors le crédit avec le même classement de secours. Les deux variantes à trois charges prennent 78 et 48 gestes par géométrie. Celles à deux charges prennent 61 et 50. Le dernier lot combine les deux transformations. Le code de décision ne lit ni la position testée ni le résultat attendu.

**Portée.** Ce test corrige le champ d’application d’un contrôle de trajectoire de la version 398. Le minimum déclaratif de C16 dans le catalogue porte sur la possibilité d’une action en retour et reste à valider séparément. Aucun changement de la verbalisation ni nouvelle phrase composée n’est revendiqué.

## Gel et reproduction

Les premiers déplacements ont été définis dans `c271f17e0`, le réemploi sans réserve dans `734831ce1`, la rive élargie dans `17c370e77`, la décomposition et le lot combiné dans `35630cd17`. Les deux premières séries ont servi à développer le secours. La décomposition a été élaborée après les refus des trois premières séries. La combinaison finale était réservée à sa contre-épreuve.

Node 24 depuis la racine, dossier de sortie neuf. Les deux preuves antérieures sont incluses. Les scripts de comparaison relisent les reçus sans modifier le moteur.

```powershell
$p = 'docs/diagnostics/sic-raisonnement-symbolique/rs04/transfert'
$d = New-Item -ItemType Directory (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
foreach ($m in 'sans','avec','secours') {
  foreach ($j in '10','11') { node "$p/banc.mjs" $m $j "$d/rs04b-$m$j.jsonl" }
}
node "$p/verifier.mjs" $d
node "$p/phases.mjs" secours transfert "$d/miroirs"
$lots = 'variantes','pénurie','extension','combiné'
foreach ($i in 1..4) {
  $g = $lots[$i-1]
  if ($i -lt 4) {
    foreach ($m in 'sans','local','secours') { node "$p/banc.mjs" $m $g "$d/vb$i$m.jsonl" }
    if ($i -lt 3) { node "$p/banc.mjs" avec $g "$d/vb${i}avec.jsonl" }
    node "$p/phases.mjs" local $g "$d/fb${i}local.jsonl"
  } else {
    node "$p/banc.mjs" local $g "$d/fb4local.jsonl"
    foreach ($m in 'sans','secours') { node "$p/phases.mjs" $m $g "$d/fb4$m.jsonl" }
  }
}
node "$p/comparer.mjs" $d
node "$p/mesurer.mjs" $d
```

`npm run test:sic-continuity` utilise les deux nouveaux reçus par bras et les 24 fichiers archivés des autres groupes inchangés. Aucune campagne des 109 jeux n’a été relancée. Le banc de secours utilise la nouvelle pondération même lorsque la seconde recherche ne démarre pas. La décomposition a été testée à part au banc de transfert, sur les variantes et les deux entrées directes. Elle ne s’est pas déclenchée sur les deux entrées de référence.

## Prochaine décision

Comparer D avec décomposition à une recherche qui privilégie les préparations continues uniquement quand ces préparations restent utiles. Conserver le dernier candidat qui respecte les deux contrats comme témoin. Figer cette décision avant SS10 L8 et SS11 L6. Comptabiliser les crédits, les pertes, les changements d’acteur et le coût à crédit égal. Accepter quelques gestes supplémentaires si une situation indépendante devient résoluble. Ne pas déclarer un gain de capacité à partir du seul nombre de gestes continus.
