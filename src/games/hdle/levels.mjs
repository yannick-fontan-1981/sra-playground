/* HDLE v4 physical layouts only. No solution witnesses or explanatory metadata. */
const levels = [
  {
    "id": "HDLE-01",
    "floor": [
      "..######..##",
      "..#........#",
      "...........#",
      ".......#####",
      "####....#.#.",
      "........#.#.",
      "............",
      "............",
      "............",
      "........###.",
      "............",
      "....##......"
    ],
    "actors": [
      {
        "id": "a",
        "x": 0,
        "y": 3
      },
      {
        "id": "b",
        "x": 9,
        "y": 4
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 3,
        "y": 2,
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
        "id": "g2",
        "color": "green",
        "x": 4,
        "y": 7,
        "handles": [
          {
            "side": "E",
            "type": "push"
          }
        ]
      },
      {
        "id": "b1",
        "color": "blue",
        "x": 9,
        "y": 5,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "S",
            "type": "pull"
          }
        ]
      },
      {
        "id": "b2",
        "color": "blue",
        "x": 2,
        "y": 10,
        "handles": [
          {
            "side": "W",
            "type": "push"
          },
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
        "x": 9,
        "y": 2
      },
      {
        "color": "green",
        "x": 0,
        "y": 7
      },
      {
        "color": "blue",
        "x": 9,
        "y": 7
      },
      {
        "color": "blue",
        "x": 9,
        "y": 10
      }
    ],
    "mechanisms": []
  },
  {
    "id": "HDLE-02",
    "floor": [
      "############",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#...##.....#",
      "#....#.....#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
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
        "x": 9,
        "y": 10
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 3,
        "y": 3,
        "handles": [
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 9,
        "y": 9,
        "handles": [
          {
            "side": "S",
            "type": "push"
          }
        ]
      },
      {
        "id": "g3",
        "color": "green",
        "x": 3,
        "y": 9,
        "handles": [
          {
            "side": "S",
            "type": "push"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "green",
        "x": 2,
        "y": 7
      },
      {
        "color": "green",
        "x": 10,
        "y": 6
      },
      {
        "color": "green",
        "x": 7,
        "y": 9
      }
    ],
    "mechanisms": [
      {
        "x": 6,
        "y": 3,
        "kind": "rotate"
      },
      {
        "x": 6,
        "y": 7,
        "kind": "handle",
        "side": "W",
        "type": "pull"
      },
      {
        "x": 9,
        "y": 6,
        "kind": "rotate"
      },
      {
        "x": 3,
        "y": 7,
        "kind": "rotate"
      },
      {
        "x": 7,
        "y": 7,
        "kind": "rotate"
      }
    ]
  },
  {
    "id": "HDLE-03",
    "floor": [
      "############",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#....##....#",
      "#....#.....#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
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
        "x": 4,
        "y": 3
      },
      {
        "id": "c",
        "x": 3,
        "y": 4
      }
    ],
    "crates": [
      {
        "id": "m1",
        "color": "brown",
        "x": 3,
        "y": 3,
        "handles": [
          {
            "side": "W",
            "type": "push"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      },
      {
        "id": "b1",
        "color": "blue",
        "x": 7,
        "y": 6,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "drag"
          }
        ]
      },
      {
        "id": "g1",
        "color": "green",
        "x": 7,
        "y": 8,
        "handles": [
          {
            "side": "W",
            "type": "push"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "brown",
        "x": 3,
        "y": 8
      },
      {
        "color": "blue",
        "x": 7,
        "y": 10
      },
      {
        "color": "green",
        "x": 10,
        "y": 8
      }
    ],
    "mechanisms": [
      {
        "x": 3,
        "y": 3,
        "kind": "handle",
        "side": "E",
        "type": "pull"
      },
      {
        "x": 8,
        "y": 3,
        "kind": "rotate"
      },
      {
        "x": 8,
        "y": 8,
        "kind": "rotate"
      }
    ]
  },
  {
    "id": "HDLE-04",
    "floor": [
      "############",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#.#...#....#",
      "#.#...#....#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "###..#######"
    ],
    "actors": [
      {
        "id": "a",
        "x": 3,
        "y": 4
      },
      {
        "id": "b",
        "x": 5,
        "y": 4
      },
      {
        "id": "c",
        "x": 4,
        "y": 5
      }
    ],
    "crates": [
      {
        "id": "m1",
        "color": "brown",
        "x": 4,
        "y": 4,
        "handles": [
          {
            "side": "W",
            "type": "push"
          },
          {
            "side": "E",
            "type": "pull"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      },
      {
        "id": "g1",
        "color": "green",
        "x": 4,
        "y": 3,
        "handles": [
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "b1",
        "color": "blue",
        "x": 4,
        "y": 7,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "S",
            "type": "pull"
          }
        ]
      },
      {
        "id": "b2",
        "color": "blue",
        "x": 7,
        "y": 3,
        "handles": [
          {
            "side": "N",
            "type": "pull"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "brown",
        "x": 2,
        "y": 8
      },
      {
        "color": "green",
        "x": 8,
        "y": 3
      },
      {
        "color": "blue",
        "x": 4,
        "y": 10
      },
      {
        "color": "blue",
        "x": 7,
        "y": 2
      }
    ],
    "mechanisms": [
      {
        "x": 4,
        "y": 4,
        "kind": "rotate"
      },
      {
        "x": 4,
        "y": 8,
        "kind": "rotate"
      },
      {
        "x": 7,
        "y": 3,
        "kind": "handle",
        "side": "W",
        "type": "drag"
      }
    ]
  },
  {
    "id": "HDLE-05",
    "floor": [
      "############",
      "...........#",
      "............",
      "#...........",
      "#..........#",
      "#....##....#",
      "#....#.....#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 4,
        "y": 3
      },
      {
        "id": "b",
        "x": 3,
        "y": 4
      },
      {
        "id": "c",
        "x": 6,
        "y": 6
      }
    ],
    "crates": [
      {
        "id": "b1",
        "color": "blue",
        "x": 3,
        "y": 3,
        "handles": [
          {
            "side": "E",
            "type": "pull"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      },
      {
        "id": "b2",
        "color": "blue",
        "x": 8,
        "y": 8,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "drag"
          }
        ]
      },
      {
        "id": "g1",
        "color": "green",
        "x": 9,
        "y": 3,
        "handles": [
          {
            "side": "S",
            "type": "push"
          }
        ]
      },
      {
        "id": "m1",
        "color": "brown",
        "x": 3,
        "y": 7,
        "handles": [
          {
            "side": "W",
            "type": "push"
          },
          {
            "side": "E",
            "type": "pull"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 6,
        "y": 7,
        "handles": [
          {
            "side": "N",
            "type": "push"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "blue",
        "x": 2,
        "y": 1
      },
      {
        "color": "blue",
        "x": 10,
        "y": 3
      },
      {
        "color": "green",
        "x": 9,
        "y": 1
      },
      {
        "color": "brown",
        "x": 2,
        "y": 8
      },
      {
        "color": "green",
        "x": 6,
        "y": 10
      }
    ],
    "mechanisms": [
      {
        "x": 7,
        "y": 3,
        "kind": "handle",
        "side": "E",
        "type": "push"
      },
      {
        "x": 2,
        "y": 3,
        "kind": "rotate"
      },
      {
        "x": 8,
        "y": 9,
        "kind": "handle",
        "side": "N",
        "type": "pull"
      },
      {
        "x": 8,
        "y": 3,
        "kind": "rotate"
      },
      {
        "x": 6,
        "y": 7,
        "kind": "rotate"
      },
      {
        "x": 6,
        "y": 8,
        "kind": "rotate"
      }
    ]
  },
  {
    "id": "HDLE-06",
    "floor": [
      "############",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#.#......#.#",
      "#.#......#.#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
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
        "x": 4,
        "y": 3
      },
      {
        "id": "c",
        "x": 3,
        "y": 4
      }
    ],
    "crates": [
      {
        "id": "m1",
        "color": "brown",
        "x": 3,
        "y": 3,
        "handles": [
          {
            "side": "W",
            "type": "push"
          },
          {
            "side": "S",
            "type": "drag"
          }
        ]
      },
      {
        "id": "b1",
        "color": "blue",
        "x": 7,
        "y": 2,
        "handles": [
          {
            "side": "W",
            "type": "push"
          },
          {
            "side": "N",
            "type": "drag"
          }
        ]
      },
      {
        "id": "b2",
        "color": "blue",
        "x": 7,
        "y": 6,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "drag"
          }
        ]
      },
      {
        "id": "g1",
        "color": "green",
        "x": 4,
        "y": 8,
        "handles": [
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 7,
        "y": 8,
        "handles": [
          {
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "g3",
        "color": "green",
        "x": 4,
        "y": 5,
        "handles": [
          {
            "side": "W",
            "type": "push"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "brown",
        "x": 3,
        "y": 8
      },
      {
        "color": "blue",
        "x": 10,
        "y": 2
      },
      {
        "color": "blue",
        "x": 7,
        "y": 10
      },
      {
        "color": "green",
        "x": 4,
        "y": 3
      },
      {
        "color": "green",
        "x": 10,
        "y": 8
      },
      {
        "color": "green",
        "x": 4,
        "y": 10
      }
    ],
    "mechanisms": [
      {
        "x": 3,
        "y": 3,
        "kind": "handle",
        "side": "E",
        "type": "pull"
      },
      {
        "x": 4,
        "y": 8,
        "kind": "handle",
        "side": "S",
        "type": "push"
      },
      {
        "x": 7,
        "y": 3,
        "kind": "rotate"
      },
      {
        "x": 7,
        "y": 8,
        "kind": "rotate"
      },
      {
        "x": 5,
        "y": 5,
        "kind": "rotate"
      },
      {
        "x": 5,
        "y": 9,
        "kind": "rotate"
      },
      {
        "x": 4,
        "y": 9,
        "kind": "handle",
        "side": "N",
        "type": "push"
      }
    ]
  },
  {
    "id": "HDLE-07",
    "floor": [
      "############",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "####.......#",
      "#..........#",
      "#......#...#",
      "#.........##",
      "#..........#",
      "#..........#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 9,
        "y": 7
      },
      {
        "id": "b",
        "x": 6,
        "y": 6
      },
      {
        "id": "c",
        "x": 5,
        "y": 5
      }
    ],
    "crates": [
      {
        "id": "m1",
        "color": "brown",
        "x": 2,
        "y": 3,
        "handles": [
          {
            "side": "W",
            "type": "push"
          },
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
        "id": "m2",
        "color": "brown",
        "x": 2,
        "y": 9,
        "handles": [
          {
            "side": "W",
            "type": "push"
          },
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
        "id": "b1",
        "color": "blue",
        "x": 5,
        "y": 6,
        "handles": [
          {
            "side": "N",
            "type": "pull"
          },
          {
            "side": "E",
            "type": "drag"
          }
        ]
      },
      {
        "id": "b2",
        "color": "blue",
        "x": 8,
        "y": 8,
        "handles": [
          {
            "side": "N",
            "type": "push"
          },
          {
            "side": "E",
            "type": "drag"
          }
        ]
      },
      {
        "id": "g1",
        "color": "green",
        "x": 6,
        "y": 3,
        "handles": [
          {
            "side": "S",
            "type": "push"
          }
        ]
      },
      {
        "id": "g2",
        "color": "green",
        "x": 9,
        "y": 6,
        "handles": [
          {
            "side": "S",
            "type": "push"
          }
        ]
      }
    ],
    "targets": [
      {
        "color": "brown",
        "x": 5,
        "y": 8
      },
      {
        "color": "brown",
        "x": 5,
        "y": 10
      },
      {
        "color": "blue",
        "x": 9,
        "y": 4
      },
      {
        "color": "blue",
        "x": 9,
        "y": 6
      },
      {
        "color": "green",
        "x": 6,
        "y": 4
      },
      {
        "color": "green",
        "x": 9,
        "y": 2
      }
    ],
    "mechanisms": [
      {
        "x": 5,
        "y": 3,
        "kind": "rotate"
      },
      {
        "x": 5,
        "y": 4,
        "kind": "rotate"
      },
      {
        "x": 5,
        "y": 9,
        "kind": "rotate"
      },
      {
        "x": 8,
        "y": 9,
        "kind": "handle",
        "side": "N",
        "type": "pull"
      },
      {
        "x": 8,
        "y": 6,
        "kind": "rotate"
      },
      {
        "x": 6,
        "y": 1,
        "kind": "handle",
        "side": "S",
        "type": "pull"
      }
    ]
  },
  {
    "id": "HDLE-08",
    "floor": [
      "#######...##",
      "#######....#",
      "#...........",
      "#...........",
      "#.........##",
      "#..........#",
      "#..........#",
      "#..........#",
      "#...#......#",
      "#...#......#",
      "#########..#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 5,
        "y": 2
      },
      {
        "id": "b",
        "x": 4,
        "y": 2
      },
      {
        "id": "c",
        "x": 7,
        "y": 3
      }
    ],
    "crates": [
      {
        "id": "g1",
        "color": "green",
        "x": 5,
        "y": 3,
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
        "x": 4,
        "y": 3,
        "handles": [
          {
            "side": "N",
            "type": "drag"
          }
        ]
      },
      {
        "id": "b2",
        "color": "blue",
        "x": 4,
        "y": 6,
        "handles": [
          {
            "side": "E",
            "type": "push"
          },
          {
            "side": "N",
            "type": "drag"
          }
        ]
      },
      {
        "id": "m1",
        "color": "brown",
        "x": 6,
        "y": 7,
        "handles": [
          {
            "side": "S",
            "type": "push"
          },
          {
            "side": "E",
            "type": "drag"
          },
          {
            "side": "W",
            "type": "drag"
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
            "side": "W",
            "type": "push"
          }
        ]
      },
      {
        "id": "b3",
        "color": "blue",
        "x": 8,
        "y": 3,
        "handles": [
          {
            "side": "S",
            "type": "push"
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
        "color": "green",
        "x": 6,
        "y": 3
      },
      {
        "color": "blue",
        "x": 10,
        "y": 3
      },
      {
        "color": "blue",
        "x": 10,
        "y": 10
      },
      {
        "color": "blue",
        "x": 8,
        "y": 8
      },
      {
        "color": "brown",
        "x": 2,
        "y": 8
      }
    ],
    "mechanisms": [
      {
        "x": 5,
        "y": 4,
        "kind": "rotate"
      },
      {
        "x": 5,
        "y": 5,
        "kind": "rotate"
      },
      {
        "x": 1,
        "y": 4,
        "kind": "handle",
        "side": "E",
        "type": "pull"
      },
      {
        "x": 4,
        "y": 3,
        "kind": "handle",
        "side": "E",
        "type": "push"
      },
      {
        "x": 1,
        "y": 3,
        "kind": "handle",
        "side": "E",
        "type": "pull"
      },
      {
        "x": 8,
        "y": 3,
        "kind": "handle",
        "side": "W",
        "type": "drag"
      },
      {
        "x": 8,
        "y": 0,
        "kind": "handle",
        "side": "S",
        "type": "pull"
      },
      {
        "x": 6,
        "y": 4,
        "kind": "handle",
        "side": "S",
        "type": "pull"
      },
      {
        "x": 6,
        "y": 6,
        "kind": "rotate"
      },
      {
        "x": 2,
        "y": 6,
        "kind": "rotate"
      },
      {
        "x": 10,
        "y": 6,
        "kind": "rotate"
      },
      {
        "x": 10,
        "y": 8,
        "kind": "handle",
        "side": "W",
        "type": "pull"
      },
      {
        "x": 6,
        "y": 8,
        "kind": "rotate"
      }
    ]
  }
];

export default levels;
