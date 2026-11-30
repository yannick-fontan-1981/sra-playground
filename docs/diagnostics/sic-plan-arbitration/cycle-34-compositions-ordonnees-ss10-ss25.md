# Cycle 34 — Épreuves de composition ordonnée

La matrice publiée contient 128 séquences de jalons auteur. Elles décrivent 959 changements entre deux observations et 831 couples de changements successifs. Les coordonnées et les commandes auteur restent hors du banc. Parmi les 128 départs, 119 ont un rejeu auteur relié par empreinte. La matrice ne dispose encore d’aucun graphe exhaustif de nécessités et d’alternatives. Aucun niveau officiel SS10–SS25 n’a été chargé ou joué. [Matrice de référence](cycle-30-matrice-sources-ss10-ss25.json)

## Ce que chaque arène met à l’épreuve

Les familles courtes partent d’arènes synthétiques des cycles précédents. Le générateur intercale un relais physique entre un contrôleur et les dispositifs qu’il commande. Il change la manière dont le résultat survit au geste suivant. Un piston vide peut transmettre l’appui courant. Un piston chargé pousse un objet sur un nouveau contact, qui garde alors sa valeur quand le premier contrôleur s’éloigne. Les dispositifs affectés se trouvent sur le même plateau que les rôles qui en dépendent.

Une contre-épreuve conserve le même préfixe de quatre gestes et le même geste qui quitte la commande. Le relais à maintien s’éteint. Le relais chargé reste actif. Une fois le retour à la commande interdit, le premier état épuise sa recherche bornée et le second permet de gagner en cinq gestes supplémentaires. Ce contraste se reproduit avec l’approche gauche, l’approche droite et un détour. Il isole une décision d’ordre : déterminer si la traversée peut commencer après le relâchement. [Contre-épreuves physiques](cycle-34-recu-contrastes-enchainements.json)

Les grandes cascades testent une seule composition à plus grande profondeur. Après une sélection de commande, l’effet se propage par six étages de deux relais. À chaque étage, chaque relais demande un prédécesseur précis ou les deux. La charge peut être une caisse, un monstre ou un miroir. La dernière paire ouvre une arrivée et déplace le partenaire. Celui-ci doit franchir l’arrivée avant que le contrôleur quitte la plaque. La coupure de n’importe quel relais rend l’arrivée indisponible.

## Passage à un million

| Mesure | Résultat |
| --- | ---: |
| Programmes causaux évalués avec le modèle factorisé | 1 000 000 |
| Topologies ordonnées différentes | 16 807 |
| Suites de types de charge | 729 |
| Coupures unitaires dans le modèle | 12 000 000 |
| Parties physiques de la politique du banc | 512/512 gagnées en 6 à 9 gestes |
| Impulsions physiques comparées au modèle, avec et sans activation | 512 |
| Coupures comparées à la physique, toutes conformes au modèle | 3 072 |
| Rejeux natifs de SIC sur les cascades de six étages | 0/16, tous arrêtés au temps actif |

Le million est reproduit avec la même empreinte. Le banc physique échantillonne 128 graphes avec les deux liaisons de commande et deux modes de récupération. Les deux liaisons ont les mêmes pixels initiaux. Le bagage de la politique du banc comprend la position des deux plaques, du partenaire et de sa sortie dans ce gabarit, ainsi que l’usage d’undo ou reset. Le côté efficace est déterminé par le déplacement observé. Cette politique évalue la possibilité de résoudre à l’aveugle dans un gabarit connu. SIC reçoit les observations sans ce briefing. Une sonde native sur les deux versions du premier graphe ne touche aucune plaque en seize gestes. Le premier ticket est un clic d’exploration dans les deux versions. [Scellement du million](cycle-34-scellement-cascades-liees.json) · [Comparaison physique](cycle-34-recu-physique-cascades.json) · [Rejeu SIC](cycle-34-recu-sic-cascades.json)

## Rapprochement avec les 128 niveaux

Le générateur a confronté 186 variantes physiques et en a retenu 73 avec une victoire témoin et une recherche épuisée après coupure du nouveau relais. SIC a gagné **7 des 20 arènes préenregistrées**, en 1 245 gestes sur l’ensemble du lot. Parmi les treize arrêts, sept ont épuisé les gestes et six le temps actif.

| Rapprochement sur un chemin gagnant SIC | Résultat |
| --- | ---: |
| Couples de jalons à signature exacte | 3/831 sur 3 niveaux |
| Couples exacts incluant l’activation du nouveau relais | 0/831 |
| Couples incluant le relais après projection de son interface | 1/831 |
| Séquences de niveau complètes, avec ou sans projection | 0/128 |

Le couple avec relais correspond à SS19 N2. Un déplacement du Guerrier modifie la position d’une caisse et active la pression. Le Guerrier poursuit ensuite son déplacement sans perdre cette pression ni déplacer une autre ressource. Dans l’arène synthétique, le relais a servi pendant la partie gagnée en 27 gestes. [Scellement des variantes](cycle-34-scellement-enchainements.json) · [Registre des 128 niveaux et reçus SIC](cycle-34-registre-compositions.json)

Le rapprochement utilise les états réellement conservés sur le chemin de victoire après undo et reset. Deux intervalles doivent se suivre sur ce même chemin, avec les mêmes rôles déplacés, les mêmes variations de matériaux, la même rotation et les mêmes liaisons entre changements de pression. Le rapprochement par interface masque uniquement les deux cases du relais ajouté et sa commande interne. Il exige toujours que le relais ait réellement été activé au premier jalon. Les horizons de recherche sont bornés. Un rapprochement de jalons ne constitue pas une preuve d’exhaustivité mécanique.

Le moteur `443108f7` est identique pendant toute la mesure. Les rejeux SIC ont un plafond de 96 opérations et 90 secondes actives. Le périmètre d’un million concerne la famille des cascades. Les familles de la matrice qui exigent d’autres compositions restent à qualifier, notamment l’accès conditionnel combiné au déplacement ou à la rotation d’un même appui et les changements de stratégie après contradiction. Aucun score officiel n’a été relevé.

## Reproduction

Les commandes ci-dessous utilisent Node 24 depuis la racine du dépôt. Les deux scellements contiennent les identifiants des rejeux préenregistrés.

```sh
node scripts/measure-sic-linked-cascades.mjs seal cascades.json 1000000
node scripts/measure-sic-linked-cascades.mjs verify physique.json cascades.json
node scripts/measure-sic-linked-cascades.mjs native cascade-0-0.json cascades.json 0 0
node scripts/measure-sic-ordered-compositions.mjs seal enchainements.json
node scripts/measure-sic-ordered-compositions.mjs contrast contrastes.json enchainements.json
node scripts/measure-sic-ordered-compositions.mjs native partie-00.json enchainements.json single-load__hold__held
node scripts/measure-sic-ordered-compositions.mjs audit registre.json enchainements.json partie-*.json
```

L’audit reçoit un fichier de résultat par cas préenregistré. Le registre vérifie l’empreinte du scellement et conserve celle de chaque résultat.
