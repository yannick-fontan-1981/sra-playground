# CD82 — préparer l’outil, faire une marque et lire son effet

La lecture porte sur les **111 actions et 333 champs** du [run 48471840399](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48471840399), source `42e7cd34789dd5807f255b8952930dd635c1bd3d`. Le [catalogue](CD82-editorial-42e7cd34.json) conserve les deux textes, l’empreinte du candidat, les références natives et la raison du verdict de chaque champ. **145 admissions, 188 champs hérités orange, aucun triplet complet.**

| Niveau | Actions cumulées | Why admis | Check admis | Observed admis | Première image de copie exacte dans le retour final |
| --- | --- | ---: | ---: | ---: | ---: |
| L1 | A1–A9 | 2 | 5 | 0 | A9, image 8 |
| L2 | A10–A21 | 4 | 8 | 0 | A21, image 9 |
| L3 | A22–A43 | 12 | 18 | 0 | A43, image 10 |
| L4 | A44–A70 | 18 | 23 | 0 | A70, image 10 |
| L5 | A71–A89 | 10 | 15 | 0 | A89, image 9 |
| L6 | A90–A111 | 12 | 18 | 0 | A111, image 10 |
| **Total** | **111** | **58** | **87** | **0** | **6/6** |

## Lecture des six niveaux

- **L1.** A1 doit préparer la marque violette par le bas. Up et Down offrent le même progrès et chacun distingue quatre retours. Le Why omet la seconde égalité qui permet de départager par ordre. Check répète les coordonnées au milieu de quatre possibilités. Observed dit « 1 pixel changed. » alors que seul le dernier pixel du compteur change. L’outil et la copie restent immobiles, ce qui laisse 192 hypothèses sur 480. Les commandes suivantes réduisent ce nombre à 48, 16, 8 puis 4. A6 et A7 mènent à gauche puis en bas à gauche. A8 atteint le bas. À A9, deux modèles prévoient la même empreinte de 50 pixels. Le singulier « The compatible model » risque de faire croire qu’un seul subsiste.
- **L2.** A14 laisse 55 écarts. A15 localise la pastille orange et explique l’abandon du violet. A16–A20 placent l’outil en bas à droite. A21 a déjà la bonne position. Les deux projections de Space peignent. Le Why parle encore de préparer le geste. Check mérite le blanc car il distingue 45 pixels modifiés avec 10 écarts résiduels et 55 pixels modifiés avec 0 écart. L’hérité ne donnait qu’un intervalle.
- **L3.** Après les passages vert puis rouge, A40 départage les deux empreintes violettes. Les 55 pixels peints laissent 12 écarts. A41 et A42 préparent l’orange en haut. A43 essaie le petit tampon. Le candidat situe bien la pointe, mais attribue sa prédiction au modèle de commande alors que le producteur calcule son empreinte à partir de l’accessoire.
- **L4.** A52 montre le danger du comptage global. Le plateau change de 51 pixels, dont 50 sur la copie, avec 60 écarts restants. A57 en laisse 55. A63 puis A68 projettent correctement les passages à 50 et à 12 écarts avec un seul modèle. A69 puis A70 terminent en jaune par la gauche.
- **L5.** Le but local passe du haut à l’angle supérieur gauche à A75, puis revient en haut à A76 sans explication. A77–A78 changent de pigment puis testent la petite empreinte rouge. Après le vert, A86 prépare l’orange. A87 met l’outil en bas. A88 relie ce retour à Right et à la position en bas à droite qui rend possible la dernière marque. Son Check demande « Check whether the tool reaches the position below and to the right of the surface at pixel (32, 39) while the surface at pixel (32, 39) stays unchanged. » Les deux champs passent. Les 229 pixels du résultat global cachent que les 100 pixels de la copie restent intacts. A89 peint les 55 pixels nécessaires.
- **L6.** A90 relie 90 écarts sur 100, le pigment violet encore actif et la pastille verte en (48, 5). Why et Check passent, Observed omet le changement de pigment sans peinture. Après le vert et le rouge, A106 place l’outil à gauche. A107 réduit les écarts de 24 à 12 avec la pointe jaune. A108–A110 préparent la pointe violette en haut. A111 complète les 100 pixels dans la dixième image du retour. « SIC completed level 6. » perd la preuve de cette copie exacte.

## Contrôles des preuves et limites

Les [preuves natives](../native-42e7cd34/CD82-source-proof.json.gz) portent les 111 contrôles de recomposition par `surfaceCopyChoice`. Les 333 empreintes anglaises et les 222 empreintes publiques ont été recalculées. Les 110 jonctions après/avant sont identiques. La mesure de l’orientation et du pigment utilise les pixels colorés de l’outil en dehors du dessin, sous la palette et au-dessus de la dernière ligne. Les deux grilles de 10 × 10 proviennent de `workBox` et `referenceBox`. Chaque état mesuré correspond à une projection préalable. À chaque fin de niveau, on recherche la première image où la référence est intacte et la copie identique. Les numéros d’image commencent à 1. Cette vérification des données ne constitue pas une inspection visuelle de toutes les animations.

Les **53 Why orange** couvrent 30 départages incomplets, 6 essais qui perdent le classement sur l’ensemble des possibilités, 5 Space encore décrits comme préparatoires, 7 prédictions au singulier malgré plusieurs modèles et 5 essais de l’accessoire. Les **24 Check orange** restent trop difficiles à suivre avec trois ou quatre branches. Les **111 Observed orange** doivent conserver le changement local, les hypothèses restantes quand elles diminuent et la comparaison gagnante au bon moment.

## Note dynamique sur le reçu

**3,3/5** selon le [barème](../../sic-choice-rationale-109/explainability-rubric.md). La clarté obtient 3 pour la localisation précise mais répétitive. La fidélité obtient 3 pour les projections vérifiables et les erreurs d’attribution relevées. L’enchaînement obtient 2 car le lecteur perd les effets réels et la réduction des hypothèses. Les preuves obtiennent 3,5 pour les faits et pixels exploitables, souvent absents du résultat composé. La couverture candidate obtient 5 sur les 21 moments mécaniques et 37 compléments chronologiques listés dans le catalogue. Les 58 moments ont leurs trois candidats et leurs preuves. La note F de 1,8 sur quatre exemples demeure attachée à F.

**Prochaine vérification.** Ouvrir A1, A88, A90 et A111 dans le viewer du lot. Pour la prochaine correction, conserver les deux critères d’égalité à A1, les deux empreintes possibles à A21 et la source géométrique du petit tampon à A43. Reprendre le résultat physique avec le producteur commun.
