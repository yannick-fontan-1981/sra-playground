# Propositions, certificats et affichage

Chromium lit les couleurs, le texte et la mention « Prewritten explanation ». La qualification vérifie chaque proposition contre la ligne native, les images publiques et la clause anglaise. Aucune signature n’est installée par ce contrôle.

| Emplacement d’une proposition | Passe 6 | Passe 7 |
|---|---:|---:|
| Signature identique et blanc affiché | 2 327 | 1 857 |
| Autre signature et orange affiché | 2 393 | 2 863 |
| Aucune signature et orange affiché | 4 914 | 5 042 |
| Total éditorial | 9 634 | 9 762 |

Le registre contient 4 727 signatures sur les 21 jeux. Les 1 884 réserves restent orange. Les 7 905 autres champs orange sont des propositions en attente de rapprochement sur la source commune.

## Conservation de la passe 6

Chacune des 9 634 positions proposées en passe 6 possède un certificat en passe 7. Les empreintes des observations publiques avant le geste et, pour Observed, après le geste concordent à chaque position. Les certificats précédents restent consultables [dans le dossier de la passe 6](../pass-6/certificates/).

| Champ | Même signature | Signature modifiée | Nouvelle proposition | Blanc devenu orange, texte modifié | Blanc devenu orange, même texte |
|---|---:|---:|---:|---:|---:|
| Why | 2 115 | 806 | 7 | 212 | 23 |
| Check | 2 809 | 895 | 30 | 0 | 235 |
| Observed | 2 037 | 972 | 91 | 0 | 0 |

## Rapprochement pour l’intégration commune

Les [matrices par jeu](summary.json) détaillent les 470 pertes de cette campagne, dont 258 à texte inchangé. Parmi les 1 347 pertes des campagnes antérieures, 1 347 restent orange et 0 sont de nouveau blanches.

Une signature couvre le choix, la clause, le texte et la phrase héritée. Pour le retour, elle inclut aussi la référence de l’observation. Un texte identique peut donc rester orange. Le tableau indique les changements constatés au même geste. Il ne permet pas à lui seul de désigner la cause d’une différence de signature.

| Champ revenu en orange sans changement de texte | Autres éléments modifiés | Nombre |
|---|---|---:|
| Check | aucun des trois textes | 13 |
| Check | texte Observed | 10 |
| Check | texte Why | 194 |
| Check | texte Why, Observed | 18 |
| Why | forme de la clause | 13 |
| Why | forme de la clause et texte Observed | 10 |

Exporter les pertes antérieures avec `python3 qualification.py --historical --certificates` et celles de cette campagne avec `python3 qualification.py --new-losses --certificates`. L’intégration commune vérifie les références et le texte sur la source combinée avant de changer une admission.
