// Data for SoloRagnarokLong. The SCENES array is generated from scenes.json +
// VO durations (~/workspace/solo_ragnarok_long/PIPELINE.md); the generator
// keeps this type header and replaces only the array + TOTAL_FRAMES below.
// Until the real script lands, the array is a 6-scene PLACEHOLDER (image
// names only — real panels go in public/solo-ragnarok-long/) so the
// composition typechecks/bundles.

/**
 * Motion kinds a scene can request. `motion` accepts one kind or a list,
 * e.g. motion: ['system', 'flash', 'particles'].
 * - zoom / calm : panel zoom+pan only (direction alternates per scene index)
 * - speedlines  : radial speed lines in the scene colour
 * - particles   : dense rising glow particles (a sparse baseline always runs)
 * - shake       : impact shake at scene start
 * - flash       : warm flash at scene start
 * - system      : SYSTEM window overlay (headline = overlayText ?? label)
 * - counter     : LEVEL counter overlay (counterFrom -> counterTo)
 * - stamp       : rotated stamp overlay (text = stampText ?? overlayText ?? label)
 * Every kind needs its own distinct SFX event in sfx-map.json (GLOBAL_RULES §6).
 */
export type MotionKind =
  | 'zoom'
  | 'calm'
  | 'speedlines'
  | 'particles'
  | 'shake'
  | 'flash'
  | 'system'
  | 'counter'
  | 'stamp';

export interface SoloScene {
  /** First frame of the scene (60fps), = VO line start. */
  startFrame: number;
  /** Frame the scene ends (next scene's startFrame; last scene = video end). */
  endFrame: number;
  /** VO line spoken in this scene — captions are derived from it. */
  line: string;
  /** Short chip label shown top-left/right, e.g. 'SYSTEM — PLAYER CHOSEN'. */
  label: string;
  /** Accent colour (hex) for chip, glow, particles, overlays. */
  color: string;
  /** Panel image file name under public/solo-ragnarok-long/, e.g. 'p001.jpg'. */
  image: string;
  /** CSS object-position for the full-screen panel, e.g. '50% 40%'. */
  pos: string;
  motion: MotionKind | MotionKind[];
  /** Extra caption keywords to highlight yellow (case-insensitive, no punctuation). */
  keywords?: string[];
  /** Headline for the system window / fallback stamp text. */
  overlayText?: string;
  counterFrom?: number;
  counterTo?: number;
  stampText?: string;
}

export const SCENES: SoloScene[] = [
 {
  "startFrame": 0,
  "endFrame": 331,
  "line": "Jin-Woo ne Monarchs ko hara kar duniya bacha li thi, phir bhi Seoul ke upar gates dobara khul gaye!",
  "label": "HOOK — GATES RETURN",
  "color": "#7C3AED",
  "image": "v2-001.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Jin-Woo",
   "Monarch",
   "Cha",
   "gate",
   "gates"
  ]
 },
 {
  "startFrame": 331,
  "endFrame": 681,
  "line": "Is baar Earth ko bachane wala Jin-Woo nahi hai, uska college jaane wala beta Sung Su-Ho hai.",
  "label": "HOOK — SU-HO",
  "color": "#8B5CF6",
  "image": "v2-002.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Jin-Woo",
   "Cha"
  ]
 },
 {
  "startFrame": 681,
  "endFrame": 1037,
  "line": "Lekin Su-Ho ko na apne papa ki pehchan yaad thi, na apni band padi Shadow Monarch wali taakat.",
  "label": "HOOK — SEALED",
  "color": "#312E81",
  "image": "v2-003.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Shadow",
   "Monarch",
   "Cha"
  ]
 },
 {
  "startFrame": 1037,
  "endFrame": 1407,
  "line": "Jin-Woo khud Earth par hai hi nahi, woh dimensional space mein Itarim gods se jung lad raha hai.",
  "label": "HOOK — JIN-WOO ABSENT",
  "color": "#1E3A8A",
  "image": "v2-004.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Jin-Woo",
   "Im"
  ]
 },
 {
  "startFrame": 1407,
  "endFrame": 1789,
  "line": "Papa gayab, maa gayab, aur gates wapas — Su-Ho ki kahani ka naam hai Solo Leveling Ragnarok.",
  "label": "RAGNAROK",
  "color": "#111827",
  "image": "v2-005.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Su-Ho",
   "gate",
   "gates",
   "level",
   "Ragnarok"
  ],
  "stampText": "RAGNAROK"
 },
 {
  "startFrame": 1789,
  "endFrame": 2205,
  "line": "Ye video Ragnarok manhwa ke Season 1 ki kahani hai, jo chapter 47 par ek bade cliffhanger par rukti hai.",
  "label": "SEASON 1 — 47 CHAPTERS",
  "color": "#0F766E",
  "image": "v2-006.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Cha",
   "Ragnarok"
  ]
 },
 {
  "startFrame": 2205,
  "endFrame": 2636,
  "line": "2026 tak Ragnarok ka koi anime officially announce nahi hua, isliye ye poori kahani sirf manhwa panels se hai.",
  "label": "NO ANIME YET",
  "color": "#334155",
  "image": "v2-007.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Im",
   "Ragnarok"
  ],
  "stampText": "NO ANIME YET"
 },
 {
  "startFrame": 2636,
  "endFrame": 3065,
  "line": "Aage Season 1 ke saare bade fights aur twists hain — Broki, Esil, Ammut aur Lee Minsung tak.",
  "label": "SPOILER WARNING",
  "color": "#991B1B",
  "image": "v2-008.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Esil",
   "Broki",
   "Ammut",
   "Minsung"
  ]
 },
 {
  "startFrame": 3065,
  "endFrame": 3415,
  "line": "Pehli kahani ke end mein Jin-Woo ne Cup of Reincarnation se waqt peeche ghuma diya tha.",
  "label": "RECAP — TIME RESET",
  "color": "#F59E0B",
  "image": "v2-009.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Jin-Woo"
  ]
 },
 {
  "startFrame": 3415,
  "endFrame": 3800,
  "line": "Us reset mein aam logon ke dimaag se gates, hunters aur Monarchs ki jung ki yaadein mit gayi theen.",
  "label": "RECAP — MEMORIES ERASED",
  "color": "#475569",
  "image": "v2-010.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Monarch",
   "Im",
   "gate",
   "gates"
  ]
 },
 {
  "startFrame": 3800,
  "endFrame": 4138,
  "line": "Phir Jin-Woo ne Cha Hae-In se shaadi ki aur dono ek normal family life jeene lage.",
  "label": "RECAP — FAMILY LIFE",
  "color": "#EC4899",
  "image": "v2-011.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Jin-Woo",
   "Cha",
   "Hae-In"
  ]
 },
 {
  "startFrame": 4138,
  "endFrame": 4527,
  "line": "Unka chhota beta Su-Ho bachpan mein hi shadow power dikha raha tha, Beru uske aas-paas ghumta tha.",
  "label": "CHILD SU-HO",
  "color": "#8B5CF6",
  "image": "v2-012.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Shadow",
   "Beru"
  ]
 },
 {
  "startFrame": 4527,
  "endFrame": 4841,
  "line": "Isliye Jin-Woo ne Su-Ho ki taakat aur uski purani yaadein dono seal kar di theen.",
  "label": "THE SEAL",
  "color": "#312E81",
  "image": "v2-013.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "Su-Ho",
   "Jin-Woo"
  ],
  "overlayText": "POWER SEALED"
 },
 {
  "startFrame": 4841,
  "endFrame": 5193,
  "line": "Seal ke baad Earth par saalon tak koi gate nahi khula aur Su-Ho aam bachpan jeeta raha.",
  "label": "PEACEFUL YEARS",
  "color": "#38BDF8",
  "image": "v2-014.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "gate"
  ]
 },
 {
  "startFrame": 5193,
  "endFrame": 5539,
  "line": "Lekin is universe ko banane wala Absolute Being mar chuka tha, uski kursi khaali padi thi.",
  "label": "EMPTY THRONE",
  "color": "#78350F",
  "image": "v2-015.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 5539,
  "endFrame": 5884,
  "line": "Doosre universes ke Absolute Beings ne ye khaali kursi dekhi aur is duniya par nazar daal di.",
  "label": "OUTER GODS NOTICE",
  "color": "#7F1D1D",
  "image": "v2-016.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 5884,
  "endFrame": 6284,
  "line": "Unhone apne sipahi bheje — Itarim, woh Outer Gods jo doosri duniyaon ko jeet kar kha jaate hain.",
  "label": "ITARIM SENT",
  "color": "#991B1B",
  "image": "v2-017.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Im"
  ]
 },
 {
  "startFrame": 6284,
  "endFrame": 6649,
  "line": "Jin-Woo ko Rulers ke saath milkar Itarim ko Earth se door hi rokna pada, isliye woh chala gaya.",
  "label": "JIN-WOO LEAVES EARTH",
  "color": "#1D4ED8",
  "image": "v2-018.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Jin-Woo",
   "Cha",
   "Im"
  ]
 },
 {
  "startFrame": 6649,
  "endFrame": 6948,
  "line": "Cha Hae-In bhi usi dauraan gayab ho gayi, aur Su-Ho ko maa-papa dono ka pata nahi chala.",
  "label": "CHA HAE-IN MISSING",
  "color": "#334155",
  "image": "v2-019.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Cha",
   "Hae-In"
  ]
 },
 {
  "startFrame": 6948,
  "endFrame": 7315,
  "line": "Su-Ho ko uske mama Yoo Jinho ne sambhala, jo ab Ahjin Soft game company ka CEO hai.",
  "label": "UNCLE JINHO",
  "color": "#0F766E",
  "image": "v2-020.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 7315,
  "endFrame": 7679,
  "line": "Su-Ho ke parents ke gayab hone ke aas-paas, teen saal pehle gates phir se khulne lage the.",
  "label": "GATES RETURN — 3 YEARS",
  "color": "#2563EB",
  "image": "v2-021.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Su-Ho",
   "gate",
   "gates"
  ]
 },
 {
  "startFrame": 7679,
  "endFrame": 8044,
  "line": "Naye hunters awaken hue, guilds dobara bani, lekin duniya ko laga ye sab pehli baar ho raha hai.",
  "label": "NEW HUNTERS, NEW GUILDS",
  "color": "#0F766E",
  "image": "v2-022.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": []
 },
 {
  "startFrame": 8044,
  "endFrame": 8427,
  "line": "Purani timeline yaad rakhne wala Woo Jinchul Korea Hunters Association ka chairman bankar taiyaari kar raha tha.",
  "label": "WOO JINCHUL",
  "color": "#334155",
  "image": "v2-023.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Cha",
   "Im"
  ]
 },
 {
  "startFrame": 8427,
  "endFrame": 8800,
  "line": "Udhar Su-Ho Hankuk University mein art student tha, drawing uska sabse pasandeeda kaam tha.",
  "label": "ART STUDENT SU-HO",
  "color": "#F59E0B",
  "image": "v2-024.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 8800,
  "endFrame": 9118,
  "line": "Use ajeeb sapne aate the jisme woh monsters ko maar kar game ki tarah level up karta tha.",
  "label": "LEVEL-UP DREAMS",
  "color": "#7C3AED",
  "image": "v2-025.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "level"
  ],
  "overlayText": "LEVEL UP!"
 },
 {
  "startFrame": 9118,
  "endFrame": 9528,
  "line": "Phir ek din uske university campus ke paas dungeon break hua aur Mist Burn monsters andar ghus aaye.",
  "label": "CAMPUS DUNGEON BREAK",
  "color": "#DC2626",
  "image": "v2-026.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "dungeon"
  ]
 },
 {
  "startFrame": 9528,
  "endFrame": 9889,
  "line": "Mist Burn khatarnaak isliye the kyunki woh insaanon ko infect karke unhe bhi monster bana dete the.",
  "label": "MIST BURN INFECTION",
  "color": "#7F1D1D",
  "image": "v2-027.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": []
 },
 {
  "startFrame": 9889,
  "endFrame": 10270,
  "line": "Su-Ho ne bhaagne ke bajaye classmates ko bachane ke liye do E-rank Mist Burns se ladai ki.",
  "label": "SU-HO FIGHTS BACK",
  "color": "#F97316",
  "image": "v2-028.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Cha"
  ]
 },
 {
  "startFrame": 10270,
  "endFrame": 10592,
  "line": "Ussi ladai mein uske andar band System jaag utha aur screen par pehla quest chamka.",
  "label": "SYSTEM AWAKENS",
  "color": "#2563EB",
  "image": "v2-029.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "Cha",
   "System",
   "quest"
  ],
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 10592,
  "endFrame": 10986,
  "line": "Quest ka naam tha Secret Quest: Courage of the Weak — wahi quest jisne kabhi Jin-Woo ko Player banaya tha.",
  "label": "COURAGE OF THE WEAK",
  "color": "#1E40AF",
  "image": "v2-030.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "Jin-Woo",
   "quest"
  ],
  "overlayText": "SECRET QUEST"
 },
 {
  "startFrame": 10986,
  "endFrame": 11338,
  "line": "Do chhote Mist Burn gir gaye, lekin unka C-rank leader Su-Ho ko maarne hi wala tha.",
  "label": "C-RANK MIST BURN",
  "color": "#991B1B",
  "image": "v2-031.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 11338,
  "endFrame": 11717,
  "line": "Tabhi Su-Ho ki shadow se chhota sa Beru nikla aur usne C-rank Mist Burn ko ek jhatke mein khatam kiya.",
  "label": "BERU ARRIVES",
  "color": "#111827",
  "image": "v2-032.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Shadow",
   "Beru"
  ]
 },
 {
  "startFrame": 11717,
  "endFrame": 12071,
  "line": "Beru Jin-Woo ka sabse loyal shadow soldier tha, use khaas Su-Ho ki hifazat ke liye bheja gaya tha.",
  "label": "BERU THE GUARDIAN",
  "color": "#312E81",
  "image": "v2-033.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Jin-Woo",
   "Shadow",
   "Beru"
  ]
 },
 {
  "startFrame": 12071,
  "endFrame": 12487,
  "line": "Su-Ho hospital mein jaaga to Beru ne use bataya — tum Shadow Monarch Sung Jin-Woo ke bete ho.",
  "label": "HOSPITAL TRUTH",
  "color": "#475569",
  "image": "v2-034.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Jin-Woo",
   "Shadow",
   "Monarch",
   "Beru"
  ]
 },
 {
  "startFrame": 12487,
  "endFrame": 12816,
  "line": "System ne Shadow's Trial quest diya: Shadow Dungeon mein jaakar apni qabiliyat saabit karo.",
  "label": "SHADOW'S TRIAL QUEST",
  "color": "#2563EB",
  "image": "v2-035.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "Shadow",
   "dungeon",
   "System",
   "quest"
  ],
  "overlayText": "SHADOW'S TRIAL"
 },
 {
  "startFrame": 12816,
  "endFrame": 13176,
  "line": "Su-Ho ne chaabi apni hi shadow mein ghusayi aur woh seedha Shadow Dungeon ke andar pahuncha.",
  "label": "SHADOW DUNGEON KEY",
  "color": "#111827",
  "image": "v2-036.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Shadow",
   "Cha",
   "dungeon"
  ]
 },
 {
  "startFrame": 13176,
  "endFrame": 13545,
  "line": "Wahan usne mare hue goblins par Shadow Extraction use kiya aur teen goblin shadow soldiers khade ho gaye.",
  "label": "FIRST GOBLIN SHADOW",
  "color": "#312E81",
  "image": "v2-037.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Shadow"
  ]
 },
 {
  "startFrame": 13545,
  "endFrame": 13859,
  "line": "Use Ruler's Authority skill bhi mili, jisse woh bina chhue cheezon ko hawa mein utha sakta tha.",
  "label": "RULER'S AUTHORITY",
  "color": "#6D28D9",
  "image": "v2-038.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 13859,
  "endFrame": 14184,
  "line": "Saath mein Tenacity passive skill mili jo uski physical defense ko bees percent badha deti thi.",
  "label": "TENACITY PASSIVE",
  "color": "#0F766E",
  "image": "v2-039.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [],
  "overlayText": "TENACITY +20%"
 },
 {
  "startFrame": 14184,
  "endFrame": 14500,
  "line": "Campus wali ladai aur Shadow Dungeon ke baad Su-Ho seedha level 7 tak pahuncha tha.",
  "label": "LEVEL 7",
  "color": "#2563EB",
  "image": "v2-040.jpg",
  "pos": "50% 40%",
  "motion": [
   "counter"
  ],
  "keywords": [
   "Su-Ho",
   "Shadow",
   "Cha",
   "dungeon",
   "level"
  ],
  "counterFrom": 1,
  "counterTo": 7
 },
 {
  "startFrame": 14500,
  "endFrame": 14915,
  "line": "Lekin Association ke test mein uski mana reading sirf 46 aayi, isliye use E-rank hunter ghoshit kiya gaya.",
  "label": "E-RANK — MANA 46",
  "color": "#0EA5E9",
  "image": "v2-041.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [],
  "overlayText": "E-RANK"
 },
 {
  "startFrame": 14915,
  "endFrame": 15317,
  "line": "University ka teaching assistant Im Dogyoon khud E-rank hunter tha, usne Su-Ho ko dungeon ke kaam sikhaye.",
  "label": "IM DOGYOON",
  "color": "#F59E0B",
  "image": "v2-042.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Im",
   "Dogyoon",
   "dungeon"
  ]
 },
 {
  "startFrame": 15317,
  "endFrame": 15650,
  "line": "E-rank hunters ko strike team mein nahi lete, isliye Im Dogyoon ne Su-Ho ko miner ki job dilwayi.",
  "label": "MINER, NOT FIGHTER",
  "color": "#94A3B8",
  "image": "v2-043.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Im",
   "Dogyoon"
  ]
 },
 {
  "startFrame": 15650,
  "endFrame": 16016,
  "line": "News mein Su-Ho Hankuk University ka hero bana, lekin hunter duniya mein woh sirf ek E-rank tha.",
  "label": "HERO OF HANKUK",
  "color": "#334155",
  "image": "v2-044.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Su-Ho"
  ],
  "stampText": "E-RANK HERO"
 },
 {
  "startFrame": 16016,
  "endFrame": 16450,
  "line": "Im Dogyoon ke saath Su-Ho apne pehle asli D-rank dungeon mein gaya, jo Korea University ke art museum ke paas khula tha.",
  "label": "D-RANK DUNGEON",
  "color": "#0F766E",
  "image": "v2-045.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Im",
   "Dogyoon",
   "dungeon"
  ]
 },
 {
  "startFrame": 16450,
  "endFrame": 16764,
  "line": "Dungeon ke andar wolf-type magic beasts jhund mein hamla kar rahe the, strike team phas gayi thi.",
  "label": "WOLF BEASTS",
  "color": "#78350F",
  "image": "v2-046.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "dungeon"
  ]
 },
 {
  "startFrame": 16764,
  "endFrame": 17105,
  "line": "Miner bankar aaya Su-Ho jab ladne laga to uski speed dekh kar poori strike team dang reh gayi.",
  "label": "SU-HO'S SPEED",
  "color": "#F97316",
  "image": "v2-047.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 17105,
  "endFrame": 17482,
  "line": "Phir laal naam wala boss saamne aaya — System ka ishara ki ye monster Su-Ho se zyada taakatwar hai.",
  "label": "RED-NAMED BOSS",
  "color": "#DC2626",
  "image": "v2-048.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "System"
  ]
 },
 {
  "startFrame": 17482,
  "endFrame": 17855,
  "line": "Boss se ladte hue Su-Ho ko nayi skill mili, Storm Slash, hawa ke blades wali talwaar ki technique.",
  "label": "STORM SLASH",
  "color": "#38BDF8",
  "image": "v2-049.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 17855,
  "endFrame": 18192,
  "line": "Storm Slash ke hamle ne red-named wolf boss ko kaat diya aur D-rank dungeon clear ho gaya.",
  "label": "BOSS KILLED",
  "color": "#0EA5E9",
  "image": "v2-050.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "dungeon"
  ]
 },
 {
  "startFrame": 18192,
  "endFrame": 18592,
  "line": "Reward mein mili ek bolne wali talwaar — Rakan's Fang, jo Fang Monarch Rakan ke daant se bani thi.",
  "label": "RAKAN'S FANG",
  "color": "#F59E0B",
  "image": "v2-051.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Monarch"
  ]
 },
 {
  "startFrame": 18592,
  "endFrame": 18967,
  "line": "Talwaar ne pehle Su-Ho ko parakha, phir maana ki Shadow Monarch ke bete ke saath chalna theek rahega.",
  "label": "THE SWORD TESTS HIM",
  "color": "#B45309",
  "image": "v2-052.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Shadow",
   "Monarch",
   "Cha"
  ]
 },
 {
  "startFrame": 18967,
  "endFrame": 19404,
  "line": "Rakan's Fang ne use ek khoye hue sanctuary ki taraf ishara kiya jahan Fang Monarch ka heir chhupa tha.",
  "label": "SANCTUARY CLUE",
  "color": "#166534",
  "image": "v2-053.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Monarch"
  ]
 },
 {
  "startFrame": 19404,
  "endFrame": 19735,
  "line": "D-rank dungeon ki khabar sunkar badi guilds Su-Ho ko recruit karne uske peeche pad gayi.",
  "label": "GUILD OFFERS",
  "color": "#0F766E",
  "image": "v2-054.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "dungeon"
  ]
 },
 {
  "startFrame": 19735,
  "endFrame": 20068,
  "line": "Su-Ho ne har guild ka offer thukra diya, kyunki use apni pehchan chhupakar level badhana tha.",
  "label": "OFFERS REJECTED",
  "color": "#334155",
  "image": "v2-055.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Su-Ho",
   "Cha",
   "level"
  ],
  "stampText": "REJECTED"
 },
 {
  "startFrame": 20068,
  "endFrame": 20387,
  "line": "Log use E-rank samajhte rahe aur woh chup-chaap Shadow Dungeon mein roz level badhata raha.",
  "label": "SECRET LEVELING",
  "color": "#7C3AED",
  "image": "v2-056.jpg",
  "pos": "50% 40%",
  "motion": [
   "counter"
  ],
  "keywords": [
   "Shadow",
   "Cha",
   "dungeon",
   "level"
  ],
  "counterFrom": 1,
  "counterTo": 25
 },
 {
  "startFrame": 20387,
  "endFrame": 20755,
  "line": "Sanctuary ka suraag pakadkar Su-Ho Gwanak Mountain ke field-type dungeon ke darwaze par pahuncha.",
  "label": "GWANAK MOUNTAIN",
  "color": "#166534",
  "image": "v2-057.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Cha",
   "dungeon"
  ]
 },
 {
  "startFrame": 20755,
  "endFrame": 21141,
  "line": "Us dungeon par Hyena Guild ka kabza tha — purane gali ke gunde jo awakened hokar guild ban gaye the.",
  "label": "HYENA GUILD",
  "color": "#854D0E",
  "image": "v2-058.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "dungeon"
  ]
 },
 {
  "startFrame": 21141,
  "endFrame": 21511,
  "line": "Hyena Guild karzdaaron ko dungeon mein muft mining karwati thi aur mana crystals bechkar kamaati thi.",
  "label": "ILLEGAL MINING",
  "color": "#854D0E",
  "image": "v2-059.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "dungeon"
  ]
 },
 {
  "startFrame": 21511,
  "endFrame": 21851,
  "line": "Wahan Su-Ho ko kidnap kiye gaye log mile jinhe Hyena Guild ne dungeon mein band rakha tha.",
  "label": "KIDNAPPED PEOPLE",
  "color": "#334155",
  "image": "v2-060.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "dungeon"
  ]
 },
 {
  "startFrame": 21851,
  "endFrame": 22230,
  "line": "Tabhi ghar jitna bada hyena beast Broki saamne aaya, uske sar par bhi laal naam chamak raha tha.",
  "label": "BROKI APPEARS",
  "color": "#A16207",
  "image": "v2-061.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Broki",
   "Cha"
  ]
 },
 {
  "startFrame": 22230,
  "endFrame": 22669,
  "line": "Broki werewolves ko command karta tha, uski Ruthless Command skill se unki taakat pachas percent badh jaati thi.",
  "label": "BROKI THE COMMANDER",
  "color": "#78350F",
  "image": "v2-062.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Broki",
   "Cha"
  ]
 },
 {
  "startFrame": 22669,
  "endFrame": 23019,
  "line": "Rakan's Fang Broki ko pehchanta tha, dono purane Fang Monarch ke wafadaar reh chuke the.",
  "label": "FANG VS BROKI",
  "color": "#DC2626",
  "image": "v2-063.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Monarch",
   "Broki",
   "Cha"
  ]
 },
 {
  "startFrame": 23019,
  "endFrame": 23413,
  "line": "Broki ke hamle mein Rakan's Fang toot gaya aur Su-Ho akela us dev jaise hyena ke saamne reh gaya.",
  "label": "SWORD BROKEN",
  "color": "#991B1B",
  "image": "v2-064.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "Su-Ho",
   "Broki"
  ]
 },
 {
  "startFrame": 23413,
  "endFrame": 23833,
  "line": "Tabhi sanctuary mein chhupa chhota wolf pup bahar aaya — woh Rakan, Fang Monarch ka descendant tha.",
  "label": "GRAY, THE HEIR",
  "color": "#475569",
  "image": "v2-065.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Monarch"
  ]
 },
 {
  "startFrame": 23833,
  "endFrame": 24166,
  "line": "Tooti talwaar ki saari taakat us pup mein chali gayi aur woh ekdum se taakatwar wolf ban gaya.",
  "label": "FANG'S POWER TRANSFER",
  "color": "#F59E0B",
  "image": "v2-066.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Cha"
  ]
 },
 {
  "startFrame": 24166,
  "endFrame": 24474,
  "line": "Pup ne Su-Ho ke saath bond banaya aur pehli baar Beast Possession skill jaagi.",
  "label": "BEAST POSSESSION",
  "color": "#F8FAFC",
  "image": "v2-067.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 24474,
  "endFrame": 24922,
  "line": "Beast Possession wale Su-Ho ne Broki ko hara diya, lekin marne se pehle Broki ke hosh wapas aa gaye.",
  "label": "BROKI DEFEATED",
  "color": "#DC2626",
  "image": "v2-068.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "Su-Ho",
   "Broki"
  ]
 },
 {
  "startFrame": 24922,
  "endFrame": 25341,
  "line": "Broki asal mein heir ka wafadaar rakshak tha, Itarim ke apostle ne use brainwash karke ye sab karwaya tha.",
  "label": "BROKI WAS BRAINWASHED",
  "color": "#64748B",
  "image": "v2-069.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Broki",
   "Im"
  ]
 },
 {
  "startFrame": 25341,
  "endFrame": 25630,
  "line": "Su-Ho ne us wolf ko naam diya Gray aur use apni family ka hissa bana liya.",
  "label": "NAMED GRAY",
  "color": "#64748B",
  "image": "v2-070.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Su-Ho",
   "Gray"
  ],
  "stampText": "GRAY"
 },
 {
  "startFrame": 25630,
  "endFrame": 25990,
  "line": "Beru ne Broki ki laash khaakar uski yaadein padhi, jinse pata chala peeche ek badi guild hai.",
  "label": "BROKI'S MEMORIES",
  "color": "#991B1B",
  "image": "v2-071.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Beru",
   "Broki",
   "Cha"
  ]
 },
 {
  "startFrame": 25990,
  "endFrame": 26363,
  "line": "Yaadon mein Grim Reaper Guild ka naam aaya — matlab Itarim ka agent Korea ke andar hi kaam kar raha tha.",
  "label": "REAPER GUILD CLUE",
  "color": "#111827",
  "image": "v2-072.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Im"
  ]
 },
 {
  "startFrame": 26363,
  "endFrame": 26805,
  "line": "Udhar mashhoor hunter Lee Minsung TV par press conference karke Hyena Guild case mein khud ko bekasoor dikha raha tha.",
  "label": "LEE MINSUNG ON TV",
  "color": "#334155",
  "image": "v2-073.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Minsung"
  ]
 },
 {
  "startFrame": 26805,
  "endFrame": 27198,
  "line": "Uski acting itni achhi thi ki public ko uspar taras aane laga, jabki asal khel wohi chala raha tha.",
  "label": "MINSUNG'S ACTING",
  "color": "#7F1D1D",
  "image": "v2-074.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Cha"
  ]
 },
 {
  "startFrame": 27198,
  "endFrame": 27559,
  "line": "Agla bada field-type dungeon Seoul Station par khula, jahan Su-Ho Im Dogyoon ke saath recovery crew mein gaya.",
  "label": "SEOUL STATION FIELD",
  "color": "#2563EB",
  "image": "v2-075.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Su-Ho",
   "Im",
   "Dogyoon",
   "dungeon"
  ]
 },
 {
  "startFrame": 27559,
  "endFrame": 27935,
  "line": "Station ke andar ek Crow Mask pehne demon ne stardust peekar strike team ko peetna shuru kar diya.",
  "label": "CROW MASK DEMON",
  "color": "#7C2D12",
  "image": "v2-076.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "stardust"
  ]
 },
 {
  "startFrame": 27935,
  "endFrame": 28285,
  "line": "Su-Ho ne apne goblin shadow soldiers aur do talwaaron se Crow Mask demon ko gira diya.",
  "label": "SU-HO VS CROW MASK",
  "color": "#F97316",
  "image": "v2-077.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho",
   "Shadow"
  ]
 },
 {
  "startFrame": 28285,
  "endFrame": 28727,
  "line": "Im Dogyoon ne Association ko jhooth bola ki E-rank Su-Ho ko woh safe jagah bhej chuka tha.",
  "label": "IM DOGYOON COVERS FOR HIM",
  "color": "#475569",
  "image": "v2-078.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Im",
   "Dogyoon"
  ]
 },
 {
  "startFrame": 28727,
  "endFrame": 29154,
  "line": "Beru ne bataya stardust demons ki banayi drug hai jo kamzor hunters ko ek rank upar ki taakat deti hai.",
  "label": "WHAT IS STARDUST",
  "color": "#D97706",
  "image": "v2-079.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Beru",
   "stardust"
  ]
 },
 {
  "startFrame": 29154,
  "endFrame": 29554,
  "line": "Uska recipe darawna tha — pehle aam logon ko Mist Burn banao, phir unhe aag mein jala kar powder banao.",
  "label": "STARDUST RECIPE",
  "color": "#7F1D1D",
  "image": "v2-080.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 29554,
  "endFrame": 29906,
  "line": "System ne Rescue the Survivors quest diya, factory mein saat zinda log bache the jinhe bachana tha.",
  "label": "RESCUE QUEST — 7",
  "color": "#1D4ED8",
  "image": "v2-081.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "Cha",
   "System",
   "quest"
  ],
  "overlayText": "RESCUE: 7"
 },
 {
  "startFrame": 29906,
  "endFrame": 30268,
  "line": "Su-Ho Crow Mask pehenkar demons ke beech ghusa taaki woh factory ke andar tak pahuncha sake.",
  "label": "INTO THE FACTORY",
  "color": "#111827",
  "image": "v2-082.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Cha"
  ]
 },
 {
  "startFrame": 30268,
  "endFrame": 30653,
  "line": "Aakhir saat ke saat survivors zinda bahar nikle aur quest ke badle Su-Ho ko teen stat points mile.",
  "label": "SEVEN RESCUED",
  "color": "#0F766E",
  "image": "v2-083.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "quest"
  ]
 },
 {
  "startFrame": 30653,
  "endFrame": 31063,
  "line": "Factory ki ladai mein ek ghayal demon ladki mili — Esil Radiru, demon nobles ke aakhri khandan ki ladki.",
  "label": "ESIL RADIRU",
  "color": "#EC4899",
  "image": "v2-084.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Esil"
  ]
 },
 {
  "startFrame": 31063,
  "endFrame": 31428,
  "line": "Esil kabhi Demon Castle mein Jin-Woo ki guide reh chuki thi, isliye Beru use pehchanta tha.",
  "label": "ESIL AND JIN-WOO",
  "color": "#9D174D",
  "image": "v2-085.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Jin-Woo",
   "Beru",
   "Esil",
   "Cha"
  ]
 },
 {
  "startFrame": 31428,
  "endFrame": 31819,
  "line": "Stardust peekar taakatwar hue demons ne Radiru family ke khilaf bagawat ki aur uska poora khandan maar diya.",
  "label": "RADIRU FAMILY FALLEN",
  "color": "#991B1B",
  "image": "v2-086.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "stardust"
  ]
 },
 {
  "startFrame": 31819,
  "endFrame": 32169,
  "line": "Su-Ho ne Esil ko healing potion pilakar bachaya aur use Shadow Dungeon mein le gaya.",
  "label": "ESIL SAVED",
  "color": "#EC4899",
  "image": "v2-087.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Shadow",
   "Esil",
   "Cha",
   "dungeon"
  ]
 },
 {
  "startFrame": 32169,
  "endFrame": 32523,
  "line": "Esil ne Su-Ho ka saath dene ka waada kiya, badle mein woh apne khandan ka badla chahti thi.",
  "label": "ESIL JOINS",
  "color": "#0F766E",
  "image": "v2-088.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Esil",
   "Cha"
  ]
 },
 {
  "startFrame": 32523,
  "endFrame": 32896,
  "line": "Esil ke saath bond skill bani Demonic Strike, jo Su-Ho ke hamle mein demon energy bhar deti hai.",
  "label": "DEMONIC STRIKE BOND",
  "color": "#EC4899",
  "image": "v2-089.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho",
   "Esil"
  ]
 },
 {
  "startFrame": 32896,
  "endFrame": 33308,
  "line": "Gray Fang Monarch ka heir tha aur Esil Baran, White Flame Monarch ki successor maani jaati hai.",
  "label": "TWO HEIRS TOGETHER",
  "color": "#6D28D9",
  "image": "v2-090.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Monarch",
   "Esil",
   "Gray",
   "White"
  ]
 },
 {
  "startFrame": 33308,
  "endFrame": 33695,
  "line": "Jin-Woo akela ladta tha, lekin Su-Ho Monarchs ke heirs ko jodkar apni team bana raha tha.",
  "label": "SU-HO'S DIFFERENT PATH",
  "color": "#0EA5E9",
  "image": "v2-091.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho",
   "Jin-Woo",
   "Monarch"
  ]
 },
 {
  "startFrame": 33695,
  "endFrame": 34125,
  "line": "Korea ke paas Baek Yoonho aur Lim Tae-Gyu jaise S-rank hunters the, phir bhi Itarim ka agent pakda nahi gaya.",
  "label": "KOREA'S S-RANKS",
  "color": "#334155",
  "image": "v2-092.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Im"
  ]
 },
 {
  "startFrame": 34125,
  "endFrame": 34466,
  "line": "Phir System ka quest Su-Ho ko Korea se bahar Egypt ke ek pyramid field dungeon tak le gaya.",
  "label": "PYRAMID IN EGYPT",
  "color": "#D97706",
  "image": "v2-093.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "dungeon",
   "System",
   "quest"
  ]
 },
 {
  "startFrame": 34466,
  "endFrame": 34903,
  "line": "Pyramid ke andar America ki Scavenger Guild aur India ki Asura Guild dungeon par kabze ke liye lad rahi theen.",
  "label": "SCAVENGER VS ASURA",
  "color": "#92400E",
  "image": "v2-094.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "dungeon"
  ]
 },
 {
  "startFrame": 34903,
  "endFrame": 35264,
  "line": "Scavenger team ka leader A-rank tank Randolph tha, Asura ki taraf B-rank hunter Rio Singh khada tha.",
  "label": "RANDOLPH AND RIO",
  "color": "#78350F",
  "image": "v2-095.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 35264,
  "endFrame": 35578,
  "line": "Su-Ho quest ke liye andar ghusa to Randolph ne use bhi dushman samajhkar hamla kar diya.",
  "label": "THREE-WAY BRAWL",
  "color": "#DC2626",
  "image": "v2-096.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "quest"
  ]
 },
 {
  "startFrame": 35578,
  "endFrame": 35951,
  "line": "Ladai ke shor mein Randolph apni team lekar boss room ki taraf bhaaga, taaki dungeon pehle woh clear kare.",
  "label": "RANDOLPH RUSHES BOSS ROOM",
  "color": "#92400E",
  "image": "v2-097.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "dungeon"
  ]
 },
 {
  "startFrame": 35951,
  "endFrame": 36351,
  "line": "Boss room mein zanjeeron mein band ek dev jaisa monster tha — Ammut, maut ko khaane wala magarmachh.",
  "label": "AMMUT CHAINED",
  "color": "#166534",
  "image": "v2-098.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Ammut"
  ]
 },
 {
  "startFrame": 36351,
  "endFrame": 36665,
  "line": "Ammut ne apni hi zanjeerein todkar unhi se Scavenger hunters ko maarna shuru kar diya.",
  "label": "AMMUT BREAKS FREE",
  "color": "#14532D",
  "image": "v2-099.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Ammut"
  ]
 },
 {
  "startFrame": 36665,
  "endFrame": 37063,
  "line": "Randolph ke sabse taakatwar hamle bhi Ammut par asar nahi kar paaye, Ammut ne ek mukke mein use maar diya.",
  "label": "RANDOLPH KILLED",
  "color": "#7F1D1D",
  "image": "v2-100.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "Ammut"
  ]
 },
 {
  "startFrame": 37063,
  "endFrame": 37450,
  "line": "Phir Su-Ho Ammut ke saamne khada hua, aur System ne use bhi Su-Ho se kahin zyada taakatwar dikhaya.",
  "label": "SU-HO VS AMMUT",
  "color": "#166534",
  "image": "v2-101.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Ammut",
   "System"
  ]
 },
 {
  "startFrame": 37450,
  "endFrame": 37841,
  "line": "Ladai ke beech pyramid girne laga aur Rio Singh ki Asura team ko Su-Ho ne bahar nikalne mein madad ki.",
  "label": "PYRAMID COLLAPSE",
  "color": "#92400E",
  "image": "v2-102.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 37841,
  "endFrame": 38210,
  "line": "Su-Ho ne Ammut ko marne ke liye nahi chhoda, uski zanjeerein kholkar use apne saath jod liya.",
  "label": "AMMUT FREED",
  "color": "#0F766E",
  "image": "v2-103.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Ammut"
  ]
 },
 {
  "startFrame": 38210,
  "endFrame": 38574,
  "line": "Ammut Tarnak, Iron Body Monarch se juda heir tha, isliye uska jism lohe se bhi sakht tha.",
  "label": "IRON BODY HEIR",
  "color": "#78350F",
  "image": "v2-104.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Monarch",
   "Ammut"
  ],
  "stampText": "AMMUT"
 },
 {
  "startFrame": 38574,
  "endFrame": 38976,
  "line": "Ammut Su-Ho ka teacher ban gaya, lekin uski training itni sakht thi ki har din haddiyan tootne jaisi lagti thi.",
  "label": "HARSH TRAINING",
  "color": "#78350F",
  "image": "v2-105.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho",
   "Ammut"
  ]
 },
 {
  "startFrame": 38976,
  "endFrame": 39343,
  "line": "Ussi training se Su-Ho ka jism aur stamina itna badha ki woh A-rank level ke demons se takrane laga.",
  "label": "TRAINING PAYS OFF",
  "color": "#64748B",
  "image": "v2-106.jpg",
  "pos": "50% 40%",
  "motion": [
   "counter"
  ],
  "keywords": [
   "Su-Ho",
   "level"
  ],
  "counterFrom": 1,
  "counterTo": 25
 },
 {
  "startFrame": 39343,
  "endFrame": 39684,
  "line": "Gray ne bhi Ammut ke paas training ki, spoiled pup se woh asli shikaari wolf banta gaya.",
  "label": "GRAY TRAINS TOO",
  "color": "#475569",
  "image": "v2-107.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Gray",
   "Ammut"
  ]
 },
 {
  "startFrame": 39684,
  "endFrame": 40122,
  "line": "Rio Singh India wapas gaya aur Asura Guild ko bataya ki ek Korean hunter ne pyramid mein unki jaan bachayi.",
  "label": "RIO REPORTS BACK",
  "color": "#334155",
  "image": "v2-108.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Cha"
  ]
 },
 {
  "startFrame": 40122,
  "endFrame": 40444,
  "line": "Korea wapas aate hi airport par dungeon break hua aur apostle ka ek aur plan saamne aaya.",
  "label": "AIRPORT DUNGEON BREAK",
  "color": "#DC2626",
  "image": "v2-109.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "dungeon"
  ]
 },
 {
  "startFrame": 40444,
  "endFrame": 40830,
  "line": "Us plan ke peeche tha Tiel, Itarim ka apostle, jo Earth ke andar chhupkar stardust faila raha tha.",
  "label": "TIEL THE APOSTLE",
  "color": "#7F1D1D",
  "image": "v2-110.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Im",
   "Tiel",
   "stardust"
  ]
 },
 {
  "startFrame": 40830,
  "endFrame": 41221,
  "line": "Tiel apni asli taakat ke saath Earth par aa hi nahi sakta tha, isliye usne khud ko paanch tukdon mein baant diya.",
  "label": "FIVE FRAGMENTS",
  "color": "#991B1B",
  "image": "v2-111.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Tiel"
  ]
 },
 {
  "startFrame": 41221,
  "endFrame": 41659,
  "line": "Tiel ki khaas taakat thi amplification — woh kisi hunter ki power ko badha kar use apna hathiyaar bana sakta tha.",
  "label": "AMPLIFICATION POWER",
  "color": "#B91C1C",
  "image": "v2-112.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Tiel"
  ]
 },
 {
  "startFrame": 41659,
  "endFrame": 42021,
  "line": "Tiel ka naya roop tha Park Do-Jin, jise Korea mein officially S-rank hunter maana jaata tha.",
  "label": "PARK DO-JIN",
  "color": "#111827",
  "image": "v2-113.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Tiel"
  ],
  "stampText": "PARK DO-JIN"
 },
 {
  "startFrame": 42021,
  "endFrame": 42389,
  "line": "Sochho, dushman khud S-rank hunter bankar Association ke andar baitha tha aur kisi ko shak nahi tha.",
  "label": "ENEMY INSIDE ASSOCIATION",
  "color": "#7F1D1D",
  "image": "v2-114.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 42389,
  "endFrame": 42741,
  "line": "Doosri taraf Lee Minsung chhupkar apni stardust factory chala raha tha, jahan demons kaam karte the.",
  "label": "MINSUNG'S FACTORY",
  "color": "#7C2D12",
  "image": "v2-115.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Cha",
   "Minsung",
   "stardust"
  ]
 },
 {
  "startFrame": 42741,
  "endFrame": 43114,
  "line": "Su-Ho ne factory ka suraag lagaya aur andar ghuskar A-rank demon Murmu ko ek hamle mein hara diya.",
  "label": "SU-HO RAIDS FACTORY",
  "color": "#F97316",
  "image": "v2-116.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 43114,
  "endFrame": 43443,
  "line": "Usne poori stardust factory tabah kar di, lekin Lee Minsung khud wahan se nikal gaya.",
  "label": "FACTORY DESTROYED",
  "color": "#991B1B",
  "image": "v2-117.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Minsung",
   "stardust"
  ]
 },
 {
  "startFrame": 43443,
  "endFrame": 43824,
  "line": "Phir Hunters Association ne Paju field dungeon mein raid plan ki taaki Lee Minsung ke khilaf saboot mile.",
  "label": "PAJU RAID PLANNED",
  "color": "#2563EB",
  "image": "v2-118.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Minsung",
   "dungeon"
  ]
 },
 {
  "startFrame": 43824,
  "endFrame": 44193,
  "line": "Su-Ho bhi Paju raid mein gaya, kyunki stardust ka suraag seedha Itarim ke apostle tak jaata tha.",
  "label": "SU-HO JOINS PAJU RAID",
  "color": "#0F766E",
  "image": "v2-119.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho",
   "Im",
   "stardust"
  ]
 },
 {
  "startFrame": 44193,
  "endFrame": 44544,
  "line": "Paju dungeon ke andar Su-Ho ki pehli mulaqat Park Do-Jin se hui, dono ne ek doosre ko parkha.",
  "label": "MEETING PARK DO-JIN",
  "color": "#111827",
  "image": "v2-120.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "dungeon"
  ]
 },
 {
  "startFrame": 44544,
  "endFrame": 44861,
  "line": "Su-Ho ne Park Do-Jin se stardust aur apostle ke baare mein seedhe sawaal poochhe.",
  "label": "SU-HO QUESTIONS DO-JIN",
  "color": "#475569",
  "image": "v2-121.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "stardust"
  ]
 },
 {
  "startFrame": 44861,
  "endFrame": 45190,
  "line": "Park Do-Jin muskurakar baat taal gaya, lekin Su-Ho ko uspar shak pakka ho gaya tha.",
  "label": "DO-JIN SMILES IT OFF",
  "color": "#7F1D1D",
  "image": "v2-122.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 45190,
  "endFrame": 45519,
  "line": "Tabhi Lee Minsung khud Paju dungeon mein saamne aaya aur Su-Ho se ladai shuru ho gayi.",
  "label": "LEE MINSUNG APPEARS",
  "color": "#DC2626",
  "image": "v2-123.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Su-Ho",
   "Minsung",
   "dungeon"
  ]
 },
 {
  "startFrame": 45519,
  "endFrame": 45941,
  "line": "Ladai mein Tiel ne Lee Minsung ke shareer par kabza kiya aur amplification se uski taakat S-rank level tak badha di.",
  "label": "POSSESSED MINSUNG",
  "color": "#B91C1C",
  "image": "v2-124.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Minsung",
   "Tiel",
   "level"
  ]
 },
 {
  "startFrame": 45941,
  "endFrame": 46327,
  "line": "Ye Su-Ho ki ab tak ki sabse khatarnaak ladai thi, kyunki saamne ek S-rank level ka possessed hunter tha.",
  "label": "HARDEST FIGHT YET",
  "color": "#7F1D1D",
  "image": "v2-125.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Su-Ho",
   "level"
  ]
 },
 {
  "startFrame": 46327,
  "endFrame": 46772,
  "line": "Su-Ho ne Gray ke saath Beast Possession use ki, uske baal safed ho gaye aur senses janwar jaise tez ho gaye.",
  "label": "BEAST POSSESSION AGAIN",
  "color": "#F8FAFC",
  "image": "v2-126.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Gray"
  ]
 },
 {
  "startFrame": 46772,
  "endFrame": 47106,
  "line": "Esil ki Demonic Strike ne us hamle ko fatal bana diya jo possessed Lee Minsung ko laga.",
  "label": "DEMONIC STRIKE LANDS",
  "color": "#EC4899",
  "image": "v2-127.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Esil",
   "Minsung"
  ]
 },
 {
  "startFrame": 47106,
  "endFrame": 47439,
  "line": "Aakhir Su-Ho ne possessed Lee Minsung ko maar diya, lekin Tiel ka asal roop phir bhi bach nikla.",
  "label": "MINSUNG KILLED",
  "color": "#111827",
  "image": "v2-128.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Su-Ho",
   "Minsung",
   "Tiel"
  ],
  "stampText": "MINSUNG DEAD"
 },
 {
  "startFrame": 47439,
  "endFrame": 47736,
  "line": "Us ladai mein apostle ke hamle se Su-Ho ka System corrupt ho gaya tha.",
  "label": "SYSTEM CORRUPTED",
  "color": "#DC2626",
  "image": "v2-129.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Su-Ho",
   "System"
  ]
 },
 {
  "startFrame": 47736,
  "endFrame": 48109,
  "line": "Bahari duniya ke liye Su-Ho Lee Minsung ke murder ka suspect ban gaya, kyunki sach koi jaanta nahi tha.",
  "label": "MURDER SUSPECT",
  "color": "#334155",
  "image": "v2-130.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Su-Ho",
   "Minsung"
  ],
  "stampText": "SUSPECT"
 },
 {
  "startFrame": 48109,
  "endFrame": 48434,
  "line": "Yoo Jinho aur Woo Jinchul dono ko yakeen tha Su-Ho bekasoor hai, woh uske liye khade ho gaye.",
  "label": "JINHO AND JINCHUL DEFEND HIM",
  "color": "#0F766E",
  "image": "v2-131.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 48434,
  "endFrame": 48815,
  "line": "Jeet ke baad Su-Ho ke mann mein sawaal utha — woh maa ko dhoondh raha tha, lekin uska apna maksad kya tha?",
  "label": "SU-HO'S OWN QUESTION",
  "color": "#9D174D",
  "image": "v2-132.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 48815,
  "endFrame": 49165,
  "line": "Su-Ho ko drawing pasand thi, woh sirf papa ki copy nahi, apni pehchan wala insaan banna chahta tha.",
  "label": "DRAWING, NOT JUST FIGHTING",
  "color": "#0EA5E9",
  "image": "v2-133.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Cha"
  ]
 },
 {
  "startFrame": 49165,
  "endFrame": 49496,
  "line": "Tabhi corrupt System ne use Advancement Quest mein kheench liya, jahan se nikalna aasan nahi tha.",
  "label": "ADVANCEMENT QUEST",
  "color": "#2563EB",
  "image": "v2-134.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "System",
   "quest"
  ],
  "overlayText": "ADVANCEMENT QUEST"
 },
 {
  "startFrame": 49496,
  "endFrame": 49816,
  "line": "Quest ek vishaal labyrinth tha, jahan har raasta ek naye khatre ki taraf jaata tha.",
  "label": "THE LABYRINTH",
  "color": "#111827",
  "image": "v2-135.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "quest"
  ]
 },
 {
  "startFrame": 49816,
  "endFrame": 50149,
  "line": "Wahan Su-Ho ko apne hi doosre versions se ladna pada, har version usse zyada tajurbe wala tha.",
  "label": "FIGHTING HIMSELF",
  "color": "#6D28D9",
  "image": "v2-136.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 50149,
  "endFrame": 50585,
  "line": "Ek version chhota bachcha Su-Ho tha, lekin uski Ruler's Authority itni taakatwar thi ki woh cheezon ko mita sakta tha.",
  "label": "BABY SU-HO VERSION",
  "color": "#8B5CF6",
  "image": "v2-137.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Cha"
  ]
 },
 {
  "startFrame": 50585,
  "endFrame": 50899,
  "line": "Doosra version Soul Striker class wala Su-Ho tha, level 99 ki taakat ke saath.",
  "label": "SOUL STRIKER LEVEL 99",
  "color": "#7C3AED",
  "image": "v2-138.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake"
  ],
  "keywords": [
   "Su-Ho",
   "level"
  ]
 },
 {
  "startFrame": 50899,
  "endFrame": 51263,
  "line": "Sabse aakhri version ek aur timeline ka Su-Ho tha, jaise kisi doosri kahani se aaya ho.",
  "label": "NOVEL SU-HO",
  "color": "#312E81",
  "image": "v2-139.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Im"
  ]
 },
 {
  "startFrame": 51263,
  "endFrame": 51613,
  "line": "Su-Ho us labyrinth mein sainkadon baar mara, har baar quest use phir zinda karke khada kar deta tha.",
  "label": "HUNDREDS OF DEATHS",
  "color": "#DC2626",
  "image": "v2-140.jpg",
  "pos": "50% 40%",
  "motion": [
   "counter"
  ],
  "keywords": [
   "Su-Ho",
   "quest"
  ],
  "counterFrom": 1,
  "counterTo": 25
 },
 {
  "startFrame": 51613,
  "endFrame": 51932,
  "line": "Usne mar-mar kar poore labyrinth ka map zameen par banaya, tab jaakar sahi raasta mila.",
  "label": "MAPPING THE LABYRINTH",
  "color": "#F59E0B",
  "image": "v2-141.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 51932,
  "endFrame": 52225,
  "line": "Usne knight-grade shadow soldier ko gauntlet aur boots mein badalkar ladna seekha.",
  "label": "SHADOW GAUNTLET",
  "color": "#312E81",
  "image": "v2-142.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines",
   "particles"
  ],
  "keywords": [
   "Shadow"
  ]
 },
 {
  "startFrame": 52225,
  "endFrame": 52589,
  "line": "Bahar Beru, Esil aur Gray teen hafte tak uska intezaar karte rahe, unhe laga Su-Ho mar gaya.",
  "label": "THREE WEEKS OUTSIDE",
  "color": "#475569",
  "image": "v2-143.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Beru",
   "Esil",
   "Gray"
  ]
 },
 {
  "startFrame": 52589,
  "endFrame": 52933,
  "line": "Labyrinth jeetne par Su-Ho ko title mila — Champion of Adversary, museebat ko haraane wala.",
  "label": "CHAMPION OF ADVERSARY",
  "color": "#D97706",
  "image": "v2-144.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "Su-Ho",
   "Cha"
  ],
  "overlayText": "CHAMPION"
 },
 {
  "startFrame": 52933,
  "endFrame": 53345,
  "line": "Phir System ne teen classes diye — Heir of the Shadow, Soul Striker, aur ek unknown question-mark class.",
  "label": "THREE CLASSES",
  "color": "#2563EB",
  "image": "v2-145.jpg",
  "pos": "50% 40%",
  "motion": [
   "system"
  ],
  "keywords": [
   "Shadow",
   "System",
   "quest"
  ],
  "overlayText": "CHOOSE ONE"
 },
 {
  "startFrame": 53345,
  "endFrame": 53701,
  "line": "Su-Ho ne ek class chunne se mana kar diya aur kaha, itni baar marne ke badle mujhe teeno chahiye.",
  "label": "ALL THREE DEMANDED",
  "color": "#7C3AED",
  "image": "v2-146.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Su-Ho",
   "Cha"
  ],
  "stampText": "ALL THREE"
 },
 {
  "startFrame": 53701,
  "endFrame": 54036,
  "line": "System ko jhukna pada, teeno classes milkar nayi class bani — Irregular: The White Shadow.",
  "label": "IRREGULAR: WHITE SHADOW",
  "color": "#F8FAFC",
  "image": "v2-147.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Shadow",
   "System",
   "White"
  ],
  "stampText": "WHITE SHADOW"
 },
 {
  "startFrame": 54036,
  "endFrame": 54367,
  "line": "Is class ki skill thi Shadow Creation — shadow soldiers ko hathiyaar aur items mein badalna.",
  "label": "SHADOW CREATION",
  "color": "#111827",
  "image": "v2-148.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Shadow"
  ]
 },
 {
  "startFrame": 54367,
  "endFrame": 54742,
  "line": "Beru hairaan reh gaya, kyunki Shadow Creation woh skill thi jo Jin-Woo ne bhi kabhi use nahi ki thi.",
  "label": "BEYOND JIN-WOO",
  "color": "#111827",
  "image": "v2-149.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Jin-Woo",
   "Shadow",
   "Beru"
  ]
 },
 {
  "startFrame": 54742,
  "endFrame": 55125,
  "line": "Season 1 ke end tak Su-Ho level 42 tak pahuncha tha, E-rank wale jhooth se kahin aage.",
  "label": "LEVEL 42",
  "color": "#0EA5E9",
  "image": "v2-150.jpg",
  "pos": "50% 40%",
  "motion": [
   "counter"
  ],
  "keywords": [
   "Su-Ho",
   "Cha",
   "level"
  ],
  "counterFrom": 1,
  "counterTo": 42
 },
 {
  "startFrame": 55125,
  "endFrame": 55475,
  "line": "Su-Ho quest se lauta to bahar ek vishaal gate khula tha jise Tiel control kar raha tha.",
  "label": "RETURN TO A MASSIVE GATE",
  "color": "#991B1B",
  "image": "v2-151.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Su-Ho",
   "Tiel",
   "gate",
   "quest"
  ]
 },
 {
  "startFrame": 55475,
  "endFrame": 55856,
  "line": "Us gate ki wajah se kai low-rank hunters mar chuke the, aur Tiel Su-Ho ki nayi taakat dekh kar chaunk gaya.",
  "label": "LOW-RANK HUNTERS DEAD",
  "color": "#7F1D1D",
  "image": "v2-152.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Cha",
   "Tiel",
   "gate"
  ]
 },
 {
  "startFrame": 55856,
  "endFrame": 56229,
  "line": "Udhar India mein Thomas Andre Asura Guild ke Rio Singh aur uske saathiyon ko peet raha tha.",
  "label": "THOMAS ANDRE IN INDIA",
  "color": "#B45309",
  "image": "v2-153.jpg",
  "pos": "50% 40%",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Thomas"
  ]
 },
 {
  "startFrame": 56229,
  "endFrame": 56671,
  "line": "Thomas Andre Scavenger Guild ka malik hai, woh Egypt mein mari apni team ka badla Su-Ho se lena chahta tha.",
  "label": "THOMAS WANTS SU-HO",
  "color": "#92400E",
  "image": "v2-154.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom",
   "particles"
  ],
  "keywords": [
   "Su-Ho",
   "Thomas",
   "Cha"
  ]
 },
 {
  "startFrame": 56671,
  "endFrame": 57037,
  "line": "America ka sabse taakatwar hunter Korea ki taraf badh raha tha, aur Su-Ho uske nishaane par tha.",
  "label": "STRONGEST HUNTER COMING",
  "color": "#78350F",
  "image": "v2-155.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho"
  ]
 },
 {
  "startFrame": 57037,
  "endFrame": 57433,
  "line": "Aur aakhri panel mein barf se dhaki duniya ke gate se ek aurat bahar nikli — Cha Hae-In wapas aa gayi thi.",
  "label": "CHA HAE-IN RETURNS",
  "color": "#EC4899",
  "image": "v2-156.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Cha",
   "Hae-In",
   "gate"
  ]
 },
 {
  "startFrame": 57433,
  "endFrame": 57751,
  "line": "Uske saath Jin-Woo ka wyvern Kaisel bhi tha, jo ab ek poora dragon ban chuka tha.",
  "label": "KAISEL THE DRAGON",
  "color": "#1E3A8A",
  "image": "v2-157.jpg",
  "pos": "50% 40%",
  "motion": [
   "speedlines"
  ],
  "keywords": [
   "Jin-Woo"
  ]
 },
 {
  "startFrame": 57751,
  "endFrame": 58203,
  "line": "Su-Ho ke paas ab Gray, Esil, Ammut aur Beru ki team thi, lekin saamne Itarim gods ki poori fauj thi.",
  "label": "THE TEAM VS GODS",
  "color": "#7C3AED",
  "image": "v2-158.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Su-Ho",
   "Beru",
   "Esil",
   "Gray",
   "Ammut",
   "Im"
  ]
 },
 {
  "startFrame": 58203,
  "endFrame": 58595,
  "line": "Kya maa se mulaqat hogi, kya Thomas Andre se ladai hogi — ye sawaal Season 2 ke liye chhod diye gaye.",
  "label": "SEASON 2 QUESTION",
  "color": "#111827",
  "image": "v2-159.jpg",
  "pos": "50% 40%",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Thomas"
  ]
 },
 {
  "startFrame": 58595,
  "endFrame": 59023,
  "line": "Comment karke batao, White Shadow Su-Ho aage chalkar Jin-Woo se zyada taakatwar banega ya nahi?",
  "label": "COMMENT KARO",
  "color": "#F59E0B",
  "image": "v2-160.jpg",
  "pos": "50% 40%",
  "motion": [
   "stamp"
  ],
  "keywords": [
   "Su-Ho",
   "Jin-Woo",
   "Shadow",
   "Cha",
   "White"
  ],
  "stampText": "COMMENT KARO"
 }
];

export const TOTAL_FRAMES: number =
  SCENES.length > 0 ? SCENES[SCENES.length - 1].endFrame : 60;
