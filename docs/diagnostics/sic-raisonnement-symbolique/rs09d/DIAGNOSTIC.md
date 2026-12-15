# SS11 · Première décision écartée

Sur le témoin `3134e5b307599ea137da56173316673abf46cab2` le niveau 6 commence avec l’image `e28dd7d860494a1a` au geste 181. Le moteur actif prépare le déplacement d’un réflecteur. La préparation et les contacts suivants ne donnent aucun crédit en 240 commandes et deux réinitialisations. Les cinq premiers niveaux ont coûté 63, 29, 17, 31 et 40 gestes. Aucune entrée dans le lecteur de mouvement de SS15. La mémoire contient déjà des effets documentés.

| Rôle à réutiliser | Retour public d’origine | Condition et démenti |
| --- | --- | --- |
| Échange d’un acteur avec une charge | L1, observation 37 | Motif de charge et acteur réidentifiés, commandes compatibles. Le déplacement d’un autre objet ou l’absence d’échange suspend cette affectation. |
| Commande de porte | L1, observation 14 | Appui et sortie portent un même indice. Un changement d’occupation sans la réaction prévue retire l’association locale. |
| Réflexion | L4, observation 121 | Commande retrouvée et projection cohérente avec la géométrie. Une autre destination ou une charge absente au retour invalide la prévision. |
| Support créé sur le milieu | L5, observation 149 | Milieu réidentifié, motif attendu observé après dépôt. Une simple disparition ne suffit pas. |
| Deux acteurs mobiles | L5, observation 180, passage au L6 | Les apparences et les commandes doivent correspondre. Une ambiguïté exclut la reprise automatique. |

Sur cette observation la prise en charge de l’échange réfléchi refuse tout appui et exige un seul réflecteur. Le lecteur d’accès conditionnel exige notamment des plateformes commandées, absentes. Le lecteur de relais à réflecteurs multiples n’a pas de preuve séparée de poussée. Le déplacement de l’autre acteur reste une hypothèse contrôlée, sans le promouvoir en rôle démontré.

La projection du pilote fournit la bonne pose publique avec deux charges, deux réflecteurs, un appui, une sortie fermée et deux destinations. Sur ce même modèle, le planificateur ordinaire atteint la limite de 22 000 états sans suite. La priorité du pilote injectée dans cette recherche donne une suite projetée en 46 commandes. La recherche commune de viabilité avec les besoins de terrain du pilote retrouve sa suite en 34. Elle commence par l’activation validable sur la marque déjà visible. Ce sont des simulations.

## Intervention réservée

Étendre l’échange réfléchi à des commandes reliées et à plusieurs réflecteurs documentés. Déduire les besoins en retirant les effets d’une connexion possible entre régions. Associer les ressources avec P18, puis réutiliser la recherche de viabilité commune et le contrôle des positions. Chercher la reprise dès le premier geste utile, tester le retrait de C08, C04, C06, C07 et C28, du retour de chaque rôle et de la marque projetée. Vérifier l’affectation en transformant la géométrie, les signes et les commandes. Une réussite sur le L6 ne démontre pas à elle seule la relève au L7.
