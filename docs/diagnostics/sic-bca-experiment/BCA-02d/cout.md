# Que coûtent deux gestes de prudence ?

[Calcul conditionnel](frontiere.mjs) · [Comparaison](cout.mjs) · [Reçu](cout.json)

Une première sortie a fonctionné. Le sujet du bandeau est documenté. La tuile d’accès a changé mais pourrait ne pas fonctionner. Un second sujet est encore accessible. Le calcul préfère le lire car la demande peut changer et un retour depuis la banque reste incertain. En retirant ce seul risque, la proposition passe du lecteur complémentaire à la tuile. Le point de départ est rigoureusement identique dans chaque groupe, y compris la preuve, les autres candidats et la prévision pour un même envoi. Le banc impose ensuite des suites courtes sur des copies séparées.

Les 32 configurations croisent quatre dispositions, deux sujets initiaux, deux ordres de choix et deux paires de valeurs dont une égalité. Elles ne représentent que **12 préfixes publics distincts** à cet instant. Le coût commence après la première sortie et s’arrête à une banque avec une preuve exploitable sous reproduction directe. Un dépôt éventuel coûterait encore un geste. Un refus laisse la possibilité de décider plus tard uniquement si l’interface et le budget le permettent.

| Règle stipulée, 32 variantes chacune | Essayer d’ouvrir en premier | Compléter en premier | Écart si les deux aboutissent |
| --- | --- | --- | --- |
| Accès immédiat, demande stable | 32 réponses possibles en 1 geste | 32 en 3 | −2 |
| Accès tardif malgré la lumière | Aucune en 1, 32 en 4 avec reprise imposée | 32 en 3 | +1 |
| Demande remplacée, retour possible | Aucune en 1, 32 en 5 avec reprise imposée | 32 en 3 | +2 |
| Demande remplacée, retour inerte | 0, retour essayé sans effet | 32 en 3 | Possibilité perdue |
| Demande remplacée, faux retour terminal | 0, 32 erreurs si le retour est essayé | 32 en 3 | Possibilité perdue |

Répéter la première lecture avant d’ouvrir coûte également trois gestes. Elle conserve les 32 réponses du cas stable et échoue dans chacun des autres groupes. Attendre ne coûte rien et ne montre aucune banque. Après complément, le changement de demande remplace la preuve dans les 32 paires et le point dans 16. Aux 16 égalités, retirer le fait demandé suffit encore à bloquer la réponse.

## La frontière dépend du budget

Avec un ou deux gestes jusqu’à la banque, réserver le détour est impossible. Sous l’hypothèse que l’ouverture n’est pas elle-même un dépôt, le calcul signale un pari sur l’ouverture immédiate. Cela récupère les 32 réponses du cas stable par rapport à une règle aveugle au budget. Avec trois gestes, couvrir permet de traiter chaque suite prévue. Même avec cinq gestes, une banque sans retour rend certaines pertes irréparables. Le détail par horizon est dans le reçu. Les coûts sont des coûts de chemins imposés, sans estimation de fréquence, délai ou utilité subjective. Le seuil dépend d’une visite suivie d’une sortie séparée.

## Une limite qui change la décision

À la série 4, le parcours de quatre gestes est un témoin de possibilité. La reprise de l’ouverture y est **imposée**. L’observateur initial suspend le centre sans effet sur cette image. Or, dans le montage tardif, les mêmes pixels reviennent après la nouvelle visite. Le banc réussit alors que la proposition reste suspendue. De même, le retour de cinq gestes est vérifié par le banc. Le motif connu d’un reçu apparaît sur la banque dans les trois mondes à demande remplacée. Ni le premier retour, ni sa ressemblance ne garantissent le second. Le calcul s’abstient d’un envoi sur la banque. La [série suivante](suspension.md) révise la suspension sur le pupitre. Le reçu actualisé conserve les coûts et les chemins imposés.

Depuis ce dossier, `node cout.mjs | cmp - cout.json`. Le reçu contient une configuration détaillée, les comptages et l’empreinte de l’ensemble recalculé.
