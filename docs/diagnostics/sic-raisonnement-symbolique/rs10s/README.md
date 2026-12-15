# RS-10S · Quel contrôle peut-on réutiliser lorsque les axes changent ?

[Prédictions](PROTOCOLE.md) · [Épreuves de transfert](TRANSFERT.md) · [Parcours](parcours.json) · [Retraits et résultats](ablation.json) · [Images, tickets, retours](temoins.json.gz)

**La transposition de GARE passe de deux à six crédits.** Les quinze premiers gestes sont identiques à ceux de [10R](../rs10r/README.md). Le premier geste du troisième niveau change. Lors de l’épreuve précédente, le lecteur de rails n’avait pu tirer parti des deux progressions observées. Il retrouve désormais le motif et la continuité de la voie sur l’axe visible.

| Repère | L1 | L2 | L3 | L4 | L5 | L6 | Gestes |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ordinaire | 7 | 8 | 2 | 16 | 16 | 6 | 55 |
| Transposé | 7 | 8 | 2 | 16 | 16 | 6 | 55 |
| Alternance et nouvelle palette à chaque niveau | 7 | 8 | 2 | 16 | 16 | 6 | 55 |
| Autre diagonale et nouvelle palette | 7 | 9 | 2 | 15 | 16 | 7 | 56 |

## Ce qui décide

Sur chacun des quatre parcours depuis L1, les deux premières progressions surviennent après le clic sur un segment accessible. P08 retient les relations disponibles avant la commande, puis instancie l’explication du dernier usage sur le réseau suivant. Le motif est une partition locale des couleurs du segment dans le sens de sa voie. Changer les numéros de palette conserve cette partition. C01 lie ce motif au nouveau contrôle, C24 lie l’usage aux deux observations de la progression précédente. C05 fournit les raccordements nécessaires entre les segments. Le réseau et les rôles sont reconstruits à chaque niveau. La position du clic, le rectangle du porteur, la direction du mouvement et les positions de réception reviennent dans le repère de l’écran.

- Sans C05, le lecteur n’émet aucune des 160 propositions de rail. Les seize premiers usages aux L3, L4, L5 et L6 sont aussi suspendus sans C01, sans C24, sans la référence d’origine ou avec une marque incompatible. Les seize ont une confirmation physique dès leur premier geste.
- La disposition ordinaire conserve son empreinte sur les six niveaux. Dans la transposition, le premier déplacement du L3 déplace le centre du porteur de (14, 33) à (14, 38) en coordonnées écran à base un. La position (44, 35) devient libre. Le transfert de la charge est observé en (34, 35). Le L3 passe de 80 gestes sans crédit à deux gestes avec crédit. Aucune mesure ne sépare ici la contribution en crédits de la lecture d’axe de celle du contrôle des preuves.
- L’image contenant deux réseaux perpendiculaires complets admet deux lectures vérifiables séparément. Sans repère préalable le lecteur s’abstient. Les tests sur un autre motif examinent aussi la rupture de chaque raccordement, la commande ambiguë et le clic hors de la case.
- Pour chaque décision de rail, le contrôle retrouve les faits du choix et peut composer une description du retour à partir des observations. Changer le clic retire cette description. Cela ne mesure pas la rédaction de tout le Resolution Summary.

## Ce que la réciprocité apporte

Les dix comparaisons C16 et P23 concernent une réponse de B vers A après un transfert de A vers B. C13 distingue un modèle sensible au déplacement d’un modèle qui maintient les positions. Dix retours stabilisés concordent avec le premier. Masquer la grille du retour retire le verdict, y compris quand l’animation de fin reste disponible.

À chaque intervention, le classement antérieur ne retient qu’une seule commande éligible. Le retrait de C16, de C13 ou de l’échange antérieur conserve le geste. Cela établit une prévision discriminante. Il reste à éprouver le choix entre deux commandes réellement équivalentes. La recherche de trajets et le seuil de deux progressions du lecteur demeurent spécifiques.

## Reproduction

Le moteur est celui de `144d98c57a60f70287586ca774f7a164a9b4a95f`. La correction de [l’observateur](observer.mjs) en `67b59739d` ne modifie aucune source du moteur. Le premier essai alterné a été rejeté pour incohérence de sa dernière image au changement de niveau. Seul le nouveau parcours complet est compté. [Extraction des mesures](archive.mjs) et [contrôle sur traces](verify.mjs) par `node docs/diagnostics/sic-raisonnement-symbolique/rs10s/verify.mjs`. Les tickets sont individuels dans cette expérience. Typage, 1 301 tests sur 229 fichiers, 30 entrées de continuité et parcours archivés réussis.
