# Reproduire la lecture du lot 07

## Contrôler les résultats sans lancer de jeu

Les six fichiers de [recus](recus) contiennent chacun les deux sorties du harnais en JSON et JSONL, compressées sans perte. Les quatre archives de CI sont remballées sans le journal de progression. Les autres proviennent du même programme exécuté localement. Les journaux gardent les empreintes des paquets publics pour chaque commande, les faits de décision, les contrôles natifs et, au L5 seulement, les images stabilisées avant et après. Ils n'archivent pas toutes les images d'animation.

Dans ce dossier, avec Python 3.12 et les assertions actives, exécuter la commande suivante.

```sh
python -B verify.py > /tmp/ebg07.json
cmp /tmp/ebg07.json validation.json
```

[verify.py](verify.py) vérifie les bornes et les empreintes, les décisions de chaque mode, l'égalité de l'historique public et la première différence. [physical.py](physical.py) relit les observations des gestes du L5 dans leur ordre. Ses régions sont dérivées des hypothèses géométriques disponibles au début du L5. La détection de leur changement et de l'entrée du sujet ne dépend ni d'un numéro de geste ni d'une prédiction de trajet. C'est une mesure de ce parcours. Elle ne découvre pas les rôles.

- Chaque changement de bloc doit libérer les 25 pixels de l'origine et montrer un seul voisin nouvellement rempli de la même teinte. Le contrôle compare les 45 différences avec l'image initiale. Le maintien est mesuré sur ses 23 pixels propres.
- Après le départ, les différences doivent rester visibles. Une entrée est mesurée sur le sol libre juste avant, puis sur les 24 pixels de la silhouette. On ne prolonge pas une preuve à travers une occultation. Une entrée est liée à une ouverture tant que celle-ci est suivie sans interruption. Le lecteur rapporte aussi les entrées isolées.
- Au retour au départ, 17 pixels d'indicateurs modifiés identifient la prise d'une place et 26 pixels avec indicateurs revenus à leur forme initiale identifient un retour de l'interface à sa configuration de départ. Ces gestes de jeu sont distincts des opérations reset et undo du moteur.
- Un rejeu attribué exige le même effet, une date compatible depuis la dernière restauration et une autre silhouette visible sur la commande de contact. La couleur de cette silhouette est mesurée sur l'indicateur. Une superposition possible avec le sujet laisse l'origine inconnue. Une commande sans changement de position n'est pas présumée faire avancer le rejeu. Le champ tick des événements compte les commandes depuis la restauration. changesOfPose compte les changements de position visibles. Les événements sans répétition vérifiable ne sont pas automatiquement des échecs.
- Un refus consigné par le harnais désigne un appel sans proposition alors qu'un contact est en attente. Au premier refus, recouper la position, le contrôle précédent, la présence de l'effet et la préparation vierge avec les gardes de chooseRecording. Un appel ultérieur peut échouer par défaut de position. Ne pas additionner les appels comme autant de gestes refusés.

## Provenance de l'instrumentation

[Source complète](https://github.com/yannick-fontan-1981/sra-playground/tree/ef6c966b9a31c51ee584a4434f9ef315be6c76f5/scripts/ebg07) sur la branche expérimentale. Arbre Git f386d11ba2e09b44f342e6b81d69b72c9db5dafb. Aucun fichier de production modifié depuis 2ad16568. Le script cell.mjs charge le service V6 natif, BrowserV6Agent et le collecteur de décisions, avec un seul worker. Le pont public utilise CPython 3.12, NumPy 2.3.5 et Pydantic 2.13.4. Les résultats de ces essais ne sont pas homologués comme parcours officiels.

L'instrumentation en mémoire remplace un appel de sélection pendant la marche neutre uniquement. Elle fournit un identifiant de commande. La prévision de position vient de la somme de la position observée et du vecteur acquis. La proposition n'a aucun nœud cible. Le champ de destination du pas unitaire indique uniquement cette prévision mécanique. L'explication ordinaire d'un tel ticket ne constitue pas une justification autonome. Les gardes, l'exécution et l'observation restent actives. Hors marche, le même point d'appel invoque la fonction originale. Aucune lecture des archives, du fichier de vérification ou d'une position cible par la session.

Le masquage est effectué hors moteur. mask.py récupère les seules scènes, références de preuves, commandes connues et commandes déjà vécues avec empreintes d'images pour chaque racine. Les trois fichiers masqués sont distincts. search.mjs reconstitue les préparations avec beginRecording, observe le premier déplacement normal pour A156 et ne demande pas la suite du parcours. continue.mjs n'ouvre que la racine A155 et les conclusions de la recherche neutre. La reconstruction d'un préfixe utilise l'interface publique depuis L1. La comparaison native n'utilise que [walk.json](walk.json) comme intervention. [check.json](check.json) est réservé au contrôle après exécution.

Les étapes de construction déjà exécutées sont indiquées pour traçabilité. Elles ne sont pas nécessaires pour vérifier les reçus.

```sh
python scripts/ebg07/mask.py "$ARCHIVES06" "$MASQUES" > "$SORTIE/roots.json"
node scripts/ebg07/search.mjs "$MASQUES" "$SORTIE"
node scripts/ebg07/continue.mjs "$MASQUES" "$SORTIE"
node scripts/ebg07/cell.mjs "$SORTIE/walk.json" "$RECUS" "$VARIANTE" "$MODE"
```

Les archives du run 48787233717 sont nommées comme dans [roots.json](roots.json). Les valeurs de VARIANTE sont reference, candidate ou deprived, celles de MODE sont sic ou sic-fallback. Le harnais exige un arbre de travail propre pour le moteur et ses scripts. Le court fichier de marche du workflow correspond aux trois commandes gelées dans le dossier documentaire.
