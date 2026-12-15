/* HDL2: eight authored warehouse labyrinths. No solutions in runtime data. */
const levels = [
  {
    "id": "HDL2-01",
    "title": "The replacement",
    "floor": [
      "############",
      "#.....######",
      "#...#.######",
      "#...#.######",
      "#.....######",
      "###.########",
      "###.########",
      "#.....#....#",
      "#.....#....#",
      "#.....#....#",
      "#.....#....#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 2,
        "y": 3
      },
      {
        "id": "b",
        "x": 5,
        "y": 4
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 4,
        "y": 9,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 3,
        "y": 7,
        "handles": [
          {
            "side": "N",
            "type": "pull"
          },
          {
            "side": "E",
            "type": "pull"
          },
          {
            "side": "S",
            "type": "pull"
          },
          {
            "side": "W",
            "type": "pull"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 9,
        "y": 7
      },
      {
        "color": "green",
        "x": 2,
        "y": 2
      }
    ],
    "plates": [
      {
        "x": 2,
        "y": 2,
        "color": 6
      }
    ],
    "gates": [
      {
        "x": 3,
        "y": 6,
        "color": 6
      }
    ],
    "mechanisms": [
      {
        "x": 3,
        "y": 9,
        "kind": "exchange"
      },
      {
        "x": 9,
        "y": 9,
        "kind": "exchange"
      }
    ]
  },
  {
    "id": "HDL2-02",
    "title": "Two weights",
    "floor": [
      "############",
      "#....#######",
      "#..#.#######",
      "#....#.....#",
      "#....#.....#",
      "#..........#",
      "#..#.#.....#",
      "#....#######",
      "#....##....#",
      "#....##....#",
      "#....##....#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 6
      },
      {
        "id": "b",
        "x": 4,
        "y": 9
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 2,
        "y": 3,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 3,
        "y": 5,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 2,
        "y": 8
      },
      {
        "color": "green",
        "x": 7,
        "y": 8
      }
    ],
    "plates": [
      {
        "x": 2,
        "y": 2,
        "color": 11
      },
      {
        "x": 4,
        "y": 8,
        "color": 11
      }
    ],
    "gates": [
      {
        "x": 5,
        "y": 5,
        "color": 11
      }
    ],
    "mechanisms": [
      {
        "x": 8,
        "y": 5,
        "kind": "exchange"
      },
      {
        "x": 8,
        "y": 9,
        "kind": "exchange"
      }
    ]
  },
  {
    "id": "HDL2-03",
    "title": "Opposite banks",
    "floor": [
      "############",
      "#.....######",
      "#.....######",
      "##...##....#",
      "#.....#....#",
      "#.....#....#",
      "#.....#....#",
      "#######....#",
      "#######....#",
      "#######....#",
      "############",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 3,
        "y": 4
      },
      {
        "id": "b",
        "x": 7,
        "y": 5
      },
      {
        "id": "c",
        "x": 9,
        "y": 5
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 3,
        "y": 5,
        "handles": [
          {
            "side": "N",
            "type": "push"
          }
        ]
      },
      {
        "id": "b1",
        "color": "blue",
        "x": 8,
        "y": 5,
        "handles": [
          {
            "side": "E",
            "type": "drag"
          },
          {
            "side": "W",
            "type": "drag"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 8,
        "y": 8
      },
      {
        "color": "blue",
        "x": 3,
        "y": 2
      }
    ],
    "plates": [
      {
        "x": 8,
        "y": 7,
        "color": 10
      }
    ],
    "gates": [
      {
        "x": 2,
        "y": 3,
        "color": 10
      },
      {
        "x": 3,
        "y": 3,
        "color": 10
      },
      {
        "x": 4,
        "y": 3,
        "color": 10
      }
    ],
    "mechanisms": [
      {
        "x": 3,
        "y": 5,
        "kind": "exchange"
      },
      {
        "x": 8,
        "y": 5,
        "kind": "exchange"
      }
    ]
  },
  {
    "id": "HDL2-04",
    "title": "The two locks",
    "floor": [
      "############",
      "#....#######",
      "#....#.....#",
      "#....#.....#",
      "#..........#",
      "#####......#",
      "#####......#",
      "#....###.###",
      "#....##....#",
      "#....##....#",
      "#....##....#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 4
      },
      {
        "id": "b",
        "x": 9,
        "y": 2
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 2,
        "y": 2,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 8,
        "y": 3,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g3",
        "color": "green",
        "x": 3,
        "y": 4,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 2,
        "y": 1
      },
      {
        "color": "green",
        "x": 10,
        "y": 4
      },
      {
        "color": "green",
        "x": 2,
        "y": 8
      }
    ],
    "plates": [
      {
        "x": 2,
        "y": 3,
        "color": 6
      },
      {
        "x": 8,
        "y": 4,
        "color": 10
      }
    ],
    "gates": [
      {
        "x": 5,
        "y": 4,
        "color": 6
      },
      {
        "x": 8,
        "y": 7,
        "color": 10
      }
    ],
    "mechanisms": [
      {
        "x": 8,
        "y": 9,
        "kind": "exchange"
      },
      {
        "x": 3,
        "y": 9,
        "kind": "exchange"
      }
    ]
  },
  {
    "id": "HDL2-05",
    "title": "The service gallery",
    "floor": [
      "############",
      "#.....######",
      "#.....#....#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#.....#....#",
      "##.##.######",
      "#...#......#",
      "#...#.#....#",
      "#...#......#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 3,
        "y": 3
      },
      {
        "id": "b",
        "x": 3,
        "y": 5
      },
      {
        "id": "c",
        "x": 1,
        "y": 2
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 2,
        "y": 2,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "b1",
        "color": "blue",
        "x": 3,
        "y": 4,
        "handles": [
          {
            "side": "N",
            "type": "drag"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 2,
        "y": 5
      },
      {
        "color": "blue",
        "x": 7,
        "y": 9
      }
    ],
    "plates": [
      {
        "x": 4,
        "y": 2,
        "color": 0
      },
      {
        "x": 2,
        "y": 9,
        "color": 0
      }
    ],
    "gates": [
      {
        "x": 6,
        "y": 3,
        "color": 0
      },
      {
        "x": 6,
        "y": 4,
        "color": 0
      },
      {
        "x": 6,
        "y": 5,
        "color": 0
      }
    ],
    "mechanisms": [
      {
        "x": 9,
        "y": 4,
        "kind": "exchange"
      },
      {
        "x": 9,
        "y": 9,
        "kind": "exchange"
      }
    ]
  },
  {
    "id": "HDL2-06",
    "title": "The turning shaft",
    "floor": [
      "############",
      "#..#...#...#",
      "#...#....#.#",
      "#......#...#",
      "#......#...#",
      "#.#....#...#",
      "#..#...#...#",
      "#..#...#...#",
      "#......#...#",
      "#......#...#",
      "#...####...#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 4
      },
      {
        "id": "b",
        "x": 3,
        "y": 5
      },
      {
        "id": "c",
        "x": 2,
        "y": 7
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 1,
        "y": 3,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 2,
        "y": 8,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "b1",
        "color": "blue",
        "x": 3,
        "y": 4,
        "handles": [
          {
            "side": "N",
            "type": "drag"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 1,
        "y": 4
      },
      {
        "color": "green",
        "x": 3,
        "y": 9
      },
      {
        "color": "blue",
        "x": 9,
        "y": 3
      }
    ],
    "plates": [
      {
        "x": 1,
        "y": 2,
        "color": 11
      },
      {
        "x": 2,
        "y": 9,
        "color": 11
      },
      {
        "x": 2,
        "y": 7,
        "color": 5
      }
    ],
    "gates": [
      {
        "x": 4,
        "y": 6,
        "color": 11
      },
      {
        "x": 5,
        "y": 6,
        "color": 11
      },
      {
        "x": 6,
        "y": 6,
        "color": 11
      },
      {
        "x": 8,
        "y": 5,
        "color": 5
      },
      {
        "x": 9,
        "y": 5,
        "color": 5
      },
      {
        "x": 10,
        "y": 5,
        "color": 5
      }
    ],
    "mechanisms": [
      {
        "x": 5,
        "y": 8,
        "kind": "exchange"
      },
      {
        "x": 9,
        "y": 8,
        "kind": "exchange"
      },
      {
        "x": 5,
        "y": 4,
        "kind": "rotate"
      }
    ]
  },
  {
    "id": "HDL2-07",
    "title": "The three-porters foundry",
    "floor": [
      "############",
      "#.....######",
      "#.....######",
      "#.....#.....",
      "#.....#.....",
      "#.....#.....",
      "#..####.....",
      "#.....#.....",
      "#.....#.....",
      "#.....#...#.",
      "#.....#.....",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 2,
        "y": 4
      },
      {
        "id": "b",
        "x": 3,
        "y": 5
      },
      {
        "id": "c",
        "x": 2,
        "y": 6
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 2,
        "y": 3,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 2,
        "y": 7,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "m1",
        "color": "brown",
        "x": 3,
        "y": 4,
        "handles": [
          {
            "side": "N",
            "type": "drag"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 2,
        "y": 4
      },
      {
        "color": "green",
        "x": 4,
        "y": 8
      },
      {
        "color": "brown",
        "x": 10,
        "y": 8
      }
    ],
    "plates": [
      {
        "x": 2,
        "y": 2,
        "color": 6
      },
      {
        "x": 2,
        "y": 8,
        "color": 6
      }
    ],
    "gates": [
      {
        "x": 9,
        "y": 7,
        "color": 6
      },
      {
        "x": 10,
        "y": 7,
        "color": 6
      },
      {
        "x": 11,
        "y": 7,
        "color": 6
      }
    ],
    "mechanisms": [
      {
        "x": 5,
        "y": 4,
        "kind": "exchange"
      },
      {
        "x": 8,
        "y": 5,
        "kind": "exchange"
      },
      {
        "x": 3,
        "y": 4,
        "kind": "handle",
        "side": "W",
        "type": "push"
      },
      {
        "x": 10,
        "y": 5,
        "kind": "rotate"
      }
    ]
  },
  {
    "id": "HDL2-08",
    "title": "The interlocked depot",
    "floor": [
      "############",
      "#..........#",
      "#..........#",
      "#.........##",
      "#..........#",
      "###....###.#",
      "###....#...#",
      "##.....#...#",
      "#..........#",
      "#......#...#",
      "#.#...##...#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 4
      },
      {
        "id": "b",
        "x": 3,
        "y": 4
      },
      {
        "id": "c",
        "x": 8,
        "y": 9
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 1,
        "y": 3,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 8,
        "y": 8,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "b1",
        "color": "blue",
        "x": 3,
        "y": 3,
        "handles": [
          {
            "side": "N",
            "type": "drag"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      },
      {
        "id": "m1",
        "color": "brown",
        "x": 3,
        "y": 8,
        "handles": [
          {
            "side": "N",
            "type": "drag"
          },
          {
            "side": "S",
            "type": "drag"
          },
          {
            "side": "W",
            "type": "push"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 1,
        "y": 4
      },
      {
        "color": "green",
        "x": 10,
        "y": 8
      },
      {
        "color": "blue",
        "x": 5,
        "y": 5
      },
      {
        "color": "brown",
        "x": 9,
        "y": 3
      }
    ],
    "plates": [
      {
        "x": 1,
        "y": 2,
        "color": 11
      },
      {
        "x": 5,
        "y": 6,
        "color": 10
      },
      {
        "x": 8,
        "y": 7,
        "color": 10
      }
    ],
    "gates": [
      {
        "x": 4,
        "y": 7,
        "color": 11
      },
      {
        "x": 4,
        "y": 8,
        "color": 11
      },
      {
        "x": 4,
        "y": 9,
        "color": 11
      },
      {
        "x": 7,
        "y": 2,
        "color": 10
      },
      {
        "x": 7,
        "y": 3,
        "color": 10
      },
      {
        "x": 7,
        "y": 4,
        "color": 10
      }
    ],
    "mechanisms": [
      {
        "x": 5,
        "y": 3,
        "kind": "exchange"
      },
      {
        "x": 3,
        "y": 8,
        "kind": "exchange"
      },
      {
        "x": 5,
        "y": 8,
        "kind": "rotate"
      }
    ]
  }
];

export default levels;
