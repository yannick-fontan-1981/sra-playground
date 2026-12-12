# Quand l’apparence d’une commande trompe

[Montages](atelier.mjs) · [Contrôles](rivaux.mjs) · [Reçu](rivaux.json)

Sur quatre dispositions du banc de 02c, une nouvelle tuile visible remplace le passage fourni. L’ensemble de la grille et des points subit un quart de tour supplémentaire et un changement de palette par disposition. Les liaisons sont directes ou croisées. Le banc impose les points des préfixes et définit les conséquences. Toutes les issues de cette page sont stipulées.

**Retour.** Après la première lecture, un seul cadre sort du reçu. Le point proposé est identique dans trois mondes par disposition, empreinte de la prévision avant envoi comprise. Quatre retours, quatre gestes inertes suivis de suspension et quatre erreurs terminales. La proposition brute ne garantit donc aucune innocuité. Une fois le premier retour constaté, déplacer son motif et ajouter un concurrent donne quatre retours correctement départagés. Retirer la mémoire du motif de la comparaison donne quatre refus au même instant. Dupliquer le motif donne aussi quatre refus. Le mécanisme réemploie une empreinte de pixels, sans reconnaître la même fonction sous un autre dessin.

**Accès.** Croiser à la seconde visite le changement de la tuile avec sa capacité réelle à ouvrir produit quatre cas dans chacune des quatre dispositions. Deux cas réfutent l’équivalence.

| Tuile après visite | Décision | Si active | Si passive |
| --- | --- | --- | --- |
| Modifiée | Essayer | 4 banques visibles | 4 gestes inertes |
| Identique | Attendre | 4 occasions manquées | 4 gestes évités |

Le banc teste même les candidats refusés sur copies. Il peut constater l’accès derrière une tuile fixe. Un retour au dessin antérieur après une animation extérieure à la visite ne suffit plus à justifier l’essai. Cela coûte encore quatre refus sur des commandes actives. Une variation extérieure seule ne crée pas de témoin d’ouverture.

**Échec de perception conservé.** Le premier montage avait un contour intérieur rectangulaire. L’extracteur y reconnaissait un échantillon. Ce montage est conservé avec `rectangular:true`. Les quatre vrais retours sont écartés. Échancrer les angles intérieurs permet le test principal. La séparation entre mesure et commande dépend donc encore des contours. La règle des cadres résiduels est une heuristique de développement.

**Démentis locaux.** Une banque sans demande ou avec demande dupliquée est visible mais ne soutient ni la demande unique ni la réponse, huit fois sur huit. Quatre conflits de valeur après relecture écartent le seul fait contesté. La seconde mesure survit. Les tests refusent un second envoi, une consultation en attente et un retour orphelin. Les copies de vues et de conseils restent indépendantes. Aucun de ces essais ne met en jeu les horloges ou le transport natifs.

Dans ce dossier, `node rivaux.mjs | cmp - rivaux.json`.
