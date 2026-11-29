# Cycle 11 · Réunir un appui mobile et une phase hydraulique

SS10 à SS25 restent sous scellés. La référence est le moteur du cycle 10, dont la continuité a terminé en 28/28. Il gagne les cinq premiers niveaux de SS09 et dépense ses 160 gestes au N6. [Continuité de la référence](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46314622302)

## Observer les effets séparément

Au N6, la transition hydraulique est observée avant la translation de l'appui. Le même motif d'appui quitte une case et apparaît dans la case suivante sous une commande directionnelle connue. Le contrôleur conserve son identité et se déplace du même vecteur. Cette mesure s'établit au geste 42. Les fonds de case marqués ne sont pas uniformes. Exiger un fond entièrement uniforme empêchait donc le moteur d'enregistrer les 114 translations de ce rejeu.

La preuve de translation ne suffit pas pour utiliser une plate-forme. La mesure du changement de phase garde sa propre référence et exige un seul contrôle modifié ainsi que des lectures compatibles avant et après. Dans le plan, une marche s'arrête sur le contrôle. L'autre acteur peut alors traverser pendant que le premier maintient la phase. Un appui occupé reste à sa place. Un déplacement conjoint est refusé si le partenaire devrait atterrir sans appui.

## Composer, réfuter et reprendre

La recherche classe les états par le chemin qu'il leur reste à rendre praticable. Les distances distinguent les cases sèches, les appuis et les plates-formes actives des cases qui ont encore besoin d'un appui. Dans une première ablation, cette recherche fournit 90 gestes à partir de l'observation du geste 42. Les six premières projections concordent avec la physique. La septième échoue parce que le partenaire devrait avancer vers du milieu sans appui. La vérification conjointe retire ce mouvement du domaine estimé.

Avec cette vérification, le modèle ne trouve plus de route depuis la pose courante. La recherche n'infère pas pour autant une impossibilité du jeu. En utilisant la pose d'entrée comme point de départ d'un diagnostic, les mêmes lois et le terrain lu par le moteur produisent un plan de 70 déplacements et huit changements de sélection. Les 70 états projetés concordent avec le simulateur. Ce diagnostic ne peut pas établir à lui seul que le moteur retrouve la pose d'entrée. En jeu natif, la pose d'entrée provient d'une observation publique mise en mémoire. Une réinitialisation est demandée si la recherche a épuisé la pose courante et qu'un plan depuis l'entrée tient encore dans le budget. Le moteur reprend ce plan quand le retour officiel retrouve le même condensat d'image. Les gestes repris conservent leurs gardes et restent soumis au verdict du jeu.

Douze tests ciblés couvrent notamment le maintien hydraulique, les effets séparés de l'appui et de la phase, et la différence entre épuisement réel du modèle et arrêt par le plafond de recherche.


## Lire séparément les traces superposées

Le premier rejeu chronologique avec reprise a bien réinitialisé le N6 une seule fois, joué 33 gestes du plan composé et conservé les cinq victoires précédentes avec les mêmes empreintes. Il s'arrête au N6 à 160 gestes, comme la référence. Les cinq contrôles natifs SK48, AS66, WA30, G50T et CWSE conservent leurs dix niveaux, 224 gestes et empreintes. Ce contrôle établit la continuité sur ces parcours.

Le diagnostic de la reprise révèle deux erreurs distinctes de représentation. La lecture de la pose cherchait l'appui seulement dans les cases où le milieu avait été identifié. Une case dont le fond est caché peut pourtant porter exactement l'empreinte acquise. La garde lie désormais l'appui à cette empreinte, puis rattache le fond et l'occupation à leurs propres observations. Un autre retour confirme que le changement de sélection conserve la croix du partenaire et change seulement son contour. Le décodeur rattache le contour au seul acteur sélectionné reconnaissable et garde l'identité du partenaire. Un contour étranger, un corps ambigu ou une empreinte d'appui modifiée restent des motifs de refus.

Depuis la reprise diagnostique capturée en jeu, le correctif garde le plan de 70 déplacements et huit changements de sélection jusqu'au retour physique de passage. Cette capture n'est pas un départ autonome depuis N1. Deux tests synthétiques indépendants exercent le fond inconnu et le contour de sélection. Ils vérifient aussi les refus à empreinte ou pigment modifié.


## Rejeu chronologique du correctif de lecture

Le rejeu du moteur publié sous `5ed02d8e` reproduit les 633 effets et les empreintes du premier essai local. Il gagne six niveaux sur huit depuis N1. La référence a gagné cinq niveaux et épuisé 160 gestes en N6. Le correctif gagne N6 en 120 gestes, dont 70 gestes du plan composé et huit changements de sélection. Les cinq premiers niveaux gardent leurs nombres de gestes et empreintes de trajectoire. Le protocole emploie un worker, 160 gestes et 180 secondes actives par niveau. Le même budget est donné aux deux bras. Le N7 s'arrête à 160 gestes et le N8 n'est pas atteint.

Au N7, un rejeu diagnostique des 160 commandes rapproche exactement les 160 comptes de pixels modifiés. Il observe 52 poses publiques distinctes et 97 répétitions du triplet image, commande et image de retour. Deux transitions inverses, rencontrées aux gestes 67 et 68, sont jouées 46 fois chacune. Des essais séparés depuis chacune de ces poses montrent d'autres commandes donnant un retour nouveau sans gagner le niveau. La priorité suivante est de réviser le choix de l'expérience quand un cycle réel ne produit plus de preuve utile. Une animation, une matérialité déplacée ou un retour riche en pixels ne suffisent pas à établir une progression.

Les preuves acquises couvrent la lecture d'un support sous un fond inconnu, la préservation du partenaire sous un contour de sélection et l'usage conjoint de l'appui et de la phase. Elles donnent une victoire supplémentaire sur SS09. Sur le moteur publié, les mêmes cinq contrôles natifs reproduisent aussi leurs 10 niveaux sur 10, leurs 224 gestes, les effets et les empreintes de la référence. Une victoire transférée à une famille différente reste à mesurer. Les deux campagnes de continuité terminent avec 28 tâches réussies chacune. [Continuité du premier candidat](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46317025002) · [Continuité de 5ed02d8e](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46318514994)


## Premier contrôle de révision au N7

Deux essais natifs supplémentaires reprennent le même budget depuis N1. Le premier conserve un journal des retours d'approche. Cette mémoire est déjà active par défaut sur ce chemin du moteur. Le second ajoute une preuve distincte de cycle, établie sur plusieurs retours publics successifs. Les deux reproduisent les 633 effets du moteur de référence au N7 compris, avec les mêmes empreintes.

Le second essai observe 81 retours de cycle de période deux. Sur 80 occasions de classement, une seule produit une offre intermédiaire différente et 79 reviennent au choix initial. Dans cette fenêtre, l'alternative intermédiaire n'a changé aucune commande effectivement jouée. La comparaison montre que constater une boucle et classer les offres existantes laisse ce parcours inchangé. L'expérience suivante donne une priorité explicite à une mesure encore absente au même départ, via la batterie native et les gardes de perte matérielle. Son score est compté séparément.
