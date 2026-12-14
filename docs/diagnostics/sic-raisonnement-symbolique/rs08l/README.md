# RS-08L · Distinguer prise, déplacement et séparation

[Protocole](PROTOCOLE.md) · [Témoin 08J](../rs08k/hdle.json) · [Résultat vérifié](resultat.json) · [DRM](../../../../src/logos-engine/v6/handle.drm.json) · [Tests](../../../../tests/sic-handle.test.ts)

## HDLE en continu depuis L1

Même première image, même jeu de `aec9317a7`, SIC actif, un seul travailleur, plafond de 240 commandes par niveau, huit niveaux visés. Le répartiteur du jeu est monté depuis main car la branche de recherche précède son arrivée. Aucun chemin de solution fourni au moteur.

| Version | L1 | L2 | Crédit |
| --- | --- | --- | --- |
| 08J `8bb948de5` | plafond à 240 | non atteint | 0 |
| 08L `ca91a8a25` | 82 commandes, dont 55 en continuation | plafond à 240 | 1 |

L1 prend 16 s. La session dure 207 s. Les compteurs de réinitialisation et d’annulation du banc restent à zéro. L3 à L8 restent hors mesure. La session native concerne le moteur de recherche, sans vérification du site.

## Ce qui a changé

Une prise est une possibilité d’action. Le lecteur cherche un appendice fin, axial, attribuable à un seul corps. Le DRM V6 exige deux observations distinctes dans le même niveau pour reconnaître un effet. Inner Voice examine deux prédictions, suivre l’acteur ou rester sur place. Un retour immobile des deux laisse la question ouverte. En présence de plusieurs prises, il motive un essai d’aide. La mémoire distingue les directions relatives à la prise.

- Dès la première image, le témoin explore une direction et 08L sélectionne un acteur. Retirer la candidature DRM sur cette image empêche l’ouverture du module.
- Au geste 2, la tentative reste immobile. Sur les quatre premières commandes identiques, masquer seulement le prédicat d’immobilité change le choix du module au geste 5. Il propose alors de changer d’acteur au lieu de poursuivre le déplacement. Ce contrôle local isole un effet sur la décision.
- Le geste 7 montre une translation commune et le 8 un départ indépendant. Au geste 17, la preuve du 16 est citée dans le ticket. Au L1, 18 translations communes, 8 séparations et 1 immobilité ont été mesurées. 59 commandes distinctes citent au moins un retour antérieur. Les 82 commandes passent les gardes. Le changement de niveau ne sert jamais de preuve mécanique.
- C01 et C14 ouvrent la correspondance de marques et le regroupement des buts. C13 oppose les prévisions. C07 et C28 examinent l’aide et la préparation. Une ouverture ne démontre pas le caractère indispensable d’une cohérence. Le gain de crédit concerne le lot entre 08J et 08L, sans attribution exclusive à chaque composant.

## Limites et suite

Le lecteur actuel suppose une grille inférée de contours carrés répétés, des corps correspondants et un acteur sélectionné. La géométrie des prises reste fixe et les connaissances de prise repartent à zéro au niveau suivant. Des scènes synthétiques tournées, recolorées, décalées et de tailles différentes passent les tests, ainsi que les cas ambigus et les contacts perdus. Le transfert à une autre famille réelle reste à mesurer.

Dès la deuxième commande de L2, le départ latéral indépendant écarte cette direction du modèle. Le planificateur ne trouve ensuite aucun trajet complet avec les prises fixes. Les 238 gestes suivants sont pris en charge par les autres stratégies. Les gestes 134 à 136 amènent un corps sur une case marquée. Le 137 dégage l’acteur. Au 138, quatre pixels de l’appendice passent de la gauche au dessus, corps inchangé. Ce constat ne démontre pas encore la condition de rotation. RS-08M devra comparer les effets d’une interaction sur et hors de cette case, vérifier la nouvelle position et replanifier.

## Vérification

Après la mesure native, la condition de contact après translation a été renforcée et la recherche C01 retirée du lecteur utilisé par les gardes. Le vérificateur recalcule sur la version renforcée les propositions, sélections, gardes et retours des 84 gestes du module à partir du parcours enregistré. Les choix et preuves restent identiques. Aucun second parcours SIC complet n’est compté. Le contrôle du témoin vérifie les empreintes Git du jeu et du moteur de référence. Les reçus bruts locaux sont nécessaires.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique"
node "$d/rs08k/verify-hdle.mjs" .sic-iv08/HDLE
node "$d/rs08l/verify.mjs" .sic-iv08
node --test tests/sic-handle.test.ts
```

TypeScript et 103 tests ciblés passent. Contrôle de continuité sur 182 niveaux archivés. Aucune nouvelle campagne globale.
