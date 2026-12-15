# RS-05S · Une préparation qui chassait une action prête

**HOLE gagne deux gestes** sur le pilote `4f423e081`. Six crédits depuis L1 en 76 commandes au lieu de 78. Le seul changement se situe au L5, qui passe de 21 à 19. Les autres niveaux coûtent 5, 6, 10, 9 et 27 gestes. Le [reçu actif](active.json) et la [vérification physique](verify.mjs) contrôlent les préfixes et les vues animées. La séquence finale est exactement celle de P privée des gestes 31 et 32.

Au début de L5, l’expérience transférée sélectionne une couleur dont les sept applications potentielles sont différées par le plan en cours. Une autre application est déjà prête. Le [lecteur](native.mjs) met en correspondance les opérations qui produiraient une sélection et celles qui la demandent avec C21 et C28. Le [jugement](../../../../src/sic/inner-voice-preserve-choice.ts) écarte l’expérience qui ferait perdre une possibilité prête. La stratégie de coloration peint directement. Ce résultat prouve que les deux changements de couleur sont dispensables ici. Le coût d’un éventuel renseignement perdu n’a pas été mesuré sur d’autres parties.

La suppression des dépendances neutralise cette protection et retrouve le choix de P. La priorité directe informée calcule la même décision que le jugement sur l’unique situation admissible. Les commandes identiques partagent une seule exécution. Le bénéfice démontré porte sur la coordination entre stratégies. L’avantage face à la règle directe reste à établir.

Le [contrôle ciblé](review.json) reprend les 23 clics d’expérience transférée des neuf jeux concernés dans P. Le premier écart prévu est le seul relevé. Les huit autres trajectoires sont contrôlées par application des commandes de P, sans recherche active supplémentaire. La vérification demande les ressources Python déjà préparées et Node 24. La commande `node docs/diagnostics/sic-raisonnement-symbolique/rs05s/verify.mjs` reproduit ces contrôles.

La [suite T](../rs05t/PROTOCOLE.md) évalue le retrait de deux règles de préférence à partir des conditions manquantes. Le lecteur de S reste expérimental.
