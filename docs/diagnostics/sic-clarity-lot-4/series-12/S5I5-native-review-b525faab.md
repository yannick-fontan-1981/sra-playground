# S5I5 · b525faab · base intégrale avant la série 12

**3,4/5 sur 252 actions et 756 champs.** L’ancienne note de 4,0/5 reste celle de la sélection de 61 actions. Le présent état reprend les 183 jugements sur les mêmes textes et lit les 191 autres gestes dans l’ordre. Le parcours complet révèle une perte de mesures dans les contrôles, des positions difficiles à distinguer et des indications hors du plateau.

| Champ | Blanc proposé | Orange conservé | Désaccords avec les 61 jugements antérieurs |
| --- | ---: | ---: | ---: |
| Why | 169 | 83 | 18 |
| Check | 63 | 189 | 32 |
| Observed | 3 | 249 | 0 |

Clarté 2,5, fidélité 3, continuité 2,5, preuves 4 et présence mécanique 5 pour 49/49. Dans un Why, les deux positions successives introduites par *at* restent équivoques si aucune autre partie de la raison ne désigne explicitement la cible. Dans un Check, l’omission de la longueur initiale empêche de vérifier la variation sans refaire une mesure. Le Why voisin ne vaut pas preuve d’une attente mieux formulée. Les décisions sont éditoriales. Le registre commun reste inchangé.

## Identité du reçu

Source `b525faabad37ac45a63c6fc51a8fb4ca7983f799`, exécution 48479717980, artefact 16370232344, 41704901 octets. Le SHA-256 recalculé du ZIP est `d0d6c31518310c6c00a5bb83743de938a3f5e7fa7f66a61d9510082eb0c82aa8`. Les CRC, les 252 lignes localisées, les états publics, les textes et leurs empreintes sont vérifiés. Les 61 triplets d’origine correspondent en textes, faits, preuves, références et données natives retenues. Huit niveaux ont été terminés depuis L1 en 252 gestes, avec trace, effets, préfixes et budgets identiques à F. Aucune nouvelle exécution pour cette revue historique.

Les huit vues initiales et les 252 premières images après le geste ont été inspectées dans l’ordre. Les longueurs des jauges, les pièces du niveau 2, les 95 projections de dégagement et les 106 projections de rotation concordent avec le plateau. Les trois hypothèses inverses ont été écartées par l’image. Les 130 calculs de la suite sans le geste ont été reproduits. Les 102 continuations restent liées à leur retour immédiat. Un sondage dont le contrôle natif reste ouvert n’est pas requalifié en confirmation.

## Repères dans Playground

Les numéros A sont globaux. Les numéros entre parenthèses sont locaux au niveau. Les pixels sont comptés à partir de 1.

- **L1 A6–8 (6–8)**. Le dernier incrément vert passe de 23 à 24 et non à 26. La jauge jaune impose une nouvelle mesure.
- **L2 A14–17 (1–4)**. A14 passe de « The bars remain in the same arrangement. The markers stay in place. » à « The board did not change after Click at pixel (7, 58). » L’absence de changement sur toute l’image est vérifiée. A17 n’a qu’un pixel modifié en (63,64), hors du champ des barres. Le compteur ne tranche pas le mouvement des pièces.
- **L2 A26–27 (13–14)**. À A26, « A shortest route to the target at row 32, column 53 starts by extending the bar at row 40, column 11. » devient notamment « The alignment requires the arrival of the brown mark at pixel (17, 38) at pixel (53, 32). » La cible (53,32) est à distinguer du point de départ (17,38), de la position prévue (20,38) et de la position finale si l’on retire cette pression. A27 omet la longueur initiale dans le contrôle.
- **L3 A52–53 (1–2) et L4 A107–108 (19–20)**. Contrôler la rétraction et les pièces grises entraînées, puis le passage à cinq extensions simultanées. Sur le parcours, 188 attentes perdent une longueur de départ donnée dans le texte hérité.
- **L5 A124–125 (6–7) puis A145–146 (27–28)**. Le marqueur cyan quitte le point (38,26) avant de le retrouver. À A125 le texte nomme seulement la cible (23,38) de l’autre ensemble.
- **L6 A147–148 (1–2)**. Le centre du premier essai est à (41,11). L’image montre le repère à (44,2). Le sens mesuré manque dans le Why suivant.
- **L7 A172–174 (1–3), A194–196 (23–25), A209–216 (38–45)**. A172 dépend d’un sens inconnu. A195 dit « The blue control at pixel (40, 52) can rotate the blue bar at pixel (13, 41) around pixel (14, 41). » sans expliquer le demi-tour retenu par `move.quarterTurns=2`. A211 et A214 n’orientent aucune extension ultérieure du bras rouge. À A214 « Check whether the red bar at pixel (14, 7) has the width of 3 pixels and the height of 14 pixels at pixel (13, -5). » demande un pixel invisible. La zone visible commence à (13,1) et fait 3 × 8.
- **L8 A218–219 (2–3), A246 et A249–252 (30 et 33–36)**. L’angle interne du carré jaune ne suffit pas pour identifier la rotation. Le bras bleu est le repère discriminant. La barre verte de droite reste visible sur 27 lignes malgré la croissance calculée.

**Prochaine action.** Dans le reçu de la série 12, ouvrir d’abord L2 A26, L7 A172 et A195, puis contrôler les positions de départ et d’arrivée. Conserver pour l’intégration commune le test des retours A14 et A17 ainsi que la vérification du premier sens mesuré à A147 et A218.
