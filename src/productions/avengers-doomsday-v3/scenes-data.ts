export type MotionKind='zoom'|'calm'|'rings'|'timeline'|'orbit'|'portal'|'shake'|'flash'|'alert'|'counter'|'seal';
export type LayoutKind='panel-left'|'panel-right'|'panel-center';
export interface V3Scene{startFrame:number;endFrame:number;line:string;label:string;segment:string;color:string;image:string;pos:string;layout:LayoutKind;motion:MotionKind[];keywords:string[];counterTo?:number;counterLabel?:string;stampText?:string}
export const SCENES:V3Scene[]=[
 {
  "startFrame": 0,
  "endFrame": 354,
  "line": "Doctor Doom jeet gaya, aur Avengers haar gaye — ye Doomsday ka asli ending hai.",
  "label": "DOCTOR DOOM",
  "segment": "HOOK",
  "color": "#22c55e",
  "image": "s001.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "DOCTOR DOOM"
 },
 {
  "startFrame": 354,
  "endFrame": 857,
  "line": "Teen Earths bache the: Earth-616, Earth-828 aur Earth-10005 — baaki multiverse gir raha tha.",
  "label": "TEEN EARTHS",
  "segment": "HOOK",
  "color": "#22c55e",
  "image": "s002.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 857,
  "endFrame": 1273,
  "line": "Robert Downey Jr. ka chehra Tony jaisa hai, lekin woh Tony Stark nahi, Victor von Doom hai.",
  "label": "TONY YA DOOM?",
  "segment": "HOOK",
  "color": "#22c55e",
  "image": "s003.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 1273,
  "endFrame": 1698,
  "line": "Ye full spoiler explanation hai: shuruaat, TVA, Doom ka zakhm aur Battleworld tak, kuch skip nahi.",
  "label": "FULL SPOILER",
  "segment": "HOOK",
  "color": "#22c55e",
  "image": "s004.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 1698,
  "endFrame": 2029,
  "line": "Sabse bada raaz Steve Rogers tha — uski khushi hi Doom ke gusse ki wajah bani.",
  "label": "STEVE KA RAAZ",
  "segment": "HOOK",
  "color": "#22c55e",
  "image": "s005.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 2029,
  "endFrame": 2445,
  "line": "Multiverse matlab ek Earth nahi, an-ginat universes — har ek mein alag Earth, alag heroes.",
  "label": "MULTIVERSE KYA HAI",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s006.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 2445,
  "endFrame": 2801,
  "line": "Ek hi aadmi ke an-ginat versions the — Kang ke variants, har universe mein ek aur Kang.",
  "label": "KANG VARIANTS",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s007.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 2801,
  "endFrame": 3191,
  "line": "Kang variants ne ek doosre ki timelines par hamla kiya — yahi pehli Multiversal War thi.",
  "label": "MULTIVERSAL WAR",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s008.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 3191,
  "endFrame": 3551,
  "line": "Ek Kang jeeta — He Who Remains. Usne baaki sab ko rokne ka ek sakht system banaya.",
  "label": "HE WHO REMAINS",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s009.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 3551,
  "endFrame": 3898,
  "line": "Usne ek hi Sacred Timeline chuni, aur jo branch usse alag gayi, use kaat diya gaya.",
  "label": "SACRED TIMELINE",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s010.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 3898,
  "endFrame": 4212,
  "line": "Is kaam ke liye TVA bani — Time Variance Authority, waqt ki police.",
  "label": "TVA",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s011.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 4212,
  "endFrame": 4602,
  "line": "Jo shakhs apni likhi kahani se hata, woh Variant bana — aur TVA use pakad leti thi.",
  "label": "VARIANT",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s012.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 4602,
  "endFrame": 4940,
  "line": "Pruning matlab variant aur uski branch ko mita dena — jaise woh kabhi tha hi nahi.",
  "label": "PRUNING",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s013.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 4940,
  "endFrame": 5280,
  "line": "Kate hue log Void mein gire, jahan Alioth naam ka toofani jaanwar sab kha jata tha.",
  "label": "THE VOID",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s014.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 5280,
  "endFrame": 5661,
  "line": "TVA ka chehra Miss Minutes thi — muskurati hui ghadi, lekin hukm He Who Remains ka tha.",
  "label": "MISS MINUTES",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s015.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 5661,
  "endFrame": 6046,
  "line": "TVA walon ko jhoot bola gaya ke woh Time-Keepers ke banaye hue hain — asal mein woh bhi variants the.",
  "label": "JHOOTI KAHANI",
  "segment": "SHURUAAT",
  "color": "#38bdf8",
  "image": "s016.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 6046,
  "endFrame": 6504,
  "line": "Earth-616 par Thanos ne Infinity Stones se aadhi zindagi mita di — Snap ne sab tod diya.",
  "label": "THANOS KA SNAP",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s017.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 6504,
  "endFrame": 6843,
  "line": "Tony Stark Iron Man tha — genius, lekin usne apni jaan dekar Thanos ko roka.",
  "label": "TONY STARK",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s018.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 6843,
  "endFrame": 7183,
  "line": "Snap palatne ke liye Avengers ne Time Heist kiya — purane waqt se Stones udhaar liye.",
  "label": "TIME HEIST",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s019.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 7183,
  "endFrame": 7519,
  "line": "Har purani jagah jaane se nayi branch bani — waqt ki dori ulajhne lagi.",
  "label": "BRANCHES BANI",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s020.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 7519,
  "endFrame": 7895,
  "line": "Do hazaar baarah wala Loki Tesseract lekar bhaaga — aur TVA ne use turant pakda.",
  "label": "LOKI BHAAGA",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s021.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 7895,
  "endFrame": 8222,
  "line": "Steve Rogers Stones wapas rakhne gaya, lekin Peggy ke paas past mein ruk gaya.",
  "label": "STEVE KA FAISLA",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s022.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 8222,
  "endFrame": 8543,
  "line": "Budha Steve wapas aaya aur Captain America ki shield Sam Wilson ko de gaya.",
  "label": "SHIELD SAM KO",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s023.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "SHIELD SAM KO"
 },
 {
  "startFrame": 8543,
  "endFrame": 8841,
  "line": "Thor ne apna ghar, maa, baap aur bhai khoya — phir bhi woh ladta raha.",
  "label": "THOR",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s024.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 8841,
  "endFrame": 9164,
  "line": "Bruce Banner Hulk bana, phir dono ek hue — taakat aur dimaag ek saath.",
  "label": "HULK",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s025.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 9164,
  "endFrame": 9476,
  "line": "Clint Barton Hawkeye tha — bina superpower ke bhi Avengers ke saath khada raha.",
  "label": "HAWKEYE",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s026.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 9476,
  "endFrame": 9778,
  "line": "Natasha Romanoff Black Widow thi — Soul Stone ke liye usne apni jaan di.",
  "label": "BLACK WIDOW",
  "segment": "ENDGAME",
  "color": "#f59e0b",
  "image": "s027.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 9778,
  "endFrame": 10137,
  "line": "TVA mein Mobius ne Loki ko mauka diya — variant pakadne wala khud variant ban gaya.",
  "label": "MOBIUS",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s028.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 10137,
  "endFrame": 10410,
  "line": "Sylvie ek Loki variant thi, jiska bachpan TVA ne cheen liya tha.",
  "label": "SYLVIE",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s029.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 10410,
  "endFrame": 10751,
  "line": "Loki aur Sylvie End of Time par pahunche, jahan He Who Remains akela baitha tha.",
  "label": "CITADEL",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s030.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 10751,
  "endFrame": 11127,
  "line": "Usne do raaste diye: use maro aur war kholo, ya uski jagah lekar timeline band rakho.",
  "label": "DO RAASTE",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s031.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 11127,
  "endFrame": 11412,
  "line": "Sylvie ne badla chuna aur He Who Remains ko maar diya — branches phat padi.",
  "label": "SYLVIE KA WAAR",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s032.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 11412,
  "endFrame": 11839,
  "line": "Temporal Loom raw time ko timeline mein bunta tha, lekin an-ginat branches uske bas se bahar thi.",
  "label": "TEMPORAL LOOM",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s033.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 11839,
  "endFrame": 12171,
  "line": "Loom asal mein failsafe tha — overload hote hi Sacred Timeline ke siwa sab mita deta.",
  "label": "LOOM FAILSAFE",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s034.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 12171,
  "endFrame": 12509,
  "line": "Loki ne Loom toda, branches apne haathon mein thaami, aur akela takht par baith gaya.",
  "label": "LOKI KA BALIDAAN",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s035.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 12509,
  "endFrame": 12845,
  "line": "Branches ek ped ban gayi — Yggdrasil, jiske beech mein Loki God of Stories bana.",
  "label": "YGGDRASIL",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s036.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 12845,
  "endFrame": 13188,
  "line": "TVA badal gayi — ab woh branches kaat-ti nahi, Kang variants par nazar rakhti thi.",
  "label": "NAYI TVA",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s037.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 13188,
  "endFrame": 13528,
  "line": "Mobius TVA chhodkar apni asli zindagi dekhne gaya — pehli baar apni marzi se.",
  "label": "MOBIUS AZAD",
  "segment": "LOKI",
  "color": "#2dd4bf",
  "image": "s038.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 13528,
  "endFrame": 13880,
  "line": "Earth-616 ke Peter Parker ne Doctor Strange se spell karwaya, aur spell bigad gaya.",
  "label": "PETER PARKER",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s039.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 13880,
  "endFrame": 14223,
  "line": "Doosre universes ke log Earth-616 mein aane lage — deewarein kamzor pad gayi.",
  "label": "DARWAZE KHULE",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s040.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 14223,
  "endFrame": 14530,
  "line": "Teen Peter Parker mile — alag Earths, ek hi dard, ek hi zimmedari.",
  "label": "TEEN PETER",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s041.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 14530,
  "endFrame": 14850,
  "line": "Green Goblin jaise dushman bhi aaye, aur Peter ko apni pehchan qurban karni padi.",
  "label": "GREEN GOBLIN",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s042.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 14850,
  "endFrame": 15215,
  "line": "America Chavez bina portal ke universes mein kud sakti thi — isiliye Wanda uske peeche thi.",
  "label": "AMERICA CHAVEZ",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s043.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 15215,
  "endFrame": 15556,
  "line": "Wanda Maximoff Scarlet Witch bani — Darkhold ne use apne bachchon ke peeche pagal kiya.",
  "label": "SCARLET WITCH",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s044.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 15556,
  "endFrame": 15887,
  "line": "Doctor Strange ne khud dekha ke uske variants ne apne universes barbaad kiye the.",
  "label": "DOCTOR STRANGE",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s045.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 15887,
  "endFrame": 16159,
  "line": "Ek Earth par Illuminati the — unhone apne Strange ko hi maar diya tha.",
  "label": "ILLUMINATI",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s046.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 16159,
  "endFrame": 16500,
  "line": "Incursion matlab do universes ka takrana — ek bachega, doosra mit jayega.",
  "label": "INKARSHAN KYA",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s047.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 16500,
  "endFrame": 16829,
  "line": "Strange ko samajh aaya: zyada universes chhedo ge, to takraav khud bulawa dega.",
  "label": "STRANGE KA BOJH",
  "segment": "INKARSHAN",
  "color": "#a855f7",
  "image": "s048.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 16829,
  "endFrame": 17118,
  "line": "Scott Lang Ant-Man tha — chhota hokar Quantum Realm tak gaya tha.",
  "label": "SCOTT LANG",
  "segment": "KANG",
  "color": "#8b5cf6",
  "image": "s049.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 17118,
  "endFrame": 17426,
  "line": "Cassie Lang ne Quantum Realm ko signal bheja, aur jawab mein Kang aaya.",
  "label": "CASSIE LANG",
  "segment": "KANG",
  "color": "#8b5cf6",
  "image": "s050.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 17426,
  "endFrame": 17739,
  "line": "Kang the Conqueror waqt ka raja tha — usne an-ginat timelines jeeti thi.",
  "label": "KANG THE CONQUEROR",
  "segment": "KANG",
  "color": "#8b5cf6",
  "image": "s051.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "KANG THE CONQUEROR"
 },
 {
  "startFrame": 17739,
  "endFrame": 18082,
  "line": "Scott aur Hope ne Kang ko Quantum Realm mein hara diya — lekin kahani wahan khatm nahi hui.",
  "label": "KANG HAARA",
  "segment": "KANG",
  "color": "#8b5cf6",
  "image": "s052.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 18082,
  "endFrame": 18400,
  "line": "Hazaaron Kang variants ki Council thi — sab ko Earth-616 ke heroes ki khabar mil gayi.",
  "label": "COUNCIL OF KANGS",
  "segment": "KANG",
  "color": "#8b5cf6",
  "image": "s053.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 18400,
  "endFrame": 18685,
  "line": "Lekin asal khatra Kang nahi nikla — usse bada naam Doctor Doom tha.",
  "label": "KANG SE DOOM",
  "segment": "KANG",
  "color": "#8b5cf6",
  "image": "s054.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "KANG SE DOOM"
 },
 {
  "startFrame": 18685,
  "endFrame": 19048,
  "line": "Earth-10005 par Wade Wilson Deadpool tha — muh-phat, lekin dil ka saccha.",
  "label": "DEADPOOL",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s055.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 19048,
  "endFrame": 19382,
  "line": "Logan Wolverine tha — adamantium panje, lambi umar, aur purana dard.",
  "label": "WOLVERINE",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s056.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 19382,
  "endFrame": 19778,
  "line": "TVA ne kaha: Wolverine is Earth ka Anchor Being tha, uske marne se Earth marne lagi.",
  "label": "ANCHOR BEING",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s057.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 19778,
  "endFrame": 20105,
  "line": "Void mein Cassandra Nova thi — Professor X ki judwa behen, behad khatarnak.",
  "label": "CASSANDRA NOVA",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s058.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 20105,
  "endFrame": 20415,
  "line": "Deadpool aur naye Wolverine ne Earth-10005 ko mitaane se bacha liya.",
  "label": "EARTH BACHI",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s059.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 20415,
  "endFrame": 20708,
  "line": "Yahi Earth X-Men ki thi — mutants ki duniya, jo Doomsday mein wapas aayi.",
  "label": "XMEN TEAM",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s060.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 20708,
  "endFrame": 21040,
  "line": "Charles Xavier Professor X tha — duniya ka sabse taqatwar telepath.",
  "label": "PROFESSOR X",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s061.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 21040,
  "endFrame": 21325,
  "line": "Erik Lehnsherr Magneto tha — loha uske ishare par nachta tha.",
  "label": "MAGNETO",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s062.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 21325,
  "endFrame": 21626,
  "line": "Scott Summers Cyclops tha — aankhon se laal optic blast nikalta tha.",
  "label": "CYCLOPS",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s063.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 21626,
  "endFrame": 21886,
  "line": "Ororo Munroe Storm thi — mausam uske gusse se badal jata tha.",
  "label": "STORM",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s064.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 21886,
  "endFrame": 22140,
  "line": "Jean Grey ke andar Phoenix ki aag thi — taakat bhi, tabahi bhi.",
  "label": "JEAN GREY",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s065.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 22140,
  "endFrame": 22423,
  "line": "Kurt Wagner Nightcrawler tha — palak jhapakte hi teleport kar jata tha.",
  "label": "NIGHTCRAWLER",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s066.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 22423,
  "endFrame": 22737,
  "line": "Hank McCoy Beast tha — neela jaanwar jaisa badan, professor jaisa dimaag.",
  "label": "BEAST",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s067.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 22737,
  "endFrame": 23008,
  "line": "Raven Mystique thi — kisi ka bhi chehra, kisi ki bhi awaaz le sakti thi.",
  "label": "MYSTIQUE",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s068.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 23008,
  "endFrame": 23282,
  "line": "Remy LeBeau Gambit tha — taash ke patte uske haath mein bomb ban jate the.",
  "label": "GAMBIT",
  "segment": "EARTH-10005",
  "color": "#eab308",
  "image": "s069.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 23282,
  "endFrame": 23667,
  "line": "Earth-616 par Wakanda tha — vibranium wala mulk, jiska raja T'Challa guzar chuka tha.",
  "label": "WAKANDA",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s070.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 23667,
  "endFrame": 23974,
  "line": "Shuri Black Panther bani — behen ka dard, scientist ka dimaag, yodha ka dil.",
  "label": "SHURI",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s071.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 23974,
  "endFrame": 24244,
  "line": "Namor Talokan ka raja tha — samandar ke neeche ki duniya ka malik.",
  "label": "NAMOR",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s072.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 24244,
  "endFrame": 24524,
  "line": "Okoye Wakanda ki general thi — bhaala uski pehchan tha.",
  "label": "OKOYE",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s073.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 24524,
  "endFrame": 24856,
  "line": "M'Baku pahadon ka sardar tha — zor se bolta, lekin Wakanda ke liye khada hota.",
  "label": "MBAKU",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s074.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 24856,
  "endFrame": 25165,
  "line": "Shang-Chi ke paas Ten Rings the — uske baap Wenwu ki taakat, ab uske haath mein.",
  "label": "SHANG-CHI",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s075.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 25165,
  "endFrame": 25481,
  "line": "Wenwu hazaar saal jeeya, lekin biwi ki maut ne use andha kar diya.",
  "label": "WENWU",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s076.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 25481,
  "endFrame": 25802,
  "line": "Sam Wilson naya Captain America bana — bina serum ke, sirf himmat se.",
  "label": "SAM WILSON",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s077.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 25802,
  "endFrame": 26115,
  "line": "Joaquin Torres naya Falcon bana — Sam ka saathi, aasmaan ka sipahi.",
  "label": "JOAQUIN TORRES",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s078.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 26115,
  "endFrame": 26414,
  "line": "President Ross Red Hulk bana — gussa itna ke White House tak hil gaya.",
  "label": "RED HULK",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s079.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 26414,
  "endFrame": 26728,
  "line": "Doosri taraf Thunderbolts the — toote hue log, jinhe Valentina ne istemal kiya.",
  "label": "THUNDERBOLTS",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s080.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 26728,
  "endFrame": 27039,
  "line": "Yelena Belova Black Widow thi — Natasha ki behen, dard chhupane wali.",
  "label": "YELENA",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s081.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 27039,
  "endFrame": 27351,
  "line": "Bucky Barnes Winter Soldier tha — Steve ka sabse purana dost, ab Congress tak gaya.",
  "label": "BUCKY",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s082.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 27351,
  "endFrame": 27649,
  "line": "John Walker U.S. Agent tha — Captain America banne ki koshish mein gira tha.",
  "label": "JOHN WALKER",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s083.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 27649,
  "endFrame": 27967,
  "line": "Alexei Red Guardian tha — Russia ka purana super-soldier, Yelena ka baap jaisa.",
  "label": "RED GUARDIAN",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s084.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 27967,
  "endFrame": 28290,
  "line": "Ava Starr Ghost thi — deewaron ke paar ja sakti thi, dard ke saath jeeti thi.",
  "label": "GHOST",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s085.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 28290,
  "endFrame": 28615,
  "line": "Bob Reynolds Sentry bana — sooraj jaisi taakat, aur andar Void ka andhera.",
  "label": "BOB SENTRY",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s086.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 28615,
  "endFrame": 28920,
  "line": "Valentina ne in sab ko New Avengers ghoshit kiya — apni kursi bachane ke liye.",
  "label": "VALENTINA",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s087.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 28920,
  "endFrame": 29332,
  "line": "Ab Earth-616 par do Avengers teams thi — Sam ki team, aur New Avengers.",
  "label": "DO AVENGERS TEAMS",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s088.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 29332,
  "endFrame": 29668,
  "line": "Chaudah mahine baad Watchtower par signal aaya — ek ship Earth ki taraf aa rahi thi.",
  "label": "14 MAHINE BAAD",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s089.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 29668,
  "endFrame": 29915,
  "line": "Ship par bada sa chaar bana tha — Fantastic Four aa rahe the.",
  "label": "SHIP PAR 4",
  "segment": "EARTH-616",
  "color": "#3b82f6",
  "image": "s090.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 29915,
  "endFrame": 30298,
  "line": "Earth-828 alag duniya thi — saath ke dashak jaisi, lekin rocket aur robot wali.",
  "label": "EARTH-828",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s091.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 30298,
  "endFrame": 30632,
  "line": "Reed Richards Mister Fantastic tha — duniya ka sabse tez dimaag, shareer rubber jaisa.",
  "label": "REED RICHARDS",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s092.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "zoom"
  ],
  "keywords": []
 },
 {
  "startFrame": 30632,
  "endFrame": 30921,
  "line": "Sue Storm Invisible Woman thi — gayab bhi hoti, force field bhi banati.",
  "label": "SUE STORM",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s093.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 30921,
  "endFrame": 31184,
  "line": "Johnny Storm Human Torch tha — aag mein udta, mazak mein jeeta.",
  "label": "JOHNNY STORM",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s094.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 31184,
  "endFrame": 31466,
  "line": "Ben Grimm Thing tha — patthar jaisa badan, lekin sabse naram dil.",
  "label": "BEN GRIMM",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s095.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 31466,
  "endFrame": 31974,
  "line": "Purani films mein Chris Evans Johnny tha, phir woh Captain America bana — nayi Earth-828 mein Joseph Quinn naya Johnny hai.",
  "label": "JOHNNY RECAST",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s096.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 31974,
  "endFrame": 32267,
  "line": "Galactus grahon ko khata tha — uski bhookh kabhi khatm nahi hoti thi.",
  "label": "GALACTUS",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s097.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 32267,
  "endFrame": 32546,
  "line": "Silver Surfer Shalla-Bal Galactus ke liye naye grah dhoondhti thi.",
  "label": "SILVER SURFER",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s098.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 32546,
  "endFrame": 32844,
  "line": "Reed aur Sue ka beta Franklin paida hua — usme Power Cosmic thi.",
  "label": "FRANKLIN",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s099.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 32844,
  "endFrame": 33178,
  "line": "Galactus ne kaha: baccha de do, Earth-828 chhod dunga. Maa-baap ne mana kar diya.",
  "label": "GALACTUS KI SHART",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s100.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 33178,
  "endFrame": 33441,
  "line": "Sue ne force field se Galactus ko portal tak dhakela — aur khud mar gayi.",
  "label": "SUE KI QURBANI",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s101.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 33441,
  "endFrame": 33714,
  "line": "Chhote Franklin ne maa ko chhua, aur Sue wapas zinda ho gayi.",
  "label": "FRANKLIN KA CHAMATKAR",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s102.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 33714,
  "endFrame": 34117,
  "line": "Chaar saal baad Sue ne dekha: hara choga, lohe ka mask — Doctor Doom Franklin ke paas baitha tha.",
  "label": "DOOM FRANKLIN KE PAAS",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s103.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "DOOM FRANKLIN KE PAAS"
 },
 {
  "startFrame": 34117,
  "endFrame": 34455,
  "line": "Latveria ki kursi khali thi — Doom duniya ke saamne nahi aata tha, parde ke peeche tha.",
  "label": "LATVERIA KHALI KURSI",
  "segment": "EARTH-828",
  "color": "#10b981",
  "image": "s104.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 34455,
  "endFrame": 34852,
  "line": "Doctor Doom ka asli naam Victor von Doom hai — Latveria ka raja, scientist aur jaadugar.",
  "label": "VICTOR VON DOOM",
  "segment": "DOOM KAUN",
  "color": "#16a34a",
  "image": "s105.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "VICTOR VON DOOM"
 },
 {
  "startFrame": 34852,
  "endFrame": 35181,
  "line": "Comics mein Victor garib ghar se tha — maa jaadugarni thi, baap ilaaj karne wala.",
  "label": "COMICS ORIGIN",
  "segment": "DOOM KAUN",
  "color": "#16a34a",
  "image": "s106.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 35181,
  "endFrame": 35499,
  "line": "College mein Reed Richards uska rival tha — Doom khud ko Reed se bada maanta tha.",
  "label": "REED SE DUSHMANI",
  "segment": "DOOM KAUN",
  "color": "#16a34a",
  "image": "s107.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 35499,
  "endFrame": 35833,
  "line": "Uske experiment mein dhamaka hua, chehra jal gaya — aur usne Reed ko dosh diya.",
  "label": "HADSA",
  "segment": "DOOM KAUN",
  "color": "#16a34a",
  "image": "s108.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 35833,
  "endFrame": 36116,
  "line": "Tab se woh lohe ka mask pehenta hai — taaki duniya uska zakhm na dekhe.",
  "label": "LOHE KA MASK",
  "segment": "DOOM KAUN",
  "color": "#16a34a",
  "image": "s109.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 36116,
  "endFrame": 36487,
  "line": "Doom ke paas science bhi hai aur jaadu bhi — isiliye woh Thanos se alag khatra hai.",
  "label": "SCIENCE + JAADU",
  "segment": "DOOM KAUN",
  "color": "#16a34a",
  "image": "s110.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 36487,
  "endFrame": 36812,
  "line": "Uska ghamaand uski taakat hai — woh maanta hai duniya sirf uske hukm se bachegi.",
  "label": "DOOM KA GHAMAND",
  "segment": "DOOM KAUN",
  "color": "#16a34a",
  "image": "s111.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "DOOM KA GHAMAND"
 },
 {
  "startFrame": 36812,
  "endFrame": 37146,
  "line": "Film ek escape pod se khulti hai — ek Earth mit rahi thi, pod usse bhaag raha tha.",
  "label": "ESCAPE POD",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s112.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 37146,
  "endFrame": 37516,
  "line": "Earth-10005 ke saamne Spider-Man wali Earth aa gayi — baatcheet fail, jung shuru.",
  "label": "XMEN VS SPIDERMAN EARTH",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s113.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 37516,
  "endFrame": 37912,
  "line": "Cyclops ne Deadpool aur Wolverine ko anti-matter bomb lagane bheja — doosri Earth mitao, apni bachao.",
  "label": "ANTI-MATTER BOMB",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s114.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 37912,
  "endFrame": 38230,
  "line": "Tobey Maguire wala Peter Parker unhe rokne aaya — woh dono Earths bachana chahta tha.",
  "label": "TOBEY PETER",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s115.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 38230,
  "endFrame": 38548,
  "line": "Magneto ne bomb chala diya — Spider-Man ki Earth mit gayi, X-Men ki Earth bach gayi.",
  "label": "MAGNETO KA FAISLA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s116.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 38548,
  "endFrame": 38942,
  "line": "Ab sirf teen Earths bache — Earth-616, Earth-828 aur Earth-10005.",
  "label": "TEEN EARTHS BACHE",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s117.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "counter"
  ],
  "keywords": [],
  "counterTo": 3,
  "counterLabel": "EARTHS"
 },
 {
  "startFrame": 38942,
  "endFrame": 39340,
  "line": "Earth-828 par Reed baseball khel raha tha, tabhi aasmaan mein doosri Earth dikhi.",
  "label": "REED BASEBALL",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s118.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "rings",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 39340,
  "endFrame": 39614,
  "line": "Reed Latveria gaya — purane dost Victor von Doom se madad maangne.",
  "label": "REED LATVERIA GAYA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s119.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 39614,
  "endFrame": 39948,
  "line": "Plan tha: har Earth par plasma cannon lagao, teeno ko ek saath dhakel kar alag karo.",
  "label": "PLASMA CANNON PLAN",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s120.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 39948,
  "endFrame": 40340,
  "line": "Tabhi pata chala: Earth-828 par pehle se koi doosre universe ka aadmi chhupa jee raha hai.",
  "label": "AJNABI SIGNAL",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s121.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 40340,
  "endFrame": 40676,
  "line": "Woh Steve Rogers tha — Peggy Carter aur unka beta James, shaant zindagi jee rahe the.",
  "label": "STEVE PEGGY JAMES",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s122.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "calm"
  ],
  "keywords": []
 },
 {
  "startFrame": 40676,
  "endFrame": 41003,
  "line": "Steve ne bataya: Loki ne use TVA se bachakar Earth-828 mein chhupaya tha.",
  "label": "LOKI NE BACHAYA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s123.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "portal"
  ],
  "keywords": []
 },
 {
  "startFrame": 41003,
  "endFrame": 41259,
  "line": "Steve Peggy aur James ko chhodkar madad ke liye saath chal pada.",
  "label": "STEVE SAATH AAYA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s124.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 41259,
  "endFrame": 41586,
  "line": "Fantastic Four, Doom aur Steve Earth-616 aaye — dono Avengers teams se mile.",
  "label": "EARTH-616 MEETING",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s125.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 41586,
  "endFrame": 41809,
  "line": "Teen teams bani — har team ek Earth par cannon lagayegi.",
  "label": "TEEN TEAMS",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s126.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "counter"
  ],
  "keywords": [],
  "counterTo": 3,
  "counterLabel": "EARTHS"
 },
 {
  "startFrame": 41809,
  "endFrame": 42176,
  "line": "Ek team Earth-10005 gayi, X-Mansion mein pehle ladai hui, phir Professor X ne roka.",
  "label": "XMANSION FIGHT",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s127.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 42176,
  "endFrame": 42592,
  "line": "Sue wali team Namor aur M'Baku ke paas gayi — cannon ko Wakanda-Talokan generator ki taakat chahiye thi.",
  "label": "NAMOR SE MADAD",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s128.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 42592,
  "endFrame": 42908,
  "line": "Thor aur Steve Loki ko dhoondhne Yggdrasil gaye — Thor ko bhai ki chinta thi.",
  "label": "THOR STEVE LOKI",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s129.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 42908,
  "endFrame": 43171,
  "line": "Wahan Loki mara hua mila — kisi ne uska dil nikaal liya tha.",
  "label": "LOKI MARA HUA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s130.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 43171,
  "endFrame": 43516,
  "line": "Woh dil World Heart tha — multiverse ko thaamne wali taakat, ab Doom ke paas thi.",
  "label": "WORLD HEART",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s131.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "WORLD HEART"
 },
 {
  "startFrame": 43516,
  "endFrame": 43816,
  "line": "TVA ka daftar khandhar tha — Doom ne TVA ko hi mita diya tha.",
  "label": "TVA KHANDHAR",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s132.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 43816,
  "endFrame": 44259,
  "line": "Asli wajah mili: Steve ke Earth-828 aane se hadsa hua, Doom ki biwi aur beta mar gaye, chehra jal gaya.",
  "label": "DOOM KA ZAKHM",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s133.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 44259,
  "endFrame": 44595,
  "line": "Doom ne badle mein multiverse girana shuru kiya — woh nayi duniya ka khuda banna chahta tha.",
  "label": "DOOM KA BADLA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s134.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "DOOM KA BADLA"
 },
 {
  "startFrame": 44595,
  "endFrame": 44938,
  "line": "Doom ne teeno plasma cannons apne kabze mein liye aur Earth-10005 par taan diye.",
  "label": "CANNON HIJACK",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s135.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 44938,
  "endFrame": 45258,
  "line": "Sue aur Namor ne Earth-616 wala cannon tod diya — ek khatra tala.",
  "label": "SUE NAMOR CANNON",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s136.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 45258,
  "endFrame": 45628,
  "line": "Earth-828 par Scott Lang ne khud ko uda kar cannon roka — Ant-Man mar gaya.",
  "label": "SCOTT KI QURBANI",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s137.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 45628,
  "endFrame": 45968,
  "line": "Doom ne mutant maarne wale Sentinel robots chhod diye — Beast aur Nightcrawler mare gaye.",
  "label": "SENTINELS",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s138.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 45968,
  "endFrame": 46340,
  "line": "Doom ne Earth-10005 ka cannon usi Earth par chala diya — X-Men ki duniya mit gayi.",
  "label": "EARTH-10005 MITA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s139.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 46340,
  "endFrame": 46612,
  "line": "Cyclops ne khud ko qurban karke baakiyon ko bhaagne ka waqt diya.",
  "label": "CYCLOPS QURBANI",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s140.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 46612,
  "endFrame": 46988,
  "line": "Bache hue heroes ne Earth-616 aur Earth-828 ko haathon se thaamne ki koshish ki.",
  "label": "EARTHS THAAMNA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s141.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "rings"
  ],
  "keywords": []
 },
 {
  "startFrame": 46988,
  "endFrame": 47304,
  "line": "Magneto aur Shang-Chi ne rings aur lohe ki taakat se dono Earths ko roka.",
  "label": "MAGNETO SHANGCHI",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s142.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 47304,
  "endFrame": 47633,
  "line": "Professor X ne Bob ke dimaag mein Void ko sulaya, Sentry ne Earth ko upar dhakela.",
  "label": "SENTRY MADAD",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s143.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 47633,
  "endFrame": 47976,
  "line": "Lekin Bob ki maa asal mein Doom ki chudail thi — usne Professor X ko maar diya.",
  "label": "DOOM KI CHUDAIL",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s144.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 47976,
  "endFrame": 48234,
  "line": "Void jaag gaya, Sentry bikhar gaya — Earth phir girne lagi.",
  "label": "VOID JAAGA",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s145.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 48234,
  "endFrame": 48552,
  "line": "Baaki heroes Doomstadt gaye — Doom ke kile mein kaala dhuaan aur jaal tha.",
  "label": "DOOMSTADT",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s146.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 48552,
  "endFrame": 48937,
  "line": "Kile ke neeche Doom ka collection tha — Strange, Wong, Captain Marvel, Hulk, sab qaid the.",
  "label": "DOOM KA COLLECTION",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s147.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 48937,
  "endFrame": 49238,
  "line": "Beech mein Scarlet Witch qaid thi — Doom ki jaadu-taakat ka sabse bada zariya.",
  "label": "SCARLET WITCH QAID",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s148.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 49238,
  "endFrame": 49523,
  "line": "Sue Reed ko dhoondhne gayi, lekin Fantastic Four aur Franklin bhi qaid ho gaye.",
  "label": "SUE QAID",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s149.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 49523,
  "endFrame": 49808,
  "line": "Thor ko Odin-Force mili — baap ki taakat lekar woh Doom se takraya.",
  "label": "THOR ODIN FORCE",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s150.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 49808,
  "endFrame": 50155,
  "line": "Thor ne Doom ka mask utara, Tony jaisa chehra dekhkar ruk gaya — Doom ne use maar diya.",
  "label": "THOR KI MAUT",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s151.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 50155,
  "endFrame": 50464,
  "line": "Doom ne Steve ke bete James ko qurban karke nayi duniya banane ka plan khola.",
  "label": "JAMES QURBANI PLAN",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s152.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "JAMES QURBANI PLAN"
 },
 {
  "startFrame": 50464,
  "endFrame": 50847,
  "line": "Earth-616 aur Earth-828 takra gaye — Doom ne World Heart se jaadu chalaya.",
  "label": "DO EARTHS TAKRAYE",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s153.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "shake",
   "flash"
  ],
  "keywords": []
 },
 {
  "startFrame": 50847,
  "endFrame": 51185,
  "line": "Malbe se ek nayi duniya bani — Battleworld, jahan Doom God Emperor bana.",
  "label": "BATTLEWORLD",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s154.jpg",
  "pos": "50% 22%",
  "layout": "panel-center",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "BATTLEWORLD"
 },
 {
  "startFrame": 51185,
  "endFrame": 51530,
  "line": "Safed darbaar mein Reed Richards Doom ki tareef kar raha tha — uska dimaag kabze mein tha.",
  "label": "REED GHULAM",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s155.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "alert"
  ],
  "keywords": []
 },
 {
  "startFrame": 51530,
  "endFrame": 51851,
  "line": "Steve ki yaadein bachi thi — Doom ne use Nomad banakar roz ladne ki saza di.",
  "label": "STEVE NOMAD",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s156.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "timeline"
  ],
  "keywords": []
 },
 {
  "startFrame": 51851,
  "endFrame": 52245,
  "line": "Aakhir mein wahi escape pod Battleworld par gira — andar ek aur Tony Stark tha, usne aankhein kholi.",
  "label": "TONY VARIANT POD",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s157.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "zoom",
   "orbit"
  ],
  "keywords": []
 },
 {
  "startFrame": 52245,
  "endFrame": 52581,
  "line": "Post-credit mein Savage Land dikha — Red Hulks aur dinosaurs, Battleworld ka ek hissa.",
  "label": "SAVAGE LAND",
  "segment": "DOOMSDAY",
  "color": "#dc2626",
  "image": "s158.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "shake"
  ],
  "keywords": []
 },
 {
  "startFrame": 52581,
  "endFrame": 52892,
  "line": "Yahi se Avengers Secret Wars shuru hoga — kya heroes Battleworld tod payenge?",
  "label": "SECRET WARS",
  "segment": "SECRET WARS",
  "color": "#facc15",
  "image": "s159.jpg",
  "pos": "50% 38%",
  "layout": "panel-left",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "SECRET WARS"
 },
 {
  "startFrame": 52892,
  "endFrame": 53310,
  "line": "Aap batao: Doom badla le raha tha, ya duniya ko apne hukm se bachana chahta tha? Comment karo.",
  "label": "CLOSING QUESTION",
  "segment": "SECRET WARS",
  "color": "#facc15",
  "image": "s160.jpg",
  "pos": "50% 38%",
  "layout": "panel-right",
  "motion": [
   "seal"
  ],
  "keywords": [],
  "stampText": "CLOSING QUESTION"
 }
];
export const TOTAL_FRAMES:number=SCENES.length>0?SCENES[SCENES.length-1].endFrame:60;
