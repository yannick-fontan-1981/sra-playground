# B5 · Les 47 voies relationnelles écrites comme requêtes

Chaque ligne isole **le noyau calculable** à partir des relations indiquées. Les noms désignent des prédicats fournis, les lettres libres des paramètres ou des colonnes de réponse. Les constantes apparentes sont des paramètres, les sortes des restrictions du domaine. Les noms d’opérations dans la [carte](CARTE.md) indiquent les sous-calculs principaux, pas l’arbre syntaxique de chaque formule. Les relations d’entrée, notamment les candidats, l’ordre de préférence et les contraintes, ne doivent pas contenir le verdict qu’on cherche.

Les abréviations suivantes se déplient grâce à la [base](BASE.md).

- R ⊆ S signifie ∀x (R(x) ⇒ S(x)) avec autant de variables que de colonnes. R ≡ S signifie les deux inclusions.
- (R ; S)(x,z) signifie ∃y (R(x,y) ∧ S(y,z)). Dans ces formules, le signe entre R et S indique une composition de relations.
- Max(C,≻)(x) signifie C(x) ∧ ¬∃y (C(y) ∧ y≻x). Aucune préférence totale n’est présumée.
- Bon(m) signifie Modèle(m) ∧ ∀e,v ((Observé(e,v) ∧ Défini(m,e)) ⇒ Permis(m,e,v)). Une prédiction manquante est signalée séparément. Les candidats ne sont pas engendrés par cette requête.
- Les tuples de sortie et les couples de booléens représentent plusieurs requêtes. Un ensemble est donné par son prédicat d’appartenance. Manipuler un ensemble d’ensembles suppose ici une famille **déjà indexée** par des objets du domaine.

## Représentation, logique, espace et temps

| ID | Entrées et réponse calculée | Limite du calcul |
|---|---|---|
| A04 | Présent(x,c) ∧ Usage(x,a,c,r) sélectionne les rôles r pour acteur a et contexte c. | Usage est fourni, la fonction n’est pas découverte. |
| C05 | ∃x (Instance(x,r) ∧ Effet(x,e)) projette l’effet observé sur le rôle. | Une instance ne suffit pas à conclure pour tout le rôle. |
| D02 | ∃i (Épisode(i,o) ∧ Geste(i,a) ∧ Résultat(i,r)). | La clé i doit désigner la bonne granularité d’événement. |
| E01 | R(x,u) ∧ S(v,z) ∧ EQ(u,v). | Les deux colonnes doivent comparer les mêmes sortes. |
| E02 | (P(x) ∨ Q(x)) ∧ R(x). | Deux moyens possibles pour un même besoin supplémentaire. |
| E03 | ∃y (R(x,y) ∧ S(y,z)). Pour conserver y, garder la conjonction ouverte. | ∃y R(x,y) ∧ ∃y S(y,z) perd l’identité du témoin. |
| E04 | ∀p ∃b Ouvre(b,p) et ∃b ∀p Ouvre(b,p). | La seconde demande un bouton commun. |
| E05 | Retourner Pos(x), Neg(x) et ¬Pos(x) ∧ ¬Neg(x). | La négation classique porte sur le soutien enregistré. |
| E06 | P ⊆ Q, P ≡ Q, puis ∀v (Acc(w,v) ⇒ P(v)). | La nécessité dépend de la relation Acc. |
| F08 | Conflit(x) = Pos(x) ∧ Neg(x). Pour un autre y, consulter ses deux soutiens. | Un conflit n’ajoute pas de soutien à y. Il faut définir séparément les règles de propagation. |
| G03 | A(x) ∧ ¬B(x), puis A(x) ∧ B(x). | Même univers de comparaison. |
| H05 | ∃p,q (Occupe(x,p) ∧ Occupe(y,q) ∧ Voisin(p,q)). | La convention de voisinage est donnée. |
| H07 | A ⊆ B, ∃x (A(x) ∧ B(x)), puis A(x) ∧ ∃y (Voisin(x,y) ∧ ¬A(y)). | Frontière interne discrète. L’enfermement par chemins demande une clôture. |
| I01 | Pour C(e)=Contact(e) ∧ Avant(e,o), prendre Max(C,après). | L’ordre fourni permet plusieurs derniers événements. |
| I04 | Pour [a,b] et [c,d] fermés, b<c ou d<a indique séparation. a≤d ∧ c≤b indique intersection. | Les durées numériques demandent un calcul de valeurs. |
| I07 | Comparer A ; B et B ; A par double inclusion. | Cela ne vérifie les effets intermédiaires que s’ils sont enregistrés dans la relation comparée. |
| J03 | ∃r,s (Rôle(o,a,r) ∧ Départ(s) ∧ Transition(r,s,g,t)). | La loi par rôle est fournie. |

## Monde, but, procédure et décision

| ID | Entrées et réponse calculée | Limite du calcul |
|---|---|---|
| K01 | Bon(m) sélectionne les mondes encore compatibles. | « Compatible » ne signifie pas « établi ». |
| K02 | Observé(e,v) ∧ ¬Défini(m,e) distingue une lacune de Défini(m,e) ∧ ¬Permis(m,e,v). | Le second test suppose un résultat observé. |
| K03 | ∃s B(s) ∧ ∀s (B(s) ⇒ S(s,a)), avec S défini dans les [dérivations](DERIVATIONS.md). | La même commande doit fonctionner partout. |
| L01 | Max(Bon,≻)(m). | Le critère de préférence est une donnée. |
| M02 | Pos(x) ∧ Neg(y) ∧ MêmeContexte(x,y) ∧ ¬MêmeFacteur(x,y). | Sélectionner une paire ne réalise pas l’intervention. |
| M04 | Domaine(x) ∧ Condition(x) ∧ ¬Conclusion(x). | Un contre-exemple réfute la règle dans la portée déclarée. |
| P03 | Poser Pré(s)=∃a,t (T(s,a,t) ∧ G(t)). Exiger ∃s Pré(s) et Pré ⊆ Besoin. | Candidat nécessaire sur les producteurs à un pas fournis. |
| Q01 | Affecte(x,u) ∧ Affecte(y,v) ∧ EQ(u,v). | Égalité de valeurs. L’unification de termes arbitraires est classée A02. |
| R01 | ∃t (T(s,a,t) ∧ G(t)). | Préimage possible. Pour une garantie, passer à S(s,a). |
| S01 | ∃t (T₁(s,t) ∧ Garde(t) ∧ T₂(t,u)). | Longueur fixée. |
| U03 | Appel(p) ∧ ∀r (Requis(p,r) ⇒ Fourni(p,r)). | Ajouter séparément les contraintes sur les valeurs et les types. |
| U04 | Max(C,≻)(p) avec C(p)=Applicable(p) ∧ Compatible(p). | Applicable se déplie comme U03 et Compatible comme Bon. |
| U07 | ∃t T₁(s,t) ∧ ∀t (T₁(s,t) ⇒ (Garde(t) ∧ S₂(t,a))). | Certifie les deux étapes pour les issues déclarées. |
| V02 | Bon(m₁) et Bon(m₂) sur le même Observé, puis recherche d’un résultat permis par l’un seul. | Une absence de prédiction garde son statut distinct. |
| V07 | ∃m Modèle(m) ∧ ∀m (Modèle(m) ⇒ ¬Bon(m)). | Ne dit rien d’une famille non énumérée. |
| Y04 | Pour annonce publique vraie P, Acc′(w,v)=Acc(w,v) ∧ P(w) ∧ P(v). | Cas de restriction publique. Une annonce privée exige un modèle de l’événement et des accès par observateur. |

## Abstractions et structures composées

| ID | Entrées et réponse calculée | Limite du calcul |
|---|---|---|
| E2-04 | ∃v (Acc(w,v) ∧ P(v)) et ∀v (Acc(w,v) ⇒ P(v)). | Si aucun v n’est accessible, seule l’universelle est vraie. |
| E2-08 | ∀v ((Acc₁(w,v) ∧ Acc₂(w,v)) ⇒ P(v)). | Intersection des possibilités pour un groupe fixé. |
| E3-07 | X(y,z)=∀x (R(x,y) ⇒ S(x,z)). | Par définition, R ; X ⊆ S. Toute solution Y est incluse dans X en appliquant cette inclusion à chaque x. |
| E4-05 | B(x) ∧ P(x) pour apprendre P, ∃x (B(x) ∧ T(x,y)) pour changer d’état. | Les transitions et faits préservés doivent être spécifiés. |
| E5-09 | Pour deux registres, Sync(x,y,u,v)=A(x,y,u) ∧ B(x,y,v). Comparer à A(x,y,u) ∧ B(u,y,v). | Les lectures de départ doivent avoir la même date. |
| E5-14 | Max(C,domine)(p), avec domination stricte sur au moins un objectif et aucune dégradation. | Comparaisons fournies par objectif. |
| E6-04 | Comparer les relations de F(g∘f) et F(f) ; F(g), puis F(id) et la diagonale. | Sur les flèches données, avec F fourni. |
| E6-12 | (AB ; BC) ≡ AC après restriction aux lignes du domaine commun. | N’établit pas la validité des alignements hors de cette portée. |
| E14-03 | ∀m (Reçu(m) ⇒ Envoyé(m)), puis Envoyé(m) ∧ ¬Reçu(m). | Préfixes locaux, identifiants et canaux fiables supposés. |
| E14-04 | ¬∃p Actif(p) ∧ ¬∃m EnTransit(m). | Coupe cohérente, monde fermé et messages pertinents déjà identifiés. |
| E14-12 | ∃x,y,z (I(x) ∧ I(y) ∧ Fusion(x,y,z) ∧ ¬I(z)). | Restreindre aux versions conjointement possibles si demandé. |
| E15-13 | Si Réel ⊆ Haut et ¬∃x (Haut(x) ∧ Danger(x)), conclure que Réel évite Danger. | L’inclusion doit être établie et pas seulement postulée par le simulateur. |
| E21-01 | ∀x,y,u,v ((C(x,y) ∧ F(x,u) ∧ F(y,v)) ⇒ D(u,v)). | C et D sont des équivalences données. F représente une fonction totale. |
| E25-03 | ∃x,y,z (R(i,x,y) ∧ R(j,y,z) ∧ R(k,x,z)). | Retourne les triplets d’étiquettes observables. Un témoin concret demande de garder x,y,z libres. |

Ces 47 expressions sont des **spécifications de sous-problèmes**. On peut les traduire en EQ et B par la preuve structurelle. En revanche, il faut vérifier séparément que la signature choisie n’a pas délégué la difficulté à un prédicat d’entrée. Une carte relationnelle validée sur une structure complète ne donne pas à elle seule la capacité de construire cette structure à partir de pixels.
