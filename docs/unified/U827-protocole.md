# U827 · Quand est-il inutile d'examiner une explication plus loin ?

[Départ U825](U825-resultats.md) · [Lecture native U826](U826-resultats.md)

## Besoin et portée

Dans les 26 pertes du ciblage face à la même lecture sans ciblage, 22 départs s'arrêtent sur la limite de calcul, deux sur la limite de mesures, deux sur le nombre de gestes. Une explication peut coûter davantage à valider qu'à trouver. Conserver l'ordre de préférence du modèle et tester la possibilité d'écarter une explication sans payer tous les raisonnements qu'elle implique.

On utilise exclusivement C déjà exposé. Une première exploration horizontale donne 179 couples avec la borne forte et 181 en l'étendant aux impossibilités d'inversion, contre 163. Ce chiffre a servi au développement. Aucune revendication de transfert indépendant, aucun changement du défaut.

## Deux conditions d'élimination

Le prix compare successivement les types de commandes encore inconnus, les positions à éprouver et le coût des modifications déjà réalisables. La première priorité demeure la qualité de la justification, puis le prix, puis l'ordre initial.

1. Une correspondance dont la lecture dans les deux sens a été vérifiée peut éliminer les propositions suivantes de prix égal ou supérieur. Une correspondance seulement imaginée ne le peut jamais.
2. Une correspondance vérifiée dans le sens direct peut le faire aussi si la concurrente ne peut pas être inversée. Une même entrée de l'inverse aurait deux sorties distinctes. N'utiliser cette exclusion anticipée que si le trajet entre types est unique. Conserver sinon les possibilités concurrentes.

Le décompte des correspondances vérifiées devient une borne inférieure. Chaque calcul de prix et contrôle inverse supplémentaire est débité. Les propositions évitées comptent des événements de calcul. Une même possibilité peut apparaître dans plusieurs dérivations. La question conservée n'est ni l'apprentissage d'une loi, ni la preuve d'accessibilité de la transformation supposée.

## Comparaisons et reproduction

Huit bras sur les mêmes observations et plafonds. Reproduire les deux témoins de U825, avec et sans ciblage. Séparer la borne forte seule, les deux bornes, la première question, l'abandon de la préférence pour la réversibilité, le réessai simple et le direct. Vérifier les questions et les commandes communes, le premier changement, les pertes, les coûts et les résultats par famille. Les deux vues sont appariées. Le contrôle construit reste une seule base. Compter les silences, impasses et contre-exemples.

Avant gel, 31 tests réussis, dont l'examen des flux de quatre rivaux sur 15 alternatives et quatre priorités et un contrôle de continuation dans les deux orientations. Depuis un gel détaché et propre avec Node 24, lancer `node scripts/unified/price-study.mjs revisit ../u-lab/U827-matrix 4 docs/unified/evidence/U825b-unit.json.gz`. Aucune donnée de jeu natif n'est ajoutée.