// Chapter-card data extracted from the shipped film (part HTML chcard blocks + chapterCard/chapterExit calls).
export type CardWord = {text: string; accent?: boolean};
export type CardData = {number: string; kick: string; era: string; title: CardWord[]; variant: "wipe"|"zoom"|"slide"; exit: {kind: "push"|"whip"|"zoomout"; at: number} | null};
export const CARDS: Record<string, CardData> = {
 "ch01": {
  "number": "01",
  "kick": "CHAPTER 01 \u00b7 THE HOOK",
  "era": "2000 \u00b7 DALLAS",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "MEETING"
   },
   {
    "text": "WHERE"
   },
   {
    "text": "THEY"
   },
   {
    "text": "LAUGHED",
    "accent": true
   }
  ],
  "variant": "wipe",
  "exit": {
   "kind": "push",
   "at": 31.95
  }
 },
 "ch02": {
  "number": "02",
  "kick": "CHAPTER 02",
  "era": "1997 \u00b7 SCOTTS VALLEY",
  "title": [
   {
    "text": "A"
   },
   {
    "text": "FORTY-DOLLAR",
    "accent": true
   },
   {
    "text": "LATE"
   },
   {
    "text": "FEE"
   }
  ],
  "variant": "zoom",
  "exit": {
   "kind": "whip",
   "at": 32.35
  }
 },
 "ch03": {
  "number": "03",
  "kick": "CHAPTER 03",
  "era": "1998 \u2013 1999",
  "title": [
   {
    "text": "DVDs"
   },
   {
    "text": "IN"
   },
   {
    "text": "RED",
    "accent": true
   },
   {
    "text": "ENVELOPES",
    "accent": true
   }
  ],
  "variant": "slide",
  "exit": null
 },
 "ch04": {
  "number": "04",
  "kick": "CHAPTER 04",
  "era": "2000 \u2013 2002",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "CRASH",
    "accent": true
   },
   {
    "text": "AND"
   },
   {
    "text": "THE"
   },
   {
    "text": "LAUGH",
    "accent": true
   }
  ],
  "variant": "zoom",
  "exit": {
   "kind": "whip",
   "at": 35.55
  }
 },
 "ch05": {
  "number": "05",
  "kick": "CHAPTER 05",
  "era": "2003 \u2013 2007",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "RED",
    "accent": true
   },
   {
    "text": "ENVELOPE",
    "accent": true
   },
   {
    "text": "EMPIRE"
   }
  ],
  "variant": "slide",
  "exit": {
   "kind": "zoomout",
   "at": 30.05
  }
 },
 "ch06": {
  "number": "06",
  "kick": "CHAPTER 06",
  "era": "JANUARY 2007",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "STREAMING",
    "accent": true
   },
   {
    "text": "GAMBLE"
   }
  ],
  "variant": "wipe",
  "exit": null
 },
 "ch07": {
  "number": "07",
  "kick": "CHAPTER 07",
  "era": "2010",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "KING",
    "accent": true
   },
   {
    "text": "FALLS"
   }
  ],
  "variant": "slide",
  "exit": {
   "kind": "push",
   "at": 29.5
  }
 },
 "ch08": {
  "number": "08",
  "kick": "CHAPTER 08",
  "era": "2011",
  "title": [
   {
    "text": "QWIKSTER:",
    "accent": true
   },
   {
    "text": "THE"
   },
   {
    "text": "DISASTER"
   }
  ],
  "variant": "wipe",
  "exit": {
   "kind": "zoomout",
   "at": 37.35
  }
 },
 "ch09": {
  "number": "09",
  "kick": "CHAPTER 09",
  "era": "2013",
  "title": [
   {
    "text": "HOUSE"
   },
   {
    "text": "OF"
   },
   {
    "text": "CARDS",
    "accent": true
   }
  ],
  "variant": "zoom",
  "exit": null
 },
 "ch10": {
  "number": "10",
  "kick": "CHAPTER 10",
  "era": "JANUARY 6 \u00b7 2016",
  "title": [
   {
    "text": "ONE"
   },
   {
    "text": "DAY,"
   },
   {
    "text": "THE"
   },
   {
    "text": "WHOLE",
    "accent": true
   },
   {
    "text": "WORLD",
    "accent": true
   }
  ],
  "variant": "wipe",
  "exit": {
   "kind": "push",
   "at": 28.55
  }
 },
 "ch11": {
  "number": "11",
  "kick": "CHAPTER 11",
  "era": "2020",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "PANDEMIC",
    "accent": true
   },
   {
    "text": "SURGE"
   }
  ],
  "variant": "zoom",
  "exit": {
   "kind": "whip",
   "at": 28.6
  }
 },
 "ch12": {
  "number": "12",
  "kick": "CHAPTER 12",
  "era": "APRIL 2022",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "GREAT",
    "accent": true
   },
   {
    "text": "CRASH",
    "accent": true
   }
  ],
  "variant": "slide",
  "exit": null
 },
 "ch13": {
  "number": "13",
  "kick": "CHAPTER 13",
  "era": "2023 \u2013 2024",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "COMEBACK",
    "accent": true
   }
  ],
  "variant": "wipe",
  "exit": {
   "kind": "push",
   "at": 38.1
  }
 },
 "ch14": {
  "number": "14",
  "kick": "CHAPTER 14",
  "era": "DECEMBER 5 \u00b7 2025",
  "title": [
   {
    "text": "THE"
   },
   {
    "text": "BIGGEST",
    "accent": true
   },
   {
    "text": "BET",
    "accent": true
   },
   {
    "text": "IN"
   },
   {
    "text": "HOLLYWOOD"
   }
  ],
  "variant": "zoom",
  "exit": null
 }
};
