# Lot 1 · contre-lecture des séries 03 à 06

Le [contrôle des preuves](reviewed-facts.json) retrouve les décisions des quatre catalogues sur 2 114 commandes. Les 4 228 empreintes avant et après concordent. Les 2 102 raccords entre deux commandes consécutives du même jeu concordent aussi.

Les colonnes indiquent **le texte retenu pour cette action précise**. Blanc signifie que la phrase composée apporte une information utile et vérifiable. Orange conserve le texte hérité. Cette couleur ne garantit pas que l’hérité réponde à toutes les questions du lecteur. Les liens par jeu mènent aux comparaisons exactes et aux emplacements dans le reçu natif.

| Décision | Why | Check | Observed | Ce qui permet de suivre le raisonnement |
| --- | --- | --- | --- | --- |
| [CD82 A21](../reviews-42e7cd34/CD82-editorial-42e7cd34.json) | Orange | Blanc | Orange | L’outil est déjà en bas à droite. Space peint maintenant. Deux résultats restent possibles. Si 45 pixels changent, 10 restent à corriger. Si 55 changent, la copie est exacte. L’image 9 montre le second cas. |
| [DC22 A570](../reviews-42e7cd34/DC22-editorial-42e7cd34.json) | Blanc | Orange | Orange | A569 vient de montrer que le clic en (51, 33) monte à la fois l’outil et le support de quatre pixels. Il manque exactement ce déplacement pour placer le support en (13, 9). Le contrôle composé manque et le nombre de pixels modifiés ne dit rien du mouvement conjoint. |
| [ETAG A131](../reviews-42e7cd34/ETAG-editorial-42e7cd34.json) | Orange | Blanc | Orange | Le pas actuel va de la colonne 3 à la colonne 4 de la ligne 5, sur la même surface. Le passage ne sera testé qu’à A135. Seul A8 fournit le précédent positif comparable. Les deux versions de Why emploient à tort le pluriel. |
| [EVAS A86](../reviews-17ead5ea/EVAS-editorial-17ead5ea.json) | Blanc | Orange | Orange | Le cycle dure 160 images. Partir à la phase 116 permet de traverser en 16 images jusqu’à la phase 132. L’hérité permet de reconnaître l’arrivée sur la sortie rayée. |
| [FITE A34](../reviews-17ead5ea/FITE-editorial-17ead5ea.json) | Orange | Blanc | Orange | La case à droite expose davantage la pièce au premier pas, mais le chemin vers le bas s’arrête après ce pas. Quatre est une limite de projection. Le Check localise la case en ligne 8, colonne 6 et le compteur à quatre tours. |
| [FUIT A174](../reviews-17ead5ea/FUIT-editorial-17ead5ea.json) | Orange | Orange | Orange | Right rapproche la pièce du point où ramasser l’obstacle. Le candidat parle de capture. L’hérité situe les deux cibles qui bougent et permet de vérifier leurs nouvelles positions. |
| [G50T A28](../reviews-1cbf184b/G50T-editorial-1cbf184b.json) | Orange | Orange | Blanc | Le repère en (7, 3) suggère un déplacement. L’anneau reste en (3, 3) pendant tout le retour. C’est ce résultat qui invalide la prédiction locale. À A301 les deux contacts exigent deux pièces distinctes, ce que le candidat ne précise pas. |
| [GIGO A26](../reviews-1cbf184b/GIGO-editorial-1cbf184b.json) | Orange | Blanc | Orange | Après la cible (24, 27) d’A25, Down en teste une autre en (23, 28). Les deux essais laissent la pièce en place. Le résultat doit distinguer l’effet transitoire et la position finale pour éclairer le changement de stratégie à A27. |
| [HOLE A43](../reviews-1cbf184b/HOLE-editorial-1cbf184b.json) | Orange | Blanc | Orange | Regarder la région qui contient (9, 48). Elle prend la couleur magenta de son exemple. Le coin du terrain ne localise pas son bord coupé et les 340 pixels modifiés ne suffisent pas à identifier la couleur. |
| [ISOS A7](../reviews-73aa8ed0/ISOS-editorial-73aa8ed0.json) | Blanc | Orange | Orange | A6 a confirmé l’effet de la face verte. Il reste une pièce à produire. Le Check pointe un coin vide au lieu d’un élément du motif et le résultat candidat omet l’assemblage. |
| [KEYD A132](../reviews-73aa8ed0/KEYD-editorial-73aa8ed0.json) | Orange | Orange | Orange | Le porteur arrive en ligne 4, colonne 6 avec 11 unités. Le passage consomme l’objet orange que SIC prévoyait de garder. Le dépôt devient inutile. Dès A133, la pièce repart vers le jaune laissé à A127. |
| [SB26 A45](../reviews-73aa8ed0/SB26-editorial-73aa8ed0.json) | Orange | Orange | Orange | La bordure modifiée à A44 confirme la sélection. À A45, la troisième case reçoit l’anneau lui-même. La séquence associée n’apparaît pas. Le Check blanc d’A44 ne peut donc pas être repris pour A45. |

## Moment où la preuve devient disponible

Le contrôle résout 66 461 chemins distincts à l’intérieur de chaque champ. FUIT conserve directement 3 230 valeurs de premier niveau, vérifiées contre les faits de choix ou de retour. Les 100 renvois vers une action ultérieure concernent exclusivement des notes de refus d’Observed, 40 pour CD82 et 60 pour EVAS. Ils servent à comprendre les lacunes après lecture du parcours. Aucun de ces renvois ne justifie un blanc.

La [vérification des événements natifs](raw-events.json) relit les deux événements de chaque commande dans les ZIP. Le critère, les faits et les références du choix coïncident avec la décision avant exécution. Les 14 865 références, dédoublées par commande, étaient déjà connues. Les 432 liens de continuation identifient le retour immédiatement précédent, son verdict et son motif. Le reçu complet de chaque commande est identique à celui acquis après exécution. Ce contrôle ne certifie pas à lui seul la qualité d’un texte.

Les sept désaccords de marche de KEYD surviennent au deuxième geste du même plan. Les deux commandes partagent la même révision, et la suite du premier geste correspond aux étapes du second. Par exemple, la réserve passe de 14 à 13 puis à 12 à A130–131. La mesure confirme la prévision de 12 au second pas. Il reste à identifier la valeur qu’utilise le contrôle natif au moment de la comparaison. Le désaccord à A132 a une cause visible différente, la disparition de l’objet.

## Reproduire les mesures depuis la racine du dépôt

```sh
D=docs/diagnostics/sic-clarity-lot-1
node "$D/reviews-42e7cd34/verify-observations.mjs" | diff - "$D/reviews-42e7cd34/observations.json"
node "$D/cross-check-03-06/verify-observations-04-05.mjs" | diff - "$D/cross-check-03-06/observations-04-05.json"
node "$D/reviews-73aa8ed0/verify-observations.mjs" | diff - "$D/reviews-73aa8ed0/observations.json"
node "$D/cross-check-03-06/verify-reviewed-facts.mjs" | diff - "$D/cross-check-03-06/reviewed-facts.json"
```

Ces commandes lisent les preuves archivées. Elles ne modifient aucune admission.

Pour confronter les reçus aux événements bruts, placer les quatre ZIP originaux, sans les extraire, sous les noms `42e7cd34.zip`, `17ead5ea.zip`, `1cbf184b.zip` et `73aa8ed0.zip` dans un dossier `zip`. Le [contrôle en Python 3.11 ou ultérieur](verify-raw-events.py) vérifie chaque empreinte avant lecture.

```sh
python3 "$D/cross-check-03-06/verify-raw-events.py" zip | diff - "$D/cross-check-03-06/raw-events.json"
```
