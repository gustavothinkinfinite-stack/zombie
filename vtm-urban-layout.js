"use strict";
/* Shared planimetric contract. Ground-plane distances, not apparent 2.5D actor height.
 * Existing logical canvas 480x300; only these two pilot layouts are changed. */
window.VTM_URBAN_LAYOUT=(()=>{
 const freeze=o=>{for(const v of Object.values(o))if(v&&typeof v==="object")freeze(v);return Object.freeze(o)};
 const byId=freeze({saintdenis:{
  "unitScale": 10,
  "radius": 5,
  "clearance": 8,
  "actorScale": 0.43,
  "civilianScale": 0.39,
  "carScale": 1.35,
  "roads": [
    {
      "x": 0,
      "y": 92,
      "w": 278,
      "h": 72,
      "id": "industrial-avenue"
    },
    {
      "x": 202,
      "y": 0,
      "w": 76,
      "h": 92,
      "id": "north"
    }
  ],
  "plaza": {
    "x": 284,
    "y": 92,
    "w": 176,
    "h": 144
  },
  "obstacles": [
    {
      "x": 22,
      "y": 22,
      "w": 150,
      "h": 47,
      "id": "closed-workshop"
    },
    {
      "x": 302,
      "y": 24,
      "w": 156,
      "h": 57,
      "id": "warehouse"
    },
    {
      "x": 22,
      "y": 236,
      "w": 125,
      "h": 49,
      "id": "laundry"
    },
    {
      "x": 333,
      "y": 236,
      "w": 125,
      "h": 49,
      "id": "repairs"
    },
    {
      "x": 306,
      "y": 171,
      "w": 60,
      "h": 24,
      "id": "cargo-truck"
    },
    {
      "x": 428,
      "y": 175,
      "w": 23,
      "h": 15,
      "id": "loading-pallet"
    },
    {
      "x": 159,
      "y": 240,
      "w": 30,
      "h": 18,
      "id": "yard-crates"
    },
    {
      "x": 284,
      "y": 249,
      "w": 30,
      "h": 18,
      "id": "stored-pipes"
    },
    {
      "x": 263,
      "y": 193,
      "w": 17,
      "h": 8,
      "id": "rail-buffer"
    },
    {
      "x": 285,
      "y": 100,
      "w": 4,
      "h": 4,
      "id": "signal"
    }
  ],
  "spawn": {
    "x": 190,
    "y": 179
  },
  "anchors": {
    "venue": {
      "x": 380,
      "y": 93,
      "range": 23
    },
    "taller": {
      "x": 95,
      "y": 81,
      "range": 18,
      "marker": {
        "x": 95,
        "y": 58
      }
    },
    "cruce": {
      "x": 300,
      "y": 118,
      "range": 18,
      "marker": {
        "x": 287,
        "y": 100
      }
    },
    "saintdenis-lavanderia": {
      "x": 84,
      "y": 225,
      "range": 18
    },
    "saintdenis-reparaciones": {
      "x": 395,
      "y": 225,
      "range": 18
    },
    "map": {
      "x": 240,
      "y": 267,
      "range": 20
    }
  },
  "exits": {
    "west": {
      "x": 39,
      "y": 128,
      "range": 20
    },
    "north": {
      "x": 240,
      "y": 62,
      "range": 20
    }
  },
  "walkers": [
    {
      "lo": 35,
      "hi": 185,
      "y": 81,
      "vertical": false
    },
    {
      "lo": 50,
      "hi": 80,
      "x": 285,
      "vertical": true
    },
    {
      "lo": 20,
      "hi": 265,
      "y": 177,
      "vertical": false
    },
    {
      "lo": 104,
      "hi": 224,
      "x": 418,
      "vertical": true
    },
    {
      "lo": 300,
      "hi": 452,
      "y": 213,
      "vertical": false
    }
  ],
  "events": [
    {
      "x": 342,
      "y": 157
    },
    {
      "x": 418,
      "y": 94
    }
  ],
  "cars": [
    [
      [
        -26,
        146
      ],
      [
        257,
        146
      ],
      [
        257,
        -26
      ]
    ],
    [
      [
        223,
        -26
      ],
      [
        223,
        111
      ],
      [
        -26,
        111
      ]
    ]
  ],
  "consequences": {
    "witness": {
      "x": 166,
      "y": 188
    },
    "patrol": {
      "x": 285,
      "y": 211
    }
  },
  "regional": {
    "clue": {
      "x": 379,
      "y": 184
    },
    "witness": {
      "x": 306,
      "y": 158
    },
    "authority": {
      "x": 396,
      "y": 158
    },
    "person": {
      "x": 369,
      "y": 160
    }
  }
},elysee:{
  "unitScale": 10,
  "radius": 5,
  "clearance": 8,
  "actorScale": 0.43,
  "civilianScale": 0.39,
  "carScale": 1.35,
  "roads": [
    {
      "x": 0,
      "y": 132,
      "w": 278,
      "h": 74,
      "id": "avenue"
    },
    {
      "x": 202,
      "y": 206,
      "w": 76,
      "h": 94,
      "id": "south"
    }
  ],
  "plaza": {
    "x": 292,
    "y": 134,
    "w": 168,
    "h": 102
  },
  "obstacles": [
    {
      "x": 124,
      "y": 25,
      "w": 232,
      "h": 67,
      "id": "court"
    },
    {
      "x": 22,
      "y": 36,
      "w": 78,
      "h": 56,
      "id": "west-chancery"
    },
    {
      "x": 382,
      "y": 36,
      "w": 76,
      "h": 56,
      "id": "east-chancery"
    },
    {
      "x": 22,
      "y": 236,
      "w": 145,
      "h": 49,
      "id": "gallery"
    },
    {
      "x": 325,
      "y": 236,
      "w": 133,
      "h": 49,
      "id": "notary"
    },
    {
      "x": 15,
      "y": 111,
      "w": 52,
      "h": 19,
      "id": "diplomatic-car"
    },
    {
      "x": 357,
      "y": 171,
      "w": 38,
      "h": 30,
      "id": "fountain"
    },
    {
      "x": 310,
      "y": 187,
      "w": 22,
      "h": 14,
      "id": "planter-west"
    },
    {
      "x": 425,
      "y": 187,
      "w": 22,
      "h": 14,
      "id": "planter-east"
    }
  ],
  "spawn": {
    "x": 189,
    "y": 219
  },
  "anchors": {
    "venue": {
      "x": 240,
      "y": 104,
      "range": 23
    },
    "guardia": {
      "x": 80,
      "y": 112,
      "range": 18,
      "marker": {
        "x": 61,
        "y": 109
      }
    },
    "fuente": {
      "x": 376,
      "y": 158,
      "range": 18,
      "marker": {
        "x": 376,
        "y": 177
      }
    },
    "elysee-galeria": {
      "x": 94,
      "y": 225,
      "range": 18
    },
    "elysee-notaria": {
      "x": 391,
      "y": 225,
      "range": 18
    },
    "map": {
      "x": 300,
      "y": 267,
      "range": 20
    }
  },
  "exits": {
    "west": {
      "x": 39,
      "y": 170,
      "range": 20
    },
    "south": {
      "x": 240,
      "y": 267,
      "range": 20
    }
  },
  "walkers": [
    {
      "lo": 82,
      "hi": 448,
      "y": 119,
      "vertical": false
    },
    {
      "lo": 24,
      "hi": 190,
      "y": 224,
      "vertical": false
    },
    {
      "lo": 295,
      "hi": 445,
      "y": 224,
      "vertical": false
    },
    {
      "lo": 143,
      "hi": 224,
      "x": 300,
      "vertical": true
    }
  ],
  "events": [
    {
      "x": 45,
      "y": 101
    },
    {
      "x": 195,
      "y": 104
    }
  ],
  "cars": [
    [
      [
        -26,
        187
      ],
      [
        223,
        187
      ],
      [
        223,
        326
      ]
    ],
    [
      [
        257,
        326
      ],
      [
        257,
        153
      ],
      [
        -26,
        153
      ]
    ]
  ],
  "consequences": {
    "witness": {
      "x": 173,
      "y": 218
    },
    "patrol": {
      "x": 305,
      "y": 216
    }
  },
  "regional": {
    "clue": {
      "x": 294,
      "y": 104
    },
    "witness": {
      "x": 105,
      "y": 111
    },
    "authority": {
      "x": 268,
      "y": 126
    },
    "person": {
      "x": 205,
      "y": 119
    }
  }
},stjuly:{
  "unitScale": 10,
  "radius": 5,
  "clearance": 8,
  "actorScale": 0.43,
  "civilianScale": 0.39,
  "carScale": 1.35,
  "roads": [
    {
      "x": 0,
      "y": 136,
      "w": 480,
      "h": 68,
      "id": "boulevard"
    },
    {
      "x": 326,
      "y": 204,
      "w": 76,
      "h": 96,
      "id": "south"
    }
  ],
  "plaza": {
    "x": 126,
    "y": 88,
    "w": 222,
    "h": 48
  },
  "obstacles": [
    {
      "x": 22,
      "y": 36,
      "w": 100,
      "h": 54,
      "id": "west-civic"
    },
    {
      "x": 140,
      "y": 29,
      "w": 200,
      "h": 59,
      "id": "club"
    },
    {
      "x": 358,
      "y": 37,
      "w": 100,
      "h": 53,
      "id": "neighbor"
    },
    {
      "x": 22,
      "y": 228,
      "w": 135,
      "h": 57,
      "id": "florist"
    },
    {
      "x": 205,
      "y": 228,
      "w": 104,
      "h": 57,
      "id": "cafe"
    },
    {
      "x": 420,
      "y": 246,
      "w": 36,
      "h": 16,
      "id": "planter"
    }
  ],
  "spawn": {
    "x": 164,
    "y": 215
  },
  "anchors": {
    "venue": {
      "x": 240,
      "y": 100,
      "range": 23
    },
    "acera": {
      "x": 169,
      "y": 104,
      "range": 18,
      "marker": {
        "x": 169,
        "y": 90
      }
    },
    "portada": {
      "x": 398,
      "y": 119,
      "range": 18,
      "marker": {
        "x": 398,
        "y": 82
      }
    },
    "stjuly-floristeria": {
      "x": 89,
      "y": 217,
      "range": 18
    },
    "stjuly-cafe": {
      "x": 257,
      "y": 217,
      "range": 18
    },
    "map": {
      "x": 180,
      "y": 267,
      "range": 20
    }
  },
  "exits": {
    "west": {
      "x": 39,
      "y": 170,
      "range": 20
    },
    "east": {
      "x": 441,
      "y": 170,
      "range": 20
    },
    "south": {
      "x": 364,
      "y": 267,
      "range": 20
    }
  },
  "walkers": [
    {
      "lo": 32,
      "hi": 448,
      "y": 124,
      "vertical": false
    },
    {
      "lo": 32,
      "hi": 308,
      "y": 215,
      "vertical": false
    },
    {
      "lo": 216,
      "hi": 278,
      "x": 410,
      "vertical": true
    },
    {
      "lo": 99,
      "hi": 124,
      "x": 344,
      "vertical": true
    }
  ],
  "events": [
    {
      "x": 202,
      "y": 100
    },
    {
      "x": 106,
      "y": 121
    }
  ],
  "cars": [
    [
      [
        -22,
        186
      ],
      [
        502,
        186
      ]
    ],
    [
      [
        502,
        153
      ],
      [
        -22,
        153
      ]
    ],
    [
      [
        375,
        322
      ],
      [
        375,
        186
      ],
      [
        502,
        186
      ]
    ]
  ],
  "consequences": {
    "witness": {
      "x": 190,
      "y": 216
    },
    "patrol": {
      "x": 296,
      "y": 217
    }
  },
  "regional": {
    "clue": {
      "x": 290,
      "y": 102
    },
    "witness": {
      "x": 316,
      "y": 123
    },
    "authority": {
      "x": 278,
      "y": 125
    },
    "person": {
      "x": 208,
      "y": 125
    }
  }
},policia:{
  "unitScale": 10,
  "radius": 5,
  "clearance": 8,
  "actorScale": 0.43,
  "civilianScale": 0.39,
  "carScale": 1.35,
  "roads": [
    {
      "x": 120,
      "y": 0,
      "w": 64,
      "h": 126,
      "id": "north"
    },
    {
      "x": 120,
      "y": 126,
      "w": 360,
      "h": 68,
      "id": "east"
    }
  ],
  "plaza": {
    "x": 106,
    "y": 194,
    "w": 158,
    "h": 91
  },
  "obstacles": [
    {
      "x": 230,
      "y": 35,
      "w": 228,
      "h": 73,
      "id": "archive"
    },
    {
      "x": 22,
      "y": 44,
      "w": 76,
      "h": 66,
      "id": "service-office"
    },
    {
      "x": 22,
      "y": 236,
      "w": 96,
      "h": 49,
      "id": "cafeteria"
    },
    {
      "x": 270,
      "y": 222,
      "w": 188,
      "h": 63,
      "id": "copisteria"
    },
    {
      "x": 31,
      "y": 176,
      "w": 47,
      "h": 19,
      "id": "parked-service"
    },
    {
      "x": 203,
      "y": 67,
      "w": 19,
      "h": 47,
      "id": "delivery-van"
    },
    {
      "x": 202,
      "y": 245,
      "w": 26,
      "h": 6,
      "id": "plaza-bench"
    },
    {
      "x": 232,
      "y": 258,
      "w": 20,
      "h": 12,
      "id": "planter"
    }
  ],
  "spawn": {
    "x": 188,
    "y": 216
  },
  "anchors": {
    "venue": {
      "x": 344,
      "y": 119,
      "range": 23
    },
    "patrulla": {
      "x": 55,
      "y": 163,
      "range": 18,
      "marker": {
        "x": 55,
        "y": 170
      }
    },
    "expedientes": {
      "x": 403,
      "y": 119,
      "range": 18,
      "marker": {
        "x": 402,
        "y": 94
      }
    },
    "policia-cafeteria": {
      "x": 72,
      "y": 225,
      "range": 18
    },
    "policia-copisteria": {
      "x": 390,
      "y": 211,
      "range": 18
    },
    "map": {
      "x": 163,
      "y": 267,
      "range": 20
    }
  },
  "exits": {
    "north": {
      "x": 152,
      "y": 62,
      "range": 20
    },
    "east": {
      "x": 441,
      "y": 160,
      "range": 20
    }
  },
  "walkers": [
    {
      "lo": 250,
      "hi": 446,
      "y": 119,
      "vertical": false
    },
    {
      "lo": 273,
      "hi": 446,
      "y": 211,
      "vertical": false
    },
    {
      "lo": 64,
      "hi": 127,
      "x": 109,
      "vertical": true
    },
    {
      "lo": 144,
      "hi": 222,
      "x": 95,
      "vertical": true
    }
  ],
  "events": [
    {
      "x": 91,
      "y": 164
    },
    {
      "x": 435,
      "y": 119
    }
  ],
  "cars": [
    [
      [
        139,
        -22
      ],
      [
        139,
        175
      ],
      [
        502,
        175
      ]
    ],
    [
      [
        502,
        144
      ],
      [
        165,
        144
      ],
      [
        165,
        -22
      ]
    ]
  ],
  "consequences": {
    "witness": {
      "x": 255,
      "y": 215
    },
    "patrol": {
      "x": 322,
      "y": 210
    }
  },
  "regional": {
    "clue": {
      "x": 215,
      "y": 123
    },
    "witness": {
      "x": 194,
      "y": 88
    },
    "authority": {
      "x": 275,
      "y": 119
    },
    "person": {
      "x": 241,
      "y": 119
    }
  }
},hemeroteca:{
  "unitScale": 10,
  "radius": 5,
  "clearance": 8,
  "actorScale": 0.43,
  "civilianScale": 0.39,
  "carScale": 1.35,
  "roads": [
    {
      "x": 112,
      "y": 144,
      "w": 368,
      "h": 68,
      "id": "main"
    },
    {
      "x": 286,
      "y": 0,
      "w": 64,
      "h": 144,
      "id": "north"
    },
    {
      "x": 120,
      "y": 212,
      "w": 64,
      "h": 88,
      "id": "south"
    }
  ],
  "plaza": {
    "x": 22,
    "y": 126,
    "w": 90,
    "h": 104
  },
  "obstacles": [
    {
      "x": 22,
      "y": 44,
      "w": 246,
      "h": 82,
      "id": "archive"
    },
    {
      "x": 370,
      "y": 44,
      "w": 90,
      "h": 82,
      "id": "bindery"
    },
    {
      "x": 22,
      "y": 230,
      "w": 80,
      "h": 55,
      "id": "pavilion"
    },
    {
      "x": 204,
      "y": 230,
      "w": 256,
      "h": 55,
      "id": "south-block"
    },
    {
      "x": 56,
      "y": 161,
      "w": 32,
      "h": 22,
      "id": "fountain"
    }
  ],
  "spawn": {
    "x": 152,
    "y": 195
  },
  "anchors": {
    "venue": {
      "x": 155,
      "y": 137,
      "range": 23
    },
    "prensa": {
      "x": 92,
      "y": 137,
      "range": 18
    },
    "biblioteca": {
      "x": 222,
      "y": 137,
      "range": 18
    },
    "hemeroteca-libreria": {
      "x": 250,
      "y": 219,
      "range": 18
    },
    "hemeroteca-encuadernacion": {
      "x": 415,
      "y": 137,
      "range": 18
    },
    "map": {
      "x": 48,
      "y": 218,
      "range": 20
    }
  },
  "exits": {
    "north": {
      "x": 318,
      "y": 62,
      "range": 20
    },
    "east": {
      "x": 441,
      "y": 178,
      "range": 20
    },
    "south": {
      "x": 152,
      "y": 267,
      "range": 20
    }
  },
  "walkers": [
    {
      "lo": 55,
      "hi": 260,
      "y": 136,
      "vertical": false
    },
    {
      "lo": 206,
      "hi": 446,
      "y": 219,
      "vertical": false
    },
    {
      "lo": 60,
      "hi": 128,
      "x": 360,
      "vertical": true
    },
    {
      "lo": 224,
      "hi": 277,
      "x": 194,
      "vertical": true
    }
  ],
  "events": [
    {
      "x": 191,
      "y": 218
    },
    {
      "x": 385,
      "y": 218
    }
  ],
  "cars": [
    [
      [
        306,
        -22
      ],
      [
        306,
        192
      ],
      [
        502,
        192
      ]
    ],
    [
      [
        502,
        162
      ],
      [
        139,
        162
      ],
      [
        139,
        322
      ]
    ],
    [
      [
        165,
        322
      ],
      [
        165,
        192
      ],
      [
        502,
        192
      ]
    ]
  ],
  "consequences": {
    "witness": {
      "x": 194,
      "y": 246
    },
    "patrol": {
      "x": 323,
      "y": 218
    }
  },
  "regional": {
    "clue": {
      "x": 302,
      "y": 219
    },
    "witness": {
      "x": 40,
      "y": 154
    },
    "authority": {
      "x": 270,
      "y": 136
    },
    "person": {
      "x": 360,
      "y": 102
    }
  }
},passy:{
  "unitScale": 10,
  "radius": 5,
  "clearance": 8,
  "actorScale": 0.43,
  "civilianScale": 0.39,
  "carScale": 1.35,
  "roads": [
    {
      "x": 130,
      "y": 136,
      "w": 350,
      "h": 68,
      "id": "main"
    },
    {
      "x": 138,
      "y": 204,
      "w": 64,
      "h": 96,
      "id": "south"
    }
  ],
  "plaza": {
    "x": 26,
    "y": 155,
    "w": 78,
    "h": 64
  },
  "obstacles": [
    {
      "x": 22,
      "y": 44,
      "w": 250,
      "h": 74,
      "id": "mansion"
    },
    {
      "x": 292,
      "y": 44,
      "w": 166,
      "h": 74,
      "id": "anticuario"
    },
    {
      "x": 22,
      "y": 230,
      "w": 96,
      "h": 55,
      "id": "gatehouse"
    },
    {
      "x": 222,
      "y": 222,
      "w": 236,
      "h": 63,
      "id": "conserjeria"
    },
    {
      "x": 22,
      "y": 151,
      "w": 86,
      "h": 4,
      "id": "fence-north"
    },
    {
      "x": 22,
      "y": 155,
      "w": 4,
      "h": 64,
      "id": "fence-west"
    },
    {
      "x": 22,
      "y": 219,
      "w": 86,
      "h": 4,
      "id": "fence-south"
    },
    {
      "x": 104,
      "y": 155,
      "w": 4,
      "h": 19,
      "id": "fence-east-n"
    },
    {
      "x": 104,
      "y": 198,
      "w": 4,
      "h": 21,
      "id": "fence-east-s"
    },
    {
      "x": 40,
      "y": 162,
      "w": 22,
      "h": 16,
      "id": "hedge-north"
    },
    {
      "x": 40,
      "y": 192,
      "w": 22,
      "h": 17,
      "id": "hedge-south"
    },
    {
      "x": 74,
      "y": 159,
      "w": 18,
      "h": 14,
      "id": "fountain"
    }
  ],
  "spawn": {
    "x": 170,
    "y": 198
  },
  "anchors": {
    "venue": {
      "x": 145,
      "y": 128,
      "range": 23
    },
    "portero": {
      "x": 92,
      "y": 128,
      "range": 18
    },
    "jardin": {
      "x": 83,
      "y": 190,
      "range": 18
    },
    "passy-anticuario": {
      "x": 345,
      "y": 128,
      "range": 18
    },
    "passy-conserjeria": {
      "x": 353,
      "y": 213,
      "range": 18
    },
    "map": {
      "x": 122,
      "y": 220,
      "range": 20
    }
  },
  "exits": {
    "east": {
      "x": 441,
      "y": 170,
      "range": 20
    },
    "south": {
      "x": 170,
      "y": 267,
      "range": 20
    }
  },
  "walkers": [
    {
      "lo": 50,
      "hi": 270,
      "y": 128,
      "vertical": false
    },
    {
      "lo": 225,
      "hi": 446,
      "y": 213,
      "vertical": false
    },
    {
      "lo": 224,
      "hi": 277,
      "x": 212,
      "vertical": true
    },
    {
      "lo": 160,
      "hi": 219,
      "x": 119,
      "vertical": true
    }
  ],
  "events": [
    {
      "x": 190,
      "y": 128
    },
    {
      "x": 290,
      "y": 213
    }
  ],
  "cars": [
    [
      [
        502,
        156
      ],
      [
        158,
        156
      ],
      [
        158,
        322
      ]
    ],
    [
      [
        182,
        322
      ],
      [
        182,
        188
      ],
      [
        502,
        188
      ]
    ]
  ],
  "consequences": {
    "witness": {
      "x": 122,
      "y": 206
    },
    "patrol": {
      "x": 402,
      "y": 213
    }
  },
  "regional": {
    "clue": {
      "x": 247,
      "y": 128
    },
    "witness": {
      "x": 48,
      "y": 141
    },
    "authority": {
      "x": 310,
      "y": 128
    },
    "person": {
      "x": 212,
      "y": 247
    }
  }
},tuneles:{
  "unitScale": 10,
  "radius": 5,
  "clearance": 8,
  "actorScale": 0.43,
  "civilianScale": 0.39,
  "carScale": 1.35,
  "vehiclePolicy": "none",
  "surface": "underground",
  "roads": [],
  "passages": [
    {
      "x": 17,
      "y": 128,
      "w": 153,
      "h": 66,
      "id": "west-passage"
    },
    {
      "x": 170,
      "y": 128,
      "w": 172,
      "h": 87,
      "id": "dry-chamber"
    },
    {
      "x": 278,
      "y": 0,
      "w": 64,
      "h": 128,
      "id": "north-stairs"
    },
    {
      "x": 342,
      "y": 148,
      "w": 83,
      "h": 67,
      "id": "east-passage"
    },
    {
      "x": 197,
      "y": 215,
      "w": 53,
      "h": 85,
      "id": "surface-egress"
    }
  ],
  "plaza": {
    "x": 170,
    "y": 128,
    "w": 172,
    "h": 87
  },
  "obstacles": [
    {
      "x": 17,
      "y": 42,
      "w": 261,
      "h": 86,
      "id": "vault-nw"
    },
    {
      "x": 342,
      "y": 42,
      "w": 121,
      "h": 106,
      "id": "vault-ne"
    },
    {
      "x": 17,
      "y": 194,
      "w": 153,
      "h": 91,
      "id": "vault-sw"
    },
    {
      "x": 170,
      "y": 215,
      "w": 27,
      "h": 70,
      "id": "egress-wall-west"
    },
    {
      "x": 250,
      "y": 215,
      "w": 213,
      "h": 70,
      "id": "vault-se"
    },
    {
      "x": 425,
      "y": 148,
      "w": 38,
      "h": 67,
      "id": "deadend-east"
    },
    {
      "x": 258,
      "y": 196,
      "w": 72,
      "h": 14,
      "id": "drain-channel"
    },
    {
      "x": 260,
      "y": 145,
      "w": 22,
      "h": 24,
      "id": "pump-island"
    }
  ],
  "spawn": {
    "x": 223,
    "y": 180
  },
  "anchors": {
    "venue": {
      "x": 374,
      "y": 160,
      "range": 23
    },
    "rejilla": {
      "x": 325,
      "y": 99,
      "range": 18,
      "marker": {
        "x": 332,
        "y": 99
      }
    },
    "desague": {
      "x": 294,
      "y": 180,
      "range": 18,
      "marker": {
        "x": 294,
        "y": 188
      }
    },
    "tuneles-almacen": {
      "x": 102,
      "y": 140,
      "range": 18
    },
    "tuneles-electronica": {
      "x": 222,
      "y": 140,
      "range": 18
    },
    "map": {
      "x": 223,
      "y": 267,
      "range": 20
    }
  },
  "exits": {
    "north": {
      "x": 310,
      "y": 62,
      "range": 20
    },
    "west": {
      "x": 39,
      "y": 160,
      "range": 20
    }
  },
  "walkers": [
    {
      "lo": 55,
      "hi": 164,
      "y": 177,
      "vertical": false
    },
    {
      "lo": 55,
      "hi": 121,
      "x": 310,
      "vertical": true
    },
    {
      "lo": 180,
      "hi": 245,
      "y": 181,
      "vertical": false
    },
    {
      "lo": 160,
      "hi": 204,
      "x": 405,
      "vertical": true
    }
  ],
  "events": [
    {
      "x": 150,
      "y": 172
    },
    {
      "x": 330,
      "y": 170
    }
  ],
  "cars": [],
  "consequences": {
    "witness": {
      "x": 202,
      "y": 200
    },
    "patrol": {
      "x": 403,
      "y": 183
    }
  },
  "regional": {
    "clue": {
      "x": 188,
      "y": 154
    },
    "witness": {
      "x": 76,
      "y": 172
    },
    "authority": {
      "x": 315,
      "y": 136
    },
    "person": {
      "x": 398,
      "y": 202
    }
  }
},bastilla:{
  "unitScale": 10,
  "radius": 5,
  "clearance": 8,
  "actorScale": 0.43,
  "civilianScale": 0.39,
  "carScale": 1.35,
  "roads": [
    {
      "x": 0,
      "y": 142,
      "w": 280,
      "h": 64,
      "id": "western-boulevard"
    },
    {
      "x": 216,
      "y": 96,
      "w": 264,
      "h": 64,
      "id": "eastern-boulevard"
    },
    {
      "x": 332,
      "y": 0,
      "w": 64,
      "h": 96,
      "id": "north"
    },
    {
      "x": 160,
      "y": 206,
      "w": 64,
      "h": 94,
      "id": "south"
    }
  ],
  "plaza": {
    "x": 292,
    "y": 180,
    "w": 166,
    "h": 66
  },
  "obstacles": [
    {
      "x": 22,
      "y": 44,
      "w": 176,
      "h": 78,
      "id": "meeting-house"
    },
    {
      "x": 218,
      "y": 44,
      "w": 94,
      "h": 32,
      "id": "shuttered-row"
    },
    {
      "x": 416,
      "y": 44,
      "w": 42,
      "h": 32,
      "id": "north-east-row"
    },
    {
      "x": 22,
      "y": 228,
      "w": 116,
      "h": 57,
      "id": "south-west-block"
    },
    {
      "x": 282,
      "y": 254,
      "w": 104,
      "h": 31,
      "id": "bar-building"
    },
    {
      "x": 405,
      "y": 254,
      "w": 53,
      "h": 31,
      "id": "studio-building"
    },
    {
      "x": 333,
      "y": 190,
      "w": 20,
      "h": 18,
      "id": "terrace-table-a"
    },
    {
      "x": 354,
      "y": 221,
      "w": 18,
      "h": 16,
      "id": "terrace-table-b"
    },
    {
      "x": 408,
      "y": 190,
      "w": 16,
      "h": 6,
      "id": "plaza-bench"
    },
    {
      "x": 441,
      "y": 181,
      "w": 10,
      "h": 10,
      "id": "plaza-planter"
    }
  ],
  "spawn": {
    "x": 148,
    "y": 216
  },
  "anchors": {
    "venue": {
      "x": 148,
      "y": 132,
      "range": 23
    },
    "graffiti": {
      "x": 78,
      "y": 132,
      "range": 18
    },
    "bar": {
      "x": 316,
      "y": 209,
      "range": 18
    },
    "bastilla-bar": {
      "x": 324,
      "y": 244,
      "range": 18
    },
    "bastilla-estudio": {
      "x": 432,
      "y": 244,
      "range": 18
    },
    "map": {
      "x": 148,
      "y": 267,
      "range": 20
    }
  },
  "exits": {
    "west": {
      "x": 39,
      "y": 174,
      "range": 20
    },
    "east": {
      "x": 441,
      "y": 128,
      "range": 20
    },
    "north": {
      "x": 364,
      "y": 62,
      "range": 20
    },
    "south": {
      "x": 192,
      "y": 267,
      "range": 20
    }
  },
  "walkers": [
    {
      "lo": 40,
      "hi": 190,
      "y": 132,
      "vertical": false
    },
    {
      "lo": 300,
      "hi": 452,
      "y": 170,
      "vertical": false
    },
    {
      "lo": 40,
      "hi": 145,
      "y": 216,
      "vertical": false
    },
    {
      "lo": 184,
      "hi": 240,
      "x": 382,
      "vertical": true
    }
  ],
  "events": [
    {
      "x": 365,
      "y": 177
    },
    {
      "x": 266,
      "y": 86
    }
  ],
  "cars": [
    [
      [
        -22,
        184
      ],
      [
        224,
        184
      ],
      [
        237,
        183
      ],
      [
        249,
        177
      ],
      [
        257,
        167
      ],
      [
        261,
        156
      ],
      [
        270,
        147
      ],
      [
        283,
        144
      ],
      [
        502,
        144
      ]
    ],
    [
      [
        502,
        114
      ],
      [
        275,
        114
      ],
      [
        260,
        116
      ],
      [
        247,
        123
      ],
      [
        238,
        134
      ],
      [
        232,
        145
      ],
      [
        220,
        156
      ],
      [
        206,
        158
      ],
      [
        -22,
        158
      ]
    ],
    [
      [
        348,
        -22
      ],
      [
        348,
        76
      ],
      [
        348,
        91
      ],
      [
        343,
        104
      ],
      [
        332,
        113
      ],
      [
        318,
        114
      ],
      [
        275,
        114
      ],
      [
        260,
        116
      ],
      [
        247,
        123
      ],
      [
        238,
        135
      ],
      [
        232,
        147
      ],
      [
        220,
        161
      ],
      [
        206,
        164
      ],
      [
        201,
        168
      ],
      [
        188,
        178
      ],
      [
        180,
        190
      ],
      [
        176,
        205
      ],
      [
        176,
        322
      ]
    ]
  ],
  "consequences": {
    "witness": {
      "x": 104,
      "y": 216
    },
    "patrol": {
      "x": 410,
      "y": 170
    }
  },
  "regional": {},
  "reactive": {
    "scene": {
      "x": 287,
      "y": 220
    },
    "witness": {
      "x": 297,
      "y": 183
    },
    "suspect": {
      "x": 210,
      "y": 132
    },
    "officer": {
      "x": 397,
      "y": 215
    }
  }
}});
 const rooms=freeze({"Ventrue:quarters":{"unitScale":36,"radius":8,"clearance":11,"actorScale":0.83,"bounds":{"x":54,"y":42,"w":372,"h":243},"spawn":{"x":240,"y":247},"door":{"x":240,"y":278,"width":36},"exitApproach":{"x":240,"y":267},"title":"Ala de invitados","obstacles":[{"id":"wall-west","x":17,"y":42,"w":37,"h":243},{"id":"wall-east","x":426,"y":42,"w":37,"h":243},{"id":"wall-niche","x":54,"y":42,"w":54,"h":21},{"id":"bed","x":81,"y":65,"w":72,"h":52},{"id":"trunk","x":101,"y":139,"w":47,"h":24},{"id":"wardrobe","x":372,"y":62,"w":30,"h":84},{"id":"journal-desk","x":310,"y":180,"w":68,"h":32},{"id":"desk-chair","x":330,"y":156,"w":24,"h":24},{"id":"bench","x":72,"y":220,"w":47,"h":18}],"anchors":{"trunk":{"x":166,"y":153},"journal":{"x":296,"y":193},"window":{"x":240,"y":85}}},"sidevenue:passy-anticuario":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 64,
    "y": 42,
    "w": 352,
    "h": 243
  },
  "spawn": {
    "x": 176,
    "y": 217
  },
  "door": {
    "x": 176,
    "y": 278,
    "width": 36,
    "range": 24
  },
  "exitApproach": {
    "x": 176,
    "y": 264
  },
  "title": "Anticuario de Passy",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 47,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 416,
      "y": 42,
      "w": 47,
      "h": 243
    },
    {
      "id": "cabinet-west",
      "x": 76,
      "y": 50,
      "w": 31,
      "h": 68
    },
    {
      "id": "cabinet-north",
      "x": 132,
      "y": 49,
      "w": 92,
      "h": 27
    },
    {
      "id": "counter",
      "x": 260,
      "y": 76,
      "w": 100,
      "h": 30
    },
    {
      "id": "display-clue",
      "x": 94,
      "y": 133,
      "w": 86,
      "h": 34
    },
    {
      "id": "display-shelf",
      "x": 350,
      "y": 148,
      "w": 44,
      "h": 48
    },
    {
      "id": "cabinet-east",
      "x": 382,
      "y": 54,
      "w": 22,
      "h": 65
    },
    {
      "id": "small-table",
      "x": 221,
      "y": 173,
      "w": 45,
      "h": 30
    }
  ],
  "anchors": {
    "clerk": {
      "x": 310,
      "y": 119,
      "range": 28
    },
    "clue": {
      "x": 137,
      "y": 180,
      "range": 28
    },
    "shelf": {
      "x": 337,
      "y": 181,
      "range": 28
    }
  },
  "clerk": {
    "x": 310,
    "y": 60
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:passy-conserjeria":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 64,
    "y": 44,
    "w": 352,
    "h": 237
  },
  "spawn": {
    "x": 240,
    "y": 250
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 30,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Conserjería nocturna",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 47,
      "h": 258
    },
    {
      "id": "wall-east",
      "x": 416,
      "y": 42,
      "w": 47,
      "h": 258
    },
    {
      "id": "wall-south-west",
      "x": 64,
      "y": 281,
      "w": 161,
      "h": 19
    },
    {
      "id": "wall-south-east",
      "x": 255,
      "y": 281,
      "w": 161,
      "h": 19
    },
    {
      "id": "counter",
      "x": 187,
      "y": 80,
      "w": 108,
      "h": 38
    },
    {
      "id": "guest-register",
      "x": 84,
      "y": 97,
      "w": 75,
      "h": 46
    },
    {
      "id": "archive",
      "x": 371,
      "y": 72,
      "w": 30,
      "h": 108
    },
    {
      "id": "waiting-bench",
      "x": 80,
      "y": 189,
      "w": 66,
      "h": 32
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 130,
      "range": 28
    },
    "clue": {
      "x": 130,
      "y": 155,
      "range": 28
    },
    "shelf": {
      "x": 357,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 240,
    "y": 66
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:tuneles-electronica":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 42,
    "y": 132,
    "w": 397,
    "h": 140
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 238,
    "y": 281,
    "width": 45,
    "range": 24
  },
  "exitApproach": {
    "x": 238,
    "y": 267
  },
  "title": "Reparación de aparatos usados",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 0,
      "y": 35,
      "w": 42,
      "h": 265
    },
    {
      "id": "wall-east",
      "x": 439,
      "y": 35,
      "w": 41,
      "h": 265
    },
    {
      "id": "wall-north",
      "x": 42,
      "y": 0,
      "w": 397,
      "h": 132
    },
    {
      "id": "wall-south-west",
      "x": 42,
      "y": 272,
      "w": 163,
      "h": 28
    },
    {
      "id": "wall-south-east",
      "x": 272,
      "y": 272,
      "w": 167,
      "h": 28
    },
    {
      "id": "door-post-west",
      "x": 205,
      "y": 263,
      "w": 11,
      "h": 37
    },
    {
      "id": "door-post-east",
      "x": 261,
      "y": 263,
      "w": 11,
      "h": 37
    },
    {
      "id": "rack-electronics-west",
      "x": 42,
      "y": 43,
      "w": 43,
      "h": 194
    },
    {
      "id": "bench-rear",
      "x": 91,
      "y": 55,
      "w": 286,
      "h": 77
    },
    {
      "id": "work-stool-west",
      "x": 151,
      "y": 109,
      "w": 32,
      "h": 30
    },
    {
      "id": "work-stool-east",
      "x": 302,
      "y": 109,
      "w": 28,
      "h": 30
    },
    {
      "id": "rack-electronics-east",
      "x": 385,
      "y": 45,
      "w": 54,
      "h": 94
    },
    {
      "id": "service-bench-east",
      "x": 385,
      "y": 132,
      "w": 54,
      "h": 109
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 150,
      "range": 28
    },
    "clue": {
      "x": 130,
      "y": 151,
      "range": 28
    },
    "shelf": {
      "x": 350,
      "y": 151,
      "range": 28
    }
  },
  "clerk": {
    "x": 264,
    "y": 151
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:bastilla-estudio":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 41,
    "y": 111,
    "w": 399,
    "h": 161
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 238,
    "y": 280,
    "width": 44,
    "range": 24
  },
  "exitApproach": {
    "x": 238,
    "y": 266
  },
  "title": "Estudio de música",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 0,
      "y": 35,
      "w": 41,
      "h": 265
    },
    {
      "id": "wall-east",
      "x": 440,
      "y": 35,
      "w": 40,
      "h": 265
    },
    {
      "id": "wall-north",
      "x": 41,
      "y": 0,
      "w": 399,
      "h": 111
    },
    {
      "id": "wall-south-west",
      "x": 41,
      "y": 272,
      "w": 164,
      "h": 28
    },
    {
      "id": "wall-south-east",
      "x": 271,
      "y": 272,
      "w": 169,
      "h": 28
    },
    {
      "id": "door-post-west",
      "x": 205,
      "y": 263,
      "w": 11,
      "h": 37
    },
    {
      "id": "door-post-east",
      "x": 260,
      "y": 263,
      "w": 11,
      "h": 37
    },
    {
      "id": "guitar-stands",
      "x": 46,
      "y": 98,
      "w": 48,
      "h": 83
    },
    {
      "id": "amplifier-west-front",
      "x": 42,
      "y": 180,
      "w": 39,
      "h": 92
    },
    {
      "id": "cable-coils",
      "x": 76,
      "y": 200,
      "w": 24,
      "h": 31
    },
    {
      "id": "mixing-console",
      "x": 92,
      "y": 70,
      "w": 91,
      "h": 68
    },
    {
      "id": "amp-rear",
      "x": 197,
      "y": 82,
      "w": 34,
      "h": 37
    },
    {
      "id": "flight-case",
      "x": 234,
      "y": 91,
      "w": 25,
      "h": 27
    },
    {
      "id": "sheet-music-stand",
      "x": 258,
      "y": 79,
      "w": 24,
      "h": 42
    },
    {
      "id": "microphone-stand",
      "x": 280,
      "y": 72,
      "w": 24,
      "h": 55
    },
    {
      "id": "drums",
      "x": 305,
      "y": 71,
      "w": 82,
      "h": 60
    },
    {
      "id": "amp-east-stack",
      "x": 386,
      "y": 60,
      "w": 49,
      "h": 84
    },
    {
      "id": "guitar-east-case",
      "x": 409,
      "y": 116,
      "w": 31,
      "h": 66
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 135,
      "range": 28
    },
    "clue": {
      "x": 130,
      "y": 158,
      "range": 28
    },
    "shelf": {
      "x": 350,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 265,
    "y": 143
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:elysee-galeria":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 99,
    "w": 446,
    "h": 173
  },
  "spawn": {
    "x": 240,
    "y": 219
  },
  "door": {
    "x": 235,
    "y": 281,
    "width": 59,
    "range": 24
  },
  "exitApproach": {
    "x": 235,
    "y": 267
  },
  "title": "Galería Saint-Honoré",
  "obstacles": [
    {
      "id": "wall-west-top",
      "x": 0,
      "y": 0,
      "w": 88,
      "h": 145
    },
    {
      "id": "wall-west-145",
      "x": 0,
      "y": 145,
      "w": 77,
      "h": 15
    },
    {
      "id": "wall-west-160",
      "x": 0,
      "y": 160,
      "w": 65,
      "h": 20
    },
    {
      "id": "wall-west-180",
      "x": 0,
      "y": 180,
      "w": 53,
      "h": 20
    },
    {
      "id": "wall-west-200",
      "x": 0,
      "y": 200,
      "w": 42,
      "h": 20
    },
    {
      "id": "wall-west-220",
      "x": 0,
      "y": 220,
      "w": 30,
      "h": 20
    },
    {
      "id": "wall-west-bottom",
      "x": 0,
      "y": 240,
      "w": 17,
      "h": 60
    },
    {
      "id": "wall-east-top",
      "x": 404,
      "y": 0,
      "w": 76,
      "h": 125
    },
    {
      "id": "wall-east-125",
      "x": 409,
      "y": 125,
      "w": 71,
      "h": 12
    },
    {
      "id": "wall-east-137",
      "x": 420,
      "y": 137,
      "w": 60,
      "h": 16
    },
    {
      "id": "wall-east-153",
      "x": 432,
      "y": 153,
      "w": 48,
      "h": 19
    },
    {
      "id": "wall-east-172",
      "x": 443,
      "y": 172,
      "w": 37,
      "h": 20
    },
    {
      "id": "wall-east-192",
      "x": 452,
      "y": 192,
      "w": 28,
      "h": 18
    },
    {
      "id": "wall-east-210",
      "x": 460,
      "y": 210,
      "w": 20,
      "h": 30
    },
    {
      "id": "wall-east-bottom",
      "x": 463,
      "y": 240,
      "w": 17,
      "h": 60
    },
    {
      "id": "wall-north",
      "x": 88,
      "y": 0,
      "w": 316,
      "h": 99
    },
    {
      "id": "wall-south-west",
      "x": 17,
      "y": 260,
      "w": 169,
      "h": 40
    },
    {
      "id": "wall-south-east",
      "x": 283,
      "y": 260,
      "w": 180,
      "h": 40
    },
    {
      "id": "door-post-west",
      "x": 186,
      "y": 233,
      "w": 19,
      "h": 67
    },
    {
      "id": "door-post-east",
      "x": 264,
      "y": 233,
      "w": 19,
      "h": 67
    },
    {
      "id": "marble-plinth-left",
      "x": 108,
      "y": 85,
      "w": 32,
      "h": 31
    },
    {
      "id": "reception-counter",
      "x": 310,
      "y": 75,
      "w": 94,
      "h": 35
    },
    {
      "id": "marble-plinth-right",
      "x": 433,
      "y": 123,
      "w": 38,
      "h": 86
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 126,
      "range": 28
    },
    "clue": {
      "x": 130,
      "y": 143,
      "range": 28
    },
    "shelf": {
      "x": 350,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 264,
    "y": 126
  },
  "customers": [
    {
      "x": 151,
      "y": 238
    },
    {
      "x": 180,
      "y": 218
    },
    {
      "x": 311,
      "y": 238
    },
    {
      "x": 342,
      "y": 238
    }
  ]
},"sidevenue:elysee-notaria":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 39,
    "y": 119,
    "w": 402,
    "h": 153
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 239,
    "y": 280,
    "width": 44,
    "range": 29
  },
  "exitApproach": {
    "x": 239,
    "y": 257
  },
  "title": "Estudio de documentos",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 0,
      "y": 33,
      "w": 39,
      "h": 267
    },
    {
      "id": "wall-east",
      "x": 441,
      "y": 33,
      "w": 39,
      "h": 267
    },
    {
      "id": "wall-north",
      "x": 39,
      "y": 0,
      "w": 402,
      "h": 119
    },
    {
      "id": "wall-south-west",
      "x": 39,
      "y": 272,
      "w": 166,
      "h": 28
    },
    {
      "id": "wall-south-east",
      "x": 271,
      "y": 272,
      "w": 170,
      "h": 28
    },
    {
      "id": "door-post-west",
      "x": 205,
      "y": 263,
      "w": 12,
      "h": 37
    },
    {
      "id": "door-post-east",
      "x": 261,
      "y": 263,
      "w": 10,
      "h": 37
    },
    {
      "id": "secretary-desk",
      "x": 55,
      "y": 84,
      "w": 97,
      "h": 66
    },
    {
      "id": "file-archive",
      "x": 111,
      "y": 65,
      "w": 246,
      "h": 54
    },
    {
      "id": "high-file-cabinet",
      "x": 359,
      "y": 60,
      "w": 42,
      "h": 68
    },
    {
      "id": "visitor-table",
      "x": 385,
      "y": 132,
      "w": 54,
      "h": 107
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 138,
      "range": 28
    },
    "clue": {
      "x": 130,
      "y": 174,
      "range": 28
    },
    "shelf": {
      "x": 350,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 264,
    "y": 139
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:policia-copisteria":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 39,
    "y": 113,
    "w": 402,
    "h": 159
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 238,
    "y": 282,
    "width": 49,
    "range": 24
  },
  "exitApproach": {
    "x": 238,
    "y": 266
  },
  "title": "Copistería de expedientes",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 0,
      "y": 33,
      "w": 39,
      "h": 267
    },
    {
      "id": "wall-east",
      "x": 441,
      "y": 33,
      "w": 39,
      "h": 267
    },
    {
      "id": "wall-north",
      "x": 39,
      "y": 0,
      "w": 402,
      "h": 113
    },
    {
      "id": "wall-south-west",
      "x": 39,
      "y": 272,
      "w": 164,
      "h": 28
    },
    {
      "id": "wall-south-east",
      "x": 274,
      "y": 272,
      "w": 167,
      "h": 28
    },
    {
      "id": "door-post-west",
      "x": 203,
      "y": 263,
      "w": 11,
      "h": 37
    },
    {
      "id": "door-post-east",
      "x": 263,
      "y": 263,
      "w": 11,
      "h": 37
    },
    {
      "id": "counter-west-rear",
      "x": 39,
      "y": 81,
      "w": 75,
      "h": 72
    },
    {
      "id": "counter-west-mid",
      "x": 39,
      "y": 153,
      "w": 60,
      "h": 56
    },
    {
      "id": "counter-west-front",
      "x": 39,
      "y": 209,
      "w": 34,
      "h": 62
    },
    {
      "id": "industrial-copier",
      "x": 116,
      "y": 65,
      "w": 57,
      "h": 61
    },
    {
      "id": "paper-cart",
      "x": 174,
      "y": 76,
      "w": 32,
      "h": 46
    },
    {
      "id": "file-cabinets",
      "x": 267,
      "y": 56,
      "w": 115,
      "h": 68
    },
    {
      "id": "rack-east",
      "x": 387,
      "y": 34,
      "w": 54,
      "h": 140
    },
    {
      "id": "shredder",
      "x": 406,
      "y": 148,
      "w": 32,
      "h": 60
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 133,
      "range": 28
    },
    "clue": {
      "x": 130,
      "y": 144,
      "range": 28
    },
    "shelf": {
      "x": 350,
      "y": 147,
      "range": 28
    }
  },
  "clerk": {
    "x": 264,
    "y": 140
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:tuneles-almacen":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 13,
    "y": 106,
    "w": 454,
    "h": 169
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 280,
    "width": 63,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Almacén subterráneo",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 0,
      "y": 55,
      "w": 13,
      "h": 245
    },
    {
      "id": "wall-east",
      "x": 467,
      "y": 55,
      "w": 13,
      "h": 245
    },
    {
      "id": "wall-north",
      "x": 13,
      "y": 0,
      "w": 454,
      "h": 106
    },
    {
      "id": "wall-south-west",
      "x": 13,
      "y": 275,
      "w": 184,
      "h": 25
    },
    {
      "id": "wall-south-east",
      "x": 282,
      "y": 275,
      "w": 185,
      "h": 25
    },
    {
      "id": "door-post-west",
      "x": 197,
      "y": 263,
      "w": 12,
      "h": 37
    },
    {
      "id": "door-post-east",
      "x": 270,
      "y": 263,
      "w": 12,
      "h": 37
    },
    {
      "id": "rack-west",
      "x": 13,
      "y": 47,
      "w": 55,
      "h": 205
    },
    {
      "id": "receiving-table",
      "x": 72,
      "y": 104,
      "w": 93,
      "h": 53
    },
    {
      "id": "filing-lockers",
      "x": 93,
      "y": 59,
      "w": 100,
      "h": 54
    },
    {
      "id": "filing-cabinet-east",
      "x": 313,
      "y": 75,
      "w": 25,
      "h": 43
    },
    {
      "id": "service-desk",
      "x": 331,
      "y": 101,
      "w": 73,
      "h": 35
    },
    {
      "id": "rack-east",
      "x": 420,
      "y": 48,
      "w": 47,
      "h": 209
    },
    {
      "id": "pallet-trolley",
      "x": 332,
      "y": 149,
      "w": 96,
      "h": 72
    }
  ],
  "anchors": {
    "clerk": {
      "x": 245,
      "y": 126,
      "range": 28
    },
    "clue": {
      "x": 130,
      "y": 173,
      "range": 28
    },
    "shelf": {
      "x": 317,
      "y": 145,
      "range": 28
    }
  },
  "clerk": {
    "x": 269,
    "y": 125
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:bastilla-bar":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 13,
    "y": 60,
    "w": 454,
    "h": 215
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 280,
    "width": 68,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Le Verre Fêlé",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 0,
      "y": 49,
      "w": 13,
      "h": 251
    },
    {
      "id": "wall-east",
      "x": 467,
      "y": 49,
      "w": 13,
      "h": 251
    },
    {
      "id": "wall-north",
      "x": 13,
      "y": 0,
      "w": 454,
      "h": 60
    },
    {
      "id": "wall-south-west",
      "x": 13,
      "y": 275,
      "w": 181,
      "h": 25
    },
    {
      "id": "wall-south-east",
      "x": 284,
      "y": 275,
      "w": 183,
      "h": 25
    },
    {
      "id": "door-post-west",
      "x": 194,
      "y": 263,
      "w": 12,
      "h": 37
    },
    {
      "id": "door-post-east",
      "x": 273,
      "y": 263,
      "w": 11,
      "h": 37
    },
    {
      "id": "table-north-west",
      "x": 90,
      "y": 63,
      "w": 69,
      "h": 42
    },
    {
      "id": "table-banquette-north",
      "x": 178,
      "y": 60,
      "w": 130,
      "h": 58
    },
    {
      "id": "table-west-high",
      "x": 45,
      "y": 86,
      "w": 51,
      "h": 50
    },
    {
      "id": "table-west-middle",
      "x": 35,
      "y": 135,
      "w": 58,
      "h": 58
    },
    {
      "id": "table-west-low",
      "x": 27,
      "y": 196,
      "w": 69,
      "h": 73
    },
    {
      "id": "bar-counter-north",
      "x": 348,
      "y": 78,
      "w": 119,
      "h": 83
    },
    {
      "id": "bar-counter-front",
      "x": 369,
      "y": 161,
      "w": 98,
      "h": 62
    },
    {
      "id": "jukebox",
      "x": 371,
      "y": 39,
      "w": 30,
      "h": 39
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 135,
      "range": 28
    },
    "clue": {
      "x": 130,
      "y": 143,
      "range": 28
    },
    "shelf": {
      "x": 334,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 263,
    "y": 134
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:policia-cafeteria":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 41,
    "y": 102,
    "w": 398,
    "h": 170
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 239,
    "y": 277,
    "width": 43,
    "range": 24
  },
  "exitApproach": {
    "x": 239,
    "y": 266
  },
  "title": "Cafetería del turno de noche",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 0,
      "y": 42,
      "w": 41,
      "h": 258
    },
    {
      "id": "wall-east",
      "x": 439,
      "y": 42,
      "w": 41,
      "h": 258
    },
    {
      "id": "wall-north",
      "x": 41,
      "y": 42,
      "w": 398,
      "h": 60
    },
    {
      "id": "wall-south-west",
      "x": 41,
      "y": 272,
      "w": 175,
      "h": 28
    },
    {
      "id": "wall-south-east",
      "x": 262,
      "y": 272,
      "w": 177,
      "h": 28
    },
    {
      "id": "door-post-west",
      "x": 205,
      "y": 266,
      "w": 11,
      "h": 34
    },
    {
      "id": "door-post-east",
      "x": 262,
      "y": 266,
      "w": 11,
      "h": 34
    },
    {
      "id": "metal-table-north",
      "x": 62,
      "y": 110,
      "w": 82,
      "h": 60
    },
    {
      "id": "metal-table-south",
      "x": 62,
      "y": 190,
      "w": 84,
      "h": 59
    },
    {
      "id": "coffee-counter",
      "x": 271,
      "y": 82,
      "w": 130,
      "h": 42
    },
    {
      "id": "cup-cabinet",
      "x": 401,
      "y": 42,
      "w": 38,
      "h": 108
    }
  ],
  "anchors": {
    "clerk": {
      "x": 239,
      "y": 125,
      "range": 28
    },
    "clue": {
      "x": 159,
      "y": 143,
      "range": 28
    },
    "shelf": {
      "x": 350,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 257,
    "y": 137
  },
  "customers": [
    {
      "x": 181,
      "y": 247
    },
    {
      "x": 200,
      "y": 247
    },
    {
      "x": 312,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:saintdenis-reparaciones":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 24,
    "y": 88,
    "w": 432,
    "h": 189
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 238,
    "y": 278,
    "width": 43,
    "range": 24
  },
  "exitApproach": {
    "x": 238,
    "y": 265
  },
  "title": "Taller de reparaciones",
  "obstacles": [
    {
      "id": "wall-west-upper",
      "x": 0,
      "y": 42,
      "w": 39,
      "h": 58
    },
    {
      "id": "wall-west-middle",
      "x": 0,
      "y": 100,
      "w": 28,
      "h": 92
    },
    {
      "id": "wall-west-lower",
      "x": 0,
      "y": 192,
      "w": 22,
      "h": 108
    },
    {
      "id": "wall-east-upper",
      "x": 441,
      "y": 42,
      "w": 39,
      "h": 58
    },
    {
      "id": "wall-east-middle",
      "x": 452,
      "y": 100,
      "w": 28,
      "h": 92
    },
    {
      "id": "wall-east-lower",
      "x": 458,
      "y": 192,
      "w": 22,
      "h": 108
    },
    {
      "id": "wall-north",
      "x": 39,
      "y": 42,
      "w": 402,
      "h": 46
    },
    {
      "id": "wall-south-west",
      "x": 22,
      "y": 276,
      "w": 191,
      "h": 24
    },
    {
      "id": "wall-south-east",
      "x": 263,
      "y": 276,
      "w": 195,
      "h": 24
    },
    {
      "id": "door-post-west",
      "x": 211,
      "y": 273,
      "w": 6,
      "h": 27
    },
    {
      "id": "door-post-east",
      "x": 259,
      "y": 273,
      "w": 6,
      "h": 27
    },
    {
      "id": "workbench",
      "x": 64,
      "y": 88,
      "w": 119,
      "h": 17
    },
    {
      "id": "spares-shelf",
      "x": 298,
      "y": 88,
      "w": 115,
      "h": 13
    },
    {
      "id": "engine-stand",
      "x": 56,
      "y": 146,
      "w": 80,
      "h": 39
    },
    {
      "id": "tool-chest",
      "x": 360,
      "y": 145,
      "w": 71,
      "h": 37
    }
  ],
  "anchors": {
    "clerk": {
      "x": 235,
      "y": 124,
      "range": 28
    },
    "clue": {
      "x": 149,
      "y": 140,
      "range": 28
    },
    "shelf": {
      "x": 346,
      "y": 162,
      "range": 28
    }
  },
  "clerk": {
    "x": 208,
    "y": 132
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:saintdenis-lavanderia":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 24,
    "y": 76,
    "w": 432,
    "h": 204
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 47,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Lavandería Saint-Denis",
  "obstacles": [
    {
      "id": "wall-west-upper",
      "x": 0,
      "y": 42,
      "w": 46,
      "h": 80
    },
    {
      "id": "wall-west-middle",
      "x": 0,
      "y": 122,
      "w": 36,
      "h": 78
    },
    {
      "id": "wall-west-lower",
      "x": 0,
      "y": 200,
      "w": 25,
      "h": 100
    },
    {
      "id": "wall-east-upper",
      "x": 435,
      "y": 42,
      "w": 45,
      "h": 80
    },
    {
      "id": "wall-east-middle",
      "x": 443,
      "y": 122,
      "w": 37,
      "h": 78
    },
    {
      "id": "wall-east-lower",
      "x": 455,
      "y": 200,
      "w": 25,
      "h": 100
    },
    {
      "id": "wall-north",
      "x": 46,
      "y": 42,
      "w": 389,
      "h": 34
    },
    {
      "id": "wall-south-west",
      "x": 25,
      "y": 280,
      "w": 191,
      "h": 20
    },
    {
      "id": "wall-south-east",
      "x": 263,
      "y": 280,
      "w": 192,
      "h": 20
    },
    {
      "id": "door-post-west",
      "x": 208,
      "y": 274,
      "w": 8,
      "h": 26
    },
    {
      "id": "door-post-east",
      "x": 263,
      "y": 274,
      "w": 8,
      "h": 26
    },
    {
      "id": "washer-row",
      "x": 66,
      "y": 76,
      "w": 115,
      "h": 15
    },
    {
      "id": "counter",
      "x": 204,
      "y": 76,
      "w": 89,
      "h": 13
    },
    {
      "id": "sorting-table",
      "x": 61,
      "y": 135,
      "w": 74,
      "h": 48
    },
    {
      "id": "dryer-stack",
      "x": 390,
      "y": 76,
      "w": 35,
      "h": 13
    },
    {
      "id": "linen-shelf",
      "x": 394,
      "y": 115,
      "w": 48,
      "h": 60
    },
    {
      "id": "laundry-basket",
      "x": 44,
      "y": 178,
      "w": 32,
      "h": 35
    }
  ],
  "anchors": {
    "clerk": {
      "x": 237,
      "y": 116,
      "range": 28
    },
    "clue": {
      "x": 148,
      "y": 145,
      "range": 28
    },
    "shelf": {
      "x": 377,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 210,
    "y": 116
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:stjuly-floristeria":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 16,
    "y": 112,
    "w": 448,
    "h": 162
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 53,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Floristería de madrugada",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 0,
      "y": 42,
      "w": 16,
      "h": 258
    },
    {
      "id": "wall-east",
      "x": 464,
      "y": 42,
      "w": 16,
      "h": 258
    },
    {
      "id": "wall-north",
      "x": 16,
      "y": 42,
      "w": 448,
      "h": 70
    },
    {
      "id": "wall-south-west",
      "x": 16,
      "y": 274,
      "w": 197,
      "h": 26
    },
    {
      "id": "wall-south-east",
      "x": 266,
      "y": 274,
      "w": 198,
      "h": 26
    },
    {
      "id": "door-post-west",
      "x": 205,
      "y": 266,
      "w": 8,
      "h": 34
    },
    {
      "id": "door-post-east",
      "x": 266,
      "y": 266,
      "w": 9,
      "h": 34
    },
    {
      "id": "display-cabinet-left",
      "x": 20,
      "y": 95,
      "w": 64,
      "h": 70
    },
    {
      "id": "wrapping-table",
      "x": 72,
      "y": 150,
      "w": 72,
      "h": 37
    },
    {
      "id": "flower-buckets-left",
      "x": 18,
      "y": 180,
      "w": 94,
      "h": 39
    },
    {
      "id": "main-counter",
      "x": 174,
      "y": 94,
      "w": 120,
      "h": 33
    },
    {
      "id": "vase-rack-right",
      "x": 370,
      "y": 110,
      "w": 85,
      "h": 97
    }
  ],
  "anchors": {
    "clerk": {
      "x": 245,
      "y": 140,
      "range": 28
    },
    "clue": {
      "x": 154,
      "y": 142,
      "range": 28
    },
    "shelf": {
      "x": 352,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 218,
    "y": 140
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"sidevenue:stjuly-cafe":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 43,
    "y": 94,
    "w": 392,
    "h": 178
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 238,
    "y": 277,
    "width": 44,
    "range": 24
  },
  "exitApproach": {
    "x": 238,
    "y": 267
  },
  "title": "Café des Lanternes",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 26,
      "h": 258
    },
    {
      "id": "wall-east",
      "x": 435,
      "y": 42,
      "w": 28,
      "h": 258
    },
    {
      "id": "wall-north",
      "x": 43,
      "y": 42,
      "w": 392,
      "h": 52
    },
    {
      "id": "wall-south-west",
      "x": 43,
      "y": 272,
      "w": 173,
      "h": 28
    },
    {
      "id": "wall-south-east",
      "x": 260,
      "y": 272,
      "w": 175,
      "h": 28
    },
    {
      "id": "door-post-west",
      "x": 204,
      "y": 267,
      "w": 12,
      "h": 33
    },
    {
      "id": "door-post-east",
      "x": 260,
      "y": 267,
      "w": 12,
      "h": 33
    },
    {
      "id": "service-counter",
      "x": 44,
      "y": 106,
      "w": 131,
      "h": 38
    },
    {
      "id": "service-counter-return",
      "x": 167,
      "y": 84,
      "w": 8,
      "h": 22
    },
    {
      "id": "banquette",
      "x": 245,
      "y": 94,
      "w": 128,
      "h": 35
    },
    {
      "id": "cup-cabinet",
      "x": 394,
      "y": 94,
      "w": 36,
      "h": 46
    },
    {
      "id": "left-table-north",
      "x": 67,
      "y": 151,
      "w": 68,
      "h": 49
    },
    {
      "id": "left-table-south",
      "x": 63,
      "y": 201,
      "w": 67,
      "h": 53
    },
    {
      "id": "right-table-south",
      "x": 327,
      "y": 202,
      "w": 70,
      "h": 54
    }
  ],
  "anchors": {
    "clerk": {
      "x": 221,
      "y": 107,
      "range": 28
    },
    "clue": {
      "x": 150,
      "y": 157,
      "range": 28
    },
    "shelf": {
      "x": 373,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 195,
    "y": 108
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 279,
      "y": 247
    },
    {
      "x": 306,
      "y": 247
    }
  ]
},"sidevenue:hemeroteca-encuadernacion":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 121,
    "y": 49,
    "w": 238,
    "h": 235
  },
  "spawn": {
    "x": 240,
    "y": 246
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 29,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Taller de encuadernación",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 104,
      "h": 258
    },
    {
      "id": "wall-east",
      "x": 359,
      "y": 42,
      "w": 104,
      "h": 258
    },
    {
      "id": "wall-north",
      "x": 121,
      "y": 42,
      "w": 238,
      "h": 7
    },
    {
      "id": "wall-south-west",
      "x": 121,
      "y": 284,
      "w": 104,
      "h": 16
    },
    {
      "id": "wall-south-east",
      "x": 254,
      "y": 284,
      "w": 105,
      "h": 16
    },
    {
      "id": "door-post-west",
      "x": 215,
      "y": 274,
      "w": 10,
      "h": 26
    },
    {
      "id": "door-post-east",
      "x": 254,
      "y": 274,
      "w": 10,
      "h": 26
    },
    {
      "id": "press-bench",
      "x": 125,
      "y": 73,
      "w": 32,
      "h": 91
    },
    {
      "id": "binding-worktable",
      "x": 136,
      "y": 134,
      "w": 66,
      "h": 39
    },
    {
      "id": "counter",
      "x": 203,
      "y": 86,
      "w": 76,
      "h": 40
    },
    {
      "id": "archive-shelf",
      "x": 323,
      "y": 83,
      "w": 25,
      "h": 112
    },
    {
      "id": "paper-rack",
      "x": 128,
      "y": 187,
      "w": 29,
      "h": 28
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 138,
      "range": 28
    },
    "clue": {
      "x": 176,
      "y": 185,
      "range": 28
    },
    "shelf": {
      "x": 309,
      "y": 146,
      "range": 28
    }
  },
  "clerk": {
    "x": 240,
    "y": 70
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 306,
      "y": 247
    },
    {
      "x": 334,
      "y": 247
    }
  ]
},"Brujah:study":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Despacho clandestino",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 24,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 439,
      "y": 42,
      "w": 24,
      "h": 243
    },
    {
      "id": "wall-inset-west",
      "x": 41,
      "y": 214,
      "w": 105,
      "h": 71
    },
    {
      "id": "wall-inset-east",
      "x": 334,
      "y": 214,
      "w": 105,
      "h": 71
    },
    {
      "id": "dossier-desk",
      "x": 78,
      "y": 85,
      "w": 86,
      "h": 36
    },
    {
      "id": "dossier-chair",
      "x": 109,
      "y": 61,
      "w": 23,
      "h": 24
    },
    {
      "id": "metal-cabinet",
      "x": 350,
      "y": 70,
      "w": 57,
      "h": 34
    },
    {
      "id": "map-desk",
      "x": 206,
      "y": 144,
      "w": 78,
      "h": 35
    },
    {
      "id": "map-chair",
      "x": 233,
      "y": 120,
      "w": 23,
      "h": 24
    },
    {
      "id": "archive-shelf",
      "x": 49,
      "y": 154,
      "w": 30,
      "h": 39
    }
  ],
  "anchors": {
    "dossier": {
      "x": 121,
      "y": 134
    },
    "cabinet": {
      "x": 336,
      "y": 111
    },
    "map": {
      "x": 245,
      "y": 192
    }
  }
},"Brujah:quarters":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Habitación improvisada",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 61,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 402,
      "y": 42,
      "w": 61,
      "h": 243
    },
    {
      "id": "wall-inset",
      "x": 350,
      "y": 42,
      "w": 52,
      "h": 90
    },
    {
      "id": "bed",
      "x": 104,
      "y": 62,
      "w": 72,
      "h": 42
    },
    {
      "id": "trunk",
      "x": 184,
      "y": 132,
      "w": 48,
      "h": 22
    },
    {
      "id": "journal-desk",
      "x": 284,
      "y": 159,
      "w": 68,
      "h": 32
    },
    {
      "id": "journal-chair",
      "x": 305,
      "y": 135,
      "w": 24,
      "h": 24
    },
    {
      "id": "locker",
      "x": 100,
      "y": 211,
      "w": 29,
      "h": 42
    }
  ],
  "anchors": {
    "trunk": {
      "x": 171,
      "y": 161
    },
    "journal": {
      "x": 318,
      "y": 204
    },
    "window": {
      "x": 256,
      "y": 75
    }
  }
},"Gangrel:study":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Sala de rastreo",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 24,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 439,
      "y": 42,
      "w": 24,
      "h": 243
    },
    {
      "id": "wall-inset",
      "x": 41,
      "y": 185,
      "w": 94,
      "h": 100
    },
    {
      "id": "dossier-desk",
      "x": 75,
      "y": 74,
      "w": 88,
      "h": 34
    },
    {
      "id": "dossier-chair",
      "x": 110,
      "y": 50,
      "w": 24,
      "h": 24
    },
    {
      "id": "equipment-cabinet",
      "x": 357,
      "y": 64,
      "w": 57,
      "h": 40
    },
    {
      "id": "map-desk",
      "x": 245,
      "y": 145,
      "w": 86,
      "h": 36
    },
    {
      "id": "map-chair",
      "x": 277,
      "y": 121,
      "w": 23,
      "h": 24
    },
    {
      "id": "storage",
      "x": 55,
      "y": 139,
      "w": 28,
      "h": 32
    },
    {
      "id": "bench",
      "x": 350,
      "y": 236,
      "w": 68,
      "h": 22
    }
  ],
  "anchors": {
    "dossier": {
      "x": 119,
      "y": 121
    },
    "cabinet": {
      "x": 344,
      "y": 111
    },
    "map": {
      "x": 288,
      "y": 194
    }
  }
},"Gangrel:quarters":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Cuarto del caminante",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 93,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 370,
      "y": 42,
      "w": 93,
      "h": 243
    },
    {
      "id": "wall-inset",
      "x": 110,
      "y": 42,
      "w": 50,
      "h": 80
    },
    {
      "id": "bed",
      "x": 181,
      "y": 57,
      "w": 72,
      "h": 42
    },
    {
      "id": "trunk",
      "x": 282,
      "y": 132,
      "w": 46,
      "h": 24
    },
    {
      "id": "journal-desk",
      "x": 121,
      "y": 160,
      "w": 68,
      "h": 32
    },
    {
      "id": "journal-chair",
      "x": 144,
      "y": 137,
      "w": 23,
      "h": 23
    },
    {
      "id": "locker",
      "x": 327,
      "y": 218,
      "w": 29,
      "h": 41
    }
  ],
  "anchors": {
    "trunk": {
      "x": 269,
      "y": 163
    },
    "journal": {
      "x": 155,
      "y": 205
    },
    "window": {
      "x": 320,
      "y": 75
    }
  }
},"Malkavian:study":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Gabinete de ecos",
  "obstacles": [
    {
      "id": "bookshelf-west",
      "x": 34,
      "y": 48,
      "w": 28,
      "h": 100
    },
    {
      "id": "map-stand",
      "x": 203,
      "y": 52,
      "w": 74,
      "h": 32
    },
    {
      "id": "mirror-wardrobe",
      "x": 400,
      "y": 52,
      "w": 35,
      "h": 70
    },
    {
      "id": "press-desk",
      "x": 285,
      "y": 131,
      "w": 85,
      "h": 35
    },
    {
      "id": "press-chair",
      "x": 324,
      "y": 107,
      "w": 23,
      "h": 24
    },
    {
      "id": "music-cabinet",
      "x": 79,
      "y": 176,
      "w": 80,
      "h": 35
    },
    {
      "id": "settee",
      "x": 395,
      "y": 200,
      "w": 42,
      "h": 47
    }
  ],
  "anchors": {
    "dossier": {
      "x": 327,
      "y": 180
    },
    "cabinet": {
      "x": 119,
      "y": 225
    },
    "map": {
      "x": 240,
      "y": 99
    }
  }
},"Malkavian:quarters":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Dormitorio de espejos",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 66,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 397,
      "y": 42,
      "w": 66,
      "h": 243
    },
    {
      "id": "bed",
      "x": 211,
      "y": 58,
      "w": 58,
      "h": 72
    },
    {
      "id": "trunk",
      "x": 290,
      "y": 143,
      "w": 48,
      "h": 21
    },
    {
      "id": "journal-desk",
      "x": 116,
      "y": 119,
      "w": 68,
      "h": 34
    },
    {
      "id": "journal-chair",
      "x": 137,
      "y": 94,
      "w": 23,
      "h": 25
    },
    {
      "id": "mirror-vanity",
      "x": 342,
      "y": 211,
      "w": 32,
      "h": 48
    }
  ],
  "anchors": {
    "trunk": {
      "x": 278,
      "y": 170
    },
    "journal": {
      "x": 150,
      "y": 166
    },
    "window": {
      "x": 350,
      "y": 75
    }
  }
},"Nosferatu:study":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Archivo subterráneo",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 50,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 413,
      "y": 42,
      "w": 50,
      "h": 243
    },
    {
      "id": "terminal-desk",
      "x": 94,
      "y": 72,
      "w": 88,
      "h": 34
    },
    {
      "id": "terminal-chair",
      "x": 126,
      "y": 48,
      "w": 23,
      "h": 24
    },
    {
      "id": "dossier-cabinets",
      "x": 302,
      "y": 61,
      "w": 80,
      "h": 33
    },
    {
      "id": "map-desk",
      "x": 291,
      "y": 168,
      "w": 88,
      "h": 36
    },
    {
      "id": "map-stool",
      "x": 327,
      "y": 145,
      "w": 22,
      "h": 23
    },
    {
      "id": "utility-shelf",
      "x": 82,
      "y": 190,
      "w": 29,
      "h": 51
    }
  ],
  "anchors": {
    "dossier": {
      "x": 342,
      "y": 107
    },
    "cabinet": {
      "x": 138,
      "y": 119
    },
    "map": {
      "x": 335,
      "y": 217
    }
  }
},"Nosferatu:quarters":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Cuarto de guardia",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 84,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 379,
      "y": 42,
      "w": 84,
      "h": 243
    },
    {
      "id": "cot",
      "x": 294,
      "y": 61,
      "w": 72,
      "h": 42
    },
    {
      "id": "journal-desk",
      "x": 118,
      "y": 116,
      "w": 66,
      "h": 34
    },
    {
      "id": "journal-stool",
      "x": 140,
      "y": 93,
      "w": 23,
      "h": 23
    },
    {
      "id": "gear-trunk",
      "x": 315,
      "y": 170,
      "w": 44,
      "h": 23
    },
    {
      "id": "locker",
      "x": 118,
      "y": 197,
      "w": 28,
      "h": 51
    }
  ],
  "anchors": {
    "trunk": {
      "x": 302,
      "y": 199
    },
    "journal": {
      "x": 151,
      "y": 163
    },
    "window": {
      "x": 240,
      "y": 75
    }
  }
},"Tremere:study":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Biblioteca ritual",
  "obstacles": [
    {
      "id": "biblioteca-west",
      "x": 34,
      "y": 43,
      "w": 30,
      "h": 104
    },
    {
      "id": "lectura-mesa",
      "x": 94,
      "y": 107,
      "w": 86,
      "h": 35
    },
    {
      "id": "lectura-silla",
      "x": 126,
      "y": 83,
      "w": 24,
      "h": 24
    },
    {
      "id": "plano-atril",
      "x": 213,
      "y": 49,
      "w": 62,
      "h": 33
    },
    {
      "id": "armario-sellado",
      "x": 348,
      "y": 83,
      "w": 83,
      "h": 38
    },
    {
      "id": "biblioteca-east",
      "x": 412,
      "y": 141,
      "w": 29,
      "h": 88
    },
    {
      "id": "banco",
      "x": 41,
      "y": 212,
      "w": 72,
      "h": 22
    }
  ],
  "anchors": {
    "dossier": {
      "x": 137,
      "y": 155
    },
    "cabinet": {
      "x": 390,
      "y": 135
    },
    "map": {
      "x": 244,
      "y": 95
    }
  }
},"Tremere:quarters":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 36
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Celda del aprendiz",
  "obstacles": [
    {
      "id": "wall-west",
      "x": 17,
      "y": 42,
      "w": 84,
      "h": 243
    },
    {
      "id": "wall-east",
      "x": 379,
      "y": 42,
      "w": 84,
      "h": 243
    },
    {
      "id": "cama",
      "x": 121,
      "y": 58,
      "w": 48,
      "h": 72
    },
    {
      "id": "baul",
      "x": 118,
      "y": 151,
      "w": 48,
      "h": 20
    },
    {
      "id": "journal-desk",
      "x": 298,
      "y": 101,
      "w": 66,
      "h": 34
    },
    {
      "id": "journal-chair",
      "x": 319,
      "y": 78,
      "w": 22,
      "h": 23
    },
    {
      "id": "armoire",
      "x": 334,
      "y": 198,
      "w": 30,
      "h": 51
    }
  ],
  "anchors": {
    "trunk": {
      "x": 142,
      "y": 184
    },
    "journal": {
      "x": 331,
      "y": 148
    },
    "window": {
      "x": 240,
      "y": 75
    }
  }
},"venue:saintdenis":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 44,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Depósito de Saint-Denis",
  "palette": [
    "#303d46",
    "#77776e",
    "#a28161",
    "#626d70",
    "#34454b"
  ],
  "obstacles": [
    {
      "id": "racks-west",
      "x": 34,
      "y": 43,
      "w": 27,
      "h": 100
    },
    {
      "id": "ledger-table",
      "x": 91,
      "y": 103,
      "w": 96,
      "h": 40
    },
    {
      "id": "ledger-chair",
      "x": 122,
      "y": 79,
      "w": 23,
      "h": 24
    },
    {
      "id": "stack-crates-north",
      "x": 192,
      "y": 43,
      "w": 66,
      "h": 34
    },
    {
      "id": "racks-east",
      "x": 400,
      "y": 43,
      "w": 41,
      "h": 99
    },
    {
      "id": "display-bench",
      "x": 328,
      "y": 159,
      "w": 105,
      "h": 36
    },
    {
      "id": "bench-stool",
      "x": 369,
      "y": 135,
      "w": 23,
      "h": 24
    },
    {
      "id": "cargo-low",
      "x": 35,
      "y": 201,
      "w": 70,
      "h": 38
    },
    {
      "id": "cargo-east",
      "x": 404,
      "y": 229,
      "w": 35,
      "h": 27
    }
  ],
  "anchors": {
    "workfield": {
      "x": 139,
      "y": 157,
      "range": 30,
      "marker": {
        "x": 155,
        "y": 123
      }
    },
    "display": {
      "x": 380,
      "y": 208,
      "range": 30,
      "marker": {
        "x": 401,
        "y": 179
      }
    },
    "npc": {
      "x": 300,
      "y": 102,
      "range": 32
    }
  },
  "npc": {
    "x": 300,
    "y": 102
  }
},"venue:tuneles":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 126,
    "y": 247
  },
  "door": {
    "x": 126,
    "y": 278,
    "width": 40,
    "range": 24
  },
  "exitApproach": {
    "x": 126,
    "y": 267
  },
  "title": "Túneles Nosferatu",
  "palette": [
    "#263c40",
    "#5f726d",
    "#877f69",
    "#9c855f",
    "#3b484f"
  ],
  "obstacles": [
    {
      "id": "pipes-west",
      "x": 34,
      "y": 42,
      "w": 100,
      "h": 35
    },
    {
      "id": "archive-shelf",
      "x": 34,
      "y": 96,
      "w": 29,
      "h": 65
    },
    {
      "id": "workfield",
      "x": 92,
      "y": 126,
      "w": 92,
      "h": 38
    },
    {
      "id": "work-chair",
      "x": 119,
      "y": 102,
      "w": 22,
      "h": 24
    },
    {
      "id": "utility-cabinet",
      "x": 218,
      "y": 48,
      "w": 45,
      "h": 27
    },
    {
      "id": "pipes-east",
      "x": 338,
      "y": 58,
      "w": 103,
      "h": 29
    },
    {
      "id": "terminal",
      "x": 328,
      "y": 170,
      "w": 105,
      "h": 35
    },
    {
      "id": "terminal-stool",
      "x": 343,
      "y": 146,
      "w": 22,
      "h": 24
    },
    {
      "id": "tool-crates",
      "x": 408,
      "y": 227,
      "w": 30,
      "h": 33
    },
    {
      "id": "bench",
      "x": 35,
      "y": 214,
      "w": 70,
      "h": 21
    }
  ],
  "anchors": {
    "workfield": {
      "x": 138,
      "y": 177,
      "range": 30,
      "marker": {
        "x": 168,
        "y": 145
      }
    },
    "display": {
      "x": 380,
      "y": 217,
      "range": 30,
      "marker": {
        "x": 400,
        "y": 184
      }
    },
    "npc": {
      "x": 300,
      "y": 100,
      "range": 32
    }
  },
  "npc": {
    "x": 300,
    "y": 100
  }
},"venue:stjuly":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 44,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Club St. July",
  "palette": [
    "#4e393f",
    "#9c637d",
    "#b89b69",
    "#564045",
    "#d4b3a5"
  ],
  "obstacles": [
    {
      "id": "banquette",
      "x": 38,
      "y": 54,
      "w": 104,
      "h": 28
    },
    {
      "id": "salon-table",
      "x": 68,
      "y": 104,
      "w": 44,
      "h": 30
    },
    {
      "id": "salon-chair",
      "x": 38,
      "y": 108,
      "w": 20,
      "h": 22
    },
    {
      "id": "ledger-counter",
      "x": 37,
      "y": 175,
      "w": 80,
      "h": 34
    },
    {
      "id": "ledger-chair",
      "x": 57,
      "y": 151,
      "w": 22,
      "h": 24
    },
    {
      "id": "backbar",
      "x": 312,
      "y": 42,
      "w": 128,
      "h": 16
    },
    {
      "id": "bar-counter",
      "x": 312,
      "y": 84,
      "w": 128,
      "h": 30
    },
    {
      "id": "stool1",
      "x": 327,
      "y": 132,
      "w": 18,
      "h": 18
    },
    {
      "id": "stool2",
      "x": 390,
      "y": 132,
      "w": 18,
      "h": 18
    },
    {
      "id": "sofa-east",
      "x": 424,
      "y": 190,
      "w": 26,
      "h": 66
    },
    {
      "id": "club-table",
      "x": 374,
      "y": 209,
      "w": 34,
      "h": 34
    },
    {
      "id": "chair-east",
      "x": 345,
      "y": 215,
      "w": 21,
      "h": 22
    }
  ],
  "anchors": {
    "workfield": {
      "x": 128,
      "y": 220,
      "range": 30,
      "marker": {
        "x": 98,
        "y": 188
      }
    },
    "display": {
      "x": 376,
      "y": 126,
      "range": 30,
      "marker": {
        "x": 376,
        "y": 95
      }
    },
    "npc": {
      "x": 154,
      "y": 105,
      "range": 32
    }
  },
  "npc": {
    "x": 154,
    "y": 105
  }
},"venue:bastilla":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "obstacles": [
    {
      "x": 38,
      "y": 50,
      "w": 31,
      "h": 65,
      "id": "locker-west"
    },
    {
      "x": 88,
      "y": 100,
      "w": 100,
      "h": 38,
      "id": "workfield"
    },
    {
      "x": 95,
      "y": 145,
      "w": 22,
      "h": 22,
      "id": "reading-chair"
    },
    {
      "x": 340,
      "y": 50,
      "w": 96,
      "h": 18,
      "id": "display"
    },
    {
      "x": 221,
      "y": 134,
      "w": 22,
      "h": 22,
      "id": "meeting-chair-west"
    },
    {
      "x": 281,
      "y": 134,
      "w": 22,
      "h": 22,
      "id": "meeting-chair-east"
    },
    {
      "x": 208,
      "y": 159,
      "w": 110,
      "h": 42,
      "id": "meeting-table"
    },
    {
      "x": 409,
      "y": 136,
      "w": 27,
      "h": 81,
      "id": "bench-east"
    },
    {
      "x": 40,
      "y": 222,
      "w": 104,
      "h": 33,
      "id": "settee-west"
    }
  ],
  "anchors": {
    "workfield": {
      "x": 138,
      "y": 151,
      "range": 29,
      "marker": {
        "x": 175,
        "y": 108
      }
    },
    "display": {
      "x": 388,
      "y": 82,
      "range": 27,
      "marker": {
        "x": 420,
        "y": 49
      }
    },
    "npc": {
      "x": 252,
      "y": 98,
      "range": 32
    },
    "exit": {
      "x": 344,
      "y": 267,
      "range": 24
    }
  },
  "npc": {
    "x": 252,
    "y": 98
  },
  "spawn": {
    "x": 344,
    "y": 240
  },
  "door": {
    "x": 344,
    "y": 278,
    "width": 42,
    "range": 24
  }
},"venue:policia":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "obstacles": [
    {
      "x": 38,
      "y": 49,
      "w": 108,
      "h": 24,
      "id": "archive-rear-west"
    },
    {
      "x": 166,
      "y": 49,
      "w": 148,
      "h": 24,
      "id": "archive-rear-center"
    },
    {
      "x": 334,
      "y": 49,
      "w": 108,
      "h": 24,
      "id": "archive-rear-east"
    },
    {
      "x": 38,
      "y": 105,
      "w": 30,
      "h": 86,
      "id": "filing-west"
    },
    {
      "x": 410,
      "y": 102,
      "w": 32,
      "h": 60,
      "id": "filing-east"
    },
    {
      "x": 183,
      "y": 97,
      "w": 96,
      "h": 34,
      "id": "service-counter"
    },
    {
      "x": 94,
      "y": 158,
      "w": 92,
      "h": 34,
      "id": "workfield"
    },
    {
      "x": 98,
      "y": 202,
      "w": 23,
      "h": 22,
      "id": "reading-chair"
    },
    {
      "x": 363,
      "y": 176,
      "w": 79,
      "h": 27,
      "id": "display"
    },
    {
      "x": 53,
      "y": 237,
      "w": 84,
      "h": 25,
      "id": "waiting-bench"
    }
  ],
  "anchors": {
    "workfield": {
      "x": 142,
      "y": 204,
      "range": 29,
      "marker": {
        "x": 166,
        "y": 164
      }
    },
    "display": {
      "x": 397,
      "y": 215,
      "range": 29,
      "marker": {
        "x": 432,
        "y": 178
      }
    },
    "npc": {
      "x": 302,
      "y": 137,
      "range": 31
    }
  },
  "npc": {
    "x": 302,
    "y": 137
  },
  "spawn": {
    "x": 240,
    "y": 242
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 40,
    "range": 24
  }
},"Ventrue:study":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "actorScale": 0.83,
  "obstacles": [
    {
      "x": 38,
      "y": 50,
      "w": 108,
      "h": 22,
      "id": "biblioteca"
    },
    {
      "x": 334,
      "y": 50,
      "w": 108,
      "h": 22,
      "id": "archivo"
    },
    {
      "x": 203,
      "y": 175,
      "w": 74,
      "h": 36,
      "id": "escritorio"
    },
    {
      "x": 227,
      "y": 150,
      "w": 26,
      "h": 25,
      "id": "silla"
    }
  ],
  "anchors": {
    "dossier": {
      "x": 110,
      "y": 85
    },
    "cabinet": {
      "x": 378,
      "y": 85
    },
    "map": {
      "x": 240,
      "y": 221
    }
  },
  "spawn": {
    "x": 240,
    "y": 260
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 34
  },
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  }
},"venue:hemeroteca":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "obstacles": [
    {
      "x": 38,
      "y": 50,
      "w": 108,
      "h": 22,
      "id": "shelf-left"
    },
    {
      "x": 334,
      "y": 50,
      "w": 108,
      "h": 22,
      "id": "shelf-right"
    },
    {
      "x": 54,
      "y": 116,
      "w": 96,
      "h": 34,
      "id": "workfield"
    },
    {
      "x": 330,
      "y": 116,
      "w": 96,
      "h": 34,
      "id": "display"
    },
    {
      "x": 196,
      "y": 128,
      "w": 88,
      "h": 34,
      "id": "table"
    },
    {
      "x": 209,
      "y": 106,
      "w": 23,
      "h": 22,
      "id": "chair-left"
    },
    {
      "x": 248,
      "y": 106,
      "w": 23,
      "h": 22,
      "id": "chair-right"
    }
  ],
  "anchors": {
    "workfield": {
      "x": 102,
      "y": 162,
      "range": 30
    },
    "display": {
      "x": 378,
      "y": 162,
      "range": 30
    },
    "npc": {
      "x": 240,
      "y": 92,
      "range": 32
    }
  },
  "npc": {
    "x": 240,
    "y": 92
  },
  "spawn": {
    "x": 240,
    "y": 237
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 34,
    "range": 24
  },
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  }
},"sidevenue:hemeroteca-libreria":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "obstacles": [
    {
      "x": 17,
      "y": 42,
      "w": 53,
      "h": 243,
      "id": "wall-west"
    },
    {
      "x": 410,
      "y": 42,
      "w": 53,
      "h": 243,
      "id": "wall-east"
    },
    {
      "x": 78,
      "y": 60,
      "w": 22,
      "h": 146,
      "id": "shelf-west"
    },
    {
      "x": 380,
      "y": 60,
      "w": 22,
      "h": 146,
      "id": "shelf-east"
    },
    {
      "x": 198,
      "y": 76,
      "w": 84,
      "h": 28,
      "id": "counter"
    },
    {
      "x": 117,
      "y": 144,
      "w": 76,
      "h": 32,
      "id": "clue"
    },
    {
      "x": 287,
      "y": 144,
      "w": 76,
      "h": 32,
      "id": "display"
    }
  ],
  "anchors": {
    "clerk": {
      "x": 240,
      "y": 116,
      "range": 28
    },
    "clue": {
      "x": 155,
      "y": 188,
      "range": 28
    },
    "shelf": {
      "x": 325,
      "y": 188,
      "range": 28
    }
  },
  "clerk": {
    "x": 240,
    "y": 60
  },
  "spawn": {
    "x": 240,
    "y": 250
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 34,
    "range": 24
  },
  "bounds": {
    "x": 70,
    "y": 42,
    "w": 340,
    "h": 243
  },
  "customers": [
    {
      "x": 151,
      "y": 247
    },
    {
      "x": 180,
      "y": 247
    },
    {
      "x": 311,
      "y": 247
    },
    {
      "x": 342,
      "y": 247
    }
  ]
},"venue:passy":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "actorScale": 0.83,
  "obstacles": [
    {
      "x": 40,
      "y": 50,
      "w": 108,
      "h": 22,
      "id": "shelf-west"
    },
    {
      "x": 332,
      "y": 50,
      "w": 108,
      "h": 22,
      "id": "shelf-east"
    },
    {
      "x": 198,
      "y": 98,
      "w": 84,
      "h": 34,
      "id": "regent-desk"
    },
    {
      "x": 226,
      "y": 74,
      "w": 28,
      "h": 24,
      "id": "regent-chair"
    },
    {
      "x": 52,
      "y": 142,
      "w": 92,
      "h": 36,
      "id": "workfield"
    },
    {
      "x": 82,
      "y": 118,
      "w": 24,
      "h": 24,
      "id": "reading-chair"
    },
    {
      "x": 344,
      "y": 140,
      "w": 80,
      "h": 30,
      "id": "display"
    },
    {
      "x": 316,
      "y": 210,
      "w": 98,
      "h": 32,
      "id": "settee"
    },
    {
      "x": 54,
      "y": 225,
      "w": 32,
      "h": 32,
      "id": "armchair"
    },
    {
      "x": 96,
      "y": 230,
      "w": 28,
      "h": 26,
      "id": "side-table"
    }
  ],
  "anchors": {
    "workfield": {
      "x": 98,
      "y": 190,
      "range": 30,
      "marker": {
        "x": 136,
        "y": 154
      }
    },
    "display": {
      "x": 384,
      "y": 182,
      "range": 30,
      "marker": {
        "x": 409,
        "y": 151
      }
    },
    "npc": {
      "x": 240,
      "y": 144,
      "range": 32
    }
  },
  "npc": {
    "x": 240,
    "y": 144
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 34,
    "range": 24
  }
}, "venue:elysee":{
  "unitScale": 36,
  "radius": 8,
  "clearance": 11,
  "bounds": {
    "x": 17,
    "y": 42,
    "w": 446,
    "h": 243
  },
  "spawn": {
    "x": 240,
    "y": 247
  },
  "door": {
    "x": 240,
    "y": 278,
    "width": 54,
    "range": 24
  },
  "exitApproach": {
    "x": 240,
    "y": 267
  },
  "title": "Elíseo",
  "palette": [
    "#454b55",
    "#c0b89e",
    "#d2c3a4",
    "#8f7376",
    "#9d855d"
  ],
  "obstacles": [
    {
      "id": "statue-plinth",
      "x": 218,
      "y": 52,
      "w": 44,
      "h": 36
    },
    {
      "id": "column-NW",
      "x": 67,
      "y": 64,
      "w": 20,
      "h": 20
    },
    {
      "id": "column-NE",
      "x": 393,
      "y": 64,
      "w": 20,
      "h": 20
    },
    {
      "id": "bench-W",
      "x": 30,
      "y": 94,
      "w": 26,
      "h": 72
    },
    {
      "id": "bench-E",
      "x": 424,
      "y": 94,
      "w": 26,
      "h": 72
    },
    {
      "id": "column-W",
      "x": 67,
      "y": 137,
      "w": 20,
      "h": 20
    },
    {
      "id": "column-E",
      "x": 393,
      "y": 137,
      "w": 20,
      "h": 20
    },
    {
      "id": "protocol-desk",
      "x": 110,
      "y": 170,
      "w": 85,
      "h": 34
    },
    {
      "id": "protocol-chair",
      "x": 138,
      "y": 146,
      "w": 24,
      "h": 24
    },
    {
      "id": "console-E",
      "x": 384,
      "y": 211,
      "w": 57,
      "h": 24
    }
  ],
  "anchors": {
    "workfield": {
      "x": 152,
      "y": 216,
      "range": 30,
      "marker": {
        "x": 184,
        "y": 183
      }
    },
    "display": {
      "x": 240,
      "y": 100,
      "range": 30,
      "marker": {
        "x": 264,
        "y": 82
      }
    },
    "npc": {
      "x": 315,
      "y": 107,
      "range": 32
    }
  },
  "npc": {
    "x": 315,
    "y": 107
  },
  "purpose": "Ceremonial axial hall segmented by physical marble columns, inward side waiting benches, statue, protocol desk, Guardiana independent. No raised dais or invented throne."
}
});
 function roomObjects(room,clan,objects=[]){const l=rooms[clan+":"+room];return l?objects.map(o=>l.anchors[o.id]?{...o,...l.anchors[o.id]}:o):objects;}
 function pathPosition(points,progress,turn=32){
  // Quadratic fillets are sampled into short segments; no instantaneous 90-degree turn.
  let path=[points[0]];for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],d=points[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(d[0]-b[0],d[1]-b[1]),r=Math.min(turn,l1*.4,l2*.4),s=[b[0]+(a[0]-b[0])*r/l1,b[1]+(a[1]-b[1])*r/l1],e=[b[0]+(d[0]-b[0])*r/l2,b[1]+(d[1]-b[1])*r/l2];path.push(s);for(let j=1;j<=8;j++){const t=j/8,u=1-t;path.push([u*u*s[0]+2*u*t*b[0]+t*t*e[0],u*u*s[1]+2*u*t*b[1]+t*t*e[1]]);}}path.push(points.at(-1));
  const len=[];let total=0;for(let i=0;i<path.length-1;i++){const n=Math.hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);len.push(n);total+=n;}
  let p=((progress%total)+total)%total;for(let i=0;i<len.length;i++){if(p<=len[i]||i===len.length-1){const t=Math.max(0,Math.min(1,p/(len[i]||1))),a=path[i],b=path[i+1];return {x:a[0]+t*(b[0]-a[0]),y:a[1]+t*(b[1]-a[1]),angle:Math.atan2(b[1]-a[1],b[0]-a[0]),total};}p-=len[i];}return null;
 }
 function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
 function drawFallback(c,id){
  const l=byId[id];if(!l)return false;
  if(id==="stjuly"){rect(c,0,0,480,300,"#4f4852");for(const r of l.roads)rect(c,r.x,r.y,r.w,r.h,"#2e3039");rect(c,l.plaza.x,l.plaza.y,l.plaza.w,l.plaza.h,"#796859");rect(c,164,228,32,72,"#8c8175");for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id==="planter"?"#4e6550":"#3f3542");c.strokeStyle="#b0a18b";c.lineWidth=.7;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);}for(const [x,y,X,Y]of [[0,136,480,136],[0,204,326,204],[402,204,480,204],[326,204,326,300],[402,204,402,300]]){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle="#bdb4a4";c.lineWidth=1;c.stroke();}rect(c,233,88,14,23,"#823f52");rect(c,234,88,12,2,"#cbb08e");for(const x of [89,257]){rect(c,x-8,225,16,3,"#b9a58d");rect(c,x-12,228,24,21,"#342a34");rect(c,x-8,229,16,13,"#735249");}c.save();c.textAlign="center";c.font="bold 7px Georgia";c.fillStyle="#ebd0b5";c.fillText("ST. JULY",240,70);c.fillText("FLEURS",89,265);c.fillText("CAFÉ",257,265);c.restore();return true;}
  if(id==="elysee"){rect(c,0,0,480,300,"#4c5260");for(const r of l.roads)rect(c,r.x,r.y,r.w,r.h,"#303746");rect(c,l.plaza.x,l.plaza.y,l.plaza.w,l.plaza.h,"#9c9380");rect(c,286,236,27,64,"#887d69");for(const o of l.obstacles){const color=o.id==="fountain"?"#4a6571":o.id.startsWith("planter")?"#465b4b":o.id==="diplomatic-car"?"#252b37":"#373844";rect(c,o.x,o.y,o.w,o.h,color);c.strokeStyle="#b7ab91";c.lineWidth=.7;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);}for(const [x,y,X,Y]of [[0,132,12,132],[78,132,278,132],[278,132,278,300],[0,206,202,206],[202,206,202,300]]){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle="#c0b9a8";c.lineWidth=1;c.stroke();}rect(c,230,92,20,3,"#cbbfac");for(const x of [94,391]){rect(c,x-9,233,18,3,"#c1ac90");rect(c,x-11,236,22,18,"#332f39");rect(c,x-7,237,14,12,"#887058");}c.save();c.textAlign="center";c.font="bold 7px Georgia";c.fillStyle="#ede0c4";c.fillText("ELÍSEO",240,70);c.fillText("GALERÍA",94,273);c.fillText("NOTARÍA",391,273);c.restore();return true;}
  if(id==="saintdenis"){rect(c,0,0,480,300,"#414855");for(const r of l.roads)rect(c,r.x,r.y,r.w,r.h,"#303a44");rect(c,l.plaza.x,l.plaza.y,l.plaza.w,l.plaza.h,"#5b5d59");rect(c,224,244,32,56,"#89867c");for(const o of l.obstacles){const color=o.id==="cargo-truck"?"#605f52":o.id.includes("pallet")||o.id.includes("crate")?"#715b43":o.id==="stored-pipes"||o.id==="rail-buffer"||o.id==="signal"?"#3b464b":"#34343d";rect(c,o.x,o.y,o.w,o.h,color);c.strokeStyle="#a5a298";c.lineWidth=.7;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);}for(const[x,y,X,Y]of [[0,92,202,92],[202,0,202,92],[278,0,278,96],[278,153,278,164],[0,164,278,164]]){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle="#b5b0a3";c.lineWidth=1;c.stroke();}for(let y=201;y<285;y+=7)rect(c,264,y,16,1.4,"#8c8070");rect(c,267,201,1.3,84,"#adb0a7");rect(c,276,201,1.3,84,"#adb0a7");rect(c,371,81,18,3,"#b6aa91");for(const x of [84,395]){rect(c,x-8,233,16,3,"#b9a88e");rect(c,x-10,236,20,18,"#2f343d");rect(c,x-6,238,12,11,"#79694f");}c.save();c.textAlign="center";c.font="bold 7px Georgia";c.fillStyle="#e3d3b9";c.fillText("DEPÓSITO",380,67);c.fillText("TALLER CERRADO",95,52);c.fillText("LAVANDERÍA",84,274);c.fillText("REPARACIONES",395,274);c.restore();return true;}
  if(id==="policia"){rect(c,0,0,480,300,"#62686c");for(const r of l.roads)rect(c,r.x,r.y,r.w,r.h,"#303a45");rect(c,l.plaza.x,l.plaza.y,l.plaza.w,l.plaza.h,"#59616a");rect(c,148,194,30,106,"#8b8b81");for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id==="planter"?"#465a48":o.id.includes("bench")?"#795b44":o.id.includes("service")&&o.y===176?"#28394a":o.id==="delivery-van"?"#a2a5a5":"#353e49");c.strokeStyle="#a3a39a";c.lineWidth=.7;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);}for(const [x,y,X,Y]of [[120,0,120,126],[184,0,184,59],[184,107,184,126],[184,126,480,126],[120,126,120,153],[120,190,120,194],[120,194,480,194]]){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle="#c4c0b4";c.lineWidth=1;c.stroke();}rect(c,334,108,20,2,"#d0c3a2");for(const [x,y]of [[72,236],[390,222]]){rect(c,x-10,y-3,20,3,"#b9a78d");rect(c,x-10,y,20,16,"#45474c");rect(c,x-7,y+1,14,10,"#8a775b");}c.save();c.textAlign="center";c.fillStyle="#e0d2ba";c.font="bold 7px Georgia";c.fillText("ARCHIVO POLICIAL",344,80);c.fillText("CAFÉ",72,270);c.fillText("COPIAS",390,260);c.restore();return true;}
  if(id==="bastilla"){rect(c,0,0,480,300,"#343b46");rect(c,12,30,456,260,"#6e6258");for(const r of l.roads)rect(c,r.x,r.y,r.w,r.h,"#303b46");rect(c,l.plaza.x,l.plaza.y,l.plaza.w,l.plaza.h,"#79624d");for(const o of l.obstacles){const color=o.id.startsWith("terrace")?"#725b47":o.id==="plaza-planter"?"#4e6550":o.id==="plaza-bench"?"#5d493c":"#332d35";rect(c,o.x,o.y,o.w,o.h,color);c.strokeStyle="#ac9171";c.lineWidth=.7;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);}const curb=[[0,142,216,142],[216,96,216,142],[216,96,332,96],[396,96,480,96],[332,0,332,96],[396,0,396,96],[280,160,480,160],[280,160,280,206],[0,206,160,206],[224,206,280,206],[160,206,160,300],[224,206,224,300]];for(const [x,y,X,Y] of curb){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle="#bdab90";c.lineWidth=1.3;c.stroke();}rect(c,141,122,14,2,"#bba486");for(const x of [324,432]){rect(c,x-9,250,18,4,"#a08c70");rect(c,x-10,254,20,13,"#28242b");rect(c,x-8,254,16,12,x===324?"#65413e":"#415166");rect(c,x-6,254,12,7,"#202027");}c.save();c.font="bold 6px Georgia";c.textAlign="center";c.fillStyle="#ddcbb1";c.fillText("BASTILLE",148,85);c.fillText("LE VERRE FÊLÉ",324,280);c.fillText("STUDIO",432,280);c.restore();return true;}
  if(id==="tuneles"){rect(c,0,0,480,300,"#141e24");for(const p of l.passages)rect(c,p.x,p.y,p.w,p.h,"#53625d");for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id==="drain-channel"?"#254f48":o.id==="pump-island"?"#625849":"#27332f");c.strokeStyle="#87907a";c.lineWidth=.65;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}for(let y=4;y<62;y+=6)rect(c,288,y,44,1.4,"#aca48a");for(let x=4;x<48;x+=6)rect(c,x,139,1.4,42,"#aca48a");for(let y=264;y<298;y+=5)rect(c,202,y,43,1.4,"#aca48a");for(const [x,y,w]of [[94,126,16],[214,126,16],[364,146,20]])rect(c,x,y,w,2,"#c2aa7f");c.save();c.textAlign="center";c.font="bold 7px Georgia";c.fillStyle="#dfcba7";c.fillText("ALMACÉN",102,118);c.fillText("TALLER",222,118);c.fillText("ACCESO",374,139);c.restore();return true;}
  if(id==="passy"){rect(c,0,0,480,300,"#333a43");rect(c,12,32,456,258,"#6b6a65");for(const r of l.roads)rect(c,r.x,r.y,r.w,r.h,"#303844");rect(c,l.plaza.x,l.plaza.y,l.plaza.w,l.plaza.h,"#55634a");rect(c,83,180,25,14,"#95856d");for(const o of l.obstacles){const color=o.id.startsWith("fence")?"#27332b":o.id.startsWith("hedge")?"#415541":o.id==="fountain"?"#536c6d":"#302b2e";rect(c,o.x,o.y,o.w,o.h,color);if(!o.id.startsWith("fence")){c.strokeStyle="#9f8f78";c.lineWidth=.7;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);}}for(const [x,y,w,h]of [[130,134,350,2],[202,204,278,2],[128,136,2,68],[130,204,8,2],[136,206,2,94],[202,206,2,94]])rect(c,x,y,w,h,"#b7a48b");c.save();c.textAlign="center";c.font="bold 8px Georgia";c.fillStyle="#e4d2af";c.fillText("RÉSIDENCE",145,91);c.fillText("ANTIQUITÉS",345,91);c.fillText("CONCIERGERIE",353,260);c.restore();rect(c,139,116,12,2,"#c6b28a");rect(c,86,116,12,2,"#c6b28a");rect(c,339,116,12,2,"#c6b28a");rect(c,340,222,26,24,"#574b3b");rect(c,343,220,20,2,"#bda98a");return true;}
  rect(c,0,0,480,300,"#333a43");rect(c,12,32,456,258,"#77716b");
  for(const r of l.roads)rect(c,r.x,r.y,r.w,r.h,"#303844");
  rect(c,l.plaza.x,l.plaza.y,l.plaza.w,l.plaza.h,"#595a58");
  for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id==="fountain"?"#536c6d":"#242a32");c.strokeStyle="#9f8f78";c.lineWidth=.7;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);}
  for(const [x,y,w,h]of [[112,142,174,2],[350,142,130,2],[112,212,8,2],[184,212,296,2],[284,0,2,144],[350,0,2,144],[118,212,2,88],[184,212,2,88]])rect(c,x,y,w,h,"#b7a48b");
  c.save();c.textAlign="center";c.font="bold 8px Georgia";c.fillStyle="#e4d2af";c.fillText("HEMEROTECA",145,91);c.fillText("ENCUADERNACIÓN",415,91);c.fillText("LIBRERÍA",250,260);c.restore();return true;
 }
 function drawPoliceFallback(c,l){rect(c,0,0,480,300,"#171e28");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#45494c");for(let y=l.bounds.y;y<l.bounds.y+l.bounds.h;y+=12)for(let x=l.bounds.x;x<l.bounds.x+l.bounds.w;x+=12){c.strokeStyle="#33383d70";c.strokeRect(x,y,Math.min(12,l.bounds.x+l.bounds.w-x),Math.min(12,l.bounds.y+l.bounds.h-y));}for(const o of l.obstacles){const cabinet=o.id.startsWith("archive-")||o.id.startsWith("filing-")||o.id==="display";rect(c,o.x,o.y,o.w,o.h,cabinet?"#4c5759":o.id==="workfield"?"#43524c":"#574d40");c.strokeStyle="#b0a28b";c.strokeRect(o.x,o.y,o.w,o.h);if(cabinet){const vertical=o.h>o.w;for(let a=8;a<(vertical?o.h:o.w);a+=10){c.strokeStyle="#ada38b99";if(vertical)c.strokeRect(o.x+3,o.y+a,Math.max(2,o.w-6),.7);else c.strokeRect(o.x+a,o.y+3,.7,Math.max(2,o.h-6));}}}rect(c,l.door.x-l.door.width/2,285,l.door.width,13,"#a69e8a");return true;}
 function drawBastillaRoomFallback(c,l){rect(c,0,0,480,300,"#211a22");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#624a3e");for(let y=l.bounds.y;y<l.bounds.y+l.bounds.h;y+=9){c.fillStyle="#3c302955";c.fillRect(l.bounds.x,y,l.bounds.w,1);}for(const o of l.obstacles){const color=o.id==="display"?"#8d6b55":o.id==="locker-west"?"#454b51":o.id==="settee-west"?"#68413b":"#876045";rect(c,o.x,o.y,o.w,o.h,color);c.strokeStyle="#c3a783";c.lineWidth=.7;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);}rect(c,l.door.x-l.door.width/2,285,l.door.width,13,"#a28a6c");return true;}
 function drawRoomFallback(c,key){const l=rooms[key];if(!l)return false;if(key==="Ventrue:quarters"){rect(c,0,0,480,300,"#181722");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#604b3c");for(let y=42;y<285;y+=18)for(let x=54;x<426;x+=24){c.strokeStyle="#302b3470";c.strokeRect(x,y,Math.min(24,426-x),Math.min(18,285-y));}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#181722":o.id==="bed"||o.id==="bench"||o.id==="desk-chair"?"#344661":"#49392d");if(!o.id.startsWith("wall-")){c.strokeStyle="#b6a17f";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}rect(c,218,10,44,31,"#263d59");rect(c,239,10,2,31,"#b5a17f");rect(c,218,24,44,2,"#b5a17f");rect(c,240-l.door.width/2,285,l.door.width,13,"#aa8f6c");return true;}if(key==="sidevenue:tuneles-electronica"){rect(c,0,0,480,300,"#242925");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#4b4d42");for(let y=132;y<272;y+=13)for(let x=42;x<439;x+=20){c.strokeStyle="#333a3280";c.strokeRect(x,y,Math.min(20,439-x),Math.min(13,272-y));}for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#343931":o.id.startsWith("bench")||o.id.startsWith("service")?"#5d4a32":"#4b4b40");if(!wall){c.strokeStyle="#988b72";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [103,204,305]){rect(c,x,15,79,52,"#24383a");rect(c,x+39,15,2,52,"#736a53");}for(const x of [171,194,244]){rect(c,x,70,20,16,"#292f2d");rect(c,x+3,73,14,10,"#4d795f");}rect(c,216,272,45,28,"#726a50");return true;}if(key==="sidevenue:bastilla-estudio"){rect(c,0,0,480,300,"#292433");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#594332");for(let y=111;y<272;y+=10)for(let x=41;x<440;x+=37){c.strokeStyle="#33281f80";c.strokeRect(x,y,Math.min(37,440-x),Math.min(10,272-y));}rect(c,81,148,72,50,"#683e41");for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#302632":o.id==="mixing-console"?"#61513e":o.id==="drums"?"#583a40":"#423b3b");if(!wall){c.strokeStyle="#a18c72";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [112,211,307]){rect(c,x,12,79,54,"#26384e");rect(c,x+39,12,2,54,"#796452");}for(const x of [109,117,125,133,141,149,157,165])rect(c,x,80,3,11,"#b49661");rect(c,216,272,44,28,"#796452");return true;}if(key==="sidevenue:elysee-galeria"){rect(c,0,0,480,300,"#292b32");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#aaa097");for(let x=17;x<463;x+=27)for(let y=99;y<260;y+=19){c.strokeStyle="#81766e90";c.strokeRect(x,y,Math.min(27,463-x),Math.min(19,260-y));}for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#303239":o.id.startsWith("marble")?"#c3b7a9":"#665b50");if(!wall){c.strokeStyle="#dfd6c5";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const [x,color] of [[164,"#8e5544"],[239,"#3d6679"]]){rect(c,x,30,42,44,color);rect(c,x+19,51,21,20,"#cda85e");}for(const x of [151,222,317])rect(c,x,11,3,9,"#d8c19c");rect(c,205,260,59,40,"#877c70");return true;}if(key==="sidevenue:elysee-notaria"){rect(c,0,0,480,300,"#242023");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#58412f");for(let x=39;x<441;x+=10)for(let y=119;y<272;y+=18){c.strokeStyle="#3e2b2180";c.strokeRect(x,y,Math.min(10,441-x),Math.min(18,272-y));}rect(c,82,157,291,98,"#293449");rect(c,164,131,196,28,"#293449");c.strokeStyle="#92744f";c.strokeRect(84,159,287,94);c.strokeRect(166,133,192,24);for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#352920":"#50382b");if(!wall){c.strokeStyle="#8e7553";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [111,210,306]){rect(c,x,12,79,55,"#283a50");rect(c,x+39,12,2,55,"#7b6954");}rect(c,217,272,44,28,"#7a6551");return true;}if(key==="sidevenue:policia-copisteria"){rect(c,0,0,480,300,"#252b29");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#4a6050");for(let y=113;y<272;y+=14)for(let x=39;x<441;x+=14){c.strokeStyle="#34483b90";c.strokeRect(x,y,Math.min(14,441-x),Math.min(14,272-y));}for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#3f4139":o.id==="industrial-copier"?"#a19e86":o.id.startsWith("counter")?"#564334":"#656b5d");if(!wall){c.strokeStyle="#a8a58b";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [114,212,311]){rect(c,x,18,78,53,"#253648");rect(c,x+38,18,2,53,"#7a7860");}rect(c,193,22,106,5,"#b9bdb0");rect(c,214,272,49,28,"#796f5c");return true;}if(key==="sidevenue:tuneles-almacen"){rect(c,0,0,480,300,"#252b27");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#4e5246");for(let y=106;y<275;y+=12)for(let x=13;x<467;x+=28){c.strokeStyle="#272c2780";c.strokeRect(x,y,Math.min(28,467-x),Math.min(12,275-y));}for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#333831":o.id.startsWith("rack")?"#504a3b":o.id==="pallet-trolley"?"#7a6b4f":"#66523a");if(!wall){c.strokeStyle="#9d967a";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [81,214,350]){rect(c,x,27,48,5,"#a4b8a1");rect(c,x,36,48,1,"#6e9276");}rect(c,13,63,454,7,"#252a28");rect(c,209,275,61,25,"#726e5b");return true;}if(key==="sidevenue:bastilla-bar"){rect(c,0,0,480,300,"#24211f");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#4b362b");for(let y=60;y<275;y+=10)for(let x=13;x<467;x+=37){c.strokeStyle="#241a1580";c.strokeRect(x+((y/10)%2)*6,y,Math.min(37,467-x),Math.min(10,275-y));}for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#241e1a":o.id.startsWith("bar")?"#573827":o.id==="jukebox"?"#563b28":"#694a35");if(!wall){c.strokeStyle="#ae8e64";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [98,198,298]){rect(c,x,9,82,50,"#243746");rect(c,x+40,9,2,50,"#756756");}rect(c,183,61,121,12,"#58332f");rect(c,206,275,67,25,"#79644f");return true;}if(key==="sidevenue:policia-cafeteria"){rect(c,0,0,480,300,"#24282a");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#626860");for(let y=102;y<272;y+=13)for(let x=41;x<439;x+=13){c.strokeStyle="#313c3b90";c.strokeRect(x,y,Math.min(13,439-x),Math.min(13,272-y));}for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#343a38":o.id.startsWith("metal-table")?"#86827a":"#59605b");if(!wall){c.strokeStyle="#b6b4a1";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [86,272]){rect(c,x,23,119,55,"#293a46");rect(c,x+59,23,2,55,"#a19c81");}rect(c,41,83,398,18,"#3b5545");for(const x of [290,303,316])rect(c,x,93,7,7,"#ded9c7");rect(c,357,83,32,12,"#444d4b");rect(c,215,272,47,28,"#989078");return true;}if(key==="sidevenue:saintdenis-reparaciones"){rect(c,0,0,480,300,"#23262a");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#696158");for(let y=88;y<276;y+=27)for(let x=24;x<456;x+=38){c.strokeStyle="#4a403c55";c.strokeRect(x,y,Math.min(38,456-x),Math.min(27,276-y));}for(const o of l.obstacles){const wall=/^(wall|door-post)/.test(o.id);rect(c,o.x,o.y,o.w,o.h,wall?"#252829":o.id==="workbench"?"#76523b":"#46535c");if(!wall){c.strokeStyle="#b19f88";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [78,197,316]){rect(c,x,12,70,48,"#263c50");rect(c,x+34,12,2,48,"#866d51");}for(const x of [76,90,104,118,132])rect(c,x,93,7,6,"#9c9b90");rect(c,76,151,36,18,"#343237");for(const x of [80,106])rect(c,x,151,4,18,"#9c8870");for(let y=151;y<178;y+=7)rect(c,368,y,54,2,"#b59a73");rect(c,217,276,42,24,"#a58563");return true;}if(key==="sidevenue:saintdenis-lavanderia"){rect(c,0,0,480,300,"#2b3236");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#68685e");for(let y=l.bounds.y;y<280;y+=20)for(let x=24;x<456;x+=26){c.strokeStyle="#42484655";c.strokeRect(x,y,Math.min(26,456-x),Math.min(20,280-y));}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,/^(wall|door-post)/.test(o.id)?"#2b3236":o.id==="washer-row"||o.id==="dryer-stack"?"#718082":o.id==="linen-shelf"?"#5d6767":"#6d5140");if(!/^(wall|door-post)/.test(o.id)){c.strokeStyle="#b6b8a7";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [84,122,160]){c.beginPath();c.arc(x,82,5,0,Math.PI*2);c.fillStyle="#273c44";c.fill();c.strokeStyle="#b5bfc0";c.stroke();}rect(c,403,76,10,11,"#323d42");rect(c,76,139,22,16,"#31333a");rect(c,108,142,8,5,"#e2d4b3");for(let y=122;y<164;y+=16)rect(c,402,y,31,9,"#bdbaa5");for(const x of [72,202,332]){rect(c,x,11,76,43,"#2c4455");rect(c,x+37,11,2,43,"#a88d62");}rect(c,216,280,47,20,"#a88c68");return true;}if(key==="sidevenue:stjuly-floristeria"){rect(c,0,0,480,300,"#24302c");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#82796b");for(let y=l.bounds.y;y<274;y+=24)for(let x=16;x<464;x+=36){c.strokeStyle="#b5a99065";c.strokeRect(x,y,Math.min(36,464-x),Math.min(24,274-y));}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,/^(wall|door-post)/.test(o.id)?"#24302c":o.id.includes("bucket")?"#6a7b69":"#574a38");if(!/^(wall|door-post)/.test(o.id)){c.strokeStyle="#c0ad89";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [110,305]){rect(c,x,12,64,58,"#2d4659");rect(c,x+31,12,2,58,"#9b8b61");}rect(c,91,154,16,11,"#ddcfad");for(const x of [83,97,111,125]){rect(c,x,147,7,6,"#c7c19d");rect(c,x+2,145,4,5,"#eee5c9");}rect(c,213,274,53,26,"#a58d71");return true;}if(key==="sidevenue:stjuly-cafe"){rect(c,0,0,480,300,"#241b19");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#76614a");for(let y=l.bounds.y;y<272;y+=12){c.strokeStyle="#382c2377";c.beginPath();c.moveTo(43,y);c.lineTo(435,y);c.stroke();}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,/^(wall|door-post)/.test(o.id)?"#302522":o.id==="banquette"?"#70432f":o.id.startsWith("left-table")||o.id.startsWith("right-table")?"#ac947a":"#584231");if(!/^(wall|door-post)/.test(o.id)){c.strokeStyle="#bba487";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}for(const x of [110,207,304]){rect(c,x,13,76,51,"#263c4e");rect(c,x+37,13,2,51,"#9b7d52");}rect(c,216,272,44,28,"#9a825d");return true;}if(key==="sidevenue:hemeroteca-encuadernacion"){rect(c,0,0,480,300,"#211f1a");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#796148");for(let y=l.bounds.y;y<284;y+=12){c.strokeStyle="#41332777";c.beginPath();c.moveTo(121,y);c.lineTo(359,y);c.stroke();}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,/^(wall|door-post)/.test(o.id)?"#25291f":o.id==="paper-rack"?"#91765d":"#594331");if(!/^(wall|door-post)/.test(o.id)){c.strokeStyle="#bca989";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}rect(c,198,12,84,28,"#2b4053");rect(c,239,12,2,28,"#6e5b47");rect(c,132,85,18,29,"#282a26");rect(c,138,80,6,22,"#8c7860");rect(c,141,140,24,20,"#d6c5a7");rect(c,153,140,1,20,"#7b664e");rect(c,225,284,29,16,"#9b8160");return true;}if(key==="sidevenue:passy-conserjeria"){rect(c,0,0,480,300,"#211b1a");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#86786c");for(let y=l.bounds.y;y<281;y+=36)for(let x=l.bounds.x;x<416;x+=36){c.strokeStyle="#b2a29070";c.strokeRect(x,y,Math.min(36,416-x),Math.min(36,281-y));}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#211b1a":o.id==="counter"?"#c0ab91":o.id==="waiting-bench"?"#74684a":"#544334");if(!o.id.startsWith("wall-")){c.strokeStyle="#bca989";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}rect(c,191,12,98,23,"#23364e");rect(c,238,12,4,23,"#7b644e");rect(c,64,35,352,7,"#554239");rect(c,117,104,22,12,"#e0d2b5");rect(c,127,104,1,12,"#796549");rect(c,l.door.x-l.door.width/2,281,l.door.width,19,"#a88d67");return true;}if(key==="sidevenue:passy-anticuario"){rect(c,0,0,480,300,"#211e23");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#604a36");for(let y=42;y<285;y+=13){c.strokeStyle="#312b245c";c.beginPath();c.moveTo(64,y);c.lineTo(416,y);c.stroke();}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#211e23":o.id.startsWith("display")?"#5e6460":"#493b2e");if(!o.id.startsWith("wall-")){c.strokeStyle="#b5a17c";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}rect(c,l.door.x-l.door.width/2,285,l.door.width,13,"#ad8e60");return true;}if(key==="Brujah:study"||key==="Brujah:quarters"){rect(c,0,0,480,300,"#272022");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,key.endsWith(":study")?"#695044":"#5d5149");for(let y=42;y<285;y+=12){c.strokeStyle="#30272470";c.beginPath();c.moveTo(17,y);c.lineTo(463,y);c.stroke();}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#272022":o.id==="bed"?"#74454b":o.id.includes("metal")||o.id==="locker"?"#46545a":"#61463b");if(!o.id.startsWith("wall-")){c.strokeStyle="#b4a28a";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}if(key.endsWith(":quarters")){rect(c,237,12,38,28,"#29425c");rect(c,254,13,3,26,"#796b5d");rect(c,238,25,36,2,"#796b5d");}rect(c,240-l.door.width/2,285,l.door.width,13,"#8e7963");return true;}if(key==="Gangrel:study"||key==="Gangrel:quarters"){rect(c,0,0,480,300,"#1b211b");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,key.endsWith(":study")?"#565545":"#554b3b");for(let y=42;y<285;y+=12){c.strokeStyle="#292e2270";c.beginPath();c.moveTo(17,y);c.lineTo(463,y);c.stroke();}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#1b211b":o.id==="bed"?"#6b7657":"#5b4934");if(!o.id.startsWith("wall-")){c.strokeStyle="#a79c75";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}if(key.endsWith(":quarters")){rect(c,301,12,38,28,"#2b4350");rect(c,318,13,3,26,"#6c6856");rect(c,302,25,36,2,"#6c6856");}rect(c,240-l.door.width/2,285,l.door.width,13,"#8d8064");return true;}if(key==="Malkavian:study"||key==="Malkavian:quarters"){rect(c,0,0,480,300,"#28232d");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,key.endsWith(":study")?"#665047":"#594a47");for(let y=42;y<285;y+=18){c.strokeStyle="#2e263070";c.beginPath();c.moveTo(17,y);c.lineTo(463,y);c.stroke();}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#28232d":o.id==="bed"||o.id==="settee"?"#806775":"#514037");if(!o.id.startsWith("wall-")){c.strokeStyle="#b1a08f";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}if(key.endsWith(":quarters")){rect(c,331,12,38,28,"#273b58");rect(c,348,13,3,26,"#77665a");rect(c,332,25,36,2,"#77665a");}rect(c,240-l.door.width/2,285,l.door.width,13,"#928a77");return true;}if(key==="Nosferatu:study"||key==="Nosferatu:quarters"){rect(c,0,0,480,300,"#272725");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,key.endsWith(":study")?"#4d5850":"#615f54");for(let y=42;y<285;y+=18){c.strokeStyle="#242e2a70";c.beginPath();c.moveTo(17,y);c.lineTo(463,y);c.stroke();}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#272725":o.id==="cot"?"#6a715b":"#4d5953");if(!o.id.startsWith("wall-")){c.strokeStyle="#a39d84";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}if(key.endsWith(":quarters")){rect(c,222,23,36,13,"#282e2d");for(let i=0;i<4;i++)rect(c,224,25+i*3,32,1,"#858e82");}rect(c,240-l.door.width/2,285,l.door.width,13,"#928a77");return true;}if(key==="Tremere:study"||key==="Tremere:quarters"){rect(c,0,0,480,300,"#201b28");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,key.endsWith(":study")?"#4a3d4e":"#59443d");for(let y=42;y<285;y+=18){c.strokeStyle="#28202b70";c.beginPath();c.moveTo(17,y);c.lineTo(463,y);c.stroke();}for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#201b28":o.id==="cama"?"#795b64":"#4b3835");if(!o.id.startsWith("wall-")){c.strokeStyle="#9c887a";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}}rect(c,240-l.door.width/2,285,l.door.width,13,"#92836f");return true;}if(key==="venue:bastilla")return drawBastillaRoomFallback(c,l);if(key==="venue:policia")return drawPoliceFallback(c,l);if(key==="venue:saintdenis"){rect(c,0,0,480,300,"#302e2b");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#68645b");for(let y=42;y<285;y+=43)for(let x=17;x<463;x+=55){c.strokeStyle="#4a4c48a0";c.strokeRect(x,y,Math.min(55,463-x),Math.min(43,285-y));}for(const o of l.obstacles){const metal=o.id.includes("racks")||o.id.includes("table")||o.id.includes("bench");rect(c,o.x,o.y,o.w,o.h,metal?"#4a565a":"#77644d");c.strokeStyle="#aaa18a";c.lineWidth=.7;c.strokeRect(o.x+.3,o.y+.3,o.w-.6,o.h-.6);}rect(c,l.door.x-l.door.width/2,285,l.door.width,13,"#8d9389");return true;}if(key==="venue:tuneles"){rect(c,0,0,480,300,"#182429");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#4b5d5b");for(let y=42;y<285;y+=12)for(let x=17;x<463;x+=22){c.strokeStyle="#253b3b7b";c.strokeRect(x,y,Math.min(22,463-x),Math.min(12,285-y));}for(const o of l.obstacles){const p=o.id.startsWith("pipes")||o.id==="utility-cabinet",desk=o.id==="workfield"||o.id==="terminal";rect(c,o.x,o.y,o.w,o.h,p?"#516b62":desk?"#5e5343":"#514740");c.strokeStyle="#9b9277";c.lineWidth=.7;c.strokeRect(o.x+.3,o.y+.3,o.w-.6,o.h-.6);if(p){for(let z=4;z<o.w-4;z+=13)rect(c,o.x+z,o.y+5,3,o.h-10,"#344b47");}}rect(c,l.door.x-l.door.width/2,285,l.door.width,13,"#969785");return true;}if(key==="venue:stjuly"){rect(c,0,0,480,300,"#241e29");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#5b453b");for(let x=20;x<463;x+=12){c.strokeStyle="#3a293352";c.beginPath();c.moveTo(x,42);c.lineTo(x,285);c.stroke();}for(const o of l.obstacles){const velvet=/banquette|chair|stool|sofa/.test(o.id);rect(c,o.x,o.y,o.w,o.h,velvet?"#713a4c":"#493233");c.strokeStyle="#b19469";c.lineWidth=.7;c.strokeRect(o.x+.4,o.y+.4,o.w-.8,o.h-.8);}rect(c,l.door.x-l.door.width/2,285,l.door.width,13,"#9f8360");return true;}rect(c,0,0,480,300,"#171a25");rect(c,l.bounds.x,l.bounds.y,l.bounds.w,l.bounds.h,"#655346");for(const o of l.obstacles){rect(c,o.x,o.y,o.w,o.h,o.id.startsWith("wall-")?"#1c2524":"#392b27");c.strokeStyle="#a38a70";c.strokeRect(o.x,o.y,o.w,o.h);}rect(c,240-l.door.width/2,285,l.door.width,13,"#92755a");return true;}
 return Object.freeze({byId,rooms,roomObjects,pathPosition,drawFallback,drawRoomFallback,version:"urban-pilot-01"});
})();