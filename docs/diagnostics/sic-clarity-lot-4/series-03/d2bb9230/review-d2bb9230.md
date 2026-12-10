# FOGW — revue native finale de d2bb9230

## Résultat et portée

Source : `d2bb9230ca263f06a019e71bf52acae5dee4c097` ; run `48481898597` ; artefact `16370568883`. Archive `series03-07-d2bb9230.zip` contrôlée : **57 022 893 octets**, SHA-256 `9321dd90b47bfc7819ac9b1a42384d5c4abc09a29ef0eca0faec6c68c366147a`.

FOGW est rejoué depuis L1 : **173 actions, 6/6 niveaux**, typecheck et tests réussis, traces/effets/préfixes/budgets identiques à F. La relecture porte sur **47 actions**, A1–18 et A44–72, soit les niveaux 1 et 4 complets. Les autres actions du rejeu, WA30, GABA et HANO ne reçoivent pas de nouvelle note ici.

| Champ | Blanc proposé | Héritage gardé orange |
| --- | ---: | ---: |
| Why | 33 | 14 |
| Check | 41 | 6 |
| Observed | 0 | 47 |

Note éditoriale **3,6/5**, exclusivement pour ces 47 actions sur ce SHA, contre 3,0 sur le même périmètre de 745d9eb4. Axes clarté 3 ; fidélité 4 ; enchaînement 4 ; traçabilité 4,5 ; couverture éditoriale des moments décisifs 2,5. Cette dernière réserve reflète notamment les observations encore génériques. Ce n’est ni le taux de présence mécanique, ni le pourcentage de champs blancs. Aucun registre commun, rendu UI, site ou main n’est modifié par la revue.

## Ce qui change, et ce qui est réellement identique

Les trois héritages sont identiques pour les 47 actions. Par rapport à 745d9eb4, **30 Why** et **3 Check** composés changent ; les **17 Why, 44 Check et 47 Observed** restants sont exactement identiques. Les 94 observations publiques avant/après sont structurellement égales, y compris toutes les frames, la palette et les métadonnées de jeu. Les SHA-256 canoniques concordent dans `public-identity-745d9eb4.json` ; les anciens caches d’empreintes utilisaient une autre sérialisation, ce qui ne constitue pas une différence de plateau.

La matrice `review-d2bb9230.json.gz` conserve les textes exacts, les faits et les références des 141 champs. Les champs inchangés reprennent leur jugement 745 seulement après ce contrôle d’identité et la relecture de la chaîne. Les images effectivement réexaminées sur ce reçu sont **A9, A11, A46, A48, A54, A58, A70 et A72**. L’égalité des plateaux permet de conserver les vérifications visuelles antérieures ; elle ne permet pas de prétendre avoir regardé toutes les images disponibles.

Blobs source contrôlés au SHA natif :

- `choice-reception-access-rationale.ts` : `fb23246b1c0f9daeb7d1bdb3df019cfa16a3d478`.
- `reception-access.ts` : `eba951f54ffeb901bf40a9c48fc1bc08b37e5aa9`.
- Mesure publique `v6-reception-service-observation.ts` : `6e796dec5c93cb5ca87bc3b7326aa059a3a229a8`.

`public-proof-delta.json` vérifie les faits sur les 47 observations archivées, sans nouveau jeu exécuté : domaine des directions non mesurées, point intermédiaire, référence d’activation bleue, exclusions temporelles et couleur courante des coins.

## Lecture des moments décisifs

### L1 A1→2→3 : identifier puis récupérer la pièce

A1 relie la forme demandée, son exemplaire dans le champ et un essai Up encore non mesuré. Le retour ne donne plus de pièce identifiable par les coins. A2 essaie Down, direction opposée, et permet de retrouver une position unique ; A3 mesure alors Right. Le nouveau bornage de la comparaison est fidèle, mais Why et Check restent orange dans ces essais : le motif des coins, qui justifie l’identification et son incertitude, n’est pas encore dit.

### L1 A4–7→8–12 : le détour sert à acquérir les déplacements

Le point `(50,42)` est l’intermédiaire accessible le plus proche du support `(50,26)` avec les déplacements déjà mesurés. A4–7 l’atteignent pour poursuivre les mesures ; la nouvelle phrase dit désormais **distance to the support**, puis relie l’arrivée à la mesure de l’accès. Why et Check passent en blanc sur A4–7 et A10.

À **A9**, le geste Down s’éloigne pourtant du support. Ce n’est pas une incohérence du choix : seuls Down et Left restent parmi les directions non mesurées et comparées à ce point. La distance actuelle vaut 12 ; les deux essais nominaux donnent 16. Up, déjà mesuré, ne participe pas à cette comparaison d’acquisition. À **A11**, seul Left reste dans cet ensemble. La phrase nomme maintenant cet ensemble au lieu d’annoncer un minimum sans domaine.

Avant 745, extrait A9 :

> The nominal direction of Down minimizes the distance of the cyan controlled piece at pixel (50, 38) to the support at pixel (50, 26).

Après d2bb, extrait A9 :

> The nominal direction of Down ranks first among the unmeasured directions of Down and Left to minimize the distance of the cyan controlled piece at pixel (50, 38) to the support at pixel (50, 26).

La preuve vient de `alternatives=[{command:ACTION2,distance:16},{command:ACTION3,distance:16}]`, de `controls` qui connaît déjà Up et Right, et des points avant l’action. Elle n’est pas reconstruite depuis le déplacement exécuté. **Why reste néanmoins orange**, car le motif d’identification des coins de l’héritage est encore perdu. Le correctif d’un défaut n’admet pas les autres pertes.

A12–15 disposent ensuite d’une route entièrement mesurée vers le support. A16–18 restent sur le support : la pièce est blanche et la direction Right pointe hors du champ. Le Check surveille à la fois le maintien et la demande. À A18, l’héritage décrit la forme demandée sur le support et le changement de demande ; le composé Observed ne garde que la fin officielle.

### L4 A44–48 : activer le support, puis tester son accès

A44 approche le repère enclavé. A45 le déplace ; A46 le fait disparaître et le support `(50,10)` prend le bleu du support déjà réussi. A47 entame l’accès. A48 remet la scène au départ : ce retour n’est pas une simple arrivée manquée, il explique la reprise A49.

Le bleu est rétabli dans tous les Why de route et de maintien. Les Why A47/A48 restent toutefois orange : les clauses sur « the mark of the blue support » puis le test ne sont pas plus claires que le lien explicite « Reaching it tests… » de l’héritage. Leur Check reste blanc : prochain point et éventuel retour au départ sont distincts et précis.

### L4 A48→54→58 : pourquoi attendre un tour maintenant

Après le premier retour au départ, A52–54 modifient le trajet ; A54 provoque un second retour. Les exclusions consultées par A58 sont les événements `(tick5, site46,34)` et `(tick6, site42,34)`, liés aux observations de retour révisions 49 et 55. Ces références sont antérieures, citées et rattachées aux deux échecs réels A48 et A54.

À **A58**, Why dit notamment :

> The selected route avoids the timing of the earlier crossings at pixel (46, 34) and pixel (42, 34). The mark of the blue support at pixel (50, 10) matched the earlier mark of the successful support. Check whether the blue support at pixel (50, 10) receives the moving piece. The cyan controlled piece at pixel (46, 42) stays at pixel (46, 42) to change the timing of the arrival.

`from===to==[46,42]` est le pas retenu par le plan, et le retour montre la pièce restée à ce point. Le geste ne rapproche pas spatialement la pièce : il change le moment du franchissement. Le lecteur dispose enfin du lien entre les deux échecs, l’attente et la suite A59–69. Why passe en blanc ; Check reste blanc indépendamment ; Observed reste orange car sa confirmation générique ne nomme pas ce maintien.

### L4 A69→70–72 : suivre la couleur actuelle

Le défaut matériel 745 provenait de `local.carrierInk=10`, couleur cyan initialement retenue. À A70–72, les quatre coins visibles de la pièce sur le support ont déjà la couleur **0, blanche**. Le producteur mesure désormais le carrier présent à `from` dans l’observation courante. Il ne prend plus cette couleur dans un état périmé et n’invente pas une couleur si la mesure n’est pas unique.

Check avant 745 :

> Check whether the cyan controlled piece at pixel (50, 10) stays at pixel (50, 10). Check whether the moving piece approaches the support at pixel (50, 10).

Check après d2bb :

> Check whether the white controlled piece at pixel (50, 10) stays at pixel (50, 10). Check whether the moving piece approaches the blue support at pixel (50, 10).

Pour chacune des trois actions, les faits ont `controlledInk=0`, `from=to=target=[50,10]`, `activeColor=9`. La mesure publique retrouve un seul carrier à ce point, aux quatre coins blancs. Le bleu du support renvoie à la véritable preuve d’activation, pas à une réception encore future. **Why et Check passent en blanc**.

Observed reste orange : A70 et A71 disent dans l’héritage que l’arrivée de la pièce demandée demeure non vérifiée. A72 décrit la pièce avant l’action et le changement de demande dans la victoire. « 42 pixels changed » ou « SIC completed level 4 » ne préserve pas ces nuances.

## Cas encore ouverts pour rapprochement

- **Vocabulaire et rendu communs** : motif des quatre coins, identification unique ou ambiguë, déplacement « over 1 cell ». Tests : un coin retiré, deux pièces correspondantes, mouvement encore non mesuré ; conserver explicitement l’incertitude.
- **Contact FOGW** : A45/A46, A50/A51, A56/A57 restent orange en Why. Le Check donne les positions exactes, mais la formulation du contact perd la proximité d’un pas de l’héritage. C’est un suivi éditorial privé, éventuellement aidé par une règle commune de possession ; ce helper n’est pas qualifié de commun par sa seule localisation.
- **Route FOGW A47/A48** : rendre plus directement le lien atteindre le support→tester la réception, en conservant le caractère hypothétique du bleu. Les versions actuelles restent orange.
- **Observed commun** : distinguer position perdue A1, retours au départ A48/A54, attente A58, réception non vérifiée A70/A71 et demande changée A72. Un nombre de pixels ou un niveau terminé ne suffit pas à raconter ces faits.

Ces réserves n’annulent pas les quatre corrections privées vérifiées. Elles empêchent une admission générale par critère. GABA/HANO gardent leurs revues 745d9eb4 et ne sont pas rejoués pour ce delta.

## Actions exactes à ouvrir dans Playground

Choisir le parcours **d2bb9230**. Les actions ci-dessous sont globales ; l’indice dans le niveau est donné pour lever toute ambiguïté.

| Niveau | Actions globales | Actions du niveau | À regarder |
| --- | --- | --- | --- |
| L1 | A1–3 | 1–3 | Perte puis récupération de l’identification |
| L1 | A4–12 | 4–12 | Intermédiaire accessible ; A9/A11 s’éloignent pour mesurer |
| L1 | A15–18 | 15–18 | Arrivée, coins blancs et changement de demande |
| L4 | A44–49 | 1–6 | Déplacement du repère, bleu, premier retour au début |
| L4 | A52–60 | 9–17 | Second retour A54 ; attente A58 ; franchissement suivant |
| L4 | A69–72 | 26–29 | Arrivée puis maintien blanc sur le support bleu |

## Reprise exacte

Dernier SHA évalué pour FOGW : **d2bb9230**. Résultat vérifié : 173 actions / 6 niveaux ; revue 47 actions / 141 champs ; note bornée 3,6/5. Sauvegarder la matrice, les identités, les preuves et cette note sur la branche du lot. Prochaine action : relire le delta MIND après le rejeu de `78666b5195d8e41e6f8d094ecdf0677781bf1d03`, puis rapprocher les vrais cas communs. Aucun autre rejeu FOGW, GABA, HANO ou HPDL n’est nécessaire si leurs producteurs restent inchangés.
