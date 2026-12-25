window.story = {
  "audio": {
    "piano": "assets/audio/church_piano.mp3",
    "box": "assets/audio/jukebox.mp3"
  },
  "timing": {
    "silence": 2000,
    "turn": 950,
    "chaseStep": 260,
    "church": 60000,
    "warning": 6000,
    "death": 1600,
    "morning": 5000,
    "fade": 3200
  },
  "trap": {
    "row": 9,
    "period": 4000,
    "flight": 1250,
    "shock": [
      28,
      6
    ]
  },
  "uniform": {
    "uniform": true,
    "shirt": "#e7edf4",
    "skirt": "#263557"
  },
  "home": {
    "long": true,
    "shirt": "#ac3037",
    "skirt": "#171522"
  },
  "cat": [
    12,
    10
  ],
  "rooms": {
    "lab": {
      "start": [
        9,
        9
      ],
      "objects": [
        [
          "clock",
          10,
          3
        ],
        [
          "desk",
          2,
          5
        ],
        [
          "desk",
          6,
          5
        ],
        [
          "desk",
          10,
          5
        ],
        [
          "computer",
          14,
          5
        ],
        [
          "chair",
          3,
          7
        ],
        [
          "chair",
          7,
          7
        ],
        [
          "chair",
          11,
          7
        ],
        [
          "chair",
          15,
          7
        ],
        [
          "desk",
          4,
          12
        ],
        [
          "desk",
          8,
          12
        ],
        [
          "desk",
          12,
          12
        ],
        [
          "desk",
          16,
          12
        ],
        [
          "chair",
          10,
          11
        ],
        [
          "chair",
          14,
          11
        ],
        [
          "chair",
          18,
          11
        ]
      ],
      "events": [
        [
          "scissors",
          12,
          6,
          null,
          "Scissors"
        ],
        [
          "cut",
          4,
          13,
          "scissors",
          "Cut plant"
        ],
        [
          "key",
          4,
          13,
          "cut",
          "Key 1-4"
        ],
        [
          "mirror",
          2,
          13,
          "key"
        ],
        [
          "hall",
          20,
          6,
          "key"
        ],
        [
          "give",
          6,
          11,
          "bear"
        ]
      ],
      "props": [
        [
          "sink",
          2,
          13
        ],
        [
          "pot",
          4,
          13
        ],
        [
          "charm",
          6,
          13
        ],
        [
          "seat",
          6,
          11
        ],
        [
          "panes",
          0,
          1
        ],
        [
          "sideDoor",
          20,
          6
        ]
      ],
      "floor": "#d8aa79",
      "cols": 22,
      "rows": 14
    },
    "hall": {
      "start": [
        2,
        6
      ],
      "objects": [
        [
          "door",
          1,
          4
        ],
        [
          "door",
          6,
          4
        ],
        [
          "door",
          11,
          4
        ],
        [
          "door",
          16,
          4
        ],
        [
          "door",
          21,
          4
        ],
        [
          "door",
          26,
          4
        ],
        [
          "door",
          33,
          4
        ],
        [
          "lamp",
          4,
          4
        ],
        [
          "lamp",
          9,
          4
        ],
        [
          "lamp",
          14,
          4
        ],
        [
          "lamp",
          19,
          4
        ],
        [
          "lamp",
          24,
          4
        ],
        [
          "lamp",
          30,
          4
        ]
      ],
      "events": [
        [
          "lab",
          1,
          4
        ],
        [
          "classroom",
          21,
          4,
          "key"
        ],
        [
          "entry",
          33,
          4,
          "cd"
        ]
      ],
      "props": [
        [
          "sign",
          6,
          4
        ],
        [
          "sign",
          11,
          4
        ],
        [
          "sign",
          16,
          4
        ],
        [
          "sign",
          21,
          4
        ],
        [
          "sign",
          26,
          4
        ]
      ],
      "floor": "#857167"
    },
    "classroom": {
      "start": [
        2,
        6
      ],
      "objects": [
        [
          "door",
          1,
          4
        ],
        [
          "window",
          7,
          4
        ],
        [
          "window",
          23,
          4
        ],
        [
          "board",
          16,
          4
        ],
        [
          "desk",
          5,
          7
        ],
        [
          "desk",
          12,
          7
        ],
        [
          "desk",
          19,
          7
        ],
        [
          "desk",
          26,
          7
        ],
        [
          "desk",
          5,
          11
        ],
        [
          "desk",
          12,
          11
        ],
        [
          "desk",
          19,
          11
        ],
        [
          "desk",
          26,
          11
        ],
        [
          "desk",
          5,
          15
        ],
        [
          "desk",
          12,
          15
        ],
        [
          "desk",
          19,
          15
        ],
        [
          "desk",
          26,
          15
        ]
      ],
      "events": [
        [
          "hall",
          1,
          4
        ],
        [
          "drawer",
          19,
          12
        ],
        [
          "cd",
          19,
          12,
          "drawer",
          "Ratatouille"
        ]
      ],
      "props": [
        [
          "etch",
          19,
          12
        ],
        [
          "poster",
          13,
          4
        ]
      ],
      "floor": "#ae8663"
    },
    "entry": {
      "start": [
        2,
        6
      ],
      "objects": [
        [
          "door",
          1,
          4
        ],
        [
          "door",
          32,
          4
        ],
        [
          "lamp",
          9,
          4
        ],
        [
          "lamp",
          23,
          4
        ]
      ],
      "events": [
        [
          "hall",
          1,
          4
        ],
        [
          "church",
          32,
          4
        ]
      ],
      "props": [
        [
          "rose",
          19,
          9
        ]
      ],
      "floor": "#726471"
    },
    "church": {
      "start": [
        3,
        7
      ],
      "objects": [
        [
          "door",
          1,
          4
        ],
        [
          "lamp",
          13,
          4
        ],
        [
          "lamp",
          22,
          4
        ]
      ],
      "events": [
        [
          "entry",
          1,
          4
        ],
        [
          "play",
          30,
          8,
          "cd"
        ],
        [
          "bear",
          13,
          8,
          "play",
          "Teddy bear"
        ]
      ],
      "props": [
        [
          "piano",
          8,
          7
        ],
        [
          "twin",
          9,
          8
        ],
        [
          "box",
          30,
          8
        ],
        [
          "altar",
          17,
          6
        ],
        [
          "glass",
          6,
          4
        ],
        [
          "glass",
          16,
          4
        ],
        [
          "glass",
          26,
          4
        ],
        [
          "bench",
          6,
          11
        ],
        [
          "bench",
          21,
          11
        ],
        [
          "bench",
          6,
          14
        ],
        [
          "bench",
          21,
          14
        ],
        [
          "bench",
          6,
          17
        ],
        [
          "bench",
          21,
          17
        ]
      ],
      "floor": "#655568"
    }
  },
  "actions": {
    "scissors": [
      "A pair of scissors.",
      "Pick up"
    ],
    "cut": [
      "A snake plant in a white pot.",
      "Cut",
      "Pull"
    ],
    "key": [
      "A small brass key marked “1-4”.",
      "Pick up"
    ],
    "mirror": [
      "A mirror above the sink.",
      "Look closer"
    ],
    "give": [
      "A girl in a school uniform.",
      "Give teddy bear"
    ],
    "drawer": [
      "A bear scratched into the desk. A missing nameplate.",
      "Open drawer"
    ],
    "cd": [
      "Ratatouille",
      "Take CD"
    ],
    "play": [
      "A jukebox with an empty CD slot.",
      "Insert Ratatouille CD"
    ],
    "bear": [
      "A worn teddy bear.",
      "Pick up"
    ],
    "door": [
      "A closed door.",
      "Open"
    ],
    "classroom": [
      "Classroom 1-4.",
      "Use key"
    ],
    "locked": [
      "The door is locked."
    ],
    "empty": [
      "An empty drawer."
    ]
  }
};
