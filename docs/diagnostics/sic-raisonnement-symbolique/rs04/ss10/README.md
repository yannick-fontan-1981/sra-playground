# RS-04C · Comment choisir les appuis à construire ?

12 décembre 2026 · [Chantier](../../RS-04.md) · [Reçus résumés](parcours.json) · [Transferts](variantes.json) · [Arbitrage](arbitrage.json)

**Résultat du banc SIC.** SS10 termine en état `WIN` depuis L1. Les huit crédits coûtent 73, 114, 62, 40, 18, 73, 82 et 153 gestes. L'unique reprise a lieu au L4. Les 615 retours ont été reproduits image par image dans une seconde instance du jeu. Le L8 utilise 25 sélections et 128 mouvements, dont 96 gestes en continuité au sens des tickets. Le plafond usuel de 150 est dépassé de trois gestes. Les 153 gestes constituent un résultat expérimental sous plafond de 160. Aucune preuve d'optimalité.

## Premières décisions et retraits

| Depuis le L1 | Plafond par niveau | Premier geste du L8 | Résultat du L8 |
|---|---:|---|---|
| Code publié v398 et RS-04B de secours, deux essais initiaux | 150 | ACTION3 | deux échecs à 150 |
| Mêmes deux témoins | 160 | ACTION3 | deux échecs à 160 |
| Retrait de la génération BCA du L8 | 160 | ACTION3 | échec à 160 |
| Retrait de la révision Inner Voice du L8 | 160 | ACTION3 | échec à 160 |
| Construction ordonnée et arbitre corrigé | 160 | ACTION1 | crédit à 153 |

Les six témoins et le parcours avec crédit partent chacun d'une partie neuve. Les deux premiers essais fixent l'échec avant ajustement, sur la vue publique `5042a44f3c04fe5e`. Les L1 à L7 des deux retraits et du dernier essai ont la même empreinte de gestes et de retours que RS-04B de secours. Le premier ticket utile du L8 cite trois observations antérieures vérifiées dans cette partie. Les deux retraits retrouvent exactement la suite de RS-04B au L8, y compris les six retours discordants.

Le L8 est un cas de développement. Le plafond élargi a été retenu après la première projection de 153 gestes. Un nouvel essai ciblé au plafond de 150 sur la vue initiale ne fournit aucun plan de construction. Le premier raccordement de la recherche a aussi échoué à 160 depuis L1. Au geste 74, un contact exploratoire détournait l'acteur du plan. En entrée directe, la charge passée sur un but au geste 135 perdait ses coins visibles. L'arbitre laisse désormais la construction active tant que les vérifications des mouvements concordent. La lecture d'une charge sur un but utilise son empreinte intérieure. Aucun geste en désaccord n'est validé pour prolonger la série.

Les retraits ont été exécutés avant ces deux corrections de suivi et avant la décomposition de C16 dans ce banc. Aucun des deux ne construit de ligne à suivre, la décomposition ne s'active pas sur le parcours officiel et le préfixe effectivement joué est identique. Les transferts ciblés comparent les trois modes avec le même adaptateur corrigé. Les retraits ne désactivent ni les acquisitions des niveaux précédents, ni tous les usages de la bibliothèque dans SIC.

## Ce qui intervient dans le choix

1. **Rôles acquis.** La traction est attestée au L1, révision 16. La transformation d'une charge dans le milieu en sol est observée au L1, révision 44. La poussée réutilisée est attestée au L3, révision 221. Le moteur retrouve les acteurs et commandes par leur interface et les motifs visibles. L'extension de la poussée à une file de corps est une hypothèse du modèle physique testée par les retours.
2. **BCA.** C04 propose de conserver le total des charges et appuis. C21 relie le dépôt et l'occupation du sol produit. C28 suppose qu'il faut créer le sol manquant avant de l'occuper. Sur 30 172 ensembles explorés, 24 relient les buts dans une approximation qui ignore l'encombrement. Le retrait de la BCA laisse la recherche physique libre avec une priorité de distance aux buts et de consommation du stock.
3. **Inner Voice.** Pour chaque ensemble, une projection à une charge demande si le pousseur peut passer du bon côté. Les autres charges sont ignorées, le tireur dispose d'une liberté optimiste. Le module commun `review` conserve un seul ensemble compatible, puis on essaie le premier ordre trouvé pour cet ensemble. Une confirmation concerne ici la projection. Le retrait de cette révision retient le premier ensemble économe de quatre appuis. La recherche y échoue après 20 027 extractions.
4. **SIC.** La recherche par faisceau de largeur 128 classe les états au moyen de distances inverses à une charge et compte les changements d'acteur. Elle examine 347 610 configurations auxiliaires et extrait 18 986 états du faisceau. Sans ordre BCA, la recherche libre épuise son faisceau après 4 445 extractions. Même plafond de gestes et même largeur, travail de calcul différent. Les cinq motifs d'appui sont observés aux gestes 17, 35, 58, 98 et 145. Le dernier retour `500c9b835b2e38d8` accorde le huitième crédit.

**Portée causale.** La production de sous-buts et leur révision modifient le premier geste et le crédit dans cette architecture. La recherche, la gestion des priorités et la reconnaissance des charges restent nécessaires au parcours obtenu. [Les retraits de prémisses](retraits.mjs) suppriment l'ordre quand on retire séparément cinq indices ou trois preuves, ou quand on conteste le premier appui. Une objection future est ignorée. En remplaçant la bibliothèque par l'admission directe des cases géométriques et la revue par le filtre physique équivalent, on retrouve le même ordre. Cette contre-épreuve s'arrête avant le jeu. La force discriminante vient surtout du test de placement écrit pour cette expérience. On ne peut pas attribuer le crédit au catalogue seul ou à la verbalisation du Resolution Summary. Aucune nouvelle règle n'est apprise automatiquement à partir de ce succès.

## Arbitrage et transfert

* Une relève déjà privilégiée conserve le classement de SIC. Sur SS11 depuis L1, les cinq crédits coûtent 63, 29, 17, 31 et 40 gestes, dont 27 continus au L5. Le L6 reste réservé.
* Sur un passage commandé avec preuve antérieure, une marge nulle entre charges et commandes incite au réemploi. Avec réserve, le maintien est essayé d'abord, suivi du réemploi en cas d'épuisement. Une entrée suivie d'une impulsion dans le même geste doit être vérifiée en deux phases. Sur SS10 L7, le maintien suffit à 36 431 extractions, avec 82 gestes dont 59 continus. Le second quota n'est pas utilisé.
* En l'absence de commande visible, si les rôles, la matière et la coupure entre rives sont reconnus, le pilote éprouve les constructions. En cas d'égalité, il ne privilégie aucun ordre. Le calcul libre peut encore proposer un trajet. Une observation contradictoire injectée au premier déplacement interrompt la série et abandonne le plan en conservant le témoignage du L1.
* Sur quatre lots de 41 variantes du L7, la politique avec décomposition et deux quotas égaux de 39 000 obtient 164 crédits. Le réemploi est essayé en second dans 21 cas. Cinq cas exigent entre 65 897 et 67 943 extractions. Le contrôle ciblé des onze anciens échecs à budget inchangé récupère six refus de validation, les cinq autres persistent. La politique à deux quotas égaux porte le plafond potentiel à 78 000. Elle totalise 11 589 gestes et 4 468 533 extractions contre 11 166 et 3 975 857 pour D avec décomposition, également à 164 crédits mais sous le seuil de continuité sur le L7 d'origine. Le surcoût moyen est de 2,58 gestes par variante. Ces variantes étaient déjà connues.
* Deux tests dérivés du L8 obtiennent le crédit en 153 gestes, avec 96 et 97 continus. L'un inverse le plateau. L'autre change aussi la rive et déplace un acteur. Les couleurs des rôles et les commandes sont remappées. Dans les deux cas les retraits ne proposent aucun trajet de construction. Deux petits plateaux nouveaux à un et deux appuis sont résolus en 12 gestes par les trois modes. Le second bénéficie du retour à la recherche libre en cas d'égalité. Une autre ambiguïté se résout en 13. **Limite observée** — déplacer une destination donne 264 ensembles et 25 candidats compatibles. Aucun bras ne propose de trajet. Le banc direct s'arrête en l'absence de plan, sans dérouler la stratégie générale de repli.

Le pilote est limité aux petites scènes sans commande détectée, à deux rôles complémentaires et six charges au plus. Il ne compare pas encore deux mécanismes simultanément disponibles dans une scène mixte. Les géométries et commandes du banc sont des entrées de test. Les règles ne lisent ni le jeu, ni le niveau, ni le trajet témoin. Le contrôle de continuité a employé les nouvelles exécutions de SS10 et SS11 et les 24 reçus conservés des autres groupes. Il ne vaut pas campagne de 109 jeux. La branche de laboratoire n'a changé ni le site ni le solveur de production.

**Suite proposée.** Sur le cas à 25 candidats, rechercher la première action commune et partager les projections physiques entre hypothèses rivales. Comparer avec un témoin géométrique de même budget. Figer l'arbitrage avant de tester SS11 L6 en continu depuis L1. Garder les résultats sous plafond historique à côté des budgets exploratoires.

## Reproduction sous Node 24

Depuis la racine de la branche de laboratoire. Chaque commande de parcours utilise un dossier de sortie neuf et le moteur SIC natif. Les sondes Node sont locales au processus. Le banc reprend le rappel de RS-04B et le test de décomposition pour les bras expérimentaux. Le témoin « publié » utilise le code SIC de la version 398 en local.

```powershell
$p = 'docs/diagnostics/sic-raisonnement-symbolique/rs04/ss10'
$d = New-Item -ItemType Directory (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
foreach ($m in 'publié','pilote') {
  node "$p/banc.mjs" $m "$d/c-$m.jsonl" 150
}
foreach ($m in 'publié','pilote','sans-bca','sans-iv') {
  node "$p/banc.mjs" $m "$d/c-${m}160.jsonl" 160
}
node "$p/banc.mjs" complet "$d/finalc.jsonl" 160
node "$p/banc.mjs" complet "$d/finalc11.jsonl" 160 11
node "$p/mesurer.mjs" $d "$d/prefixeC.jsonl"
node "$p/rejeu.mjs" "$d/finalc.jsonl" "$d/SS10-RS04C.html"
node "$p/retraits.mjs" "$d/finalc.jsonl.8.json"
node "$p/variantes.mjs" "$d/c-pilote160.jsonl.8.json"
$groupes = 'variantes','pénurie','extension','combiné'
foreach ($i in 1..4) {
  node "$p/banc.mjs" complet "$d/a164c$i.jsonl" 150 $groupes[$i-1] égal
  if ($i -lt 4) { node "$p/arbitrage.mjs" $i "$d/ac$i.jsonl" }
}
node "$p/comparer.mjs" $d
```

SS11 reprend le budget propre à RS-04B de 240 gestes. Pour le contrôle de continuité, fournir à `npm run test:sic-continuity --` le préfixe SS10 exporté par la lecture des tickets, le reçu SS11 et les 24 autres fichiers du contrat courant. Le vérificateur de production attend sept niveaux de SS10. Le contrôle complémentaire du huitième se trouve dans [mesurer.mjs](mesurer.mjs). Aucun seuil de production n'a été modifié.
