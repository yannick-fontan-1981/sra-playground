# MEMO · Premier niveau en reconstruction autonome

[Registre](registre.md) · [Données par commande et par retrait](../evidence/U843a-premiers-niveaux.json) · [Calcul](../../../scripts/unified/first-credit.mjs) · [U839](../U839-resultats.md) · [U841](../U841-resultats.md)

## Résultat et acquisition locale

**Crédit au geste 10**, mêmes commandes sous U839 et U841. U839 consomme 9 746 transitions de calcul, 4 enquêtes, 10 sondes et 32 vérifications. Pas de développement de trajet. Pic de 10 branches. Le parcours du lecteur reste partiel.

Un contour se déplace puis disparaît. Le moteur cherche si le contenu apparu provenait déjà d’un autre lieu. Il observe plusieurs échanges. La prévision du geste 6 est démentie. Une origine encore compatible localise le prochain porteur en (15,35). Le geste 7 y retrouve la fonction. Les quatre réaffectations observées après les gestes 6 à 9 conduisent successivement en (15,35), (14,28), (24,46) et (16,39).

## Spécialité vers parent

**Une fonction peut survivre à la disparition du signe qui la localisait.** L’identité du dessin, celle du porteur et celle de l’effet sont trois hypothèses différentes. Plusieurs correspondances soutiennent le changement de porteur. Une origine unique rend une expérience possible, sans garantir qu’il faut la suivre. Deux origines concurrentes ou une origine réapparue après absence imposent de revoir la validité du lien.

**Méthode.** Le programme fournit les comparaisons de contenu, la notion de transfert et le seuil d’exemples. Le moteur apprend les correspondances et leurs lieux. Supprimer la réaffectation au geste 7 fait perdre le premier crédit. Conserver une position fixe échoue dès le deuxième choix. Centrer systématiquement le clic sur la marque actuelle suffit pour le premier crédit, tout comme la règle sans antécédents préalables. Rien ne prouve donc que le décalage exact ou le seuil soit nécessaire.

## Parent vers spécialité

**Effet au deuxième niveau dans U841.** Une série périphérique suggère une indication de progression. La réorientation du geste 11 vers (32,30) produit une lecture utilisable. Au retour 12, la fonction précédente permet d’interroger une nouvelle origine. Le premier clic rendu possible est en (33,48) au geste 13. Le retrait après calcul, l’oubli au crédit ou le maintien d’une identité périmée au geste 18 empêchent le deuxième crédit. U841 l’obtient au geste global 20. Sur sa deuxième disposition, dépenses de 12 299 transitions, 4 enquêtes, 10 sondes et 103 vérifications.

[Le croisement](../U841-resultats.md) conserve la règle fixe qui combine priorité hors des bandes et substitution permissive. Elle gagne aussi deux niveaux. La chaîne longue devient utile si les raccourcis sont retirés. Sur LS19, l’analogie avec un affichage périphérique allonge le trajet de huit gestes dans le bras complet. Aucun bénéfice hors source n’est démontré pour la substitution de porteur.

## Persistance et limites

**Mémoire effective limitée au même départ.** La classe d’effet, trois confirmations et quatre exemples de correspondance passent la première frontière. L’effacement de cette mémoire supprime la proposition au geste 13. Les coordonnées ne sont pas transmises. La partie continue après le deuxième crédit, sans troisième crédit. La réutilisation après redémarrage exige encore une épreuve C sans source, avec un substitut trompeur et l’inversion de la convention.

Le programme efficace est conservé à `573fd5672b3d8a342704c226d60fe62b88ef8079`, puis comparé à `6a4a2b204930af7d27e74b3d0f624854fc617bbf`. Ces départs sont du développement. Les crédits sans image terminale ne confirment pas la dernière prévision de position. Le [relevé](../evidence/U843a-premiers-niveaux.json) contient les deux premières dispositions et les premières divergences, y compris sous retrait. Il ne sert pas à entraîner la mémoire expérimentale.

### Contre-épreuve de développement

[U844a](../U844-contre-epreuves.md) vérifie cette limite avec les fonctions de lecture communes et un préfixe contrôlé. La généralisation après redémarrage est mesurée séparément.

### Réemploi expérimental en C

L’expérience T fait disparaître une apparence et déplace un autre élément. Le lecteur apprend une condition reliant les changements au choix d’une adresse. Le programme donne le sens opérationnel de l’acceptation et du rejet du lien. Après redémarrage sur mouvement relatif avec indice masqué, T atteint 16/16 dans l’orientation compatible, contre 8 si la règle est limitée à la substitution. Il tombe à 0/16 dans l’orientation adverse, contre 8 sous restriction. T a été formé séparément. Il n’entre pas dans le cumul XY. Ni sa nécessité pour celui-ci, ni le transfert de l’intégralité de la séquence native de porteurs ne sont établis.

[U845b](../U845-resultats.md) vérifie les commandes après redémarrage sur des analogues synthétiques. Aucun exemple natif de cette fiche n’alimente la formation. La persistance de la spécialité native reste ouverte.

### Validité en situation

[U846b](../U846-resultats.md) · Le contrôle des parties mobiles et des refus spatiaux n’apporte aucune preuve supplémentaire pour un porteur substitué. Le maintien des commandes natives et les deux continuations synthétiques contradictoires sont revérifiés. Le test du nouveau porteur reste risqué.
