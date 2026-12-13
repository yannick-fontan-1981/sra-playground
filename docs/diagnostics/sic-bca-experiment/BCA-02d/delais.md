# Quel risque couvre le prochain geste ?

[Prévision conditionnelle](prevision.mjs) · [Essais à préfixe identique](delais.mjs) · [Reçu](delais.json)

Après la première lecture et son retour dans les [jumeaux](cout.md), il reste un seul sujet sans témoin, un lecteur disponible et une commande d'accès dont l'aspect a changé. Le calcul reçoit ce seul état public avant l'essai. Il ne reçoit ni le scénario testé ni le plafond choisi par le correcteur. Il énumère des suites possibles et chiffre l'accès à une banque avec réponse conditionnelle. Les prédictions de coût sont vérifiées sur des chemins imposés dans 32 configurations.

**Question précise.** Quel premier geste minimise le pire coût pour obtenir ce témoin sur la banque, si l'on veut couvrir toutes les suites retenues ? On compte chaque geste, y compris une tentative bloquée. Une suite sans récupération n'a aucun coût fini de réussite. Un conseil à risque reste visible même lorsqu'il n'offre aucune garantie.

| Hypothèses retenues au même instant | Pire coût si on ouvre d'abord | Pire coût si on complète d'abord | Conseil pour couvrir toutes ces suites |
| --- | ---: | ---: | --- |
| Verrou et demande inconnus, perte possible | Aucun plafond suffisant | 3 | Compléter |
| Demande supposée stable seulement | 4 | 3 | Compléter |
| Ouverture précoce supposée seulement | Aucun plafond suffisant | 3 | Compléter |
| Récupération supposée toujours possible | 5 | 3 | Compléter |
| Ouverture précoce et demande stable supposées ensemble | 1 | 3 | Ouvrir |

Dans le [premier calcul](veille.mjs), supprimer la crainte du changement de demande déclenche un essai précoce. Ici on voit le prix de ce pari. **La stabilité seule n'autorise pas à compter sur le raccourci** si le verrou reste inconnu. Avec un ou deux gestes, seule l'ouverture directe peut encore aboutir à temps, sans garantie. Avec trois, le complément couvre les possibilités retenues. Cette différence laisse au pilote la décision de prendre ou non un risque. Le calcul des délais reste séparé de la veille et ne lui confère aucune autorité.

## Quand peut-on dire que la perte a été réparée ?

Sur le chemin où la question change, le second lecteur du journal conserve l'identité demandée au premier défaut de preuve. Il distingue le retour visuel, la nouvelle mesure du sujet manquant, le retour avec conservation de son témoin et la réouverture avec correspondance pour ce même sujet. Un lecteur gelé arrête le constat à la troisième commande. Un changement après une tentative de sortie reste non qualifié, même quand le correcteur sait que la partie est perdue. Le calcul ne reconstruit aucune raison à partir de ce verdict.

## Domaine du calcul

Les suites et leurs conditions sont explicites dans le code. Le calcul suppose un lecteur et un retour opérants avant l'ouverture, des valeurs stables, une ouverture possible après complément et une correspondance par reproduction directe. Il n'a pas appris ces lois. Une lecture sans valeur, un accès silencieux, un changement de convention, une banque passive ou une nouvelle demande au-delà des sujets vus sortent de cette garantie. Le risque de dépôt est traité dans [l'étude de l'engagement](engagement.md). Le cas réel à A6 n'a pas de signal d'ouverture modifié. Ce calcul limité s'y abstient.
