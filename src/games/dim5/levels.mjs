// Approved DIM5-01 geometry, roles, modes and paired portals; author guidance and solutions are omitted.
export const LEVELS = [
  {
    "id": "dim5-01",
    "grid": [
      ".......",
      ".11.112",
      ".112111",
      ".11.111",
      "....111",
      "33433..",
      "3334313",
      "333331.",
      "33333.."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "pull",
        "x": 4,
        "y": 2,
        "wall": [
          "3",
          "4"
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
          6
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 2,
        "y": 8,
        "wall": [
          "1",
          "2"
        ],
        "floor": [
          "3",
          "A"
        ],
        "crate": [
          "4"
        ]
      }
    ],
    "underlays": {
      "3,2": "1",
      "6,1": "1",
      "2,5": "3",
      "3,6": "3"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 5,
        "y": 3
      },
      {
        "color": "2",
        "x": 6,
        "y": 3
      },
      {
        "color": "4",
        "x": 0,
        "y": 5
      },
      {
        "color": "4",
        "x": 6,
        "y": 6
      }
    ],
    "portals": [
      [
        1,
        1
      ],
      [
        5,
        7
      ]
    ]
  },
  {
    "id": "dim5-02",
    "grid": [
      ".......",
      "333.111",
      "3341111",
      "3433111",
      "3335331",
      "555511.",
      "5665112",
      "5555525",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "pull",
        "x": 4,
        "y": 1,
        "wall": [
          "3",
          "5"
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
          4
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 2,
        "y": 4,
        "wall": [
          "1",
          "5"
        ],
        "floor": [
          "3",
          "C",
          "6",
          "D"
        ],
        "crate": [
          "4"
        ],
        "target": [
          1,
          1
        ]
      },
      {
        "id": "C",
        "color": "C",
        "mode": "push",
        "x": 6,
        "y": 7,
        "wall": [
          "1",
          "3"
        ],
        "floor": [
          "5",
          "2"
        ],
        "crate": [
          "6"
        ],
        "target": [
          3,
          4
        ]
      }
    ],
    "underlays": {
      "6,6": "1",
      "5,7": "1",
      "2,2": "3",
      "1,3": "3",
      "2,6": "5",
      "1,6": "5"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 4,
        "y": 2
      },
      {
        "color": "2",
        "x": 5,
        "y": 3
      },
      {
        "color": "4",
        "x": 2,
        "y": 1
      },
      {
        "color": "4",
        "x": 0,
        "y": 1
      },
      {
        "color": "6",
        "x": 2,
        "y": 7
      },
      {
        "color": "6",
        "x": 0,
        "y": 7
      }
    ],
    "portals": [
      [
        5,
        2
      ],
      [
        5,
        6
      ]
    ]
  },
  {
    "id": "dim5-03",
    "grid": [
      ".......",
      "121.115",
      ".21.111",
      ".113115",
      "...1155",
      ".333.5.",
      ".334556",
      "3433555",
      "333.556"
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "mode": "push",
        "x": 2,
        "y": 1,
        "wall": [
          "3",
          "5"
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
          4
        ]
      },
      {
        "id": "B",
        "color": "B",
        "mode": "push",
        "x": 3,
        "y": 5,
        "wall": [
          "1",
          "5"
        ],
        "floor": [
          "3",
          "A",
          "C",
          "6"
        ],
        "crate": [
          "4"
        ],
        "target": [
          3,
          3
        ]
      },
      {
        "id": "C",
        "color": "C",
        "mode": "pull",
        "x": 6,
        "y": 1,
        "wall": [
          "1",
          "3"
        ],
        "floor": [
          "5",
          "2"
        ],
        "crate": [
          "6"
        ]
      }
    ],
    "underlays": {
      "1,1": "1",
      "1,2": "1",
      "3,6": "3",
      "1,7": "3",
      "6,6": "5",
      "6,8": "5"
    },
    "crateTargets": [
      {
        "color": "2",
        "x": 6,
        "y": 2
      },
      {
        "color": "2",
        "x": 5,
        "y": 3
      },
      {
        "color": "4",
        "x": 4,
        "y": 6
      },
      {
        "color": "4",
        "x": 0,
        "y": 7
      },
      {
        "color": "6",
        "x": 5,
        "y": 6
      },
      {
        "color": "6",
        "x": 5,
        "y": 8
      }
    ],
    "portals": [
      [
        0,
        1
      ],
      [
        5,
        2
      ]
    ]
  },
  {
    "id": "dim5-04",
    "grid": [
      "BB.....",
      "CB..AAA",
      "CC..A3A",
      "CB..AAA",
      "CBBBAAA",
      "CC1.B3A",
      "2CBBBAA",
      "CC.B1..",
      "CC2BB.."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "wall": [
          "C"
        ],
        "floor": [
          "B",
          "2"
        ],
        "crate": [
          "1"
        ],
        "mode": "push",
        "x": 2,
        "y": 6
      },
      {
        "id": "B",
        "color": "B",
        "wall": [
          "A"
        ],
        "floor": [
          "C",
          "3"
        ],
        "crate": [
          "2"
        ],
        "mode": "pull",
        "x": 0,
        "y": 2
      },
      {
        "id": "C",
        "color": "C",
        "wall": [
          "B"
        ],
        "floor": [
          "A",
          "1"
        ],
        "crate": [
          "3"
        ],
        "mode": "push",
        "x": 5,
        "y": 3
      }
    ],
    "underlays": {
      "2,5": "B",
      "4,7": "B",
      "0,6": "C",
      "2,8": "C",
      "5,2": "A",
      "5,5": "A"
    },
    "crateTargets": [
      {
        "color": "1",
        "x": 3,
        "y": 4
      },
      {
        "color": "1",
        "x": 4,
        "y": 5
      },
      {
        "color": "2",
        "x": 0,
        "y": 7
      },
      {
        "color": "2",
        "x": 1,
        "y": 8
      },
      {
        "color": "3",
        "x": 6,
        "y": 1
      },
      {
        "color": "3",
        "x": 6,
        "y": 5
      }
    ],
    "portals": [
      [
        2,
        4
      ],
      [
        0,
        0
      ]
    ]
  },
  {
    "id": "dim5-05",
    "grid": [
      ".....BB",
      "AAA.BC.",
      "AA4.BC2",
      "4ABBBCC",
      "AAB.B2C",
      "3A1.BCC",
      "DAD.1C.",
      "DAD3.CC",
      "DDDDD.."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "wall": [
          "C"
        ],
        "floor": [
          "B",
          "2"
        ],
        "crate": [
          "1"
        ],
        "mode": "pull",
        "x": 4,
        "y": 5
      },
      {
        "id": "B",
        "color": "B",
        "wall": [
          "D"
        ],
        "floor": [
          "C",
          "3"
        ],
        "crate": [
          "2"
        ],
        "mode": "pull",
        "x": 5,
        "y": 2
      },
      {
        "id": "C",
        "color": "C",
        "wall": [
          "A"
        ],
        "floor": [
          "D",
          "4"
        ],
        "crate": [
          "3"
        ],
        "mode": "pull",
        "x": 0,
        "y": 7
      },
      {
        "id": "D",
        "color": "D",
        "wall": [
          "B"
        ],
        "floor": [
          "A",
          "1"
        ],
        "crate": [
          "4"
        ],
        "mode": "push",
        "x": 1,
        "y": 4
      }
    ],
    "underlays": {
      "4,6": "B",
      "2,5": "B",
      "6,2": "C",
      "5,4": "C",
      "0,5": "D",
      "3,7": "D",
      "0,3": "A",
      "2,2": "A"
    },
    "crateTargets": [
      {
        "color": "1",
        "x": 4,
        "y": 2
      },
      {
        "color": "1",
        "x": 2,
        "y": 4
      },
      {
        "color": "2",
        "x": 6,
        "y": 4
      },
      {
        "color": "2",
        "x": 5,
        "y": 5
      },
      {
        "color": "3",
        "x": 0,
        "y": 6
      },
      {
        "color": "3",
        "x": 2,
        "y": 7
      },
      {
        "color": "4",
        "x": 0,
        "y": 2
      },
      {
        "color": "4",
        "x": 2,
        "y": 1
      }
    ],
    "portals": [
      [
        4,
        4
      ],
      [
        6,
        0
      ]
    ]
  },
  {
    "id": "dim5-06",
    "grid": [
      "EEEA4EE",
      "4EBBB3D",
      "EE21DD3",
      "AACB.DD",
      "5ACCCDC",
      "A5.BC..",
      "AA.2CC.",
      "BB6B...",
      "......."
    ],
    "cursors": [
      {
        "id": "A",
        "color": "A",
        "wall": [
          "C"
        ],
        "floor": [
          "B",
          "2"
        ],
        "crate": [
          "1",
          "6"
        ],
        "mode": "push",
        "x": 3,
        "y": 3
      },
      {
        "id": "B",
        "color": "B",
        "wall": [
          "D"
        ],
        "floor": [
          "C",
          "3"
        ],
        "crate": [
          "2"
        ],
        "mode": "pull",
        "x": 6,
        "y": 4
      },
      {
        "id": "C",
        "color": "C",
        "wall": [
          "E"
        ],
        "floor": [
          "D",
          "4"
        ],
        "crate": [
          "3"
        ],
        "mode": "push",
        "x": 6,
        "y": 1
      },
      {
        "id": "D",
        "color": "D",
        "wall": [
          "A"
        ],
        "floor": [
          "E",
          "5"
        ],
        "crate": [
          "4"
        ],
        "mode": "push",
        "x": 2,
        "y": 0
      },
      {
        "id": "E",
        "color": "E",
        "wall": [
          "B"
        ],
        "floor": [
          "A",
          "1"
        ],
        "crate": [
          "5"
        ],
        "mode": "push",
        "x": 0,
        "y": 5
      }
    ],
    "underlays": {
      "3,2": "B",
      "2,7": "B",
      "2,2": "C",
      "3,6": "C",
      "5,1": "D",
      "6,2": "D",
      "0,1": "E",
      "4,0": "E",
      "0,4": "A",
      "1,5": "A"
    },
    "crateTargets": [
      {
        "color": "1",
        "x": 0,
        "y": 7
      },
      {
        "color": "6",
        "x": 4,
        "y": 1
      },
      {
        "color": "2",
        "x": 2,
        "y": 3
      },
      {
        "color": "2",
        "x": 4,
        "y": 6
      },
      {
        "color": "3",
        "x": 5,
        "y": 4
      },
      {
        "color": "3",
        "x": 6,
        "y": 3
      },
      {
        "color": "4",
        "x": 0,
        "y": 0
      },
      {
        "color": "4",
        "x": 6,
        "y": 0
      },
      {
        "color": "5",
        "x": 0,
        "y": 3
      },
      {
        "color": "5",
        "x": 1,
        "y": 3
      }
    ],
    "portals": [
      [
        3,
        1
      ],
      [
        1,
        7
      ]
    ]
  }
];
