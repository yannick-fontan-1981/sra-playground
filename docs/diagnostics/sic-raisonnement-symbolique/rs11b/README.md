# RS-11B · Faire passer deux groupes par les mêmes stations

[Parcours GSR](HDL2.json) · [Images et tickets](HDL2.observations.gz) · [Contrôles des décisions](verification.json) · [Retraits par phase](impact.json) · [Variantes](transfers.json)

Depuis HDL2 L1, GSR obtient trois crédits en **48 + 41 + 8 = 97 gestes** sur `b530d8139`. Les 89 premiers gardent l’empreinte de RS-11A. Les trois niveaux ont respectivement 22, 18 et 8 plans, un seul travailleur, 80 gestes et 90 secondes actives disponibles par niveau. Aucun undo ni reset. L’interface locale a donné les compteurs 48, 89 et 97 dans une seule session GSR.

## Premier choix perdu

Le [diagnostic antérieur](../rs11a/premiere-decision-L3.json) lit les deux stations sous deux caisses de couleurs différentes, les trois porteurs et les deux cibles. La première proposition est absente. Le lecteur de circuit exigeait deux fonds identiques et une cellule de porte isolée. Le plan de transport attendait une arrivée vide. La mémoire contenait pourtant le déplacement d’un acteur seul au geste 23 du L1 et celui d’une charge accompagnée au geste 41.

Le [lecteur](../../../../src/sic/handle-circuit.ts) distingue la marque des pixels appartenant à la charge. Il exige la même forme observée, la commande disponible et les deux sources distinctes du L1. Une bande de portes doit avoir deux extrémités solides, des cases de passage de part et d’autre et un motif d’appui compatible. Le retrait de chacun des prérequis du transport fait perdre la première proposition.

## Ce que le moteur fait au L3

1. **Échange**. Les deux objectifs sont hors de la région accessible de leur caisse. P18 vérifie les affectations et le [calcul commun](../../../../src/sic/inner-voice-paired-movement.ts) établit les destinations simultanées, y compris les trois décalages des porteurs. C13 oppose la transaction au blocage. Le geste 1 vérifie les cinq positions. Si les occupants ne changent pas, l’essai est écarté dans cette configuration, sans oublier le transfert simple. Une image illisible suspend la conclusion. Une marque effacée fait échouer le contrôle avant commande.
2. **Ouverture et maintien**. Le geste 2 réemploie la poussée du L2. Au geste 3, une caisse actionne le bouton. Le [planificateur](../../../../src/sic/handle-access.ts) exige trois changements mur-sol avec bordures stables. Une seule case partiellement fermée bloque la confirmation. Au geste 4, la première caisse est livrée et son porteur reste sur le bouton. Retirer la preuve de l’une quelconque des trois ouvertures bloque le plan.
3. **Traversée**. Après sélection au geste 5, le groupe éprouve une translation latérale au geste 6. Les deux contacts équivalents se déplacent avec la charge. Cette preuve reste associée à la taille du groupe. Le geste 7 l’exploite et vérifie l’occupation simultanée des trois cases. Le geste 8 reçoit le crédit officiel.

Les deux variantes [de transfert](transfer.mjs) partent avec la mémoire des deux premiers niveaux. La rotation à 90° avec changement de palette et d’un mur prend huit gestes. À 180°, la plaque et sa cible s’éloignent et l’ouverture s’élargit à quatre cases. L’ouverture passe du geste 3 au 4, le passage du 7 au 8 et la livraison du 8 au 9.

## Cohérences et principes réellement sensibles

Le [contrôle local](impact.mjs) intercepte les questions émises par le générateur commun. Il masque une cohérence pendant une seule phase sur une copie de la mémoire. Il distingue lecture initiale, proposition et traitement du retour. Il compare les commandes, la sélection et les suspensions. Une phase peut dépendre de plusieurs questions. Ces nombres ne s’additionnent pas en gains de niveaux.

- **13 sur 28** changent au moins une phase sur les trois niveaux. Parmi elles, **quatre** font choisir une autre commande disponible. Au départ du L2, retirer C01, C08 ou C23 remplace la sélection par l’interaction. Retirer C28 modifie le premier geste des plans 28, 37 et 38 du L2. Les autres effets mesurés sont des absences de proposition ou des suspensions.
- **Dix au L3**. C01 et C08 participent à la lecture initiale. C01, C07, C13, C14, C20 et C24 conditionnent l’échange. C01, C08, C11, C13, C21 et C25 interviennent à la confirmation de l’ouverture. C07, C13 et C14 interviennent dans le déplacement en groupe. C19, C23 et C28 ont des effets sur les niveaux précédents.
- **Principes**. Le retrait local de `jointAssignments` (P18) change 33 des 41 phases mesurées dont huit plans du L3. Cette mesure ne retire pas les dispositions calculées au chargement du module. Celui de `comparePair` (P29) change dix plans du L2. Rendre les témoins de `review` (P30) inconnus suspend 55 retours dont trois au L3. Les autres principes ne sont pas tous instrumentés ici.

**Correction de nomenclature**. D’après le [référentiel de mesure](../rs10t/points.json), `review` est P30. La réfutation locale P26 correspond à `adjudicate`. Le lecteur actif de prises ne l’appelle pas sur les trois niveaux. Le [contrôle séparé](verify.mjs) applique P26 aux prévisions et aux réponses publiques sans réinjecter ses conclusions. Il retrouve les modèles encore compatibles sur six essais du L2, l’échange et deux translations du L3. Un changement de source, de commande ou de sujet invalide la comparaison. Le retrait de la réponse retire la justification de la préférence. Le branchement actif reste à faire.

## Autre famille et limites

Le [relais](../../../../src/sic/observed-relay-plan.ts) utilisait un échange codé directement. Il emploie maintenant le même calcul de déplacement. Sur les [observations du geste 45 de SS15 L4](SS15.observations.gz), la proposition complète reproduit le ticket historique, le contrôle autorise la commande et l’état observé est retrouvé. Retirer le calcul commun supprime cette proposition. P26 retrouve également l’échange dévié. C’est un test de décision sur archive. Il n’ajoute aucun crédit à SS15.

La lecture des prises, des stations et des circuits reste spécialisée. L’expérience couvre une paire de stations, une bande de sorties identiques avec un seul appui ou, au L2, plusieurs appuis pour une sortie. Le moteur refuse les permutations de charges de même couleur dans ce chemin. La décision entre plusieurs circuits et la reprise après observation ambiguë restent ouvertes.

Sur l’image initiale du L4, le lecteur retrouve trois caisses et deux cibles. Sur une copie où seuls deux pixels de prise à l’intérieur du cadre reprennent la couleur du sol, la troisième cible réapparaît. Les deux boutons sont eux aussi partiellement couverts. Le lecteur ne construit encore aucun circuit et propose alors une interaction à vide. Aucune action du L4 n’a été exécutée pour ce diagnostic.

Avec Node 24, `node verify.mjs` et `node impact.mjs` relisent les observations sans piloter le jeu. `node transfer.mjs` exécute uniquement les variantes. Les retraits portent sur le planificateur de prises isolé, sans recours aux autres stratégies du moteur.

## Contrôles de développement

La [campagne GitHub](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/49598681365) sur `b530d8139` garde les 35 empreintes des parties de référence, 244 niveaux et 11 162 gestes. SS10 et SS11 conservent huit crédits en 562 et 325 gestes, PRSM six en 26. Les 34 jeux protégés et PRSM constituent le périmètre de cette comparaison. Le contrôle de continuité a réutilisé 31 parties et n’en a lancé aucune.

Les 20 lots ont duré 8 min 19 s du premier départ à la dernière fin, avec un pic de 20 lots simultanés et 82 min 44 s cumulées, installation comprise. Le contrôle final porte le temps du workflow à 11 min 05 s.