// Chapter-card data extracted from the shipped film (part HTML chcard blocks +
// chapterCard/chapterExit calls).
export type CardWord = {text: string; accent?: boolean};
export type CardData = {number: string; kick: string; era: string; title: CardWord[]; variant: "wipe"|"zoom"|"slide"; exit: {kind: "push"|"whip"|"zoomout"; at: number} | null};
export const CARDS: Record<string, CardData> = {
 "ch01": {"number": "01", "kick": "CHAPTER 01 \u00b7 THE HOOK", "era": "2007 \u00b7 THE PEAK", "title": [{"text": "THE"}, {"text": "KING"}, {"text": "OF"}, {"text": "THE"}, {"text": "WORLD", "accent": true}], "variant": "wipe", "exit": {"kind": "push", "at": 30.2}},
 "ch02": {"number": "02", "kick": "CHAPTER 02", "era": "1865 \u00b7 FINLAND", "title": [{"text": "A"}, {"text": "PAPER", "accent": true}, {"text": "MILL", "accent": true}, {"text": "BY"}, {"text": "A"}, {"text": "RIVER"}], "variant": "zoom", "exit": {"kind": "whip", "at": 29.55}},
 "ch03": {"number": "03", "kick": "CHAPTER 03", "era": "1991 \u00b7 THE FIRST GSM CALL", "title": [{"text": "THE"}, {"text": "CALL", "accent": true}, {"text": "THAT"}, {"text": "CHANGED"}, {"text": "EVERYTHING"}], "variant": "slide", "exit": {"kind": "zoomout", "at": 33.8}},
 "ch04": {"number": "04", "kick": "CHAPTER 04", "era": "1998 \u2013 2000", "title": [{"text": "THE"}, {"text": "CROWN", "accent": true}], "variant": "wipe", "exit": {"kind": "push", "at": 31.7}},
 "ch05": {"number": "05", "kick": "CHAPTER 05", "era": "2000 \u2013 2007", "title": [{"text": "THE"}, {"text": "GOLDEN", "accent": true}, {"text": "YEARS", "accent": true}], "variant": "zoom", "exit": {"kind": "whip", "at": 34.9}},
 "ch06": {"number": "06", "kick": "CHAPTER 06", "era": "JANUARY 2007", "title": [{"text": "THE"}, {"text": "TOY", "accent": true}, {"text": "THEY"}, {"text": "LAUGHED"}, {"text": "AT"}], "variant": "slide", "exit": {"kind": "push", "at": 32.85}},
 "ch07": {"number": "07", "kick": "CHAPTER 07", "era": "2008 \u2013 2010", "title": [{"text": "THE"}, {"text": "SLIDE", "accent": true}], "variant": "wipe", "exit": {"kind": "push", "at": 33.7}},
 "ch08": {"number": "08", "kick": "CHAPTER 08", "era": "FEBRUARY 2011", "title": [{"text": "THE"}, {"text": "BURNING", "accent": true}, {"text": "PLATFORM", "accent": true}], "variant": "zoom", "exit": {"kind": "whip", "at": 29.85}},
 "ch09": {"number": "09", "kick": "CHAPTER 09", "era": "2012", "title": [{"text": "THE"}, {"text": "CROWN", "accent": true}, {"text": "IS"}, {"text": "TAKEN"}], "variant": "slide", "exit": {"kind": "zoomout", "at": 30.55}},
 "ch10": {"number": "10", "kick": "CHAPTER 10", "era": "2013 \u00b7 THE MICROSOFT SALE", "title": [{"text": "SOLD"}, {"text": "FOR"}, {"text": "SPARE", "accent": true}, {"text": "CHANGE", "accent": true}], "variant": "wipe", "exit": {"kind": "push", "at": 34.8}},
 "ch11": {"number": "11", "kick": "CHAPTER 11", "era": "2015 \u00b7 THE WRITE-DOWN", "title": [{"text": "THE"}, {"text": "BUYER"}, {"text": "BLEEDS", "accent": true}, {"text": "TOO"}], "variant": "zoom", "exit": {"kind": "whip", "at": 30.85}},
 "ch12": {"number": "12", "kick": "CHAPTER 12", "era": "NETWORKS \u00b7 THE NAME LIVES ON", "title": [{"text": "THE"}, {"text": "SECOND", "accent": true}, {"text": "LIFE", "accent": true}], "variant": "slide", "exit": null},
};