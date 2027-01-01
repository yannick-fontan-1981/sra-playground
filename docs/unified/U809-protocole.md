# U809a · Transmettre une action à distance hors du départ de développement

[Distillation dans les deux sens](GSA-distillation-bidirectionnelle.md) · [Source du raisonnement](U808-protocole.md) · [Générateur C](../../scripts/unified/column-worlds.mjs) · [Mesure](../../scripts/unified/column-study.mjs)

## Hypothèse et limites

Le même besoin de maintenir une condition peut apparaître à distance du moyen qui la produit. Si une traction locale ne suffit pas, remonter le long d'un effet orienté, chercher les objets qui peuvent le transmettre et les mettre du côté utile d'une séparation devrait fournir davantage de plans exécutables. Prédiction principale, davantage de bases réussies dans les deux orientations avec la loi favorable que par le modèle antérieur. Sur l'accès libre, le surcroît de recherche devrait être évitable. Une poussée inversée est une épreuve de réfutation de la ligne envisagée. Elle ne prouve pas que tout autre trajet soit impossible.

SS03 et ses commandes historiques ont servi au diagnostic du concepteur. Ici le programme utilise les mêmes opérations de K8, sans ouvrir ce dossier ni appeler le spécialiste. La question porte sur un transfert de construction de plans. La grille symbolique, la loi de traction, les liaisons de commande, les axes et la destination sont donnés. Aucune démonstration de perception, d'induction de ces lois ou d'apprentissage durable n'en découle.

## Épreuve gelée

* C exclusivement. Quatre familles de 24 dispositions, issues des huit derniers chiffres hexadécimaux du commit du protocole. Tirer sans filtrer par réussite. Les variantes et les deux vues par transposition restent appariées. Compter 96 bases, 576 vues avec condition, 5 184 propositions ou abstentions. Un état initial répété interrompt l'essai.
* Une alcôve dépourvue de sortie de traction, une séparation avec un poste de manœuvre, une séparation adjacente à la cible et une réserve avec deux postes et une charge supplémentaire du côté du départ. Des exemples des trois premières ont servi à la mise au point. La dernière construction reste inessayée avant le gel. L'absence de poste avait déjà fait échouer des projections. Conserver ces résultats même si le transfert y est nul.
* Pour chaque base, la loi orientée vers le besoin, puis le même départ avec cette seule orientation inversée, puis une voie de contournement avec la loi initiale. Le nom, la famille, la graine, le bras, le résultat d'une autre simulation et la méthode à utiliser restent hors des données du modèle.
* Un appel par vue, même limite de 160 gestes, 8 000 développements, 56 000 transitions et deux recherches de trajet. Aucune reprise après l'envoi d'une expérience seule. Comparer la version antérieure, la réalisation indirecte seule, le modèle enrichi, les retraits de l'orientation de la recherche causale, du stock, du réemploi et de la cause, le traitement après recherche ordinaire et la recherche vers la destination. Les neuf calculs passent directement par les opérations communes. Aucun gain d'indexation à en déduire.
* Rejouer chaque geste, chaque position et tout le chargement avec un second calcul de transition. Contrôler en outre par recherche en largeur bornée. Une recherche interrompue reste ouverte. Valider de nouveau la génération, les choix déterministes et les deux calculs de mouvement dans un autre processus.

## Lecture du résultat

Un succès principal exige que le participant atteigne la destination dans **les deux vues** de la même base et de la même condition. Par famille et condition, publier les gains et les pertes appariés contre le parent antérieur et les retraits, les différences entre orientations et les coûts. Compter à part les expériences sans plan complet. Les mesures de durée sont descriptives sur machine partagée. Aucune lecture native supplémentaire, aucune modification du pilote ou des 900 formes, aucune qualification indépendante.

Depuis une copie propre de ce commit, lancer `node scripts/unified/column-study.mjs run ../U809b-column.json.gz`, puis `node scripts/unified/column-study.mjs repeat ../U809b-column.json.gz <SHA-du-gel>`. Les cinq tests de `tests/unified/common-column.test.mjs` vérifient notamment le lien au calcul de K8 et des désaccords injectés dans les trajectoires.