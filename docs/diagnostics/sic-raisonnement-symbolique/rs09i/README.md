# RS-09I · Quand deux commandes agissent ensemble

[Protocole](PROTOCOLE.md) · [Incident de lecture](INCIDENT.md) · [Entrée](entree.json) · [Décisions et retours](parcours.json) · [Retraits](retraits.json) · [Variantes](variantes.json) · [Transformations jouées](transferts.json)

**C23, C13, C20 et C24 influencent le premier choix de la stratégie.** À partir des seuls retours publics, le [lecteur](../../../../src/sic/visible-shared-mark.ts) rapproche une bordure sous un acteur, un contact libre aux mêmes marques et un dessin distinct. Le [raisonnement](../../../../src/sic/relay-coincidence.ts) propose qu’une occupation simultanée modifie ce dessin. Deux prévisions sont comparées. Le changement autorise l’essai de relève. Le maintien de l’effet sous les charges autorise l’essai de transfert.

## Cohérences présupposées et conditions d’activation

| Question | Condition visible ou prouvée | Décision et limite |
| --- | --- | --- |
| C24 · Provenance | Le répertoire est confirmé en fin de L4. Les preuves du L1 attestent traction, échange et trois directions. Une direction supplémentaire vient du L3. | La sélection cite ces sources. Les rôles sont repris, les positions sont recalculées. |
| C20 · Équivalence fonctionnelle | Deux dessins différents exposent des marques de contact communes. | Le remplacement du premier acteur par une charge inhabituelle se produit au geste 2. La mobilité constatée ne prouve aucune autre propriété de cette charge. |
| C23 · Synchronisation | Deux contacts variables portent les signes d’une même sortie possible. | Les occuper ensemble peut modifier le motif. Deux commandes distinctes restent requises par le modèle proposé. |
| C13 · Départage | Les deux hypothèses diffèrent lorsque les contacts sont occupés ensemble. | La libération possible en deux gestes donnerait le même dessin dans les deux modèles. Le changement attendu au geste 5 les distingue. |
| C28 · Prérequis | Au geste 6, les charges maintiennent les deux contacts. Un acteur est encore hors de la région des buts. | Déplacement du réflecteur et transfert observé au geste 22. |
| C14 · But commun | Les deux acteurs sont dans la région des deux buts. | Ils entrent sur la case du motif aux gestes 31 et 32. Le crédit arrive au geste 38. |

Le premier contrôle local retire séparément C13, C20, C23 et C24. Avec toutes les hypothèses, la première proposition sélectionne l’acteur partiellement masqué. **Les douze retraits** (quatre sur chacune des trois présentations) conduisent à une autre action admissible de cette famille, un essai d’interaction locale. Le même calcul de sélection est interrogé dans les deux cas. Le changement prouve une dépendance de la première proposition. L’effet isolé de chaque retrait sur l’arbitrage entre familles et le crédit final reste inconnu.

## Principes et généralisation

- **P01 et P08** sont réutilisés pour choisir l’expérience et reprendre les rôles. **P14** est exercé lors du remplacement au geste 6. Le maintien du signal est contrôlé, son absence d’interruption entre deux images n’est pas établie.
- **P03** pose une question de perception. Au premier essai une projection est confondue avec la création d’un appui au geste 19. La conservation du pigment observé du milieu corrige la lecture. **P19** distingue la modification du motif, son maintien puis le passage constaté. Ces deux opérations restent à généraliser. Le nombre de calculs partagés reste de 10 sur 32.
- La première observation laisse huit tables booléennes possibles. L’[analyse des tables](../../../../src/sic/inner-voice-control-table.ts) laisse **quatre possibilités** après le retour du geste 5. Le choix binaire entre coïncidence et dessin fixe ne démontre donc pas que chaque contact soit nécessaire. Une sortie masquée suspend le jugement et un dessin inchangé contredit la prévision.
- Le transfert porte sur les rôles et les conditions vérifiées. L’abstraction d’une explication complète de la réussite puis son usage indépendant restent ouverts pour l’EBG. La chaîne de faits est conservée. Aucune phrase composée supplémentaire n’est revendiquée pour le Resolution Summary.

## Épreuves

**SS13, L1 à L5 en 318 gestes**, sans réinitialisation, en session native continue sur `6dcd5e7ad0807b53dd92b597da5fb0dd9166cb7d`. Les 280 premiers tickets et retours restent identiques à [G](../rs09g/README.md). Les niveaux prennent 49, 115, 84, 32 et 38 gestes. Le [pilote](../rs05y/README.md) avait également besoin de 38 gestes pour le L5 et de cinq gestes de moins en amont. Les neuf préfixes effectivement joués au L5 ont des longueurs de 1, 1, 3, 1, 1, 15, 13, 1 et 2. Le trajet de préparation au transfert reste groupé. La session complète dure 4 min 47 s, y compris les 240 essais infructueux au L6.

Le L5 de G rétablissait une référence 78 fois en 240 commandes et une réinitialisation. 68 de ces retours répétaient la paire image et commande, dont 66 avec la même image suivante. Aucun rétablissement ni paire répétée sur les 38 commandes de I. Le choix d’une autre expérience explique cette différence. Aucune politique générale d’abandon des répétitions n’a été validée. **Le L6 reste ouvert.** Une seule ouverture du générateur de cohérences sur les 240 commandes, C08.

- Deux [présentations transformées](simulation.mjs) commencent au L5 avec la mémoire d’entrée transposée. Le jeu rend les images après chaque commande de la famille. Un reflet horizontal et une rotation avec permutation des couleurs et des commandes aboutissent tous les deux en 38 gestes. Le déplacement simultané, l’absence de preuve et le maintien d’un effet sont également éprouvés sur un [terrain synthétique à deux pousseurs sans miroir](../../../../tests/sic-relay-coincidence.test.ts). Aucun jeu indépendant réservé à l’avance.
- Typage, 180 tests ciblés, contrôle des 27 archives de continuité et vérification des 28 témoins de déclenchement. Les versions successives de la branche retrouvent **31 crédits sur les 31 du pilote**, plus cinq supplémentaires sur SS15. La mesure figée de G reste à 29 sur 31. Pas de nouvelle campagne sur 111 jeux ou de publication du site.
- `node verifier.mjs` vérifie le dossier, avec les trois chemins de G, de l’incident et de la correction en arguments pour le contrôle complet depuis les journaux. `node retraits.mjs`, `node variantes.mjs` et `node simulation.mjs 1 2` reproduisent les retraits et les deux transformations.

**Priorité · RS-09J** · Partir des 28 cohérences présupposées et des 32 principes. Pour P09 et C24, relier chaque proposition retenue à ses commandes exécutées et à leurs retours. Séparer sélection, préparation et intervention. Afficher la condition minimale, les décisions modifiées par retrait, les capacités réellement partagées et les preuves manquantes. Choisir ensuite les lacunes qui demandent un nouveau calcul général, en commençant par C15 et P02.
