// HDL3-03 — approved native level geometry. Teaching notes and replay witnesses live outside the runtime.
export const LEVELS = [
  {
    "id": "HDL3-01",
    "floor": [
      "############",
      "#..........#",
      "#..........#",
      "#..........#",
      "#....##....#",
      "#....##....#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 3,
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "fork"
          }
        ]
      }
    ],
    "crates": [
      {
        "id": "g1",
        "x": 4,
        "y": 3,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "g2",
        "x": 3,
        "y": 6,
        "color": "green",
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "L"
          }
        ]
      },
      {
        "id": "g3",
        "x": 8,
        "y": 5,
        "color": "green",
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "J"
          }
        ]
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "color": "green"
      },
      {
        "x": 6,
        "y": 8,
        "color": "green"
      },
      {
        "x": 8,
        "y": 2,
        "color": "green"
      }
    ],
    "mechanisms": [
      {
        "x": 2,
        "y": 5,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "L"
      },
      {
        "x": 9,
        "y": 8,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "J"
      }
    ]
  },
  {
    "id": "HDL3-02",
    "floor": [
      "############",
      "#..........#",
      "#....#.....#",
      "#....#.....#",
      "#..........#",
      "#..........#",
      "#...#......#",
      "#...#......#",
      "#..........#",
      "#..........#",
      "#..........#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 4,
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "fork"
          }
        ]
      }
    ],
    "crates": [
      {
        "id": "g1",
        "x": 4,
        "y": 4,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "g2",
        "x": 8,
        "y": 7,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 8,
        "color": "green"
      },
      {
        "x": 5,
        "y": 7,
        "color": "green"
      }
    ],
    "mechanisms": [
      {
        "x": 6,
        "y": 4,
        "kind": "stamp",
        "side": "E",
        "gender": "male",
        "shape": "L"
      },
      {
        "x": 8,
        "y": 2,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "L"
      },
      {
        "x": 6,
        "y": 3,
        "kind": "rotate",
        "turns": 1
      },
      {
        "x": 8,
        "y": 5,
        "kind": "rotate",
        "turns": 1
      }
    ]
  },
  {
    "id": "HDL3-03",
    "floor": [
      "############",
      "#..........#",
      "#.##.......#",
      "#.#........#",
      "#..........#",
      "#..........#",
      "#..........#",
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
        "y": 6,
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "b",
        "x": 5,
        "y": 1,
        "ports": [
          {
            "side": "S",
            "gender": "female",
            "shape": "pin"
          }
        ]
      }
    ],
    "crates": [
      {
        "id": "g1",
        "x": 5,
        "y": 4,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "b1",
        "x": 5,
        "y": 6,
        "color": "blue",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "N",
            "gender": "female",
            "shape": "pin"
          }
        ]
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 2,
        "color": "green"
      },
      {
        "x": 3,
        "y": 4,
        "color": "blue"
      }
    ],
    "mechanisms": [
      {
        "x": 5,
        "y": 3,
        "kind": "stamp",
        "side": "S",
        "gender": "male",
        "shape": "pin"
      },
      {
        "x": 7,
        "y": 7,
        "kind": "rotate",
        "turns": 1
      },
      {
        "x": 5,
        "y": 7,
        "kind": "rotate",
        "turns": 1
      },
      {
        "x": 7,
        "y": 5,
        "kind": "rotate",
        "turns": 1
      }
    ]
  },
  {
    "id": "HDL3-04",
    "floor": [
      "############",
      "###........#",
      "#..........#",
      "#..........#",
      "#......#...#",
      "#..........#",
      "#......#...#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#........###",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 2,
        "y": 6,
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "fork"
          }
        ]
      }
    ],
    "crates": [
      {
        "id": "g1",
        "x": 5,
        "y": 6,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "g2",
        "x": 3,
        "y": 3,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "g3",
        "x": 4,
        "y": 5,
        "color": "green",
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "L"
          }
        ]
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 4,
        "color": "green"
      },
      {
        "x": 6,
        "y": 3,
        "color": "green"
      },
      {
        "x": 8,
        "y": 8,
        "color": "green"
      }
    ],
    "mechanisms": [
      {
        "x": 3,
        "y": 4,
        "kind": "rotate",
        "turns": 1
      },
      {
        "x": 5,
        "y": 4,
        "kind": "rotate",
        "turns": 1
      },
      {
        "x": 8,
        "y": 2,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "L"
      }
    ]
  },
  {
    "id": "HDL3-05",
    "floor": [
      "############",
      "#..........#",
      "#..........#",
      "#..........#",
      "#####...####",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 7,
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "b",
        "x": 9,
        "y": 1,
        "ports": [
          {
            "side": "W",
            "gender": "male",
            "shape": "fork"
          }
        ]
      }
    ],
    "crates": [
      {
        "id": "g1",
        "x": 5,
        "y": 3,
        "color": "green",
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "L"
          }
        ]
      },
      {
        "id": "g2",
        "x": 6,
        "y": 5,
        "color": "green",
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "J"
          }
        ]
      },
      {
        "id": "b1",
        "x": 6,
        "y": 7,
        "color": "blue",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "E",
            "gender": "female",
            "shape": "fork"
          }
        ]
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 3,
        "color": "green"
      },
      {
        "x": 9,
        "y": 2,
        "color": "green"
      },
      {
        "x": 6,
        "y": 2,
        "color": "blue"
      }
    ],
    "mechanisms": [
      {
        "x": 2,
        "y": 1,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "L"
      },
      {
        "x": 2,
        "y": 9,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "J"
      },
      {
        "x": 9,
        "y": 8,
        "kind": "stamp",
        "side": "W",
        "gender": "male",
        "shape": "fork"
      }
    ]
  },
  {
    "id": "HDL3-06",
    "floor": [
      "############",
      "###........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#....#.....#",
      "#..........#",
      "#..........#",
      "#........###",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 3,
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "b",
        "x": 10,
        "y": 6,
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "J"
          }
        ]
      }
    ],
    "crates": [
      {
        "id": "g1",
        "x": 5,
        "y": 4,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "g2",
        "x": 3,
        "y": 5,
        "color": "green",
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "L"
          }
        ]
      },
      {
        "id": "b1",
        "x": 3,
        "y": 7,
        "color": "blue",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "N",
            "gender": "female",
            "shape": "pin"
          }
        ]
      },
      {
        "id": "b2",
        "x": 7,
        "y": 3,
        "color": "blue",
        "ports": [
          {
            "side": "N",
            "gender": "female",
            "shape": "pin"
          },
          {
            "side": "S",
            "gender": "female",
            "shape": "pin"
          }
        ]
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 4,
        "color": "green"
      },
      {
        "x": 8,
        "y": 9,
        "color": "green"
      },
      {
        "x": 7,
        "y": 9,
        "color": "blue"
      },
      {
        "x": 3,
        "y": 3,
        "color": "blue"
      }
    ],
    "mechanisms": [
      {
        "x": 9,
        "y": 2,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "L"
      },
      {
        "x": 1,
        "y": 9,
        "kind": "stamp",
        "side": "N",
        "gender": "male",
        "shape": "pin"
      },
      {
        "x": 9,
        "y": 6,
        "kind": "stamp",
        "side": "S",
        "gender": "male",
        "shape": "pin"
      }
    ]
  },
  {
    "id": "HDL3-07",
    "floor": [
      "############",
      "######.#####",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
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
        "y": 2,
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "b",
        "x": 10,
        "y": 4,
        "ports": [
          {
            "side": "W",
            "gender": "male",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "c",
        "x": 6,
        "y": 1,
        "ports": [
          {
            "side": "S",
            "gender": "female",
            "shape": "pin"
          }
        ]
      }
    ],
    "crates": [
      {
        "id": "g1",
        "x": 6,
        "y": 2,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "g2",
        "x": 7,
        "y": 5,
        "color": "green",
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "L"
          }
        ]
      },
      {
        "id": "b1",
        "x": 4,
        "y": 6,
        "color": "blue",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "E",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "m1",
        "x": 6,
        "y": 4,
        "color": "brown",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "E",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "N",
            "gender": "female",
            "shape": "pin"
          }
        ]
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 2,
        "color": "green"
      },
      {
        "x": 9,
        "y": 8,
        "color": "green"
      },
      {
        "x": 4,
        "y": 9,
        "color": "blue"
      },
      {
        "x": 3,
        "y": 6,
        "color": "brown"
      }
    ],
    "mechanisms": [
      {
        "x": 10,
        "y": 7,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "L"
      },
      {
        "x": 10,
        "y": 3,
        "kind": "stamp",
        "side": "W",
        "gender": "male",
        "shape": "fork"
      },
      {
        "x": 6,
        "y": 3,
        "kind": "stamp",
        "side": "S",
        "gender": "male",
        "shape": "pin"
      },
      {
        "x": 6,
        "y": 6,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "L"
      },
      {
        "x": 5,
        "y": 6,
        "kind": "stamp",
        "side": "E",
        "gender": "male",
        "shape": "L"
      }
    ]
  },
  {
    "id": "HDL3-08",
    "floor": [
      "############",
      "#.#.#......#",
      "#..........#",
      "#..........#",
      "#..........#",
      "###.#......#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "#..........#",
      "############"
    ],
    "actors": [
      {
        "id": "a",
        "x": 1,
        "y": 2,
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "b",
        "x": 10,
        "y": 6,
        "ports": [
          {
            "side": "W",
            "gender": "male",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "c",
        "x": 3,
        "y": 1,
        "ports": [
          {
            "side": "S",
            "gender": "female",
            "shape": "pin"
          }
        ]
      }
    ],
    "crates": [
      {
        "id": "g1",
        "x": 3,
        "y": 4,
        "color": "green",
        "ports": [
          {
            "side": "E",
            "gender": "male",
            "shape": "L"
          }
        ]
      },
      {
        "id": "g2",
        "x": 3,
        "y": 2,
        "color": "green",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "b1",
        "x": 7,
        "y": 4,
        "color": "blue",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "E",
            "gender": "female",
            "shape": "fork"
          }
        ]
      },
      {
        "id": "m1",
        "x": 6,
        "y": 3,
        "color": "brown",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "E",
            "gender": "female",
            "shape": "J"
          },
          {
            "side": "N",
            "gender": "female",
            "shape": "pin"
          }
        ]
      },
      {
        "id": "m2",
        "x": 3,
        "y": 6,
        "color": "brown",
        "ports": [
          {
            "side": "W",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "E",
            "gender": "female",
            "shape": "fork"
          },
          {
            "side": "N",
            "gender": "female",
            "shape": "pin"
          }
        ]
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 10,
        "color": "green"
      },
      {
        "x": 7,
        "y": 1,
        "color": "green"
      },
      {
        "x": 9,
        "y": 8,
        "color": "blue"
      },
      {
        "x": 9,
        "y": 3,
        "color": "brown"
      },
      {
        "x": 3,
        "y": 9,
        "color": "brown"
      }
    ],
    "mechanisms": [
      {
        "x": 7,
        "y": 8,
        "kind": "stamp",
        "side": "E",
        "gender": "female",
        "shape": "J"
      },
      {
        "x": 8,
        "y": 8,
        "kind": "stamp",
        "side": "W",
        "gender": "male",
        "shape": "J"
      },
      {
        "x": 10,
        "y": 5,
        "kind": "stamp",
        "side": "W",
        "gender": "female",
        "shape": "L"
      },
      {
        "x": 10,
        "y": 3,
        "kind": "stamp",
        "side": "W",
        "gender": "male",
        "shape": "fork"
      },
      {
        "x": 3,
        "y": 3,
        "kind": "stamp",
        "side": "S",
        "gender": "male",
        "shape": "pin"
      }
    ]
  }
];
