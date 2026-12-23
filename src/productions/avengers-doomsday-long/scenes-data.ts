// Data for AvengersDoomsdayLong. SCENES is generated from
// ~/workspace/avengers_doomsday/scenes.json + VO durations by
// build_data_audio.py (see ~/workspace/avengers_doomsday/PIPELINE.md);
// the generator keeps this type header and replaces only the array +
// TOTAL_FRAMES below. Placeholder scenes until script/images land.

/**
 * Motion kinds (each needs its own distinct SFX event, GLOBAL_RULES §6):
 * - zoom/calm : full-bleed still push-in/pull-out only
 * - rings     : expanding concentric multiverse rings from the scene focal point
 * - timeline  : timeline rail pulses + node flare (rail itself always runs)
 * - orbit     : orbiting timeline shards/dots around the focal point
 * - portal    : rotating dashed portal ring + glitch slices
 * - shake     : impact shake at scene start
 * - flash     : green-white flash at scene start
 * - alert     : TVA-style file card overlay (headline = overlayText ?? label)
 * - counter   : counter overlay (counterFrom -> counterTo, counterLabel)
 * - seal      : circular DOOM seal stamp (text = stampText ?? label)
 */
export type MotionKind =
  | 'zoom' | 'calm' | 'rings' | 'timeline' | 'orbit' | 'portal'
  | 'shake' | 'flash' | 'alert' | 'counter' | 'seal';

/** Layout rotates per scene so no two neighbours share a template. */
export type LayoutKind = 'ring-left' | 'ring-right' | 'timeline-map' | 'orbit-center';

export interface DoomScene {
  startFrame: number;
  endFrame: number;
  /** VO line (caption spelling) — captions derive from it. */
  line: string;
  /** Node tag on the timeline rail, e.g. 'DOOM — LATVERIA'. */
  label: string;
  /** Timeline node id shown on the rail, e.g. 'EARTH-616'. */
  node: string;
  color: string;
  /** Image file name under public/avengers-doomsday-long/. */
  image: string;
  /** CSS object-position keeping the subject in frame. */
  pos: string;
  layout: LayoutKind;
  motion: MotionKind | MotionKind[];
  keywords?: string[];
  overlayText?: string;
  counterFrom?: number;
  counterTo?: number;
  counterLabel?: string;
  stampText?: string;
}

export const SCENES: DoomScene[] = [
 {
  "startFrame": 0,
  "endFrame": 266,
  "line": "Tony ka chehra, lekin is baar hero nahi — Doom bankar wapas?",
  "label": "ROBERT DOWNEY JR AS VICTOR",
  "node": "HOOK",
  "color": "#22c55e",
  "image": "doom_rdj_10_doctor_doom_robert_downey_jr.jpg",
  "pos": "50% 16%",
  "layout": "ring-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": [
   "Doom",
   "Tony"
  ]
 },
 {
  "startFrame": 266,
  "endFrame": 581,
  "line": "Avengers: Doomsday sirf ek film nahi, teen Earths ka takraav ban sakta hai.",
  "label": "THREE EARTH GLOBES LABELLED EARTH616",
  "node": "HOOK",
  "color": "#dc2626",
  "image": "avengers_teams_10_avengers_doomsday_cast.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": [
   "Doom",
   "Doomsday",
   "Avengers"
  ]
 },
 {
  "startFrame": 581,
  "endFrame": 849,
  "line": "Lekin fake spoiler nahi milega; jo confirm hai wahi, theory ko theory bolenge.",
  "label": "ONSCREEN STAMP READING CONFIRMED BESIDE",
  "node": "HOOK",
  "color": "#38bdf8",
  "image": "secret_wars_06_secret_wars_comic_cover.jpg",
  "pos": "50% 16%",
  "layout": "ring-right",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "HOOK — ONSCREEN STAMP "
 },
 {
  "startFrame": 849,
  "endFrame": 1122,
  "line": "Kahani samajhne ke liye pehle mutants wali duniya tak peeche chalna padega.",
  "label": "ORIGINAL XMEN TEAM LINEUP FROM",
  "node": "HOOK",
  "color": "#a855f7",
  "image": "xmen_legacy_05_x_men_legacy_team.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 1122,
  "endFrame": 1377,
  "line": "Phir Captain America, Infinity Stones aur waqt-chori ka bojh aayega.",
  "label": "STEVE ROGERS SHIELD BESIDE SIX",
  "node": "HOOK",
  "color": "#f59e0b",
  "image": "endgame_04_captain_america_mjolnir_endgame.webp",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 1377,
  "endFrame": 1736,
  "line": "Loki ne timeline kholi, Strange ne darwaze kamzor kiye, incursions ne khatra dikhaya.",
  "label": "LOKI HOLDING BRANCHING TIMELINES BESIDE",
  "node": "HOOK",
  "color": "#2dd4bf",
  "image": "multiverse_madness_01_doctor_strange_multiverse_of_madness_poster.webp",
  "pos": "50% 16%",
  "layout": "timeline-map",
  "motion": [
   "timeline"
  ],
  "keywords": [
   "timeline",
   "Loki",
   "incursion"
  ]
 },
 {
  "startFrame": 1736,
  "endFrame": 2052,
  "line": "Fantastic Four apni Earth se aaye, X-Men apni Earth se judne wale hain.",
  "label": "FANTASTIC FOUR SHIP WITH 4",
  "node": "HOOK",
  "color": "#ef4444",
  "image": "fantastic_four_12_johnny_storm_human_torch.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": [
   "Fantastic"
  ]
 },
 {
  "startFrame": 2052,
  "endFrame": 2345,
  "line": "Aakhir mein sawal ek hi hoga: Doom bachayega, ya sab par raaj karega?",
  "label": "DOCTOR DOOM SILHOUETTE OVER THREE",
  "node": "HOOK",
  "color": "#3b82f6",
  "image": "doom_rdj_09_doctor_doom_latveria_throne.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "alert"
  ],
  "keywords": [
   "Doom"
  ],
  "overlayText": "HOOK — DOCTOR DOOM SILHOUE"
 },
 {
  "startFrame": 2345,
  "endFrame": 2678,
  "line": "X-Men (2000) mein mutants paidaishi powers ke saath duniya se chhup kar jeete thay.",
  "label": "MUTANT STUDENTS HIDING THEIR POWERS",
  "node": "X-MEN / X2",
  "color": "#10b981",
  "image": "xmen_legacy_14_professor_x_patrick_stewart.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 2678,
  "endFrame": 2953,
  "line": "Charles Xavier ne school banaya jahan mutant bachche surakshit seekh sakte thay.",
  "label": "CHARLES XAVIER IN WHEELCHAIR OUTSIDE",
  "node": "X-MEN / X2",
  "color": "#8b5cf6",
  "image": "xmen_legacy_07_professor_x_patrick_stewart.png",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 2953,
  "endFrame": 3244,
  "line": "Erik Lehnsherr, yani Magneto, insaanon par bharosa karne ko tayyar nahi tha.",
  "label": "MAGNETO IN HELMET LEVITATING METAL",
  "node": "X-MEN / X2",
  "color": "#7dd3fc",
  "image": "xmen_legacy_01_magneto_ian_mckellen.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "counter"
  ],
  "keywords": [],
  "counterFrom": 1,
  "counterTo": 30,
  "counterLabel": "STONES"
 },
 {
  "startFrame": 3244,
  "endFrame": 3609,
  "line": "Logan, yani Wolverine, apni khoi hui yaadon aur adamantium panjon ke saath aaya.",
  "label": "WOLVERINE EXTENDING ADAMANTIUM CLAWS IN",
  "node": "X-MEN / X2",
  "color": "#b91c1c",
  "image": "deadpool_wolverine_07_wolverine_hugh_jackman_yellow_suit.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 3609,
  "endFrame": 3863,
  "line": "Rogue ki power doosron ki taqat aur yaadein kheench leti thi.",
  "label": "ROGUE TOUCHING WOLVERINE AND ABSORBING",
  "node": "X-MEN / X2",
  "color": "#22c55e",
  "image": "deadpool_wolverine_04_deadpool_and_wolverine_poster.jpg",
  "pos": "50% 16%",
  "layout": "ring-left",
  "motion": [
   "timeline",
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 3863,
  "endFrame": 4187,
  "line": "Magneto ki machine har insaan ko mutant banana chahti thi, chahe jaan jaye.",
  "label": "MAGNETOS MUTATION MACHINE ATOP STATUE",
  "node": "X-MEN / X2",
  "color": "#dc2626",
  "image": "xmen_legacy_12_magneto_ian_mckellen.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 4187,
  "endFrame": 4500,
  "line": "X2 mein William Stryker ne mutants ko khatm karne ki saazish chalayi.",
  "label": "WILLIAM STRYKER RAIDING XAVIERS SCHOOL",
  "node": "X-MEN / X2",
  "color": "#38bdf8",
  "image": "xmen_legacy_16_mystique_rebecca_romijn.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 4500,
  "endFrame": 4818,
  "line": "Cerebro ko hathiyaar banakar Xavier se saare mutants marwane ki koshish hui.",
  "label": "XAVIER WEARING CEREBRO HELMET IN",
  "node": "X-MEN / X2",
  "color": "#a855f7",
  "image": "xmen_legacy_10_jean_grey_famke_janssen.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 4818,
  "endFrame": 5049,
  "line": "Jean Grey ne baadh rok kar team ko bachaya, khud peeche reh gayi.",
  "label": "JEAN GREY HOLDING BACK FLOODWATER",
  "node": "X-MEN / X2",
  "color": "#f59e0b",
  "image": "xmen_legacy_02_jean_grey_famke_janssen.webp",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 5049,
  "endFrame": 5357,
  "line": "Is purani X-Men duniya ko baad mein Earth-10005 kaha gaya.",
  "label": "EARTH GLOBE LABELLED EARTH10005 WITH",
  "node": "X-MEN / X2",
  "color": "#2dd4bf",
  "image": "xmen_legacy_09_mystique_rebecca_romijn.jpg",
  "pos": "50% 16%",
  "layout": "timeline-map",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 5357,
  "endFrame": 5725,
  "line": "Isi liye Doomsday mein purane X-Men chehre sirf nostalgia nahi, alag Earth ka saboot hain.",
  "label": "CLASSIC XMEN FACES BESIDE EARTH10005",
  "node": "X-MEN / X2",
  "color": "#ef4444",
  "image": "xmen_legacy_11_beast_kelsey_grammer.png",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": [
   "Doom",
   "Doomsday"
  ]
 },
 {
  "startFrame": 5725,
  "endFrame": 6042,
  "line": "Mutants ka masla hamesha ek raha: duniya unhe apnayegi ya mita degi?",
  "label": "MUTANT CHILD FACING PROTEST CROWD",
  "node": "X-MEN / X2",
  "color": "#3b82f6",
  "image": "xmen_legacy_03_nightcrawler_alan_cumming.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 6042,
  "endFrame": 6373,
  "line": "Captain America: The First Avenger mein kamzor Steve Rogers super-soldier bana.",
  "label": "SKINNY STEVE ROGERS INSIDE SUPERSOLDIER",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#10b981",
  "image": "first_avenger_02_steve_rogers_captain_america_first_avenger.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 6373,
  "endFrame": 6631,
  "line": "Super-soldier serum ne uske shareer ko badla, dil wahi rakha.",
  "label": "STEVE ROGERS EMERGING TRANSFORMED FROM",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#8b5cf6",
  "image": "first_avenger_01_steve_rogers_captain_america_first_avenger.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 6631,
  "endFrame": 6876,
  "line": "Red Skull ne Tesseract se Hydra ke hathiyaar chalaye.",
  "label": "RED SKULL HOLDING GLOWING BLUE",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#7dd3fc",
  "image": "secret_wars_08_molecule_man.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "alert"
  ],
  "keywords": [],
  "overlayText": "CAPTAIN AMERICA: THE FIRST"
 },
 {
  "startFrame": 6876,
  "endFrame": 7182,
  "line": "Tesseract asal mein Space Stone tha, jagah ke niyam todne wali shakti.",
  "label": "BLUE SPACE STONE GLOWING INSIDE",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#b91c1c",
  "image": "xmen_legacy_15_storm_halle_berry.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "alert"
  ],
  "keywords": [],
  "overlayText": "CAPTAIN AMERICA: THE FIRST"
 },
 {
  "startFrame": 7182,
  "endFrame": 7415,
  "line": "Steve ne jahaz barf mein giraya taaki sheher bach jayein.",
  "label": "STEVE ROGERS CRASHING HYDRA BOMBER",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#22c55e",
  "image": "first_avenger_03_first_avenger_poster.webp",
  "pos": "50% 16%",
  "layout": "ring-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 7415,
  "endFrame": 7631,
  "line": "Woh lagbhag sattar saal barf mein soya raha.",
  "label": "STEVE ROGERS FROZEN IN ICE",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#dc2626",
  "image": "first_avenger_06_peggy_carter_first_avenger.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 7631,
  "endFrame": 7929,
  "line": "Jaagkar usne paya ke uski duniya, dost aur waqt peeche chhoot gaye.",
  "label": "STEVE ROGERS RUNNING INTO MODERN",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#38bdf8",
  "image": "first_avenger_04_peggy_carter_first_avenger.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 7929,
  "endFrame": 8191,
  "line": "Shield uske liye sirf hathiyaar nahi, zimmedari ka nishaan ban gaya.",
  "label": "CAPTAIN AMERICA VIBRANIUM SHIELD CLOSEUP",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#a855f7",
  "image": "endgame_05_captain_america_mjolnir_endgame.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 8191,
  "endFrame": 8512,
  "line": "Steve ki kahani Doomsday tak is liye important hai kyunki woh waqt se lad chuka hai.",
  "label": "OLD STEVE ROGERS HANDING SHIELD",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#f59e0b",
  "image": "endgame_06_steve_rogers_old_endgame.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "seal"
  ],
  "keywords": [
   "Doom",
   "Doomsday"
  ],
  "stampText": "CAPTAIN AMERICA: THE F"
 },
 {
  "startFrame": 8512,
  "endFrame": 8820,
  "line": "Theory hai ke uski wapsi Doom ke plan se takrayegi, confirm plot abhi nahi.",
  "label": "THEORY TAG OVER STEVE ROGERS",
  "node": "CAPTAIN AMERICA: THE FIRST AVENGER",
  "color": "#2dd4bf",
  "image": "doom_rdj_04_robert_downey_jr_doctor_doom_reveal.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "timeline"
  ],
  "keywords": [
   "Doom"
  ]
 },
 {
  "startFrame": 8820,
  "endFrame": 9078,
  "line": "The Avengers mein Loki Tesseract lekar Earth par aaya.",
  "label": "LOKI ARRIVING THROUGH TESSERACT PORTAL",
  "node": "THE AVENGERS",
  "color": "#ef4444",
  "image": "thunderbolts_03_ghost_ava_starr.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "orbit"
  ],
  "keywords": [
   "Avengers",
   "Loki"
  ]
 },
 {
  "startFrame": 9078,
  "endFrame": 9321,
  "line": "Usne Chitauri sena ke liye New York ke upar portal khola.",
  "label": "CHITAURI ARMY POURING THROUGH PORTAL",
  "node": "THE AVENGERS",
  "color": "#3b82f6",
  "image": "avengers_teams_04_hawkeye_clint_barton.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "timeline"
  ],
  "keywords": [
   "portal"
  ]
 },
 {
  "startFrame": 9321,
  "endFrame": 9737,
  "line": "Iron Man, Captain America, Thor, Hulk, Black Widow aur Hawkeye pehli baar ek team bane.",
  "label": "SIX ORIGINAL AVENGERS STANDING IN",
  "node": "THE AVENGERS",
  "color": "#10b981",
  "image": "avengers_teams_05_avengers_team_original.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Iron",
   "Thor",
   "Hulk"
  ]
 },
 {
  "startFrame": 9737,
  "endFrame": 9981,
  "line": "Tony ne missile ko portal ke paar bhejkar sheher bachaya.",
  "label": "IRON MAN CARRYING NUCLEAR MISSILE",
  "node": "THE AVENGERS",
  "color": "#8b5cf6",
  "image": "avengers_teams_01_iron_man_tony_stark.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "alert"
  ],
  "keywords": [
   "Tony",
   "portal"
  ],
  "overlayText": "THE AVENGERS — IRON MAN CA"
 },
 {
  "startFrame": 9981,
  "endFrame": 10280,
  "line": "Loki hara, lekin Tesseract aur Mind Stone ki kahani yahin khatm nahi hui.",
  "label": "DEFEATED LOKI BESIDE TESSERACT CASE",
  "node": "THE AVENGERS",
  "color": "#7dd3fc",
  "image": "secret_wars_05_beyonder_secret_wars.jpg",
  "pos": "50% 16%",
  "layout": "ring-right",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Loki"
  ]
 },
 {
  "startFrame": 10280,
  "endFrame": 10591,
  "line": "Avengers ka matlab tab saaf hua: akele na jeet sako to saath lado.",
  "label": "AVENGERS ASSEMBLING BACKTOBACK AGAINST CHITA",
  "node": "THE AVENGERS",
  "color": "#b91c1c",
  "image": "avengers_teams_08_avengers_team_original.webp",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Avengers"
  ]
 },
 {
  "startFrame": 10591,
  "endFrame": 10857,
  "line": "Yahi team aage chal kar Thanos ke saamne tootegi bhi aur judegi bhi.",
  "label": "ORIGINAL AVENGERS FACING THANOS SILHOUETTE",
  "node": "THE AVENGERS",
  "color": "#22c55e",
  "image": "avengers_teams_07_hulk_bruce_banner.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "counter"
  ],
  "keywords": [],
  "counterFrom": 1,
  "counterTo": 30,
  "counterLabel": "STONES"
 },
 {
  "startFrame": 10857,
  "endFrame": 11123,
  "line": "Aur yahi Loki aage timeline ka sabse bada rakhwala banega.",
  "label": "LOKI IN TVA JACKET LOOKING",
  "node": "THE AVENGERS",
  "color": "#dc2626",
  "image": "fantastic_four_01_reed_richards_mister_fantastic.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "flash"
  ],
  "keywords": [
   "timeline",
   "Loki"
  ]
 },
 {
  "startFrame": 11123,
  "endFrame": 11454,
  "line": "Avengers: Infinity War mein Thanos chhe Infinity Stones ikattha karne nikla.",
  "label": "THANOS WEARING INFINITY GAUNTLET WITH",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#38bdf8",
  "image": "endgame_09_thanos_endgame.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "timeline",
   "rings"
  ],
  "keywords": [
   "Avengers"
  ]
 },
 {
  "startFrame": 11454,
  "endFrame": 11775,
  "line": "Space, Power, Reality, Soul, Time aur Mind — har stone ek niyam tha.",
  "label": "SIX INFINITY STONES LABELLED SPACE",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#a855f7",
  "image": "infinity_war_05_avengers_infinity_war_poster.jpg",
  "pos": "50% 16%",
  "layout": "orbit-center",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 11775,
  "endFrame": 12072,
  "line": "Doctor Strange ne Time Stone bachane ke liye Tony ki jaan ki shart rakhi.",
  "label": "DOCTOR STRANGE OFFERING TIME STONE",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#f59e0b",
  "image": "infinity_war_03_doctor_strange_infinity_war.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "rings"
  ],
  "keywords": [
   "Tony"
  ]
 },
 {
  "startFrame": 12072,
  "endFrame": 12366,
  "line": "Wanda ne Vision ko khud khatm kiya, phir Thanos ne waqt peeche kar diya.",
  "label": "WANDA DESTROYING MIND STONE IN",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#2dd4bf",
  "image": "infinity_war_04_thanos_wakanda.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 12366,
  "endFrame": 12634,
  "line": "Thor ka Stormbreaker Thanos ko rokne ke qareeb pahuncha, sirf qareeb.",
  "label": "THOR DRIVING STORMBREAKER INTO THANOS",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#ef4444",
  "image": "avengers_teams_03_thor_avengers.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Thor"
  ]
 },
 {
  "startFrame": 12634,
  "endFrame": 12850,
  "line": "Snap hua aur aadhi zindagi raakh ban gayi.",
  "label": "THANOS SNAPPING FINGERS WITH COMPLETED",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#3b82f6",
  "image": "infinity_war_08_snap_dusting_infinity_war.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 12850,
  "endFrame": 13150,
  "line": "Peter Parker ka dust hona Tony ke liye sabse gehra zakhm ban gaya.",
  "label": "PETER PARKER TURNING TO DUST",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#10b981",
  "image": "infinity_war_02_spider_man_iron_spider_infinity_war.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Tony"
  ]
 },
 {
  "startFrame": 13150,
  "endFrame": 13429,
  "line": "Stones ne dikhaya ke ek galat haath poori kainaat badal sakta hai.",
  "label": "INFINITY GAUNTLET GLOWING WITH ALL",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#8b5cf6",
  "image": "infinity_war_01_thanos_infinity_gauntlet.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 13429,
  "endFrame": 13706,
  "line": "Doomsday ka khatra stones se bada is liye hai kyunki ab kainaat hi kai hain.",
  "label": "MANY UNIVERSE BUBBLES FLOATING IN",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#7dd3fc",
  "image": "infinity_war_07_avengers_infinity_war_poster.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "orbit"
  ],
  "keywords": [
   "Doom",
   "Doomsday"
  ]
 },
 {
  "startFrame": 13706,
  "endFrame": 13949,
  "line": "Ek universe bache to doosra mit sakta hai — yahi aage ka darr hai.",
  "label": "TWO UNIVERSES COLLIDING IN AN",
  "node": "AVENGERS: INFINITY WAR",
  "color": "#b91c1c",
  "image": "multiverse_madness_04_incursion_universe_collision.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "flash"
  ],
  "keywords": [
   "universe"
  ]
 },
 {
  "startFrame": 13949,
  "endFrame": 14247,
  "line": "Avengers: Endgame mein bache hue heroes paanch saal ke gham mein jeeye.",
  "label": "SURVIVING AVENGERS SITTING IN GRIEF",
  "node": "AVENGERS: ENDGAME",
  "color": "#22c55e",
  "image": "endgame_01_avengers_endgame_team_portal.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "alert"
  ],
  "keywords": [
   "Avengers"
  ],
  "overlayText": "AVENGERS: ENDGAME — SURVIV"
 },
 {
  "startFrame": 14247,
  "endFrame": 14550,
  "line": "Scott Lang Quantum Realm se nikla aur time heist ka raasta sujhaya.",
  "label": "SCOTT LANG ESCAPING QUANTUM REALM",
  "node": "AVENGERS: ENDGAME",
  "color": "#dc2626",
  "image": "quantumania_02_cassie_lang_quantumania.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "alert"
  ],
  "keywords": [],
  "overlayText": "AVENGERS: ENDGAME — SCOTT "
 },
 {
  "startFrame": 14550,
  "endFrame": 14800,
  "line": "Team alag alag saalon se stones laayi, apna past badle bina.",
  "label": "AVENGERS IN WHITE TIME SUITS",
  "node": "AVENGERS: ENDGAME",
  "color": "#38bdf8",
  "image": "endgame_02_avengers_endgame_team_portal.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 14800,
  "endFrame": 15079,
  "line": "Ancient One ne samjhaya: stone hatao to nayi branch banti hai.",
  "label": "ANCIENT ONE DRAWING BRANCHING TIMELINE",
  "node": "AVENGERS: ENDGAME",
  "color": "#a855f7",
  "image": "endgame_07_avengers_endgame_poster.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 15079,
  "endFrame": 15312,
  "line": "Isi liye stones ko unki jagah wapas rakhna zaroori tha.",
  "label": "STEVE ROGERS CARRYING INFINITY STONES",
  "node": "AVENGERS: ENDGAME",
  "color": "#f59e0b",
  "image": "endgame_08_trio_vs_thanos.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 15312,
  "endFrame": 15528,
  "line": "Natasha ne Soul Stone ke liye apni jaan di.",
  "label": "NATASHA ROMANOFF FALLING AT VORMIR",
  "node": "AVENGERS: ENDGAME",
  "color": "#2dd4bf",
  "image": "thunderbolts_02_yelena_belova.webp",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 15528,
  "endFrame": 15821,
  "line": "Tony ne doosra snap karke Thanos ki sena mitayi aur khud mar gaya.",
  "label": "TONY STARK SNAPPING WITH NANO",
  "node": "AVENGERS: ENDGAME",
  "color": "#ef4444",
  "image": "endgame_03_tony_stark_snap_endgame.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "seal"
  ],
  "keywords": [
   "Tony"
  ],
  "stampText": "AVENGERS: ENDGAME — TO"
 },
 {
  "startFrame": 15821,
  "endFrame": 16079,
  "line": "Steve stones lautakar Peggy ke saath apni zindagi jeene ruk gaya.",
  "label": "STEVE ROGERS DANCING WITH PEGGY",
  "node": "AVENGERS: ENDGAME",
  "color": "#3b82f6",
  "image": "first_avenger_05_steve_peggy_dance_endgame.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 16079,
  "endFrame": 16348,
  "line": "Loki 2012 wali branch se Tesseract lekar bhaag nikla.",
  "label": "2012 LOKI VANISHING WITH TESSERACT",
  "node": "AVENGERS: ENDGAME",
  "color": "#10b981",
  "image": "loki_tva_09_loki_variant_2012.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "orbit"
  ],
  "keywords": [
   "Loki"
  ]
 },
 {
  "startFrame": 16348,
  "endFrame": 16631,
  "line": "Endgame ne jeet di, lekin multiverse ke darwaze par dastak bhi de di.",
  "label": "ENDGAME PORTALS OPENING OVER BATTLEFIELD",
  "node": "AVENGERS: ENDGAME",
  "color": "#8b5cf6",
  "image": "endgame_10_avengers_endgame_poster.png",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "timeline"
  ],
  "keywords": [
   "multiverse"
  ]
 },
 {
  "startFrame": 16631,
  "endFrame": 16960,
  "line": "Loki Season 1 mein TVA ne us variant ko pakda jo timeline se bhaaga tha.",
  "label": "TVA AGENTS ARRESTING LOKI VARIANT",
  "node": "LOKI SEASON 1-2",
  "color": "#7dd3fc",
  "image": "loki_tva_06_tva_time_variance_authority.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "timeline",
   "Loki",
   "TVA"
  ]
 },
 {
  "startFrame": 16960,
  "endFrame": 17261,
  "line": "TVA Sacred Timeline ki hifazat karti thi aur branches ko prune karti thi.",
  "label": "TVA PRUNING A BRANCHING TIMELINE",
  "node": "LOKI SEASON 1-2",
  "color": "#b91c1c",
  "image": "loki_tva_10_tva_time_variance_authority.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "alert"
  ],
  "keywords": [
   "timeline",
   "TVA"
  ],
  "overlayText": "LOKI SEASON 1-2 — TVA PRUN"
 },
 {
  "startFrame": 17261,
  "endFrame": 17590,
  "line": "Mobius ne Loki ko dikhaya ke woh hamesha doosron ko upar uthane ke liye harta tha.",
  "label": "MOBIUS INTERROGATING LOKI IN TVA",
  "node": "LOKI SEASON 1-2",
  "color": "#22c55e",
  "image": "loki_tva_05_mobius_tva.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Loki"
  ]
 },
 {
  "startFrame": 17590,
  "endFrame": 17875,
  "line": "Sylvie ek Loki variant thi jo TVA se badla lena chahti thi.",
  "label": "SYLVIE HOLDING ENCHANTED BLADE IN",
  "node": "LOKI SEASON 1-2",
  "color": "#dc2626",
  "image": "loki_tva_01_sylvie.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Loki",
   "TVA"
  ]
 },
 {
  "startFrame": 17875,
  "endFrame": 18140,
  "line": "Dono Citadel at the End of Time tak pahunche.",
  "label": "LOKI AND SYLVIE ENTERING CITADEL",
  "node": "LOKI SEASON 1-2",
  "color": "#38bdf8",
  "image": "doom_rdj_02_doctor_doom_latveria_throne.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "counter"
  ],
  "keywords": [],
  "counterFrom": 1,
  "counterTo": 2,
  "counterLabel": "STONES"
 },
 {
  "startFrame": 18140,
  "endFrame": 18395,
  "line": "Wahan He Who Remains, ek Kang variant, poora nizaam chala raha tha.",
  "label": "HE WHO REMAINS SEATED IN",
  "node": "LOKI SEASON 1-2",
  "color": "#a855f7",
  "image": "loki_tva_07_he_who_remains_kang.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "flash"
  ],
  "keywords": [
   "Kang"
  ]
 },
 {
  "startFrame": 18395,
  "endFrame": 18664,
  "line": "Usne chetaavni di: mujhe mara to mere bure variants aayenge.",
  "label": "HE WHO REMAINS WARNING LOKI",
  "node": "LOKI SEASON 1-2",
  "color": "#f59e0b",
  "image": "loki_tva_08_miss_minutes.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "timeline",
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 18664,
  "endFrame": 18884,
  "line": "Sylvie ne phir bhi use maar diya aur branches phat padi.",
  "label": "SYLVIE STABBING HE WHO REMAINS",
  "node": "LOKI SEASON 1-2",
  "color": "#2dd4bf",
  "image": "loki_tva_02_temporal_loom_branches_timeline.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 18884,
  "endFrame": 19171,
  "line": "Season 2 mein Temporal Loom badhti branches ka bojh jhel nahi paya.",
  "label": "TEMPORAL LOOM OVERLOADING WITH BRANCHING",
  "node": "LOKI SEASON 1-2",
  "color": "#ef4444",
  "image": "loki_tva_04_mobius_tva.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 19171,
  "endFrame": 19423,
  "line": "Loki baar baar waqt mein phisla, har nakami se seekhta gaya.",
  "label": "LOKI TIMESLIPPING BETWEEN TVA PAST",
  "node": "LOKI SEASON 1-2",
  "color": "#3b82f6",
  "image": "thunderbolts_08_bucky_barnes_winter_soldier.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Loki"
  ]
 },
 {
  "startFrame": 19423,
  "endFrame": 19744,
  "line": "Victor Timely, ek aur Kang variant, Loom theek karne ki kunji bana.",
  "label": "VICTOR TIMELY DEMONSTRATING DEVICE AT",
  "node": "LOKI SEASON 1-2",
  "color": "#10b981",
  "image": "doom_rdj_03_doctor_doom_robert_downey_jr.jpg",
  "pos": "50% 16%",
  "layout": "ring-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Kang"
  ]
 },
 {
  "startFrame": 19744,
  "endFrame": 20023,
  "line": "Phir bhi Loom phata, kyunki anant branches ko ek machine rok nahi sakti.",
  "label": "TEMPORAL LOOM EXPLODING IN TVA",
  "node": "LOKI SEASON 1-2",
  "color": "#8b5cf6",
  "image": "thunderbolts_04_sentry_bob_reynolds.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 20023,
  "endFrame": 20343,
  "line": "Loki ne khud ko qurban karke saari timelines apne haathon mein thaam li.",
  "label": "LOKI HOLDING GLOWING TIMELINE BRANCHES",
  "node": "LOKI SEASON 1-2",
  "color": "#7dd3fc",
  "image": "loki_tva_03_loki_god_of_stories.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "timeline",
   "Loki"
  ]
 },
 {
  "startFrame": 20343,
  "endFrame": 20693,
  "line": "Ab woh God of Stories hai — lekin kya Doom usi nizaam ko todna chahega? Theory hai.",
  "label": "LOKI ON THRONE OF TIMELINES",
  "node": "LOKI SEASON 1-2",
  "color": "#b91c1c",
  "image": "doom_rdj_05_doctor_doom_mask_close_up.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Doom"
  ]
 },
 {
  "startFrame": 20693,
  "endFrame": 20961,
  "line": "Shang-Chi mein Ten Rings sirf hathiyaar nahi, purani shakti ka raaz thay.",
  "label": "TEN RINGS GLOWING AROUND XU",
  "node": "SHANG-CHI",
  "color": "#22c55e",
  "image": "shang_chi_06_shang_chi_simu_liu.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 20961,
  "endFrame": 21217,
  "line": "Xu Wenwu ne rings se sadiyon tak taqat aur umar badhayi.",
  "label": "XU WENWU THROUGH CENTURIES WEARING",
  "node": "SHANG-CHI",
  "color": "#dc2626",
  "image": "shang_chi_01_wenwu_mandarin.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 21217,
  "endFrame": 21465,
  "line": "Shang-Chi ne rings apnakar Dweller-in-Darkness ko roka.",
  "label": "SHANGCHI WIELDING TEN RINGS AGAINST",
  "node": "SHANG-CHI",
  "color": "#38bdf8",
  "image": "shang_chi_02_shang_chi_simu_liu.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "alert"
  ],
  "keywords": [],
  "overlayText": "SHANG-CHI — SHANGCHI WIELD"
 },
 {
  "startFrame": 21465,
  "endFrame": 21748,
  "line": "Aakhir mein Wong, Bruce Banner aur Carol Danvers ne rings ki jaanch ki.",
  "label": "WONG BRUCE BANNER AND CAROL",
  "node": "SHANG-CHI",
  "color": "#a855f7",
  "image": "avengers_teams_02_hulk_bruce_banner.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "alert"
  ],
  "keywords": [],
  "overlayText": "SHANG-CHI — WONG BRUCE BAN"
 },
 {
  "startFrame": 21748,
  "endFrame": 21966,
  "line": "Rings kisi anjaan jagah ki taraf signal bhej rahe thay.",
  "label": "TEN RINGS HOLOGRAM SENDING BEACON",
  "node": "SHANG-CHI",
  "color": "#f59e0b",
  "image": "shang_chi_03_ten_rings_beacon_signal.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 21966,
  "endFrame": 22289,
  "line": "Theory hai ke woh signal multiverse ki taraf ishara tha; film ne jawab nahi diya.",
  "label": "THEORY TAG OVER TEN RINGS",
  "node": "SHANG-CHI",
  "color": "#2dd4bf",
  "image": "shang_chi_04_shang_chi_poster.jpg",
  "pos": "50% 16%",
  "layout": "timeline-map",
  "motion": [
   "timeline"
  ],
  "keywords": [
   "multiverse"
  ]
 },
 {
  "startFrame": 22289,
  "endFrame": 22605,
  "line": "Spider-Man: No Way Home mein Peter Parker ki pehchaan duniya ko pata chal gayi.",
  "label": "PETER PARKER UNMASKED ON NEWS",
  "node": "SPIDER-MAN: NO WAY HOME",
  "color": "#ef4444",
  "image": "no_way_home_07_spider_man_no_way_home_three_peters.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 22605,
  "endFrame": 22859,
  "line": "Usne Doctor Strange se sab ko bhulane wala spell karwaya.",
  "label": "DOCTOR STRANGE CASTING MEMORY SPELL",
  "node": "SPIDER-MAN: NO WAY HOME",
  "color": "#3b82f6",
  "image": "no_way_home_06_doctor_strange_spell_no_way_home.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 22859,
  "endFrame": 23144,
  "line": "Spell bigda aur doosri duniyaon se woh log aaye jo Peter ko jaante thay.",
  "label": "MULTIVERSE CRACKS OPENING ABOVE STATUE",
  "node": "SPIDER-MAN: NO WAY HOME",
  "color": "#10b981",
  "image": "no_way_home_04_multiverse_sky_crack_no_way_home.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "SPIDER-MAN: NO WAY HOM"
 },
 {
  "startFrame": 23144,
  "endFrame": 23481,
  "line": "Tobey Maguire aur Andrew Garfield wale Spider-Man bhi is Earth par aaye.",
  "label": "THREE SPIDERMEN STANDING TOGETHER ON",
  "node": "SPIDER-MAN: NO WAY HOME",
  "color": "#8b5cf6",
  "image": "no_way_home_08_spider_man_no_way_home_three_peters.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 23481,
  "endFrame": 23733,
  "line": "Villains ko theek karke bhejna Peter ka faisla tha, maarna nahi.",
  "label": "PETER PARKER CURING ELECTRO AND",
  "node": "SPIDER-MAN: NO WAY HOME",
  "color": "#7dd3fc",
  "image": "no_way_home_02_green_goblin_no_way_home.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 23733,
  "endFrame": 23970,
  "line": "Aakhir mein Peter ne khud ko sabki yaadon se mita diya.",
  "label": "DOCTOR STRANGE FINAL SPELL ERASING",
  "node": "SPIDER-MAN: NO WAY HOME",
  "color": "#b91c1c",
  "image": "no_way_home_05_doctor_strange_spell_no_way_home.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 23970,
  "endFrame": 24222,
  "line": "MJ aur Ned bhi use bhool gaye; woh akela reh gaya.",
  "label": "PETER PARKER WATCHING MJ AND",
  "node": "SPIDER-MAN: NO WAY HOME",
  "color": "#22c55e",
  "image": "no_way_home_03_no_way_home_poster.jpg",
  "pos": "50% 16%",
  "layout": "ring-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 24222,
  "endFrame": 24507,
  "line": "Is film ne saaf kiya: ek spell bhi multiverse ki deewar hila sakta hai.",
  "label": "CRACKED MULTIVERSE SKY OVER NEW",
  "node": "SPIDER-MAN: NO WAY HOME",
  "color": "#dc2626",
  "image": "no_way_home_01_no_way_home_poster.jpg",
  "pos": "50% 16%",
  "layout": "timeline-map",
  "motion": [
   "alert"
  ],
  "keywords": [
   "multiverse"
  ],
  "overlayText": "SPIDER-MAN: NO WAY HOME — "
 },
 {
  "startFrame": 24507,
  "endFrame": 24840,
  "line": "Doctor Strange in the Multiverse of Madness mein America Chavez universes ke beech kud sakti thi.",
  "label": "INCURSIONS — AMERICA CHAVEZ OPENING STARSHAP",
  "node": "DOCTOR STRANGE: MULTIVERSE OF MADN",
  "color": "#38bdf8",
  "image": "multiverse_madness_05_america_chavez.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "multiverse",
   "universe"
  ]
 },
 {
  "startFrame": 24840,
  "endFrame": 25127,
  "line": "Wanda Darkhold ke asar mein apne bachchon wali zindagi chheenna chahti thi.",
  "label": "INCURSIONS — SCARLET WITCH READING DARKHOLD ",
  "node": "DOCTOR STRANGE: MULTIVERSE OF MADN",
  "color": "#a855f7",
  "image": "multiverse_madness_06_scarlet_witch_wanda_multiverse_madness.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 25127,
  "endFrame": 25445,
  "line": "Strange Earth-838 gaya jahan Illuminati ne apne Strange ko mara tha.",
  "label": "INCURSIONS — ILLUMINATI COUNCIL ON EARTH838 ",
  "node": "DOCTOR STRANGE: MULTIVERSE OF MADN",
  "color": "#f59e0b",
  "image": "multiverse_madness_07_illuminati_multiverse_madness.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "counter"
  ],
  "keywords": [],
  "counterFrom": 1,
  "counterTo": 838,
  "counterLabel": "STONES"
 },
 {
  "startFrame": 25445,
  "endFrame": 25789,
  "line": "Reed Richards ne incursion samjhaya: do universes takrayein to ek ya dono mit sakte hain.",
  "label": "INCURSIONS — EARTH838 REED RICHARDS EXPLAINI",
  "node": "DOCTOR STRANGE: MULTIVERSE OF MADN",
  "color": "#2dd4bf",
  "image": "multiverse_madness_08_incursion_universe_collision.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "flash"
  ],
  "keywords": [
   "incursion",
   "universe"
  ]
 },
 {
  "startFrame": 25789,
  "endFrame": 26047,
  "line": "Dreamwalking aur Darkhold ne Strange ko bhi khatarnak bana diya.",
  "label": "INCURSIONS — DOCTOR STRANGE DREAMWALKING INT",
  "node": "DOCTOR STRANGE: MULTIVERSE OF MADN",
  "color": "#ef4444",
  "image": "multiverse_madness_03_defender_strange.webp",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "timeline",
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 26047,
  "endFrame": 26359,
  "line": "Wanda ne aakhir mein Darkhold ki har copy khatm karke khud ko dafna diya.",
  "label": "INCURSIONS — WANDA DESTROYING DARKHOLD COPIE",
  "node": "DOCTOR STRANGE: MULTIVERSE OF MADN",
  "color": "#3b82f6",
  "image": "multiverse_madness_02_scarlet_witch_wanda_multiverse_madness.webp",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 26359,
  "endFrame": 26636,
  "line": "Clea aayi aur boli: tumne incursion paida kiya hai, ab theek karo.",
  "label": "INCURSIONS — CLEA OPENING DARK DIMENSION POR",
  "node": "DOCTOR STRANGE: MULTIVERSE OF MADN",
  "color": "#10b981",
  "image": "avengers_teams_09_thor_avengers.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "rings"
  ],
  "keywords": [
   "incursion"
  ]
 },
 {
  "startFrame": 26636,
  "endFrame": 26919,
  "line": "Doomsday ke liye incursion hi sabse bada confirm kiya gaya khatra hai.",
  "label": "INCURSIONS — TWO EARTHS COLLIDING LABELLED I",
  "node": "DOCTOR STRANGE: MULTIVERSE OF MADN",
  "color": "#8b5cf6",
  "image": "xmen_legacy_13_cyclops_james_marsden.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Doom",
   "Doomsday",
   "incursion"
  ]
 },
 {
  "startFrame": 26919,
  "endFrame": 27239,
  "line": "Black Panther: Wakanda Forever mein T'Challa ki maut ke baad Wakanda gham mein tha.",
  "label": "WAKANDA FUNERAL PROCESSION FOR TCHALLA",
  "node": "BLACK PANTHER: WAKANDA FOREVER",
  "color": "#7dd3fc",
  "image": "wakanda_talokan_05_black_panther_wakanda_forever_poster.webp",
  "pos": "50% 16%",
  "layout": "ring-right",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 27239,
  "endFrame": 27501,
  "line": "Talokan ke raja Namor ne vibranium ki hifazat ke liye jung chhedi.",
  "label": "NAMOR RISING FROM OCEAN BEFORE",
  "node": "BLACK PANTHER: WAKANDA FOREVER",
  "color": "#b91c1c",
  "image": "wakanda_talokan_03_namor_talokan.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 27501,
  "endFrame": 27820,
  "line": "Namor ne khud ko mutant kaha — MCU ki main Earth par yeh shabd bada ishara tha.",
  "label": "NAMOR DECLARING HIMSELF MUTANT TO",
  "node": "BLACK PANTHER: WAKANDA FOREVER",
  "color": "#22c55e",
  "image": "wakanda_talokan_08_namor_talokan.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 27820,
  "endFrame": 28124,
  "line": "Riri Williams ki machine samandar ke neeche vibranium dhoondh sakti thi.",
  "label": "RIRI WILLIAMS VIBRANIUM DETECTOR SCANNING",
  "node": "BLACK PANTHER: WAKANDA FOREVER",
  "color": "#dc2626",
  "image": "wakanda_talokan_01_okoye_wakanda.webp",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 28124,
  "endFrame": 28451,
  "line": "Shuri ne Black Panther bankar Namor ko haraya, lekin badle se ruk gayi.",
  "label": "SHURI AS BLACK PANTHER SPARING",
  "node": "BLACK PANTHER: WAKANDA FOREVER",
  "color": "#38bdf8",
  "image": "wakanda_talokan_02_shuri_black_panther_wakanda.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 28451,
  "endFrame": 28736,
  "line": "Wakanda ki taqat aur vibranium Doomsday ki team mein wazan rakhenge.",
  "label": "WAKANDAN ARMY WITH VIBRANIUM SPEARS",
  "node": "BLACK PANTHER: WAKANDA FOREVER",
  "color": "#a855f7",
  "image": "wakanda_talokan_04_wakanda_talokan_battle.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "flash"
  ],
  "keywords": [
   "Doom",
   "Doomsday"
  ]
 },
 {
  "startFrame": 28736,
  "endFrame": 29075,
  "line": "Ant-Man and the Wasp: Quantumania mein Scott parivaar ke saath Quantum Realm mein phansa.",
  "label": "SCOTT LANG SHRINKING INTO QUANTUM",
  "node": "ANT-MAN AND THE WASP: QUANTUMANIA",
  "color": "#f59e0b",
  "image": "quantumania_05_scott_lang_ant_man_quantumania.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "alert"
  ],
  "keywords": [],
  "overlayText": "ANT-MAN AND THE WASP: QUAN"
 },
 {
  "startFrame": 29075,
  "endFrame": 29339,
  "line": "Wahan Kang the Conqueror qaid tha, apni sena ke saath.",
  "label": "KANG THE CONQUEROR IN QUANTUM",
  "node": "ANT-MAN AND THE WASP: QUANTUMANIA",
  "color": "#2dd4bf",
  "image": "quantumania_03_kang_quantumania.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "alert"
  ],
  "keywords": [
   "Kang"
  ],
  "overlayText": "ANT-MAN AND THE WASP: QUAN"
 },
 {
  "startFrame": 29339,
  "endFrame": 29601,
  "line": "Janet ne Kang ko pehle madad di thi, phir uska asli chehra dekha.",
  "label": "JANET VAN DYNE CONFRONTING KANG",
  "node": "ANT-MAN AND THE WASP: QUANTUMANIA",
  "color": "#ef4444",
  "image": "quantumania_06_quantumania_poster.jpg",
  "pos": "50% 16%",
  "layout": "ring-right",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": [
   "Kang"
  ]
 },
 {
  "startFrame": 29601,
  "endFrame": 29857,
  "line": "Scott ne Kang ko rokne ke liye apni wapsi tak daav par lagayi.",
  "label": "ANTMAN FIGHTING KANG AT MULTIVERSAL",
  "node": "ANT-MAN AND THE WASP: QUANTUMANIA",
  "color": "#3b82f6",
  "image": "quantumania_04_scott_lang_ant_man_quantumania.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "timeline"
  ],
  "keywords": [
   "Kang"
  ]
 },
 {
  "startFrame": 29857,
  "endFrame": 30096,
  "line": "Post-credits mein Kang variants ki poori Council dikhi.",
  "label": "COUNCIL OF KANGS GATHERED IN",
  "node": "ANT-MAN AND THE WASP: QUANTUMANIA",
  "color": "#10b981",
  "image": "thunderbolts_13_red_guardian_alexei.png",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Kang"
  ]
 },
 {
  "startFrame": 30096,
  "endFrame": 30373,
  "line": "Scott ghar lautkar bhi pareshan raha: kya Kang sach mein khatm hua?",
  "label": "SCOTT LANG WORRIED FACE WALKING",
  "node": "ANT-MAN AND THE WASP: QUANTUMANIA",
  "color": "#8b5cf6",
  "image": "quantumania_01_cassie_lang_quantumania.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": [
   "Kang"
  ]
 },
 {
  "startFrame": 30373,
  "endFrame": 30683,
  "line": "Deadpool & Wolverine mein TVA ne Wade Wilson ko apni timeline bachane bulaya.",
  "label": "TVA AGENTS BRINGING WADE WILSON",
  "node": "DEADPOOL & WOLVERINE",
  "color": "#7dd3fc",
  "image": "deadpool_wolverine_05_deadpool_ryan_reynolds.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "seal"
  ],
  "keywords": [
   "timeline",
   "TVA"
  ],
  "stampText": "DEADPOOL & WOLVERINE —"
 },
 {
  "startFrame": 30683,
  "endFrame": 31035,
  "line": "Paradox ne bataya: uski Earth-10005 ka anchor being Wolverine mar chuka hai.",
  "label": "MR PARADOX SHOWING EARTH10005 TIMELINE",
  "node": "DEADPOOL & WOLVERINE",
  "color": "#b91c1c",
  "image": "deadpool_wolverine_06_deadpool_ryan_reynolds.webp",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 31035,
  "endFrame": 31299,
  "line": "Anchor being mare to uski timeline dheere dheere mitne lagti hai.",
  "label": "TIMELINE THREAD FRAYING AFTER ANCHOR",
  "node": "DEADPOOL & WOLVERINE",
  "color": "#22c55e",
  "image": "deadpool_wolverine_01_the_void_alioth_deadpool_wolverine.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "orbit"
  ],
  "keywords": [
   "timeline"
  ]
 },
 {
  "startFrame": 31299,
  "endFrame": 31614,
  "line": "Wade ek doosra Logan variant lekar aaya jo apni duniya mein nakam raha tha.",
  "label": "DEADPOOL RECRUITING VARIANT LOGAN IN",
  "node": "DEADPOOL & WOLVERINE",
  "color": "#dc2626",
  "image": "deadpool_wolverine_02_wolverine_hugh_jackman_yellow_suit.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 31614,
  "endFrame": 31909,
  "line": "Dono Void mein Cassandra Nova se takraye, jahan pruned cheezein girti hain.",
  "label": "DEADPOOL AND WOLVERINE FACING CASSANDRA",
  "node": "DEADPOOL & WOLVERINE",
  "color": "#38bdf8",
  "image": "deadpool_wolverine_03_cassandra_nova.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 31909,
  "endFrame": 32155,
  "line": "Logan ne bhaagna chhoda aur Wade ke saath timeline bachayi.",
  "label": "WOLVERINE AND DEADPOOL HOLDING MATTERANTIMAT",
  "node": "DEADPOOL & WOLVERINE",
  "color": "#a855f7",
  "image": "deadpool_wolverine_08_deadpool_and_wolverine_poster.jpg",
  "pos": "50% 16%",
  "layout": "orbit-center",
  "motion": [
   "alert"
  ],
  "keywords": [
   "timeline"
  ],
  "overlayText": "DEADPOOL & WOLVERINE — WOL"
 },
 {
  "startFrame": 32155,
  "endFrame": 32475,
  "line": "Is film ne X-Men wali Earth ko MCU ke nizaam se seedha jod diya.",
  "label": "EARTH10005 THREAD CONNECTING TO TVA",
  "node": "DEADPOOL & WOLVERINE",
  "color": "#f59e0b",
  "image": "xmen_legacy_08_storm_halle_berry.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 32475,
  "endFrame": 32804,
  "line": "Theory hai ke Earth-10005 ka mitna Doomsday ki jung ki wajah ban sakta hai.",
  "label": "THEORY TAG OVER DECAYING EARTH10005",
  "node": "DEADPOOL & WOLVERINE",
  "color": "#2dd4bf",
  "image": "thunderbolts_14_john_walker_us_agent.webp",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Doom",
   "Doomsday"
  ]
 },
 {
  "startFrame": 32804,
  "endFrame": 33198,
  "line": "Captain America: Brave New World mein Sam Wilson naya Captain America bana.",
  "label": "SAM WILSON AS CAPTAIN AMERICA",
  "node": "CAPTAIN AMERICA: BRAVE NEW WORLD",
  "color": "#ef4444",
  "image": "brave_new_world_04_sam_wilson_captain_america_brave_new_world.webp",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "counter"
  ],
  "keywords": [],
  "counterFrom": 1,
  "counterTo": 30,
  "counterLabel": "STONES"
 },
 {
  "startFrame": 33198,
  "endFrame": 33468,
  "line": "President Ross Red Hulk bankar Washington mein tabahi macha gaya.",
  "label": "RED HULK RAMPAGING THROUGH WASHINGTON",
  "node": "CAPTAIN AMERICA: BRAVE NEW WORLD",
  "color": "#3b82f6",
  "image": "brave_new_world_05_thunderbolt_ross_harrison_ford.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "flash"
  ],
  "keywords": [
   "Hulk"
  ]
 },
 {
  "startFrame": 33468,
  "endFrame": 33730,
  "line": "Sam ne serum bina liye, sirf himmat aur paron se ladai jeeti.",
  "label": "SAM WILSON FIGHTING RED HULK",
  "node": "CAPTAIN AMERICA: BRAVE NEW WORLD",
  "color": "#10b981",
  "image": "brave_new_world_03_red_hulk_brave_new_world.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "timeline",
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 33730,
  "endFrame": 34082,
  "line": "Mare hue Celestial Tiamut ke shareer se adamantium mila, nayi daud shuru hui.",
  "label": "CELESTIAL TIAMUT HAND RISING FROM",
  "node": "CAPTAIN AMERICA: BRAVE NEW WORLD",
  "color": "#8b5cf6",
  "image": "brave_new_world_02_joaquin_torres_falcon.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 34082,
  "endFrame": 34373,
  "line": "Leader ne chetaavni di: doosri duniyaon ke heroes aa rahe hain, tayyar raho.",
  "label": "SAMUEL STERNS LEADER WARNING SAM",
  "node": "CAPTAIN AMERICA: BRAVE NEW WORLD",
  "color": "#7dd3fc",
  "image": "brave_new_world_06_sam_wilson_captain_america_brave_new_world.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 34373,
  "endFrame": 34700,
  "line": "Thunderbolts mein Yelena, Bucky, Walker, Ava, Alexei aur Bob ek team bane.",
  "label": "NEW AVENGERS — YELENA BUCKY WALKER AVA ALEXE",
  "node": "THUNDERBOLTS*",
  "color": "#b91c1c",
  "image": "thunderbolts_12_thunderbolts_new_avengers_team.png",
  "pos": "50% 16%",
  "layout": "orbit-center",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Thunderbolts"
  ]
 },
 {
  "startFrame": 34700,
  "endFrame": 34967,
  "line": "Bob ke andar Sentry ki taqat aur Void ka andhera dono thay.",
  "label": "NEW AVENGERS — BOB TRANSFORMING INTO SENTRY ",
  "node": "THUNDERBOLTS*",
  "color": "#22c55e",
  "image": "thunderbolts_11_sentry_bob_reynolds.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": [
   "Sentry"
  ]
 },
 {
  "startFrame": 34967,
  "endFrame": 35206,
  "line": "Team ne Void ko maar kar nahi, Bob ko thaam kar roka.",
  "label": "NEW AVENGERS — THUNDERBOLTS HUGGING BOB INSI",
  "node": "THUNDERBOLTS*",
  "color": "#dc2626",
  "image": "thunderbolts_01_thunderbolts_new_avengers_team.jpg",
  "pos": "50% 16%",
  "layout": "timeline-map",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 35206,
  "endFrame": 35468,
  "line": "Valentina ne press ke saamne unhe New Avengers ghoshit kar diya.",
  "label": "NEW AVENGERS — VALENTINA PRESENTING NEW AVEN",
  "node": "THUNDERBOLTS*",
  "color": "#38bdf8",
  "image": "thunderbolts_06_valentina_allegra_de_fontaine.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Avengers"
  ]
 },
 {
  "startFrame": 35468,
  "endFrame": 35836,
  "line": "Sam Wilson is naam par aitraaz kar raha hai; do Avengers teamon ka takraav tay hai.",
  "label": "NEW AVENGERS — SAM WILSON CAPTAIN AMERICA FA",
  "node": "THUNDERBOLTS*",
  "color": "#a855f7",
  "image": "brave_new_world_01_brave_new_world_poster.webp",
  "pos": "50% 16%",
  "layout": "orbit-center",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Avengers"
  ]
 },
 {
  "startFrame": 35836,
  "endFrame": 36099,
  "line": "Post-credits mein chaudah mahine beet gaye — fourteen months later.",
  "label": "NEW AVENGERS — ONSCREEN TEXT FOURTEEN MONTHS",
  "node": "THUNDERBOLTS*",
  "color": "#f59e0b",
  "image": "thunderbolts_09_red_guardian_alexei.webp",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 36099,
  "endFrame": 36413,
  "line": "Tab ek extra-dimensional ship aaya jis par Fantastic Four ka 4 nishaan tha.",
  "label": "NEW AVENGERS — EXTRADIMENSIONAL SHIP BEARING",
  "node": "THUNDERBOLTS*",
  "color": "#2dd4bf",
  "image": "fantastic_four_11_fantastic_four_team_first_steps.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "flash"
  ],
  "keywords": [
   "Fantastic"
  ]
 },
 {
  "startFrame": 36413,
  "endFrame": 36867,
  "line": "The Fantastic Four: First Steps Earth-828 par hai, hamari Earth-616 se alag.",
  "label": "EARTH-828 — RETROFUTURE EARTH828 CITY LABELL",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#ef4444",
  "image": "fantastic_four_09_sue_storm_invisible_woman.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "alert"
  ],
  "keywords": [
   "Fantastic"
  ],
  "overlayText": "THE FANTASTIC FOUR: FIRST "
 },
 {
  "startFrame": 36867,
  "endFrame": 37223,
  "line": "Wahan Reed Richards, Sue Storm, Johnny Storm aur Ben Grimm hi bade heroes hain.",
  "label": "EARTH-828 — REED SUE JOHNNY AND BEN",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#3b82f6",
  "image": "fantastic_four_06_fantastic_four_team_first_steps.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "alert"
  ],
  "keywords": [],
  "overlayText": "THE FANTASTIC FOUR: FIRST "
 },
 {
  "startFrame": 37223,
  "endFrame": 37928,
  "line": "Johnny is liye badla hai kyunki ye Fantastic Four Earth-828 ki nayi team hai. Purana Johnny Chris Evans tha, jo MCU mein Captain America ban chuka hai, is liye naya Johnny Joseph Quinn hai.",
  "label": "EARTH-828 — JOHNNY RECAST CHRIS EVANS TO JOS",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#f59e0b",
  "image": "johnny_recast_split_evans_quinn.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Fantastic"
  ]
 },
 {
  "startFrame": 37928,
  "endFrame": 38186,
  "line": "Unki duniya retro-future hai: purani shakal, aage ki technology.",
  "label": "EARTH-828 — 1960S RETROFUTURE BAXTER BUILDIN",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#10b981",
  "image": "fantastic_four_07_johnny_storm_human_torch.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 38186,
  "endFrame": 38548,
  "line": "Galactus Earth-828 ko khaane aaya aur badle mein Reed-Sue ka bachcha manga.",
  "label": "EARTH-828 — GALACTUS TOWERING OVER EARTH828 ",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#8b5cf6",
  "image": "fantastic_four_03_galactus.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "timeline",
   "rings"
  ],
  "keywords": [
   "Galactus"
  ]
 },
 {
  "startFrame": 38548,
  "endFrame": 38856,
  "line": "Bachcha Franklin Richards paida hua, jisme Power Cosmic ka ishara mila.",
  "label": "EARTH-828 — BABY FRANKLIN RICHARDS GLOWING W",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#7dd3fc",
  "image": "fantastic_four_10_ben_grimm_the_thing.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 38856,
  "endFrame": 39135,
  "line": "Family ne Galactus ko teleport karke door bhej diya, bachcha nahi diya.",
  "label": "EARTH-828 — FANTASTIC FOUR TELEPORTING GALAC",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#b91c1c",
  "image": "fantastic_four_04_silver_surfer_shalla_bal.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "rings"
  ],
  "keywords": [
   "Galactus"
  ]
 },
 {
  "startFrame": 39135,
  "endFrame": 39378,
  "line": "Sue ki qurbani ke baad Franklin ne use wapas zinda kar diya.",
  "label": "EARTH-828 — BABY FRANKLIN TOUCHING SUE STORM",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#22c55e",
  "image": "fantastic_four_02_sue_storm_invisible_woman.webp",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "THE FANTASTIC FOUR: FI"
 },
 {
  "startFrame": 39378,
  "endFrame": 39642,
  "line": "Mid-credits chaar saal baad ka hai: Sue Franklin ko kahani suna rahi thi.",
  "label": "EARTH-828 — SUE STORM READING BOOK TO",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#dc2626",
  "image": "fantastic_four_08_ben_grimm_the_thing.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "timeline",
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 39642,
  "endFrame": 39913,
  "line": "Kamre mein hara cloak pehne Doom khada tha, haath mein metal mask.",
  "label": "EARTH-828 — GREENCLOAKED DOOM HOLDING METAL ",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#38bdf8",
  "image": "doom_rdj_08_doctor_doom_mask_close_up.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "orbit"
  ],
  "keywords": [
   "Doom",
   "mask"
  ]
 },
 {
  "startFrame": 39913,
  "endFrame": 40242,
  "line": "Usne Franklin se kya kaha, kyun aaya — yeh confirm nahi, sirf theory chalegi.",
  "label": "EARTH-828 — THEORY TAG OVER DOOM KNEELING",
  "node": "THE FANTASTIC FOUR: FIRST STEPS",
  "color": "#a855f7",
  "image": "doom_rdj_11_doctor_doom_avengers_doomsday.jpg",
  "pos": "50% 16%",
  "layout": "ring-left",
  "motion": [
   "timeline",
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 40242,
  "endFrame": 40612,
  "line": "Avengers: Doomsday mein Robert Downey Jr. Tony Stark nahi, Victor von Doom hai.",
  "label": "TEAMS — ROBERT DOWNEY JR REVEALED AS",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#f59e0b",
  "image": "doom_rdj_06_doctor_doom_robert_downey_jr.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Doom",
   "Doomsday",
   "Avengers",
   "Tony",
   "Stark",
   "Downey"
  ]
 },
 {
  "startFrame": 40612,
  "endFrame": 40995,
  "line": "Doom ka chehra Tony jaisa kyun hai, iska jawab film degi; variant theory abhi theory hai.",
  "label": "TEAMS — THEORY TAG OVER TONY STARK",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#2dd4bf",
  "image": "avengers_teams_06_iron_man_tony_stark.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "alert"
  ],
  "keywords": [
   "Doom",
   "Tony"
  ],
  "overlayText": "AVENGERS: DOOMSDAY — TEAMS"
 },
 {
  "startFrame": 40995,
  "endFrame": 41301,
  "line": "Directors Russo brothers hain, jinhone Infinity War aur Endgame banaye thay.",
  "label": "TEAMS — ANTHONY AND JOE RUSSO DIRECTING",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#ef4444",
  "image": "avengers_teams_11_avengers_doomsday_cast.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 41301,
  "endFrame": 41641,
  "line": "Earth-616 se Avengers, New Avengers aur Wakanda ke heroes judenge.",
  "label": "TEAMS — EARTH616 AVENGERS NEW AVENGERS AND",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#3b82f6",
  "image": "avengers_teams_13_avengers_assemble_team.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Avengers"
  ]
 },
 {
  "startFrame": 41641,
  "endFrame": 41995,
  "line": "Earth-828 se Fantastic Four apni duniya chhodkar is takraav mein aayenge.",
  "label": "TEAMS — FANTASTIC FOUR LEAVING EARTH828 IN",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#10b981",
  "image": "fantastic_four_05_reed_richards_mister_fantastic.jpg",
  "pos": "50% 38%",
  "layout": "timeline-map",
  "motion": [
   "counter"
  ],
  "keywords": [
   "Fantastic"
  ],
  "counterFrom": 1,
  "counterTo": 828,
  "counterLabel": "STONES"
 },
 {
  "startFrame": 41995,
  "endFrame": 42321,
  "line": "Earth-10005 se purane X-Men chehre is kahani ka hissa banenge.",
  "label": "TEAMS — CLASSIC XMEN FROM EARTH10005 ASSEMBL",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#8b5cf6",
  "image": "xmen_legacy_06_cyclops_james_marsden.jpg",
  "pos": "50% 38%",
  "layout": "ring-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 42321,
  "endFrame": 42554,
  "line": "Teen Earths, teen teamen, aur beech mein ek hi Doom.",
  "label": "TEAMS — THREE EARTHS AND THREE HERO",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#7dd3fc",
  "image": "avengers_teams_12_avengers_doomsday_cast.jpg",
  "pos": "50% 16%",
  "layout": "orbit-center",
  "motion": [
   "timeline"
  ],
  "keywords": [
   "Doom"
  ]
 },
 {
  "startFrame": 42554,
  "endFrame": 42883,
  "line": "Theory hai ke incursion rokne ke naam par Doom apna nizaam thopna chahega.",
  "label": "TEAMS — THEORY TAG OVER DOOM RULING",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#b91c1c",
  "image": "secret_wars_01_secret_wars_battleworld.webp",
  "pos": "50% 16%",
  "layout": "ring-left",
  "motion": [
   "orbit"
  ],
  "keywords": [
   "Doom",
   "incursion"
  ]
 },
 {
  "startFrame": 42883,
  "endFrame": 43166,
  "line": "Theory hai ke Franklin ki shakti Doom ke plan ki kunji ho sakti hai.",
  "label": "TEAMS — THEORY TAG OVER FRANKLIN RICHARDS",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#22c55e",
  "image": "secret_wars_03_god_emperor_doom_secret_wars.jpg",
  "pos": "50% 16%",
  "layout": "timeline-map",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": [
   "Doom"
  ]
 },
 {
  "startFrame": 43166,
  "endFrame": 43441,
  "line": "Lekin kaun marega, kaun jeetega — yeh spoiler hum invent nahi karenge.",
  "label": "TEAMS — NOSPOILER STAMP OVER BLANK DOOMSDAY",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#dc2626",
  "image": "secret_wars_10_secret_wars_comic_cover.jpg",
  "pos": "50% 16%",
  "layout": "ring-right",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 43441,
  "endFrame": 43707,
  "line": "Confirm sirf itna hai: yeh takraav Secret Wars ki taraf le jayega.",
  "label": "TEAMS — DOOMSDAY LOGO ARROW POINTING TO",
  "node": "AVENGERS: DOOMSDAY",
  "color": "#38bdf8",
  "image": "secret_wars_04_avengers_secret_wars_logo.jpg",
  "pos": "50% 38%",
  "layout": "orbit-center",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 43707,
  "endFrame": 44061,
  "line": "Avengers: Secret Wars December 2027 mein aayegi, Doomsday ke baad ki badi jung.",
  "label": "DECEMBER 2027 — AVENGERS SECRET WARS DECEMBE",
  "node": "SECRET WARS",
  "color": "#a855f7",
  "image": "secret_wars_02_avengers_secret_wars_logo.jpg",
  "pos": "50% 38%",
  "layout": "ring-left",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Doom",
   "Doomsday",
   "Avengers"
  ]
 },
 {
  "startFrame": 44061,
  "endFrame": 44446,
  "line": "Comics mein Secret Wars ne tooti duniyaon se Battleworld banaya tha; film kitna legi, theory hai.",
  "label": "DECEMBER 2027 — COMIC BATTLEWORLD PATCHWORK ",
  "node": "SECRET WARS",
  "color": "#f59e0b",
  "image": "secret_wars_09_secret_wars_battleworld.jpg",
  "pos": "50% 16%",
  "layout": "timeline-map",
  "motion": [
   "zoom"
  ],
  "keywords": [
   "Battleworld"
  ]
 },
 {
  "startFrame": 44446,
  "endFrame": 44764,
  "line": "Aap batao: Doom duniya bachane aaya hai, ya duniya par raaj karne?",
  "label": "DECEMBER 2027 — DOCTOR DOOM MASK BETWEEN SAV",
  "node": "SECRET WARS",
  "color": "#2dd4bf",
  "image": "secret_wars_07_doctor_doom_secret_wars.jpg",
  "pos": "50% 16%",
  "layout": "ring-right",
  "motion": [
   "portal"
  ],
  "keywords": [
   "Doom"
  ]
 }
];

export const TOTAL_FRAMES: number =
  SCENES.length > 0 ? SCENES[SCENES.length - 1].endFrame : 60;
