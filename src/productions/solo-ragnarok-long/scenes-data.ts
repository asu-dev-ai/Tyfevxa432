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
  "endFrame": 270,
  "line": "Jin-Woo ne duniya bacha li thi, phir bhi gates wapas aa gaye!",
  "label": "HOOK",
  "color": "#7C3AED",
  "image": "gates-city-01.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 270,
  "endFrame": 595,
  "line": "Aur is baar ladne wala Jin-Woo nahi, uska beta Sung Su-Ho hai.",
  "label": "HOOK",
  "color": "#8B5CF6",
  "image": "hunters-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 595,
  "endFrame": 844,
  "line": "Lekin Su-Ho ko apni asli taakat yaad hi nahi thi.",
  "label": "SEALED POWER",
  "color": "#312E81",
  "image": "power-sealed-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 844,
  "endFrame": 1073,
  "line": "Uske papa ek aur duniya mein gods se lad rahe the.",
  "label": "JIN-WOO ABSENT",
  "color": "#1E3A8A",
  "image": "monarchs-war-01.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 1073,
  "endFrame": 1396,
  "line": "Aur Earth par Su-Ho akela reh gaya tha. Ye hai Ragnarok.",
  "label": "RAGNAROK",
  "color": "#111827",
  "image": "gates-city-02.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "RAGNAROK"
 },
 {
  "startFrame": 1396,
  "endFrame": 1798,
  "line": "Pehle ek baat clear kar lo, ye Season 1 manhwa ki kahani hai, aur ye sirf shuruaat thi.",
  "label": "SEASON 1",
  "color": "#0F766E",
  "image": "level-up-claw-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 1798,
  "endFrame": 2250,
  "line": "2026 tak Ragnarok ka koi anime officially announce nahi hua, isiliye sab hairaan reh gaye.",
  "label": "NO ANIME YET",
  "color": "#334155",
  "image": "system-window-01.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "NO ANIME YET"
 },
 {
  "startFrame": 2250,
  "endFrame": 2647,
  "line": "Kahani samajhne ke liye Jin-Woo ka last decision yaad karo, aur sach dheere dheere khula.",
  "label": "RECAP",
  "color": "#6D28D9",
  "image": "monarchs-war-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 2647,
  "endFrame": 2972,
  "line": "Jin-Woo ne Monarchs ko hara kar time peeche kar diya tha, ye pal bahut bhaari tha.",
  "label": "TIME RESET",
  "color": "#F59E0B",
  "image": "monarchs-war-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 2972,
  "endFrame": 3365,
  "line": "Usne gates aur monsters ki yaadein duniya se mita di theen, aur peeche hatna mumkin nahi tha.",
  "label": "ERASED",
  "color": "#475569",
  "image": "gates-city-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 3365,
  "endFrame": 3721,
  "line": "Phir woh Cha Hae-In ke saath normal zindagi jeene laga, tabhi mahaul badal gaya tha.",
  "label": "NORMAL LIFE",
  "color": "#EC4899",
  "image": "cha-haein-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 3721,
  "endFrame": 4097,
  "line": "Unka beta Su-Ho bachpan mein hi shadow power dikha chuka tha, aur ladai aur tez ho gayi.",
  "label": "CHILD SU-HO",
  "color": "#8B5CF6",
  "image": "beru-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 4097,
  "endFrame": 4523,
  "line": "Jin-Woo ne uski power seal kar di, taaki bachpan normal rahe, yehi cheez use alag banati thi.",
  "label": "SEAL",
  "color": "#312E81",
  "image": "jinwoo-shadow-monarch-01.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 4523,
  "endFrame": 4843,
  "line": "Su-Ho ki yaadein bhi band kar di gayi theen, aur ummeed ab bhi baaki thi.",
  "label": "MEMORY SEAL",
  "color": "#4C1D95",
  "image": "fight-action-01.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 4843,
  "endFrame": 5255,
  "line": "Saalon tak Earth par aman raha, koi gate nahi khula, lekin mushkil abhi khatam nahi thi.",
  "label": "PEACE",
  "color": "#38BDF8",
  "image": "gates-city-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 5255,
  "endFrame": 5652,
  "line": "Lekin universe ka malik mar chuka tha, kursi khaali thi, aur har second keemti tha.",
  "label": "EMPTY THRONE",
  "color": "#78350F",
  "image": "fight-action-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 5652,
  "endFrame": 6020,
  "line": "Doosre Absolute Beings ne is khaali duniya ko dekh liya, ye raaz gehra hota gaya.",
  "label": "OUTER GODS",
  "color": "#7F1D1D",
  "image": "fight-action-03.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 6020,
  "endFrame": 6398,
  "line": "Unhone Itarim naam ke Outer Gods ko Earth ki taraf bheja, aur duniya dekh rahi thi.",
  "label": "ITARIM",
  "color": "#991B1B",
  "image": "monarchs-war-04.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 6398,
  "endFrame": 6848,
  "line": "Itarim ka maksad simple tha, is universe par kabza karna, is baar galti ki gunjaish nahi thi.",
  "label": "INVASION",
  "color": "#B91C1C",
  "image": "monarchs-war-01.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 6848,
  "endFrame": 7176,
  "line": "Jin-Woo ko Rulers ke saath milkar unhe rokna pada, aur taakat jaag rahi thi.",
  "label": "JIN-WOO LEAVES",
  "color": "#1D4ED8",
  "image": "monarchs-war-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 7176,
  "endFrame": 7600,
  "line": "Isi liye Jin-Woo Earth se door, dimensional space mein gaya, aur yahi asli twist tha.",
  "label": "DIMENSION",
  "color": "#111827",
  "image": "shadow-soldiers-arise-01.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 7600,
  "endFrame": 7961,
  "line": "Cha Hae-In bhi gayab ho gayi, aur Su-Ho akela reh gaya, aur kahani yahin palat gayi.",
  "label": "MISSING PARENTS",
  "color": "#334155",
  "image": "cha-haein-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 7961,
  "endFrame": 8303,
  "line": "Su-Ho ke liye maa baap bas achanak gayab hue log the, ye baat sabse khaas thi.",
  "label": "ALONE",
  "color": "#64748B",
  "image": "suho-family-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 8303,
  "endFrame": 8650,
  "line": "Woh ab ek ordinary college student ki zindagi jee raha tha, aur khatra badhta ja raha tha.",
  "label": "COLLEGE LIFE",
  "color": "#F59E0B",
  "image": "suho-ordinary-school-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 8650,
  "endFrame": 9018,
  "line": "Na hunter rank, na shadow army, na koi special pehchan, lekin waqt bahut kam tha.",
  "label": "ORDINARY",
  "color": "#94A3B8",
  "image": "suho-ordinary-school-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 9018,
  "endFrame": 9350,
  "line": "Lekin do saal pehle gates phir se khulne lage the, aur ye sirf shuruaat thi.",
  "label": "GATES RETURN",
  "color": "#2563EB",
  "image": "gates-city-02.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 9350,
  "endFrame": 9728,
  "line": "Naye hunters awaken hue, guilds phir se banna shuru ho gayi, isiliye sab hairaan reh gaye.",
  "label": "NEW HUNTERS",
  "color": "#0F766E",
  "image": "guild-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 9728,
  "endFrame": 10133,
  "line": "Duniya ko laga ye pehli baar ho raha hai, sach koi nahi jaanta tha, aur sach dheere dheere khula.",
  "label": "HIDDEN TRUTH",
  "color": "#475569",
  "image": "gates-city-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 10133,
  "endFrame": 10501,
  "line": "Sapne mein woh level up karta tha, jaise koi game chal raha ho, ye pal bahut bhaari tha.",
  "label": "LEVEL UP DREAM",
  "color": "#7C3AED",
  "image": "system-window-02.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 10501,
  "endFrame": 10860,
  "line": "Phir ek din uske college ke paas dungeon break ho gaya, aur peeche hatna mumkin nahi tha.",
  "label": "DUNGEON BREAK",
  "color": "#DC2626",
  "image": "suho-ordinary-school-03.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 10860,
  "endFrame": 11274,
  "line": "Mist Burn type monsters campus mein ghus aaye, sab bhaagne lage, tabhi mahaul badal gaya tha.",
  "label": "MIST BURN",
  "color": "#7F1D1D",
  "image": "suho-ordinary-school-04.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 11274,
  "endFrame": 11645,
  "line": "Su-Ho ne ek classmate ko bachane ke liye khud ko aage kar diya, aur ladai aur tez ho gayi.",
  "label": "COURAGE",
  "color": "#F97316",
  "image": "suho-friends-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 11645,
  "endFrame": 11968,
  "line": "Ussi pal uske andar band System jaag utha, yehi cheez use alag banati thi.",
  "label": "SYSTEM AWAKENS",
  "color": "#2563EB",
  "image": "system-window-03.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 11968,
  "endFrame": 12336,
  "line": "Screen par wahi purana quest aaya, Courage of the Weak, aur ummeed ab bhi baaki thi.",
  "label": "SECRET QUEST",
  "color": "#1E40AF",
  "image": "system-window-04.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 12336,
  "endFrame": 12750,
  "line": "Ye wahi quest tha jisne kabhi Jin-Woo ki kahani shuru ki thi, lekin mushkil abhi khatam nahi thi.",
  "label": "FATHER'S QUEST",
  "color": "#6D28D9",
  "image": "suho-family-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 12750,
  "endFrame": 13140,
  "line": "Su-Ho ko samajh nahi aaya, lekin body khud ladne lagi, aur har second keemti tha.",
  "label": "INSTINCT",
  "color": "#8B5CF6",
  "image": "boss-monster-02.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 13140,
  "endFrame": 13516,
  "line": "Uski sealed taakat tootne lagi, aankhon mein purple roshni aayi, ye raaz gehra hota gaya.",
  "label": "UNSEALING",
  "color": "#7C3AED",
  "image": "power-sealed-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 13516,
  "endFrame": 13877,
  "line": "Tabhi uski shadow se ek chhota sa Beru bahar aaya, aur duniya dekh rahi thi.",
  "label": "BERU RETURNS",
  "color": "#111827",
  "image": "beru-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 13877,
  "endFrame": 14274,
  "line": "Beru Jin-Woo ka sabse loyal shadow soldier tha, is baar galti ki gunjaish nahi thi.",
  "label": "LOYAL BERU",
  "color": "#312E81",
  "image": "beru-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 14274,
  "endFrame": 14628,
  "line": "Jin-Woo ne Beru ko Su-Ho ki hifazat ke liye bheja tha, aur taakat jaag rahi thi.",
  "label": "GUARDIAN",
  "color": "#1E3A8A",
  "image": "beru-01.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 14628,
  "endFrame": 14996,
  "line": "Beru ne Su-Ho ki yaadein aur power ka seal khol diya, aur yahi asli twist tha.",
  "label": "SEAL OPEN",
  "color": "#7C3AED",
  "image": "beru-02.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 14996,
  "endFrame": 15406,
  "line": "Su-Ho ko papa ki asli pehchan, Shadow Monarch, yaad aayi, aur kahani yahin palat gayi.",
  "label": "SHADOW MONARCH",
  "color": "#111827",
  "image": "monarchs-war-03.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "SHADOW MONARCH"
 },
 {
  "startFrame": 15406,
  "endFrame": 15784,
  "line": "Beru ne bataya, Jin-Woo Itarim se ladne gaya hai, ye baat sabse khaas thi.",
  "label": "THE TRUTH",
  "color": "#334155",
  "image": "beru-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 15784,
  "endFrame": 16217,
  "line": "Earth ki hifazat ab Su-Ho ke zimme thi, chahe woh ready ho ya na ho, aur khatra badhta ja raha tha.",
  "label": "EARTH'S DEFENDER",
  "color": "#0F766E",
  "image": "gates-city-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 16217,
  "endFrame": 16580,
  "line": "Lekin Su-Ho apne papa jaisa kamzor E-rank nahi tha, lekin waqt bahut kam tha.",
  "label": "NOT WEAK",
  "color": "#F59E0B",
  "image": "jinwoo-shadow-monarch-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 16580,
  "endFrame": 16913,
  "line": "Woh paida hi Monarch ki taakat ke saath hua tha, aur ye sirf shuruaat thi.",
  "label": "BORN STRONG",
  "color": "#8B5CF6",
  "image": "monarchs-war-04.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 16913,
  "endFrame": 17248,
  "line": "Phir bhi System ne use level one se shuru karwaya, isiliye sab hairaan reh gaye.",
  "label": "LEVEL 1",
  "color": "#2563EB",
  "image": "system-window-01.jpg",
  "pos": "50% 40%",
  "motion": "counter",
  "counterFrom": 1,
  "counterTo": 25
 },
 {
  "startFrame": 17248,
  "endFrame": 17654,
  "line": "Use daily quests, rewards aur shadow extraction sab mila, aur sach dheere dheere khula.",
  "label": "SYSTEM",
  "color": "#1D4ED8",
  "image": "system-window-02.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 17654,
  "endFrame": 18023,
  "line": "Pehli ladai mein Su-Ho ne ek goblin ki shadow nikali, ye pal bahut bhaari tha.",
  "label": "FIRST SHADOW",
  "color": "#111827",
  "image": "shadow-soldiers-arise-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 18023,
  "endFrame": 18398,
  "line": "Woh chhota goblin uska pehla shadow soldier ban gaya, aur peeche hatna mumkin nahi tha.",
  "label": "GOBLIN SOLDIER",
  "color": "#312E81",
  "image": "fight-action-04.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "GOBLIN SOLDIER"
 },
 {
  "startFrame": 18398,
  "endFrame": 18762,
  "line": "Beru har pal uske saath tha, guide bhi aur guard bhi, tabhi mahaul badal gaya tha.",
  "label": "BERU GUIDE",
  "color": "#475569",
  "image": "beru-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 18762,
  "endFrame": 19154,
  "line": "Su-Ho ne hunter test diya, lekin result ne sabko confuse kiya, aur ladai aur tez ho gayi.",
  "label": "HUNTER TEST",
  "color": "#0EA5E9",
  "image": "hunters-02.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 19154,
  "endFrame": 19612,
  "line": "Isi liye log use halka samajhte rahe, aur woh chup chaap level badhata raha, yehi cheez use alag banati thi.",
  "label": "SECRET LEVELING",
  "color": "#7C3AED",
  "image": "level-up-claw-02.jpg",
  "pos": "50% 40%",
  "motion": "counter",
  "counterFrom": 1,
  "counterTo": 25
 },
 {
  "startFrame": 19612,
  "endFrame": 19990,
  "line": "Uska pehla proper dungeon D-rank tha, saath mein Lim tha, aur ummeed ab bhi baaki thi.",
  "label": "D-RANK DUNGEON",
  "color": "#0F766E",
  "image": "gates-city-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 19990,
  "endFrame": 20372,
  "line": "Dungeon mein wolf type beasts har taraf se hamla kar rahe the, lekin mushkil abhi khatam nahi thi.",
  "label": "WOLF BEASTS",
  "color": "#78350F",
  "image": "boss-monster-03.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 20372,
  "endFrame": 20779,
  "line": "Su-Ho ki speed aur taakat dekh kar team hairaan reh gayi, aur har second keemti tha.",
  "label": "SHOCKED TEAM",
  "color": "#F97316",
  "image": "hunters-03.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 20779,
  "endFrame": 21152,
  "line": "Phir red name wala boss saamne aaya, matlab khatra zyada tha, ye raaz gehra hota gaya.",
  "label": "RED BOSS",
  "color": "#DC2626",
  "image": "boss-monster-04.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 21152,
  "endFrame": 21504,
  "line": "Su-Ho ne peeche hatne ke bajaye seedha boss par hamla kiya, aur duniya dekh rahi thi.",
  "label": "BOSS FIGHT",
  "color": "#991B1B",
  "image": "boss-monster-05.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 21504,
  "endFrame": 21851,
  "line": "Ladai mein use nayi skill mili, Storm Slash, is baar galti ki gunjaish nahi thi.",
  "label": "STORM SLASH",
  "color": "#38BDF8",
  "image": "fight-action-05.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 21851,
  "endFrame": 22159,
  "line": "Storm Slash ne boss ko kaat kar rakh diya, aur taakat jaag rahi thi.",
  "label": "STORM SLASH",
  "color": "#0EA5E9",
  "image": "boss-monster-02.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 22159,
  "endFrame": 22504,
  "line": "Reward mein mili ek khaas talwaar, Rakan's Fang, aur yahi asli twist tha.",
  "label": "RAKAN'S FANG",
  "color": "#F59E0B",
  "image": "monarchs-war-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 22504,
  "endFrame": 22841,
  "line": "Rakan purana Fang Monarch tha, beasts ka raja, aur kahani yahin palat gayi.",
  "label": "RAKAN",
  "color": "#78350F",
  "image": "monarchs-war-02.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "RAKAN"
 },
 {
  "startFrame": 22841,
  "endFrame": 23214,
  "line": "Talwaar ne Su-Ho ko ek khoye hue sanctuary ki taraf ishara kiya, ye baat sabse khaas thi.",
  "label": "SANCTUARY CLUE",
  "color": "#B45309",
  "image": "boss-monster-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 23214,
  "endFrame": 23566,
  "line": "Guilds ne Su-Ho ko recruit karne ki koshish ki, aur khatra badhta ja raha tha.",
  "label": "GUILD OFFERS",
  "color": "#0F766E",
  "image": "guild-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 23566,
  "endFrame": 23972,
  "line": "Su-Ho ne sab offers thukra diye, use apna raasta chahiye tha, lekin waqt bahut kam tha.",
  "label": "REJECTED",
  "color": "#334155",
  "image": "guild-03.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "REJECTED"
 },
 {
  "startFrame": 23972,
  "endFrame": 24295,
  "line": "Woh Gwanak Mountain ke field dungeon ki taraf gaya, aur ye sirf shuruaat thi.",
  "label": "GWANAK MOUNT",
  "color": "#166534",
  "image": "gates-city-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 24295,
  "endFrame": 24707,
  "line": "Wahan Hyena Guild ka kabza tha, aur woh illegal kaam kar rahe the, isiliye sab hairaan reh gaye.",
  "label": "HYENA GUILD",
  "color": "#854D0E",
  "image": "guild-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 24707,
  "endFrame": 25080,
  "line": "Hyena Guild ka Broki Su-Ho ke saamne khada ho gaya, aur sach dheere dheere khula.",
  "label": "BROKI",
  "color": "#A16207",
  "image": "guild-02.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 25080,
  "endFrame": 25487,
  "line": "Su-Ho ne Broki ko hara kar sanctuary ka raaz khola, ye pal bahut bhaari tha.",
  "label": "BROKI DEFEATED",
  "color": "#DC2626",
  "image": "dungeon-01.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 25487,
  "endFrame": 25898,
  "line": "Sanctuary mein mila Rakan ka chhota sa heir, ek shadow wolf, aur peeche hatna mumkin nahi tha.",
  "label": "GRAY APPEARS",
  "color": "#475569",
  "image": "boss-monster-04.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 25898,
  "endFrame": 26257,
  "line": "Su-Ho ne use naam diya, Gray, aur woh uska saathi ban gaya, tabhi mahaul badal gaya tha.",
  "label": "GRAY",
  "color": "#64748B",
  "image": "boss-monster-05.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "GRAY"
 },
 {
  "startFrame": 26257,
  "endFrame": 26645,
  "line": "Gray sirf pet nahi tha, woh Fang Monarch ka successor tha, aur ladai aur tez ho gayi.",
  "label": "FANG HEIR",
  "color": "#78350F",
  "image": "monarchs-war-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 26645,
  "endFrame": 27076,
  "line": "Su-Ho ko samajh aaya, purane Monarchs ke heirs ab bhi zinda hain, yehi cheez use alag banati thi.",
  "label": "MONARCH HEIRS",
  "color": "#312E81",
  "image": "monarchs-war-04.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 27076,
  "endFrame": 27468,
  "line": "Har heir ek purani taakat ka naya malik ban sakta tha, aur ummeed ab bhi baaki thi.",
  "label": "SUCCESSORS",
  "color": "#6D28D9",
  "image": "monarchs-war-01.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 27468,
  "endFrame": 27872,
  "line": "Broki ki yaadon se Itarim ke plan ka pehla clue mila, lekin mushkil abhi khatam nahi thi.",
  "label": "FIRST CLUE",
  "color": "#991B1B",
  "image": "monarchs-war-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 27872,
  "endFrame": 28262,
  "line": "Koi Earth ke andar reh kar Itarim ke liye kaam kar raha tha, aur har second keemti tha.",
  "label": "TRAITOR",
  "color": "#111827",
  "image": "monarchs-war-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 28262,
  "endFrame": 28607,
  "line": "Agla bada dungeon Seoul Station par khula, ye raaz gehra hota gaya.",
  "label": "SEOUL STATION",
  "color": "#2563EB",
  "image": "gates-city-01.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 28607,
  "endFrame": 28910,
  "line": "Station ke andar log kidnap karke rakhe gaye the, aur duniya dekh rahi thi.",
  "label": "KIDNAPPED",
  "color": "#334155",
  "image": "gates-city-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 28910,
  "endFrame": 29308,
  "line": "Wahan stardust naam ki khatarnaak cheez banayi ja rahi thi, is baar galti ki gunjaish nahi thi.",
  "label": "STARDUST",
  "color": "#7C2D12",
  "image": "dungeon-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 29308,
  "endFrame": 29746,
  "line": "Stardust hunters ko taakat deta tha, lekin unhe barbaad bhi karta tha, aur taakat jaag rahi thi.",
  "label": "STARDUST DANGER",
  "color": "#DC2626",
  "image": "hunters-01.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 29746,
  "endFrame": 30124,
  "line": "Su-Ho ne survivors ko bachaya aur demons se lad gaya, aur yahi asli twist tha.",
  "label": "RESCUE",
  "color": "#F97316",
  "image": "fight-action-01.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 30124,
  "endFrame": 30518,
  "line": "Wahin use mili Esil Radiru, demon noble ki aakhri princess, aur kahani yahin palat gayi.",
  "label": "ESIL",
  "color": "#EC4899",
  "image": "fight-action-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 30518,
  "endFrame": 30887,
  "line": "Esil pehle Jin-Woo ki saathi reh chuki thi Demon Castle mein, ye baat sabse khaas thi.",
  "label": "ESIL PAST",
  "color": "#9D174D",
  "image": "jinwoo-shadow-monarch-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 30887,
  "endFrame": 31284,
  "line": "Ab Esil Baran ki successor thi, White Flame Monarch ki heir, aur khatra badhta ja raha tha.",
  "label": "ESIL HEIR",
  "color": "#F59E0B",
  "image": "monarchs-war-04.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "ESIL HEIR"
 },
 {
  "startFrame": 31284,
  "endFrame": 31573,
  "line": "Esil Su-Ho ki team mein shamil ho gayi, lekin waqt bahut kam tha.",
  "label": "NEW ALLY",
  "color": "#0F766E",
  "image": "beru-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 31573,
  "endFrame": 31939,
  "line": "Gray ke baad Esil doosri heir thi jo Su-Ho ke saath khadi hui, aur ye sirf shuruaat thi.",
  "label": "TWO HEIRS",
  "color": "#6D28D9",
  "image": "boss-monster-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 31939,
  "endFrame": 32348,
  "line": "Su-Ho ki taakat sirf apni nahi thi, woh saathiyon ko jod raha tha, isiliye sab hairaan reh gaye.",
  "label": "TEAM POWER",
  "color": "#7C3AED",
  "image": "beru-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 32348,
  "endFrame": 32714,
  "line": "Yahi cheez use Jin-Woo se alag banati thi, aur sach dheere dheere khula.",
  "label": "DIFFERENT PATH",
  "color": "#312E81",
  "image": "jinwoo-shadow-monarch-04.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 32714,
  "endFrame": 33109,
  "line": "Jin-Woo akela ladta tha, Su-Ho sabko saath lekar chalta tha, ye pal bahut bhaari tha.",
  "label": "SU-HO'S WAY",
  "color": "#0EA5E9",
  "image": "gates-city-03.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 33109,
  "endFrame": 33499,
  "line": "Phir kahani Korea se bahar gayi, ek pyramid field dungeon mein, aur peeche hatna mumkin nahi tha.",
  "label": "PYRAMID",
  "color": "#D97706",
  "image": "gates-city-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 33499,
  "endFrame": 33858,
  "line": "Pyramid ke andar ek zanjeeron mein band monster tha, Ammut, tabhi mahaul badal gaya tha.",
  "label": "AMMUT",
  "color": "#166534",
  "image": "boss-monster-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 33858,
  "endFrame": 34226,
  "line": "Ammut death devouring crocodile tha, dekhne mein hi darawna, aur ladai aur tez ho gayi.",
  "label": "DEATH CROCODILE",
  "color": "#14532D",
  "image": "boss-monster-04.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 34226,
  "endFrame": 34595,
  "line": "Wahan Scavenger Guild aur Asura Guild ke hunters bhi the, yehi cheez use alag banati thi.",
  "label": "GUILDS ABROAD",
  "color": "#334155",
  "image": "guild-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 34595,
  "endFrame": 34946,
  "line": "Pyramid girne laga, sabko jaan bacha kar bhaagna pada, aur ummeed ab bhi baaki thi.",
  "label": "COLLAPSE",
  "color": "#92400E",
  "image": "boss-monster-05.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 34946,
  "endFrame": 35382,
  "line": "Su-Ho ne Ammut ko chhoda nahi, use apne saath jod liya, lekin mushkil abhi khatam nahi thi.",
  "label": "AMMUT ALLY",
  "color": "#0F766E",
  "image": "boss-monster-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 35382,
  "endFrame": 35794,
  "line": "Ammut Su-Ho ka teacher ban gaya, lekin training bahut sakht thi, aur har second keemti tha.",
  "label": "HARSH TRAINING",
  "color": "#78350F",
  "image": "boss-monster-03.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 35794,
  "endFrame": 36167,
  "line": "Har din ki training Su-Ho ke jism ko lohe jaisa banati gayi, ye raaz gehra hota gaya.",
  "label": "IRON BODY",
  "color": "#64748B",
  "image": "fight-action-03.jpg",
  "pos": "50% 40%",
  "motion": "counter",
  "counterFrom": 1,
  "counterTo": 25
 },
 {
  "startFrame": 36167,
  "endFrame": 36535,
  "line": "Airport par dungeon break hua, aur apostle ka plan saamne aaya, aur duniya dekh rahi thi.",
  "label": "AIRPORT BREAK",
  "color": "#DC2626",
  "image": "monarchs-war-01.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 36535,
  "endFrame": 36992,
  "line": "Apostle Itarim ka bheja hua agent tha, Earth ke andar chhupa hua, is baar galti ki gunjaish nahi thi.",
  "label": "APOSTLE",
  "color": "#7F1D1D",
  "image": "monarchs-war-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 36992,
  "endFrame": 37385,
  "line": "Uska naam tha Tiel, lekin woh Park Do-Jin bankar rehta tha, aur taakat jaag rahi thi.",
  "label": "PARK DO-JIN",
  "color": "#111827",
  "image": "monarchs-war-03.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "PARK DO-JIN"
 },
 {
  "startFrame": 37385,
  "endFrame": 37784,
  "line": "Park Do-Jin officially S-rank hunter mana jata tha, aur yahi asli twist tha.",
  "label": "S-RANK FAKE",
  "color": "#B91C1C",
  "image": "hunters-02.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 37784,
  "endFrame": 38146,
  "line": "Sochho, dushman khud hunter bankar system ke andar baitha tha, aur kahani yahin palat gayi.",
  "label": "ENEMY INSIDE",
  "color": "#7F1D1D",
  "image": "guild-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 38146,
  "endFrame": 38516,
  "line": "Doosri taraf Lee Minsung stardust factory chala raha tha, ye baat sabse khaas thi.",
  "label": "LEE MINSUNG",
  "color": "#7C2D12",
  "image": "fight-action-04.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 38516,
  "endFrame": 38904,
  "line": "Lee Minsung mashhoor tha, lekin andar se woh criminal tha, aur khatra badhta ja raha tha.",
  "label": "FAMOUS CRIMINAL",
  "color": "#334155",
  "image": "hunters-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 38904,
  "endFrame": 39292,
  "line": "Hunters Association ne Paju field dungeon mein raid plan ki, lekin waqt bahut kam tha.",
  "label": "PAJU RAID",
  "color": "#2563EB",
  "image": "dungeon-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 39292,
  "endFrame": 39605,
  "line": "Maksad tha Lee Minsung ki factory ka saboot dhoondhna, aur ye sirf shuruaat thi.",
  "label": "EVIDENCE",
  "color": "#D97706",
  "image": "dungeon-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 39605,
  "endFrame": 40026,
  "line": "Su-Ho bhi raid mein gaya, kyunki clue Itarim tak jata tha, isiliye sab hairaan reh gaye.",
  "label": "SU-HO JOINS",
  "color": "#0F766E",
  "image": "monarchs-war-04.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 40026,
  "endFrame": 40447,
  "line": "Raid mein Su-Ho ki mulaqat Park Do-Jin se hui, aur sach dheere dheere khula.",
  "label": "MEETING KAISER",
  "color": "#111827",
  "image": "dungeon-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 40447,
  "endFrame": 40852,
  "line": "Su-Ho ne usse stardust aur apostle ke baare mein poochha, ye pal bahut bhaari tha.",
  "label": "QUESTIONS",
  "color": "#475569",
  "image": "system-window-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 40852,
  "endFrame": 41282,
  "line": "Park Do-Jin ne muskurakar baat taal di, lekin Su-Ho ko shak ho gaya, aur peeche hatna mumkin nahi tha.",
  "label": "SUSPICION",
  "color": "#7F1D1D",
  "image": "fight-action-05.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 41282,
  "endFrame": 41636,
  "line": "Phir Lee Minsung saamne aaya, aur ladai shuru ho gayi, tabhi mahaul badal gaya tha.",
  "label": "MINSUNG FIGHT",
  "color": "#DC2626",
  "image": "dungeon-03.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 41636,
  "endFrame": 41964,
  "line": "Uski taakat S-rank level tak badha di gayi thi, aur ladai aur tez ho gayi.",
  "label": "S-RANK POWER",
  "color": "#B91C1C",
  "image": "level-up-claw-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 41964,
  "endFrame": 42335,
  "line": "Ye Su-Ho ki ab tak ki sabse khatarnaak ladai thi, yehi cheez use alag banati thi.",
  "label": "HARDEST FIGHT",
  "color": "#7F1D1D",
  "image": "fight-action-01.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 42335,
  "endFrame": 42708,
  "line": "Su-Ho ne Gray ke saath bond skill use ki, Beast Possession, aur ummeed ab bhi baaki thi.",
  "label": "BEAST POSSESSION",
  "color": "#F8FAFC",
  "image": "boss-monster-04.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 42708,
  "endFrame": 43117,
  "line": "Uske baal safed ho gaye, senses janwar jaise tez ho gaye, lekin mushkil abhi khatam nahi thi.",
  "label": "TRANSFORMED",
  "color": "#E2E8F0",
  "image": "monarchs-war-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 43117,
  "endFrame": 43514,
  "line": "Esil ke saath Demonic Strike ne ek fatal hamla diya, aur har second keemti tha.",
  "label": "DEMONIC STRIKE",
  "color": "#EC4899",
  "image": "fight-action-02.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 43514,
  "endFrame": 43876,
  "line": "Aakhir Su-Ho ne possessed Lee Minsung ko hara diya, ye raaz gehra hota gaya.",
  "label": "MINSUNG DEFEATED",
  "color": "#111827",
  "image": "fight-action-03.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "MINSUNG DEFEATED"
 },
 {
  "startFrame": 43876,
  "endFrame": 44194,
  "line": "Lekin jeet ke baad Su-Ho ke mann mein ek sawaal utha, aur duniya dekh rahi thi.",
  "label": "NEW QUESTION",
  "color": "#334155",
  "image": "system-window-04.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 44194,
  "endFrame": 44591,
  "line": "Woh maa ko dhoondh raha tha, papa ke kaam ka ban-na chahta tha, is baar galti ki gunjaish nahi thi.",
  "label": "MOTHER SEARCH",
  "color": "#9D174D",
  "image": "cha-haein-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 44591,
  "endFrame": 44954,
  "line": "Lekin uska apna maksad kya tha, ye woh khud nahi jaanta tha, aur taakat jaag rahi thi.",
  "label": "OWN GOAL",
  "color": "#0EA5E9",
  "image": "fight-action-04.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 44954,
  "endFrame": 45380,
  "line": "Yahi pal Su-Ho ko papa ki copy se alag insaan banata hai, aur yahi asli twist tha.",
  "label": "NOT A COPY",
  "color": "#7C3AED",
  "image": "jinwoo-shadow-monarch-01.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "NOT A COPY"
 },
 {
  "startFrame": 45380,
  "endFrame": 45715,
  "line": "Tabhi System ne use Advancement Quest mein kheench liya, aur kahani yahin palat gayi.",
  "label": "ADVANCEMENT QUEST",
  "color": "#2563EB",
  "image": "system-window-01.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 45715,
  "endFrame": 46115,
  "line": "Ye ek labyrinth tha, jahan har raasta maut ki taraf jata tha, ye baat sabse khaas thi.",
  "label": "LABYRINTH",
  "color": "#111827",
  "image": "system-window-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 46115,
  "endFrame": 46478,
  "line": "Wahan Su-Ho ko apne hi doosre versions se ladna pada, aur khatra badhta ja raha tha.",
  "label": "DOPPELGANGERS",
  "color": "#6D28D9",
  "image": "dungeon-01.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 46478,
  "endFrame": 46892,
  "line": "Har version usse zyada tajurbe wala aur zyada khatarnaak tha, lekin waqt bahut kam tha.",
  "label": "STRONGER SELVES",
  "color": "#7C3AED",
  "image": "fight-action-05.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 46892,
  "endFrame": 47273,
  "line": "Su-Ho baar baar mara, lekin quest ne use phir khada kiya, aur ye sirf shuruaat thi.",
  "label": "DEATHS",
  "color": "#DC2626",
  "image": "system-window-03.jpg",
  "pos": "50% 40%",
  "motion": "counter",
  "counterFrom": 1,
  "counterTo": 25
 },
 {
  "startFrame": 47273,
  "endFrame": 47622,
  "line": "Bahar uske dost hafton tak uska intezaar karte rahe, isiliye sab hairaan reh gaye.",
  "label": "WAITING",
  "color": "#475569",
  "image": "beru-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 47622,
  "endFrame": 48034,
  "line": "Aakhir Su-Ho ne ek doppelganger ko harane ka tareeka dhoondha, aur sach dheere dheere khula.",
  "label": "BREAKTHROUGH",
  "color": "#F59E0B",
  "image": "dungeon-02.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 48034,
  "endFrame": 48373,
  "line": "Use mila title, Champion of Adversary, ye pal bahut bhaari tha.",
  "label": "CHAMPION",
  "color": "#D97706",
  "image": "system-window-04.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 48373,
  "endFrame": 48715,
  "line": "System ne use teen jobs mein se ek chunne ko kaha, aur peeche hatna mumkin nahi tha.",
  "label": "THREE JOBS",
  "color": "#2563EB",
  "image": "system-window-01.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 48715,
  "endFrame": 49050,
  "line": "Pehla tha Heir of the Shadow, papa jaisi taakat, tabhi mahaul badal gaya tha.",
  "label": "HEIR OF SHADOW",
  "color": "#111827",
  "image": "monarchs-war-02.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 49050,
  "endFrame": 49418,
  "line": "Teesra tha question mark, ek unknown custom class, aur ladai aur tez ho gayi.",
  "label": "UNKNOWN CLASS",
  "color": "#64748B",
  "image": "system-window-02.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 49418,
  "endFrame": 49784,
  "line": "Su-Ho ne ek nahi chuna, usne teeno maang liye, yehi cheez use alag banati thi.",
  "label": "ALL THREE",
  "color": "#7C3AED",
  "image": "system-window-03.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "ALL THREE"
 },
 {
  "startFrame": 49784,
  "endFrame": 50194,
  "line": "System ko jhukna pada, aur nayi class bani, White Shadow, aur ummeed ab bhi baaki thi.",
  "label": "WHITE SHADOW",
  "color": "#F8FAFC",
  "image": "system-window-04.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "WHITE SHADOW"
 },
 {
  "startFrame": 50194,
  "endFrame": 50548,
  "line": "Poora naam tha Irregular, The White Shadow, lekin mushkil abhi khatam nahi thi.",
  "label": "IRREGULAR",
  "color": "#E2E8F0",
  "image": "system-window-01.jpg",
  "pos": "50% 40%",
  "motion": "system",
  "overlayText": "SYSTEM ALERT!"
 },
 {
  "startFrame": 50548,
  "endFrame": 50923,
  "line": "Is class se Su-Ho shadow soldiers ko hathiyaar bana sakta tha, aur har second keemti tha.",
  "label": "SHADOW CREATION",
  "color": "#312E81",
  "image": "shadow-soldiers-arise-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 50923,
  "endFrame": 51323,
  "line": "Ye Shadow Creation woh taakat thi jo Jin-Woo ne bhi master nahi ki thi, ye raaz gehra hota gaya.",
  "label": "BEYOND JIN-WOO",
  "color": "#111827",
  "image": "beru-02.jpg",
  "pos": "50% 40%",
  "motion": "shake"
 },
 {
  "startFrame": 51323,
  "endFrame": 51701,
  "line": "Su-Ho ab papa ke raaste par nahi, apne raaste par tha, aur duniya dekh rahi thi.",
  "label": "OWN PATH",
  "color": "#0EA5E9",
  "image": "fight-action-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 51701,
  "endFrame": 52151,
  "line": "Season 1 ke aakhir mein Thomas Andre Korea ki taraf badha, is baar galti ki gunjaish nahi thi.",
  "label": "THOMAS ANDRE",
  "color": "#B45309",
  "image": "fight-action-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 52151,
  "endFrame": 52524,
  "line": "Thomas Andre America ka sabse taakatwar hunter tha, aur taakat jaag rahi thi.",
  "label": "STRONGEST",
  "color": "#92400E",
  "image": "monarchs-war-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 52524,
  "endFrame": 52880,
  "line": "Aur doosri taraf Cha Hae-In ek gate se bahar nikli, aur yahi asli twist tha.",
  "label": "CHAE RETURNS",
  "color": "#EC4899",
  "image": "cha-haein-01.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 52880,
  "endFrame": 53282,
  "line": "Itarim ab bhi aa rahe the, aur asli jung abhi baaki thi, aur kahani yahin palat gayi.",
  "label": "WAR COMING",
  "color": "#991B1B",
  "image": "monarchs-war-04.jpg",
  "pos": "50% 40%",
  "motion": "speedlines"
 },
 {
  "startFrame": 53282,
  "endFrame": 53658,
  "line": "Su-Ho ke paas Gray, Esil, Ammut aur Beru ki team thi, ye baat sabse khaas thi.",
  "label": "THE TEAM",
  "color": "#7C3AED",
  "image": "beru-03.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 53658,
  "endFrame": 54106,
  "line": "Lekin kya ye team gods ko rok payegi, ye Season 2 ka sawaal hai, aur khatra badhta ja raha tha.",
  "label": "SEASON 2 QUESTION",
  "color": "#111827",
  "image": "system-window-02.jpg",
  "pos": "50% 40%",
  "motion": "zoom"
 },
 {
  "startFrame": 54106,
  "endFrame": 54419,
  "line": "Aapko kya lagta hai, Su-Ho Jin-Woo se zyada taakatwar banega ya nahi?",
  "label": "COMMENT KARO",
  "color": "#F59E0B",
  "image": "system-window-03.jpg",
  "pos": "50% 40%",
  "motion": "stamp",
  "stampText": "COMMENT KARO"
 }
];

export const TOTAL_FRAMES: number =
  SCENES.length > 0 ? SCENES[SCENES.length - 1].endFrame : 60;
