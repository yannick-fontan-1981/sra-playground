export const LEVELS = [
  {
    "id": "dim6-01",
    "title": "Le passage prêté",
    "grid": [
      ".......",
      "111.11.",
      "1213121",
      "11.3111",
      "...3...",
      ".33333.",
      ".34343.",
      ".33333.",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 0,
        "y": 1,
        "wall": [
          "8"
        ],
        "floor": [
          "1",
          "B"
        ],
        "crate": [
          "2"
        ],
        "target": [
          6,
          2
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 3,
        "y": 5,
        "wall": [
          "8"
        ],
        "floor": [
          "3",
          "A"
        ],
        "crate": [
          "4"
        ],
        "target": [
          5,
          5
        ]
      }
    ],
    "underlays": {
      "1,2": "1",
      "5,2": "1",
      "2,6": "3",
      "4,6": "3"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 5,
        "y": 1
      },
      {
        "color": "2",
        "x": 6,
        "y": 3
      },
      {
        "color": "4",
        "x": 1,
        "y": 5
      },
      {
        "color": "4",
        "x": 5,
        "y": 7
      }
    ],
    "plates": [
      {
        "x": 2,
        "y": 5,
        "color": "8"
      }
    ],
    "doors": [
      {
        "x": 4,
        "y": 2,
        "color": "8"
      }
    ],
    "challenge": "Traverser sur l’autre",
    "description": "Deux pousseurs, deux salles l’une au-dessus de l’autre. A n’atteint le sol de droite qu’en marchant sur B. La porte ne s’ouvre que tant qu’une caisse de B pèse sur la plaque. Une fois A passé, B peut quitter le pont et ranger cette caisse.",
    "hint": "Avec B, pousse une caisse sur la plaque et place-toi sur le pont. Fais alors traverser les deux caisses de A. Ensuite seulement, B descend et pousse la caisse de la plaque vers sa cible.",
    "tutorial": {
      "title": "Lire la légende",
      "text": "Le point blanc marque le curseur sélectionné. Au centre, il pousse. À droite, il tirerait. Le mur est à gauche, la caisse à côté, les sols en dessous. Espace change de curseur, Z annule, R recommence. Une porte se juge après le pas : quitter soi-même la dernière plaque la ferme avant l’arrivée."
    }
  },
  {
    "id": "dim6-02",
    "title": "Tirer sur l’autre",
    "grid": [
      ".......",
      "..333..",
      "..433..",
      "..333..",
      "41333..",
      ".1.....",
      "111....",
      "121....",
      "121...."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 2,
        "y": 8,
        "wall": [
          "8"
        ],
        "floor": [
          "1",
          "B"
        ],
        "crate": [
          "2"
        ],
        "target": [
          1,
          4
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "pull",
        "x": 4,
        "y": 3,
        "wall": [
          "8"
        ],
        "floor": [
          "3",
          "A"
        ],
        "crate": [
          "4"
        ],
        "target": [
          3,
          4
        ]
      }
    ],
    "underlays": {
      "1,7": "1",
      "1,8": "1",
      "2,2": "3",
      "0,4": "3"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 0,
        "y": 8
      },
      {
        "color": "2",
        "x": 0,
        "y": 7
      },
      {
        "color": "4",
        "x": 2,
        "y": 4
      },
      {
        "color": "4",
        "x": 3,
        "y": 3
      }
    ],
    "plates": [
      {
        "x": 3,
        "y": 2,
        "color": "8"
      }
    ],
    "doors": [
      {
        "x": 1,
        "y": 6,
        "color": "8"
      }
    ],
    "challenge": "Tirer en marchant sur l’autre",
    "description": "A pousse dans le puits du bas, B tire dans le couloir du haut. La porte ne s’ouvre que si B a tiré une caisse sur la plaque. A doit ensuite rester sur le pont : B tire sa caisse de gauche en marchant sur lui.",
    "hint": "A pousse les deux caisses du bas vers la gauche. B tire la caisse du haut sur la plaque. A traverse la porte et ne quitte plus le pont. B tire la caisse de gauche par-dessus A, puis retire la caisse de la plaque."
  },
  {
    "id": "dim6-03",
    "title": "À tour de rôle",
    "grid": [
      ".......",
      ".111...",
      ".12321.",
      ".11311.",
      ".11133.",
      ".34333.",
      ".343...",
      ".......",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 1,
        "y": 1,
        "wall": [
          "9"
        ],
        "floor": [
          "1",
          "B"
        ],
        "crate": [
          "2"
        ],
        "target": [
          5,
          3
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 3,
        "y": 5,
        "wall": [
          "9"
        ],
        "floor": [
          "3",
          "A"
        ],
        "crate": [
          "4"
        ],
        "target": [
          3,
          2
        ]
      }
    ],
    "underlays": {
      "2,2": "1",
      "4,2": "1",
      "2,5": "3",
      "2,6": "3"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 2,
        "y": 1
      },
      {
        "color": "2",
        "x": 5,
        "y": 2
      },
      {
        "color": "4",
        "x": 1,
        "y": 6
      }
    ],
    "plates": [
      {
        "x": 1,
        "y": 5,
        "color": "8"
      }
    ],
    "doors": [
      {
        "x": 4,
        "y": 3,
        "color": "8"
      }
    ],
    "challenge": "Chacun ouvre le passage de l’autre",
    "description": "Les sols se croisent. A n’entre à droite que si B se tient sur le pont du haut. B n’atteint ce pont que si A se tient sur la case du centre. La caisse posée sur la plaque peut y rester.",
    "hint": "B pousse la caisse du milieu sur la plaque et range l’autre en bas à gauche. A se place au centre. B monte sur A jusqu’au pont et y reste. A traverse alors la porte et finit à droite."
  },
  {
    "id": "dim6-04",
    "title": "Le relais",
    "grid": [
      ".......",
      "...1555",
      "1213566",
      "1115555",
      "2333...",
      "1343...",
      "1343...",
      ".......",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 1,
        "y": 3,
        "wall": [
          "9"
        ],
        "floor": [
          "1",
          "B"
        ],
        "crate": [
          "2"
        ],
        "target": [
          3,
          1
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 3,
        "y": 6,
        "wall": [
          "9"
        ],
        "floor": [
          "3",
          "C"
        ],
        "crate": [
          "4"
        ],
        "target": [
          3,
          2
        ]
      },
      {
        "id": "C",
        "color": "C",
        "mode": "push",
        "x": 4,
        "y": 3,
        "wall": [
          "9"
        ],
        "floor": [
          "5"
        ],
        "crate": [
          "6"
        ],
        "target": [
          3,
          3
        ]
      }
    ],
    "underlays": {
      "1,2": "1",
      "0,4": "1",
      "2,5": "3",
      "2,6": "3",
      "5,2": "5",
      "6,2": "5"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 0,
        "y": 2
      },
      {
        "color": "2",
        "x": 0,
        "y": 6
      },
      {
        "color": "4",
        "x": 1,
        "y": 4
      },
      {
        "color": "4",
        "x": 1,
        "y": 6
      },
      {
        "color": "6",
        "x": 4,
        "y": 2
      }
    ],
    "plates": [
      {
        "x": 6,
        "y": 1,
        "color": "8"
      }
    ],
    "doors": [
      {
        "x": 2,
        "y": 2,
        "color": "8"
      }
    ],
    "challenge": "Trois pousseurs en chaîne",
    "description": "Trois salles en équerre, pas un couloir vertical. C ouvre la porte et prête son corps à B. B traverse, puis prête le sien à A. A traverse B et la porte. Chacun finit du côté qu’il vient d’atteindre.",
    "hint": "C charge la plaque, range son autre caisse, et s’arrête sur la case qui coupe le sol de B. B range ses caisses, monte sur C, puis s’arrête une case plus haut. A contourne par le bas, passe la porte, et entre dans la poche."
  },
  {
    "id": "dim6-05",
    "title": "La frontière",
    "grid": [
      ".......",
      "111.333",
      "111.333",
      "111.344",
      "111.333",
      "122.333",
      "1.1.333",
      ".......",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 2,
        "y": 2,
        "wall": [
          "7"
        ],
        "floor": [
          "1"
        ],
        "crate": [
          "2"
        ],
        "target": [
          0,
          1
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "pull",
        "x": 4,
        "y": 1,
        "wall": [
          "7"
        ],
        "floor": [
          "3"
        ],
        "crate": [
          "4"
        ],
        "target": [
          4,
          6
        ]
      }
    ],
    "underlays": {
      "1,5": "1",
      "2,5": "1",
      "5,3": "3",
      "6,3": "3"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 0,
        "y": 5
      },
      {
        "color": "2",
        "x": 2,
        "y": 6
      },
      {
        "color": "4",
        "x": 6,
        "y": 5
      }
    ],
    "plates": [
      {
        "x": 5,
        "y": 2,
        "color": "8"
      },
      {
        "x": 0,
        "y": 6,
        "color": "9"
      }
    ],
    "doors": [
      {
        "x": 0,
        "y": 4,
        "color": "8"
      },
      {
        "x": 1,
        "y": 4,
        "color": "8"
      },
      {
        "x": 2,
        "y": 4,
        "color": "8"
      },
      {
        "x": 4,
        "y": 4,
        "color": "9"
      },
      {
        "x": 5,
        "y": 4,
        "color": "9"
      },
      {
        "x": 6,
        "y": 4,
        "color": "9"
      }
    ],
    "challenge": "Pousser d’un côté, tirer de l’autre",
    "description": "Deux salles côte à côte. Personne ne marche sur l’autre : A ne fait que pousser, B ne fait que tirer. B tire une caisse sur sa plaque et ouvre ainsi les trois portes de A. A doit ensuite rester lui-même dans le cul-de-sac, le temps que B tire sa seconde caisse à travers ses propres portes.",
    "hint": "B tire la caisse centrale vers le haut et la laisse sur la plaque. A descend par la gauche et attend dans le cul-de-sac. B traverse ses portes, tire l’autre caisse vers le bas et s’y arrête. A sort, pousse ses deux caisses, puis remonte."
  },
  {
    "id": "dim6-06",
    "title": "La ronde",
    "grid": [
      ".......",
      "11.1113",
      "1151213",
      "..51213",
      "..5343.",
      "..5334.",
      "...533.",
      "5565655",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 0,
        "y": 1,
        "wall": [
          "7"
        ],
        "floor": [
          "1",
          "C"
        ],
        "crate": [
          "2"
        ],
        "target": [
          5,
          3
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 6,
        "y": 1,
        "wall": [
          "7"
        ],
        "floor": [
          "3",
          "A"
        ],
        "crate": [
          "4"
        ],
        "target": [
          3,
          5
        ]
      },
      {
        "id": "C",
        "color": "C",
        "mode": "push",
        "x": 2,
        "y": 5,
        "wall": [
          "7"
        ],
        "floor": [
          "5",
          "B"
        ],
        "crate": [
          "6"
        ],
        "target": [
          3,
          6
        ]
      }
    ],
    "underlays": {
      "4,2": "1",
      "4,3": "1",
      "4,4": "3",
      "5,5": "3",
      "2,7": "5",
      "4,7": "5"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 3,
        "y": 2
      },
      {
        "color": "2",
        "x": 3,
        "y": 3
      },
      {
        "color": "4",
        "x": 3,
        "y": 4
      },
      {
        "color": "4",
        "x": 5,
        "y": 4
      },
      {
        "color": "6",
        "x": 1,
        "y": 7
      },
      {
        "color": "6",
        "x": 5,
        "y": 7
      }
    ],
    "plates": [
      {
        "x": 2,
        "y": 2,
        "color": "8"
      }
    ],
    "doors": [
      {
        "x": 1,
        "y": 2,
        "color": "8"
      }
    ],
    "challenge": "Chacun finit sur le sol du suivant",
    "description": "Trois pousseurs pris dans une ronde. C se place entre les deux sols de A et ouvre la porte. A traverse C, range ses caisses, et doit rester là où B va passer. B traverse A, range les siennes, et doit rester là où C va passer. C quitte alors le pont : la porte se referme derrière A, puis C traverse B pour finir.",
    "hint": "C monte sur la plaque et attend. A passe la porte, marche sur C, pousse ses caisses vers la gauche et s’arrête à droite. B descend sur A, range la caisse de gauche puis celle du bas, et s’arrête à gauche. C redescend, marche sur B, pousse à gauche puis à droite, et revient sur sa case."
  },
  {
    "id": "dim6-07",
    "title": "L’anneau des retours",
    "grid": [
      ".......",
      ".BB.BBC",
      ".B11CB2",
      "ABBC2CC",
      "A4AACDC",
      "AA4AD3C",
      "DD3ADD.",
      ".DD....",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 2,
        "y": 3,
        "wall": [
          "9"
        ],
        "floor": [
          "B",
          "2"
        ],
        "crate": [
          "1"
        ],
        "target": [
          4,
          1
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 6,
        "y": 3,
        "wall": [
          "9"
        ],
        "floor": [
          "C",
          "3"
        ],
        "crate": [
          "2"
        ]
      },
      {
        "id": "C",
        "color": "C",
        "mode": "push",
        "x": 4,
        "y": 6,
        "wall": [
          "9"
        ],
        "floor": [
          "D",
          "4"
        ],
        "crate": [
          "3"
        ]
      },
      {
        "id": "D",
        "color": "D",
        "mode": "push",
        "x": 2,
        "y": 4,
        "wall": [
          "9"
        ],
        "floor": [
          "A",
          "1"
        ],
        "crate": [
          "4"
        ],
        "target": [
          1,
          5
        ]
      }
    ],
    "underlays": {
      "2,2": "B",
      "3,2": "B",
      "4,3": "C",
      "6,2": "C",
      "2,6": "D",
      "5,5": "D",
      "1,4": "A",
      "2,5": "A"
    },
    "crateTargets": [
      {
        "color": "1",
        "x": 2,
        "y": 1
      },
      {
        "color": "1",
        "x": 5,
        "y": 2
      },
      {
        "color": "2",
        "x": 4,
        "y": 2
      },
      {
        "color": "2",
        "x": 6,
        "y": 1
      },
      {
        "color": "3",
        "x": 1,
        "y": 6
      },
      {
        "color": "3",
        "x": 5,
        "y": 4
      },
      {
        "color": "4",
        "x": 0,
        "y": 3
      },
      {
        "color": "4",
        "x": 3,
        "y": 6
      }
    ],
    "plates": [
      {
        "x": 6,
        "y": 4,
        "color": "8"
      }
    ],
    "doors": [
      {
        "x": 0,
        "y": 4,
        "color": "8"
      }
    ],
    "challenge": "Revenir avant de fermer le passage",
    "description": "Quatre pousseurs autour du vide. Chacun ne marche que sur la dimension suivante, et sur les caisses du suivant une fois posées. Tant que B reste sur la plaque, D livre le quai du fond, pose le pont de C, puis doit rentrer. C ouvre alors le passage de B, B celui de A, et A finit de l’autre côté.",
    "hint": "B se place sur la plaque et attend. D pousse la caisse jusqu’au quai, puis le pont du bas, et revient à gauche. C traverse ce pont, pousse la caisse de droite puis celle de gauche. B quitte la plaque, range la caisse du haut, traverse la caisse de C et pose le pont. A pousse ses deux caisses et finit sur la case marquée."
  },
  {
    "id": "dim6-08",
    "title": "Les deux fils",
    "grid": [
      ".......",
      "A4AC...",
      "A4A1E3E",
      "DDC3CEE",
      "2D2D656",
      "DD1.6EE",
      "..B.666",
      "....656",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 4,
        "y": 3,
        "wall": [
          "9"
        ],
        "floor": [
          "B",
          "C",
          "2",
          "3"
        ],
        "crate": [
          "1"
        ],
        "target": [
          1,
          3
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 0,
        "y": 3,
        "wall": [
          "9"
        ],
        "floor": [
          "D",
          "4"
        ],
        "crate": [
          "2"
        ]
      },
      {
        "id": "C",
        "color": "C",
        "mode": "push",
        "x": 4,
        "y": 2,
        "wall": [
          "9"
        ],
        "floor": [
          "E",
          "5"
        ],
        "crate": [
          "3"
        ],
        "target": [
          6,
          6
        ]
      },
      {
        "id": "D",
        "color": "D",
        "mode": "push",
        "x": 2,
        "y": 2,
        "wall": [
          "9"
        ],
        "floor": [
          "A",
          "1"
        ],
        "crate": [
          "4"
        ]
      },
      {
        "id": "E",
        "color": "E",
        "mode": "push",
        "x": 6,
        "y": 7,
        "wall": [
          "9"
        ],
        "floor": [
          "6"
        ],
        "crate": [
          "5"
        ]
      }
    ],
    "underlays": {
      "2,5": "B",
      "3,2": "C",
      "2,4": "D",
      "0,4": "D",
      "5,2": "E",
      "3,3": "E",
      "1,1": "A",
      "1,2": "A",
      "5,4": "6",
      "5,7": "6"
    },
    "crateTargets": [
      {
        "color": "1",
        "x": 2,
        "y": 6
      },
      {
        "color": "1",
        "x": 3,
        "y": 1
      },
      {
        "color": "2",
        "x": 3,
        "y": 4
      },
      {
        "color": "2",
        "x": 0,
        "y": 5
      },
      {
        "color": "3",
        "x": 6,
        "y": 2
      },
      {
        "color": "4",
        "x": 0,
        "y": 1
      },
      {
        "color": "4",
        "x": 0,
        "y": 2
      },
      {
        "color": "5",
        "x": 6,
        "y": 4
      },
      {
        "color": "5",
        "x": 4,
        "y": 7
      }
    ],
    "plates": [
      {
        "x": 2,
        "y": 1,
        "color": "8"
      }
    ],
    "doors": [
      {
        "x": 2,
        "y": 4,
        "color": "8"
      }
    ],
    "challenge": "Préparer les deux fils avant de monter",
    "description": "Cinq pousseurs et deux fils. Les caisses déjà en place sont des passages : les ranger trop tôt coupe le chemin. A traverse la porte pendant que D tient la plaque, range les deux côtés, puis revient avant que B n’enlève le pont. A termine porté par B. C traverse l’autre pont, laisse E le ranger, puis termine porté par E.",
    "hint": "D se place sur la plaque. A marche sur la caisse de C, pousse la caisse du milieu, traverse la porte, pousse celle du bas et revient. B pousse ses deux caisses et s’arrête à gauche. A monte sur B. D quitte la plaque et range les siennes. C pousse sa caisse, traverse le pont et attend à droite. E range la caisse du bas puis le pont, et s’arrête en bas. C monte sur E."
  }
];
