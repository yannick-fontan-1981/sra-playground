# B11 · Paires de mondes pour les 47 requêtes

[Méthode et hypothèses](B11.md) · [Formules](../FORMULES.md) · [Traductions exécutables](requetes.mjs)

Les tables communes et les paramètres restent fixes. Seule la table désignée varie. Les réponses suivent l’ordre des sorties du programme. Les masques des tables sont décimaux.

| Repère | Table retirée | Paramètres libres | Tables communes | Masques A → B | Réponses A → B |
|---|---|---|---|---|---|
| A04 | Présent | x=1, c=1, a=1, r=0 | Usage=49355 | 13 → 3 | 1 → 0 |
| A04 | Usage | x=0, c=1, a=0, r=0 | Présent=14 | 26465 → 57876 | 0 → 1 |
| C05 | Instance | r=1, e=0 | Effet=4 | 6 → 9 | 0 → 1 |
| C05 | Effet | r=0, e=1 | Instance=3 | 6 → 0 | 1 → 0 |
| D02 | Épisode | o=0, a=1, r=0 | Geste=10, Résultat=9 | 3 → 14 | 1 → 0 |
| D02 | Geste | o=0, a=0, r=1 | Épisode=12, Résultat=14 | 3 → 12 | 0 → 1 |
| D02 | Résultat | o=0, a=1, r=0 | Épisode=15, Geste=2 | 14 → 13 | 0 → 1 |
| E01 | R | x=0, u=1, v=1, z=0 | S=4 | 13 → 15 | 0 → 1 |
| E01 | S | x=0, u=1, v=1, z=1 | R=11 | 14 → 5 | 1 → 0 |
| E02 | P | x=1 | Q=1, R=3 | 3 → 0 | 1 → 0 |
| E02 | Q | x=1 | P=0, R=2 | 2 → 1 | 1 → 0 |
| E02 | R | x=0 | P=1, Q=3 | 1 → 2 | 1 → 0 |
| E03 | R | x=0, z=0 | S=14 | 9 → 3 | 0 → 1 |
| E03 | S | x=1, z=1 | R=15 | 0 → 2 | 0 → 1 |
| E04 | Ouvre | ∅ | ∅ | 5 → 3 | 00 → 11 |
| E05 | Pos | x=1 | Neg=0 | 1 → 2 | 001 → 100 |
| E05 | Neg | x=0 | Pos=1 | 0 → 1 | 100 → 110 |
| E06 | P | w=1 | Q=1, Acc=15 | 1 → 2 | 110 → 000 |
| E06 | Q | w=0 | P=2, Acc=8 | 1 → 3 | 001 → 101 |
| E06 | Acc | w=1 | P=1, Q=2 | 11 → 2 | 000 → 001 |
| F08 | Pos | x=0, y=1 | Neg=0 | 0 → 3 | 000 → 010 |
| F08 | Neg | x=0, y=1 | Pos=1 | 0 → 3 | 000 → 101 |
| G03 | A | x=0 | B=0 | 1 → 2 | 10 → 00 |
| G03 | B | x=1 | A=3 | 2 → 1 | 01 → 10 |
| H05 | Occupe | x=0, y=1 | Voisin=6 | 9 → 10 | 1 → 0 |
| H05 | Voisin | x=0, y=1 | Occupe=9 | 6 → 0 | 1 → 0 |
| H07 | A | x=1 | B=1, Voisin=0 | 3 → 0 | 010 → 100 |
| H07 | B | x=0 | A=3, Voisin=0 | 2 → 3 | 010 → 110 |
| H07 | Voisin | x=0 | A=1, B=0 | 6 → 0 | 001 → 000 |
| I01 | Contact | m=0, o=1 | Avant=2 | 1 → 2 | 1 → 0 |
| I01 | Avant | m=1, o=0 | Contact=3 | 2 → 4 | 0 → 1 |
| I04 | Avant | a=0, b=1, c=2, d=2 | ∅ | 38 → 134 | 10 → 01 |
| I07 | A | ∅ | B=6 | 9 → 3 | 1 → 0 |
| I07 | B | ∅ | A=13 | 3 → 13 | 0 → 1 |
| J03 | Rôle | o=0, a=1, g=1, t=1 | Départ=1, Transition=184 | 70 → 144 | 1 → 0 |
| J03 | Départ | o=0, a=1, g=1, t=1 | Rôle=151, Transition=40987 | 2 → 1 | 0 → 1 |
| J03 | Transition | o=0, a=1, g=1, t=1 | Rôle=57, Départ=2 | 31663 → 61849 | 0 → 1 |
| K01 | Modèle | m=0 | Observé=9, Défini=7, Permis=15 | 0 → 3 | 0 → 1 |
| K01 | Observé | m=1 | Modèle=2, Défini=14, Permis=171 | 0 → 9 | 1 → 0 |
| K01 | Défini | m=1 | Modèle=3, Observé=2, Permis=69 | 10 → 14 | 1 → 0 |
| K01 | Permis | m=0 | Modèle=1, Observé=2, Défini=15 | 234 → 232 | 1 → 0 |
| K02 | Observé | e=0, v=1, m=1 | Défini=11, Permis=194 | 8 → 2 | 00 → 10 |
| K02 | Défini | e=0, v=1, m=0 | Observé=2, Permis=238 | 9 → 6 | 00 → 10 |
| K02 | Permis | e=0, v=1, m=0 | Observé=6, Défini=15 | 4 → 86 | 01 → 00 |
| K03 | B | a=1 | T=125, G=3 | 0 → 3 | 0 → 1 |
| K03 | T | a=0 | B=1, G=2 | 157 → 114 | 0 → 1 |
| K03 | G | a=0 | B=2, T=213 | 0 → 1 | 0 → 1 |
| L01 | Modèle | m=0 | Observé=8, Défini=4, Permis=245, Mieux=4 | 1 → 0 | 1 → 0 |
| L01 | Observé | m=0 | Modèle=1, Défini=15, Permis=54, Mieux=2 | 8 → 0 | 0 → 1 |
| L01 | Défini | m=0 | Modèle=1, Observé=10, Permis=151, Mieux=0 | 9 → 7 | 1 → 0 |
| L01 | Permis | m=0 | Modèle=3, Observé=5, Défini=1, Mieux=2 | 59 → 8 | 1 → 0 |
| L01 | Mieux | m=1 | Modèle=3, Observé=0, Défini=12, Permis=73 | 4 → 2 | 1 → 0 |
| M02 | Pos | x=0, y=1 | Neg=3, MêmeContexte=15, MêmeFacteur=9 | 1 → 2 | 1 → 0 |
| M02 | Neg | x=0, y=1 | Pos=3, MêmeContexte=15, MêmeFacteur=9 | 0 → 3 | 0 → 1 |
| M02 | MêmeContexte | x=0, y=1 | Pos=3, Neg=3, MêmeFacteur=9 | 15 → 9 | 1 → 0 |
| M02 | MêmeFacteur | x=0, y=1 | Pos=1, Neg=3, MêmeContexte=15 | 15 → 9 | 0 → 1 |
| M04 | Domaine | x=1 | Condition=3, Conclusion=0 | 1 → 3 | 0 → 1 |
| M04 | Condition | x=1 | Domaine=3, Conclusion=0 | 3 → 0 | 1 → 0 |
| M04 | Conclusion | x=0 | Domaine=1, Condition=3 | 2 → 3 | 1 → 0 |
| P03 | T | ∅ | G=2, Besoin=2 | 193 → 4 | 1 → 0 |
| P03 | G | ∅ | T=78, Besoin=1 | 2 → 3 | 1 → 0 |
| P03 | Besoin | ∅ | T=215, G=3 | 2 → 3 | 0 → 1 |
| Q01 | Affecte | x=0, u=0, y=1, v=0 | ∅ | 6 → 5 | 0 → 1 |
| R01 | T | s=1, a=1 | G=1 | 202 → 145 | 1 → 0 |
| R01 | G | s=1, a=0 | T=115 | 0 → 3 | 0 → 1 |
| S01 | T1 | s=1, u=0 | Garde=3, T2=5 | 3 → 15 | 0 → 1 |
| S01 | Garde | s=0, u=0 | T1=11, T2=3 | 1 → 0 | 1 → 0 |
| S01 | T2 | s=1, u=0 | T1=4, Garde=1 | 12 → 15 | 0 → 1 |
| U03 | Appel | p=1 | Requis=10, Fourni=10 | 1 → 3 | 0 → 1 |
| U03 | Requis | p=0 | Appel=3, Fourni=6 | 7 → 6 | 0 → 1 |
| U03 | Fourni | p=1 | Appel=3, Requis=5 | 9 → 12 | 0 → 1 |
| U04 | Appel | m=1 | Requis=1, Fourni=8, Modèle=2, Observé=2, Défini=0, Permis=158, Mieux=4 | 0 → 2 | 0 → 1 |
| U04 | Requis | m=1 | Appel=3, Fourni=10, Modèle=2, Observé=2, Défini=14, Permis=36, Mieux=0 | 0 → 4 | 1 → 0 |
| U04 | Fourni | m=0 | Appel=3, Requis=2, Modèle=3, Observé=8, Défini=9, Permis=163, Mieux=0 | 1 → 15 | 0 → 1 |
| U04 | Modèle | m=0 | Appel=3, Requis=9, Fourni=5, Observé=0, Défini=2, Permis=123, Mieux=4 | 3 → 2 | 1 → 0 |
| U04 | Observé | m=0 | Appel=1, Requis=0, Fourni=11, Modèle=1, Défini=11, Permis=129, Mieux=2 | 0 → 10 | 1 → 0 |
| U04 | Défini | m=1 | Appel=2, Requis=3, Fourni=0, Modèle=2, Observé=6, Permis=145, Mieux=2 | 15 → 0 | 0 → 1 |
| U04 | Permis | m=1 | Appel=3, Requis=6, Fourni=7, Modèle=3, Observé=10, Défini=5, Mieux=4 | 189 → 28 | 1 → 0 |
| U04 | Mieux | m=0 | Appel=3, Requis=9, Fourni=15, Modèle=3, Observé=9, Défini=6, Permis=25 | 0 → 4 | 1 → 0 |
| U07 | T1 | s=1, a=1 | Garde=3, T2=115, G=3 | 0 → 10 | 0 → 1 |
| U07 | Garde | s=0, a=0 | T1=11, T2=25, G=1 | 3 → 2 | 1 → 0 |
| U07 | T2 | s=1, a=1 | T1=4, Garde=1, G=1 | 246 → 139 | 1 → 0 |
| U07 | G | s=0, a=0 | T1=7, Garde=3, T2=145 | 1 → 2 | 1 → 0 |
| V02 | Modèle | m=0, e=0, v=0, n=1 | Observé=4, Défini=0, Permis=83 | 0 → 3 | 000 → 110 |
| V02 | Observé | m=0, e=1, v=0, n=1 | Modèle=1, Défini=1, Permis=32 | 0 → 1 | 100 → 000 |
| V02 | Défini | m=0, e=1, v=0, n=1 | Modèle=1, Observé=2, Permis=220 | 12 → 1 | 100 → 000 |
| V02 | Permis | m=0, e=0, v=0, n=1 | Modèle=3, Observé=2, Défini=1 | 67 → 196 | 110 → 010 |
| V07 | Modèle | ∅ | Observé=6, Défini=2, Permis=9 | 1 → 3 | 1 → 0 |
| V07 | Observé | ∅ | Modèle=3, Défini=10, Permis=163 | 2 → 5 | 0 → 1 |
| V07 | Défini | ∅ | Modèle=3, Observé=9, Permis=131 | 3 → 6 | 0 → 1 |
| V07 | Permis | ∅ | Modèle=1, Observé=6, Défini=15 | 250 → 247 | 1 → 0 |
| Y04 | Acc | w=0, v=0 | P=1 | 8 → 5 | 0 → 1 |
| Y04 | P | w=1, v=1 | Acc=9 | 1 → 2 | 0 → 1 |
| E2-04 | Acc | w=0 | P=3 | 5 → 8 | 11 → 01 |
| E2-04 | P | w=0 | Acc=10 | 0 → 3 | 00 → 11 |
| E2-08 | Acc1 | w=1 | Acc2=4, P=2 | 14 → 3 | 0 → 1 |
| E2-08 | Acc2 | w=1 | Acc1=4, P=2 | 15 → 11 | 0 → 1 |
| E2-08 | P | w=1 | Acc1=9, Acc2=15 | 1 → 2 | 0 → 1 |
| E3-07 | R | y=0, z=0 | S=6 | 7 → 2 | 0 → 1 |
| E3-07 | S | y=0, z=0 | R=14 | 8 → 4 | 0 → 1 |
| E4-05 | B | x=1, y=0 | P=3, T=13 | 0 → 1 | 00 → 01 |
| E4-05 | P | x=1, y=0 | B=2, T=5 | 2 → 1 | 11 → 01 |
| E4-05 | T | x=0, y=0 | B=1, P=1 | 1 → 0 | 11 → 10 |
| E5-09 | A | x=1, y=1, u=0, v=0 | B=159 | 185 → 220 | 00 → 01 |
| E5-09 | B | x=1, y=0, u=1, v=0 | A=169 | 122 → 169 | 11 → 00 |
| E5-14 | C | m=1 | Gain1=13, Gain2=13 | 2 → 0 | 1 → 0 |
| E5-14 | Gain1 | m=1 | C=3, Gain2=15 | 11 → 15 | 0 → 1 |
| E5-14 | Gain2 | m=0 | C=3, Gain1=13 | 13 → 11 | 0 → 1 |
| E6-04 | Fgf | ∅ | Ff=3, Fg=3, Fid=6 | 3 → 10 | 10 → 00 |
| E6-04 | Ff | ∅ | Fgf=3, Fg=3, Fid=3 | 0 → 1 | 00 → 10 |
| E6-04 | Fg | ∅ | Fgf=1, Ff=6, Fid=10 | 14 → 4 | 00 → 10 |
| E6-04 | Fid | ∅ | Fgf=11, Ff=12, Fg=10 | 12 → 9 | 00 → 01 |
| E6-12 | Commun | ∅ | AB=6, BC=13, AC=5 | 0 → 3 | 1 → 0 |
| E6-12 | AB | ∅ | Commun=3, BC=13, AC=0 | 6 → 0 | 0 → 1 |
| E6-12 | BC | ∅ | Commun=1, AB=15, AC=6 | 10 → 4 | 1 → 0 |
| E6-12 | AC | ∅ | Commun=2, AB=2, BC=10 | 13 → 0 | 0 → 1 |
| E14-03 | Reçu | m=1 | Envoyé=0 | 3 → 0 | 00 → 10 |
| E14-03 | Envoyé | m=1 | Reçu=2 | 2 → 1 | 10 → 00 |
| E14-04 | Actif | ∅ | EnTransit=0 | 3 → 0 | 0 → 1 |
| E14-04 | EnTransit | ∅ | Actif=0 | 2 → 0 | 0 → 1 |
| E14-12 | I | ∅ | Fusion=112 | 2 → 3 | 1 → 0 |
| E14-12 | Fusion | ∅ | I=2 | 166 → 118 | 0 → 1 |
| E15-13 | Réel | ∅ | Haut=1, Danger=1 | 0 → 2 | 10 → 00 |
| E15-13 | Haut | ∅ | Réel=1, Danger=3 | 3 → 2 | 10 → 00 |
| E15-13 | Danger | ∅ | Réel=3, Haut=2 | 0 → 2 | 01 → 00 |
| E21-01 | C | ∅ | F=9, D=9 | 15 → 9 | 0 → 1 |
| E21-01 | F | ∅ | C=15, D=9 | 9 → 5 | 0 → 1 |
| E21-01 | D | ∅ | C=15, F=9 | 9 → 15 | 0 → 1 |
| E25-03 | R | i=0, j=0, k=1 | ∅ | 127 → 48 | 1 → 0 |

## Réécriture avec Défini dérivé de Permis

Seules les six requêtes réécrites sont répétées. Les autres témoins sont inchangés.

| Repère | Table retirée | Paramètres libres | Tables communes | Masques A → B | Réponses A → B |
|---|---|---|---|---|---|
| K01 | Modèle | m=1 | Observé=5, Permis=211 | 3 → 1 | 1 → 0 |
| K01 | Observé | m=1 | Modèle=3, Permis=148 | 2 → 8 | 0 → 1 |
| K01 | Permis | m=1 | Modèle=3, Observé=2 | 221 → 203 | 0 → 1 |
| K02 | Observé | e=1, v=0, m=0 | Permis=216 | 5 → 9 | 01 → 00 |
| K02 | Permis | e=0, v=0, m=0 | Observé=5 | 140 → 254 | 10 → 01 |
| L01 | Modèle | m=1 | Observé=10, Permis=59, Mieux=2 | 2 → 0 | 1 → 0 |
| L01 | Observé | m=1 | Modèle=2, Permis=114, Mieux=2 | 1 → 10 | 1 → 0 |
| L01 | Permis | m=1 | Modèle=2, Observé=9, Mieux=0 | 55 → 109 | 1 → 0 |
| L01 | Mieux | m=0 | Modèle=3, Observé=0, Permis=161 | 0 → 4 | 1 → 0 |
| U04 | Appel | m=1 | Requis=1, Fourni=13, Modèle=3, Observé=4, Permis=106, Mieux=4 | 1 → 2 | 0 → 1 |
| U04 | Requis | m=1 | Appel=3, Fourni=6, Modèle=3, Observé=5, Permis=216, Mieux=0 | 0 → 13 | 1 → 0 |
| U04 | Fourni | m=1 | Appel=3, Requis=8, Modèle=2, Observé=1, Permis=9, Mieux=4 | 13 → 1 | 1 → 0 |
| U04 | Modèle | m=1 | Appel=3, Requis=11, Fourni=15, Observé=8, Permis=193, Mieux=2 | 0 → 2 | 0 → 1 |
| U04 | Observé | m=1 | Appel=2, Requis=2, Fourni=12, Modèle=2, Permis=75, Mieux=4 | 8 → 1 | 0 → 1 |
| U04 | Permis | m=1 | Appel=2, Requis=10, Fourni=12, Modèle=3, Observé=10, Mieux=4 | 4 → 157 | 1 → 0 |
| U04 | Mieux | m=1 | Appel=3, Requis=10, Fourni=11, Modèle=3, Observé=0, Permis=173 | 4 → 2 | 1 → 0 |
| V02 | Modèle | m=0, e=0, v=1, n=1 | Observé=2, Permis=152 | 3 → 0 | 100 → 000 |
| V02 | Observé | m=0, e=0, v=0, n=1 | Modèle=1, Permis=38 | 9 → 2 | 000 → 100 |
| V02 | Permis | m=0, e=0, v=1, n=1 | Modèle=1, Observé=5 | 74 → 45 | 000 → 100 |
| V07 | Modèle | ∅ | Observé=8, Permis=69 | 0 → 3 | 0 → 1 |
| V07 | Observé | ∅ | Modèle=2, Permis=47 | 4 → 5 | 0 → 1 |
| V07 | Permis | ∅ | Modèle=1, Observé=9 | 16 → 218 | 0 → 1 |
