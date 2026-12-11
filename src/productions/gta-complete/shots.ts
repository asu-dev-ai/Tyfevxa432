// GTA VI Complete — per-chapter shot data, mapped from the USER'S visual script
// (GTA6_VISUAL_SCRIPT_USER.txt) onto the approved VO's sentence indices.
// Shot times resolve from the REAL VO sentence windows in timing.ts — never
// from the script's estimates (user rule 2). All figures trace to
// GTA6_FACTS_COMPLETE.md; estimate qualifiers are part of the data wherever a
// number appears (editor's checklist).

export type CounterSpec = {
  to: number; format: 'moneyB' | 'moneyM' | 'int' | 'pct' | 'plain';
  decimals?: number; label: string; qualifier?: string;
};
export type CardSpec = {title: string; sub?: string; tag?: string};
export type PersonSpec = {id: string; name: string; role?: string; silhouette?: boolean; photo?: string};
export type Shot = {
  s: [number, number]; // sentence range, inclusive
  kind: 'env' | 'map' | 'counter' | 'chart' | 'cards' | 'people' | 'doc' |
    'device' | 'timeline' | 'calendar' | 'kinetic' | 'split' | 'endcard';
  env?: string;
  postcard?: string; // AI-generated location plate (official key-art style) as a postcard card over the env (user FINAL 2026-12-07)
  title?: string; sub?: string;
  counter?: CounterSpec;
  chart?: {points: number[]; label: string; qualifier?: string; unit?: string};
  cards?: CardSpec[];
  people?: PersonSpec[];
  doc?: {title: string; lines: string[]; illustrative?: boolean; stamp?: string};
  device?: {kind: string; screen: string[]};
  nodes?: {at: string; label: string; strike?: boolean}[];
  lines?: string[];
  map?: {region: string; pins: {x: number; y: number; label: string}[]};
  split?: {left: {title: string; lines: string[]}; right: {title: string; lines: string[]}};
};
export type ChapterSpec = {
  palette: string;
  card: {number: string; kick: string; title: {text: string; accent?: boolean}[]; era: string};
  year: string; // story year for the progress timeline step table
  shots: Shot[];
};

export const CHAPTER_SPECS: ChapterSpec[] = [
  // CH1 — HOOK
  {palette: 'charcoal', year: '2026',
   card: {number: '01', kick: 'CHAPTER 01 · THE HOOK', title: [{text: 'THE QUESTION'}, {text: 'NOBODY', accent: true}, {text: 'COULD ANSWER'}], era: '19 NOVEMBER 2026 · LAUNCH DAY'},
   shots: [
     {s: [0, 1], kind: 'env', env: 'nightcity', title: 'THE MOST ANTICIPATED GAME', sub: 'GRAND THEFT AUTO VI'},
     {s: [2, 2], kind: 'counter', env: 'nightcity', counter: {to: 3.79, format: 'moneyB', decimals: 2, label: 'SPENT IN A SINGLE DAY', qualifier: 'TAKE-TWO ESTIMATE OF RETAIL SPENDING'}},
     {s: [3, 4], kind: 'env', env: 'dundee', title: 'DUNDEE, SCOTLAND', sub: 'ALMOST FORTY YEARS EARLIER'},
     {s: [5, 5], kind: 'timeline', nodes: [{at: '1987', label: 'A PUZZLE GAME'}, {at: '1997', label: 'GRAND THEFT AUTO'}, {at: '2013', label: 'GTA V'}, {at: '2026', label: 'GTA VI'}]},
   ]},
  // CH2 — DUNDEE
  {palette: 'amber', year: '1987',
   card: {number: '02', kick: 'CHAPTER 02 · ORIGINS', title: [{text: 'THE STUDIO THAT'}, {text: 'LEMMINGS', accent: true}, {text: 'BUILT'}], era: 'LATE 1980s · DUNDEE, SCOTLAND'},
   shots: [
     {s: [0, 2], kind: 'map', map: {region: 'scotland', pins: [{x: 0.46, y: 0.42, label: 'DUNDEE, SCOTLAND'}]}, title: 'DMA DESIGN'},
     {s: [3, 4], kind: 'device', device: {kind: 'crt', screen: ['LEMMINGS', '1991', 'GUIDE THEM HOME']}, env: 'office90s'},
     {s: [5, 5], kind: 'counter', env: 'office90s', counter: {to: 20, format: 'int', label: 'MILLION COPIES · 21 SYSTEMS', qualifier: 'LEMMINGS — VERIFIED SALES'}},
     {s: [6, 6], kind: 'kinetic', lines: ['BUT THE GAME THAT', 'WOULD DEFINE DMA', 'WAS STILL FOUR YEARS AWAY']},
   ]},
  // CH3 — RACE'N'CHASE
  {palette: 'amber', year: '1995',
   card: {number: '03', kick: 'CHAPTER 03 · 1995–1997', title: [{text: "RACE'N'CHASE"}, {text: 'CHANGED ITS', accent: true}, {text: 'NAME'}], era: 'APRIL 1995 · DMA DESIGN'},
   shots: [
     {s: [0, 2], kind: 'env', env: 'topdown', title: "RACE'N'CHASE", sub: 'WORKING TITLE · TOP-DOWN CITY'},
     {s: [3, 3], kind: 'people', people: [{id: 'sam', name: 'SAM HOUSER', role: 'BMG INTERACTIVE', silhouette: true}]},
     {s: [4, 4], kind: 'kinetic', lines: ["RACE'N'CHASE", '✕', 'GRAND THEFT AUTO'], env: 'topdown'},
     {s: [5, 8], kind: 'env', env: 'news', title: 'THE CONTROVERSY', sub: 'POLITICIANS WERE FURIOUS'},
     {s: [9, 10], kind: 'counter', env: 'topdown', counter: {to: 6, format: 'int', label: 'MILLION COPIES', qualifier: 'AROUND · LATER REPORTS'}},
   ]},
  // CH4 — GTA 2 / ROCKSTAR BORN
  {palette: 'steel', year: '1998',
   card: {number: '04', kick: 'CHAPTER 04 · 1998–1999', title: [{text: 'THE BIRTH OF'}, {text: 'ROCKSTAR', accent: true}], era: 'DECEMBER 1998 · NEW YORK'},
   shots: [
     {s: [0, 1], kind: 'doc', doc: {title: 'TAKE-TWO INTERACTIVE', lines: ['1998 — Take-Two buys BMG Interactive', 'DECEMBER 1998 — a new label is founded in New York', 'SAM HOUSER · DAN HOUSER · TERRY DONOVAN', 'JAMIE KING · GARY FOREMAN'], stamp: 'ROCKSTAR GAMES'}},
     {s: [2, 2], kind: 'kinetic', lines: ['TREAT GAMES', 'LIKE ROCK AND ROLL'], env: 'nyc'},
     {s: [3, 3], kind: 'cards', cards: [{title: 'GTA 2', sub: '1999 · TOP-DOWN SEQUEL', tag: 'ANYWHERE CITY'}, {title: 'THE SHORT FILM', sub: 'LIVE-ACTION · NEW YORK', tag: 'A FIRST FOR GAMES'}]},
     {s: [4, 6], kind: 'counter', env: 'nyc', counter: {to: 2, format: 'int', label: 'MILLION COPIES', qualifier: 'AROUND · BY REPORTS'}},
   ]},
  // CH5 — GTA III
  {palette: 'steel', year: '2001',
   card: {number: '05', kick: 'CHAPTER 05 · 2001', title: [{text: 'THE GAME THAT'}, {text: 'CHANGED', accent: true}, {text: 'EVERYTHING'}], era: '23 OCTOBER 2001 · LIBERTY CITY'},
   shots: [
     {s: [0, 1], kind: 'env', env: 'rain', title: 'LIBERTY CITY', sub: 'THE CAMERA DROPS INTO THE STREET'},
     {s: [2, 2], kind: 'counter', env: 'rain', counter: {to: 23, format: 'int', label: 'DEVELOPERS · LED BY LESLIE BENZIES', qualifier: 'ABOUT · DMA DESIGN'}},
     {s: [3, 3], kind: 'chart', chart: {points: [6, 9, 11.5, 13, 14.5], label: 'GTA III — MILLION COPIES', unit: 'M', qualifier: '6M FIRST YEAR · 14.5M LIFETIME'}},
     {s: [4, 7], kind: 'kinetic', lines: ['THE MODERN OPEN-WORLD GAME', 'WAS INVENTED HERE'], env: 'rain'},
   ]},
  // CH6 — VICE CITY
  {palette: 'neon', year: '2002',
   card: {number: '06', kick: 'CHAPTER 06 · 2002', title: [{text: 'VICE CITY'}, {text: 'NEON · MUSIC ·', accent: true}, {text: 'A MOVIE STAR'}], era: '29 OCTOBER 2002 · 1986'},
   shots: [
     {s: [0, 1], kind: 'env', env: 'vice', title: 'VICE CITY — 1986', sub: 'PASTEL SUITS · SPEEDBOATS · NEON'},
     {s: [2, 2], kind: 'people', people: [{id: 'tommy', name: 'TOMMY VERCETTI', role: 'VOICED BY RAY LIOTTA', photo: 'tommy.png'}]},
     {s: [3, 3], kind: 'chart', chart: {points: [8, 12, 14.2, 16, 17.5], label: 'VICE CITY — MILLION COPIES', unit: 'M', qualifier: '14.2M ON PS2 ALONE · 17.5M TOTAL'}},
     {s: [4, 6], kind: 'kinetic', lines: ['REMEMBER THIS CITY.', 'GTA VI WOULD COME HOME TO IT'], env: 'vice'},
   ]},
  // CH7 — SAN ANDREAS
  {palette: 'amber', year: '2004',
   card: {number: '07', kick: 'CHAPTER 07 · 2004', title: [{text: 'SAN ANDREAS'}, {text: 'A WHOLE STATE', accent: true}], era: '26 OCTOBER 2004 · THREE CITIES'},
   shots: [
     {s: [0, 1], kind: 'map', map: {region: 'state', pins: [{x: 0.24, y: 0.62, label: 'LOS SANTOS'}, {x: 0.2, y: 0.3, label: 'SAN FIERRO'}, {x: 0.72, y: 0.34, label: 'LAS VENTURAS'}]}, title: 'NOT A CITY — A STATE'},
     {s: [2, 3], kind: 'people', people: [{id: 'cj', name: 'CARL "CJ" JOHNSON', role: 'VOICED BY YOUNG MAYLAY'}], env: 'state'},
     {s: [4, 5], kind: 'chart', chart: {points: [10, 17.33, 21, 24, 27.5], label: 'SAN ANDREAS — MILLION COPIES', unit: 'M', qualifier: '17.33M ON PS2 — THE BEST-SELLING PS2 GAME EVER'}},
     {s: [6, 8], kind: 'kinetic', lines: ['NO LONGER A HIT SERIES.', 'A PILLAR OF GLOBAL ENTERTAINMENT'], env: 'state'},
   ]},
  // CH8 — HOT COFFEE
  {palette: 'steel', year: '2005',
   card: {number: '08', kick: 'CHAPTER 08 · 2005–2006', title: [{text: 'HOT COFFEE'}, {text: 'THE SCANDAL', accent: true}], era: 'JUNE 2005 · THE HIDDEN FILE'},
   shots: [
     {s: [0, 2], kind: 'doc', doc: {title: 'SAN ANDREAS — GAME DISC', lines: ['JUNE 2005 — a mod file appears online', '"HOT COFFEE" — by Patrick Wildenborg', 'DISABLED CONTENT — UNLOCKED'], illustrative: true, stamp: 'DISC CONTENTS'}},
     {s: [3, 4], kind: 'cards', cards: [{title: 'M → AO', sub: 'RE-RATED 20 JULY 2005', tag: 'ADULTS ONLY'}, {title: 'SHELVES EMPTIED', sub: 'WALMART · TARGET · BEST BUY', tag: 'PULLED FROM SALE'}]},
     {s: [5, 6], kind: 'counter', env: 'steel', counter: {to: 24.5, format: 'moneyM', decimals: 1, label: 'RETURNS + INVENTORY COSTS', qualifier: 'LATER DISCLOSED BY TAKE-TWO'}},
     {s: [7, 8], kind: 'doc', doc: {title: 'THE AFTERMATH', lines: ['HOUSE VOTE — 355 TO 21', 'FEDERAL INVESTIGATION DEMANDED', '2006 — settlement · M rating restored', 'RULE REWRITTEN: hidden content must be declared'], stamp: 'ESRB'}},
   ]},
  // CH9 — HANDHELDS
  {palette: 'amber', year: '2005',
   card: {number: '09', kick: 'CHAPTER 09 · 2005–2009', title: [{text: 'THE HANDHELD'}, {text: 'CHAPTERS', accent: true}], era: 'THE WORLD, IN YOUR HANDS'},
   shots: [
     {s: [0, 1], kind: 'device', device: {kind: 'handheld', screen: ['LIBERTY CITY STORIES', '2005 · PSP']}, env: 'desk'},
     {s: [2, 2], kind: 'device', device: {kind: 'handheld', screen: ['VICE CITY STORIES', '2006 · BACK TO 1984']}, env: 'desk'},
     {s: [3, 3], kind: 'device', device: {kind: 'ds', screen: ['CHINATOWN WARS', '2009 · TOP-DOWN AGAIN']}, env: 'desk'},
     {s: [4, 6], kind: 'counter', env: 'desk', counter: {to: 8, format: 'int', label: 'MILLION COPIES — LIBERTY CITY STORIES', qualifier: 'PROOF THE FORMULA WORKED AT ANY SIZE'}},
   ]},
  // CH10 — GTA IV
  {palette: 'steel', year: '2008',
   card: {number: '10', kick: 'CHAPTER 10 · 2008', title: [{text: "THE IMMIGRANT'S"}, {text: 'TALE', accent: true}], era: '29 APRIL 2008 · LIBERTY CITY, REBUILT'},
   shots: [
     {s: [0, 2], kind: 'people', people: [{id: 'niko', name: 'NIKO BELLIC', role: 'CHASING THE AMERICAN DREAM'}], env: 'rain'},
     {s: [3, 3], kind: 'env', env: 'rain', title: 'THE RAGE ENGINE', sub: 'PHYSICS THAT MADE EVERY CRASH FEEL REAL'},
     {s: [4, 4], kind: 'counter', env: 'rain', counter: {to: 98, format: 'int', label: 'METACRITIC — AMONG THE HIGHEST EVER', qualifier: 'GTA IV · 2008'}},
     {s: [5, 6], kind: 'chart', chart: {points: [3.6, 4.5, 5.2, 6], label: 'FIRST WEEK — MILLION COPIES', unit: 'M', qualifier: '~$310M DAY ONE · $500M+ FIRST WEEK · FASTEST EVER AT THE TIME'}},
     {s: [7, 9], kind: 'kinetic', lines: ['NOT COMPETING WITH GAMES.', 'COMPETING WITH HOLLYWOOD — AND WINNING'], env: 'rain'},
   ]},
  // CH11 — EPISODES / QUIET YEARS
  {palette: 'steel', year: '2009',
   card: {number: '11', kick: 'CHAPTER 11 · 2009–2012', title: [{text: 'THE QUIET'}, {text: 'YEARS', accent: true}], era: 'TWO EPISODES · THEN SILENCE'},
   shots: [
     {s: [0, 1], kind: 'cards', cards: [{title: 'THE LOST AND DAMNED', sub: '2009 · A BIKER TRAGEDY', tag: 'EPISODE ONE'}, {title: 'THE BALLAD OF GAY TONY', sub: '2009 · GLAMOUR + EXCESS', tag: 'EPISODE TWO'}]},
     {s: [2, 4], kind: 'calendar', nodes: [{at: '2010', label: 'SILENCE'}, {at: '2011', label: 'ONE TRAILER — NOV 2011'}, {at: '2012', label: 'SILENCE'}], title: 'FOUR YEARS OF SILENCE'},
     {s: [5, 7], kind: 'kinetic', lines: ['ONE ENORMOUS GAME.', 'WHEN IT WAS READY.'], env: 'nyc'},
   ]},
  // CH12 — GTA V LAUNCH
  {palette: 'leonida', year: '2013',
   card: {number: '12', kick: 'CHAPTER 12 · 2013', title: [{text: 'A BILLION DOLLARS'}, {text: 'IN THREE DAYS', accent: true}], era: '17 SEPTEMBER 2013 · LOS SANTOS'},
   shots: [
     {s: [0, 0], kind: 'people', people: [{id: 'michael', name: 'MICHAEL', role: 'THE RETIRED ROBBER'}, {id: 'franklin', name: 'FRANKLIN', role: 'THE HUSTLER'}, {id: 'trevor', name: 'TREVOR', role: 'THE OLD PARTNER'}], env: 'los'},
     {s: [1, 3], kind: 'counter', env: 'los', counter: {to: 1, format: 'moneyB', decimals: 0, label: 'IN THREE DAYS — $800M ON DAY ONE', qualifier: 'FASTEST ENTERTAINMENT PRODUCT EVER TO $1B'}},
     {s: [4, 6], kind: 'env', env: 'online', title: 'GTA ONLINE', sub: 'A SHARED WORLD · FREE WITH EVERY COPY'},
     {s: [7, 8], kind: 'kinetic', lines: ['THE LAUNCH WAS THE RECORD.', 'WHAT HAPPENED NEXT WAS THE EMPIRE.'], env: 'los'},
   ]},
  // CH13 — GTA ONLINE
  {palette: 'steel', year: '2013',
   card: {number: '13', kick: 'CHAPTER 13 · 2013–2026', title: [{text: 'THE MACHINE THAT'}, {text: 'PRINTED MONEY', accent: true}], era: 'GTA ONLINE · SHARK CARDS'},
   shots: [
     {s: [0, 1], kind: 'env', env: 'online', title: 'HEISTS · BUSINESSES · NIGHTCLUBS · CASINOS', sub: 'FREE UPDATES, YEAR AFTER YEAR'},
     {s: [2, 4], kind: 'doc', doc: {title: 'THE BUSINESS MODEL', lines: ['THE GAME IS SOLD ONCE', 'REAL MONEY → SHARK CARDS → VIRTUAL CURRENCY', '"RECURRENT CONSUMER SPENDING" — Take-Two\'s filings'], stamp: 'SHARK CARDS'}},
     {s: [5, 5], kind: 'kinetic', lines: ['NO FIGURE EXISTS.', 'SO WE WILL NOT INVENT ONE.'], env: 'online'},
     {s: [6, 8], kind: 'counter', env: 'steel', counter: {to: 12.4, format: 'pct', decimals: 1, label: "OF TAKE-TWO'S NET REVENUE — GTA PRODUCTS", qualifier: 'FISCAL YEAR ENDING MARCH 2026 · COMPANY FILING'}},
   ]},
  // CH14 — MOST PROFITABLE
  {palette: 'charcoal', year: '2018',
   card: {number: '14', kick: 'CHAPTER 14 · 2014–2022', title: [{text: 'THE MOST PROFITABLE'}, {text: 'PRODUCT EVER', accent: true}], era: 'THREE CONSOLE GENERATIONS'},
   shots: [
     {s: [0, 2], kind: 'timeline', nodes: [{at: '2014', label: 'PS4 · XBOX ONE'}, {at: '2015', label: 'PC'}, {at: '2022', label: 'PS5 · XBOX SERIES'}], title: 'THE SAME GAME · THREE GENERATIONS'},
     {s: [3, 3], kind: 'counter', env: 'nightcity', counter: {to: 6, format: 'moneyB', decimals: 0, label: 'REVENUE BY 2018 · ~90M COPIES', qualifier: 'ANALYST-REPORTED — NEVER OFFICIALLY CONFIRMED'}},
     {s: [4, 6], kind: 'kinetic', lines: ['MORE THAN ANY FILM.', 'MORE THAN ANY ALBUM.', 'MORE THAN ANY BOOK.'], env: 'nightcity'},
     {s: [7, 7], kind: 'counter', env: 'nightcity', counter: {to: 480, format: 'int', label: 'MILLION — THE WHOLE FRANCHISE', qualifier: 'NEARLY · TAKE-TWO, NOV 2026 · GTA V ALONE ≈ 235M'}},
     {s: [8, 8], kind: 'kinetic', lines: ['WHERE IS GTA VI?'], env: 'dark'},
   ]},
  // CH15 — CHANGING OF THE GUARD
  {palette: 'steel', year: '2016',
   card: {number: '15', kick: 'CHAPTER 15 · 2016–2020', title: [{text: 'THE CHANGING OF'}, {text: 'THE GUARD', accent: true}], era: 'EDINBURGH · THE FOUNDERS LEAVE'},
   shots: [
     {s: [0, 2], kind: 'doc', doc: {title: 'LESLIE BENZIES — DEPARTURE', lines: ['2016 — the producer of every GTA since GTA III leaves', 'SUIT — $150M IN UNPAID ROYALTIES', 'FEBRUARY 2019 — settled, confidentially'], stamp: '2016'}},
     {s: [3, 4], kind: 'kinetic', lines: ['CRUNCH'], env: 'office', title: 'KOTAKU · OCTOBER 2018', sub: 'THE HUMAN COST OF POLISH — THEN REFORM'},
     {s: [5, 6], kind: 'people', people: [{id: 'dan', name: 'DAN HOUSER', role: 'CO-FOUNDER · HEAD WRITER — LEFT MARCH 2020', silhouette: true}, {id: 'sam', name: 'SAM HOUSER', role: 'PRESIDENT — STAYED', silhouette: true}]},
     {s: [7, 8], kind: 'kinetic', lines: ['THE FIRST GTA', 'WRITTEN WITHOUT DAN HOUSER'], env: 'office'},
   ]},
  // CH16 — PROJECT AMERICAS
  {palette: 'steel', year: '2014',
   card: {number: '16', kick: 'CHAPTER 16 · 2014–2022', title: [{text: 'PROJECT AMERICAS'}, {text: 'BUILDING THE IMPOSSIBLE', accent: true}], era: 'A DECADE OF SECRET DEVELOPMENT'},
   shots: [
     {s: [0, 2], kind: 'timeline', nodes: [{at: '2014', label: 'PRELIMINARY WORK'}, {at: '2015', label: 'PRE-PRODUCTION — "PROJECT AMERICAS"'}, {at: '2020', label: 'PRINCIPAL PRODUCTION'}], title: 'REPORTED DEVELOPMENT TIMELINE'},
     {s: [3, 3], kind: 'env', env: 'florida', title: 'FIELD RESEARCH — FLORIDA', sub: 'MIAMI STREETS · RESIDENTS · CLUB PROMOTERS'},
     {s: [4, 4], kind: 'doc', doc: {title: 'BLOOMBERG — JULY 2022', lines: ['Reported by Jason Schreier:', 'A PAIR OF CRIMINALS — BONNIE + CLYDE STYLE', 'A LATINA LEAD · A FICTIONAL MIAMI', 'A STUDIO CHANGING AFTER THE CRUNCH SCANDAL'], stamp: 'REPORTED'}},
     {s: [5, 9], kind: 'counter', env: 'steel', counter: {to: 3, format: 'moneyB', decimals: 0, label: 'BUDGET RANGE — $1B TO $3B', qualifier: 'ANALYST ESTIMATES ONLY — NEVER CONFIRMED'}},
   ]},
  // CH17 — CONFIRMATION + LEAK
  {palette: 'steel', year: '2022',
   card: {number: '17', kick: 'CHAPTER 17 · 2022', title: [{text: 'CONFIRMATION,'}, {text: 'THEN CATASTROPHE', accent: true}], era: 'FEBRUARY 2022 · SEPTEMBER 2022'},
   shots: [
     {s: [0, 1], kind: 'doc', doc: {title: 'ROCKSTAR GAMES — 4 FEBRUARY 2022', lines: ['After nine years of silence, it was official:', '"THE NEXT GRAND THEFT AUTO', 'IS IN ACTIVE DEVELOPMENT"'], stamp: 'CONFIRMED'}},
     {s: [2, 3], kind: 'counter', env: 'steel', counter: {to: 90, format: 'int', label: 'LEAKED VIDEOS · ~1 HOUR OF RAW FOOTAGE', qualifier: '18 SEPTEMBER 2022 — ONE OF THE BIGGEST LEAKS IN HISTORY'}},
     {s: [4, 4], kind: 'doc', doc: {title: 'THE LEAKED BUILD — RECONSTRUCTION', lines: ['UNTEXTURED STREETS · PLACEHOLDER VOICES', 'TWO PROTAGONISTS · A DINER ROBBERY'], illustrative: true}},
     {s: [5, 8], kind: 'kinetic', lines: ['DEVELOPMENT CONTINUED.', 'BUT WHO DID IT — AND HOW?'], env: 'steel'},
   ]},
  // CH18 — KURTAJ
  {palette: 'steel', year: '2022',
   card: {number: '18', kick: 'CHAPTER 18 · THE HACKER', title: [{text: 'THE TEENAGER IN'}, {text: 'THE TRAVELODGE', accent: true}], era: 'BICESTER, ENGLAND · 2022'},
   shots: [
     {s: [0, 1], kind: 'people', people: [{id: 'kurtaj', name: 'ARION KURTAJ', role: '17 · LAPSUS$ · ALREADY ON BAIL', silhouette: true}], env: 'hotel'},
     {s: [2, 2], kind: 'cards', env: 'hotel', cards: [{title: 'A MOBILE PHONE', sub: 'NO LAPTOP — IT WAS CONFISCATED', tag: 'TOOL ONE'}, {title: 'THE HOTEL TV', sub: 'ITS WI-FI · ITS SCREEN', tag: 'TOOL TWO'}, {title: 'A FIRE STICK', sub: 'TURNING THE TV INTO A COMPUTER', tag: 'TOOL THREE'}]},
     {s: [3, 4], kind: 'timeline', nodes: [{at: 'SEP 2022', label: 'ARRESTED WITHIN DAYS'}, {at: 'DEC 2023', label: 'INDEFINITE HOSPITAL ORDER'}, {at: 'NOV 2026', label: 'GUILTY PLEA — SIX CHARGES'}], title: 'THE LEGAL ROAD'},
     {s: [5, 7], kind: 'counter', env: 'hotel', counter: {to: 9, format: 'int', label: 'YEARS — REDUCED TO SEVEN', qualifier: 'SENTENCE · NOVEMBER 2026 · FIVE-YEAR APP BAN'}},
   ]},
  // CH19 — TRAILER ONE
  {palette: 'neon', year: '2023',
   card: {number: '19', kick: 'CHAPTER 19 · DECEMBER 2023', title: [{text: 'TRAILER ONE'}, {text: 'THE INTERNET BREAKS', accent: true}], era: '4 DECEMBER 2023 · THE SURPRISE DROP'},
   shots: [
     {s: [0, 2], kind: 'env', env: 'trailer', title: 'TRAILER ONE', sub: 'RELEASED EARLY — A LEAK FORCED ROCKSTAR’S HAND'},
     {s: [3, 4], kind: 'kinetic', lines: ['"LOVE IS A LONG ROAD"', 'TOM PETTY · STREAMS UP ~37,000% — REPORTED'], env: 'vice'},
     {s: [5, 6], kind: 'people', people: [{id: 'lucia', name: 'LUCIA', role: 'INTRODUCING HERSELF — WITH A SMILE', photo: 'lucia.png'}], env: 'vice'},
     {s: [7, 7], kind: 'counter', env: 'vice', counter: {to: 93, format: 'int', label: 'MILLION VIEWS IN 24 HOURS', qualifier: 'YOUTUBE · WORLD RECORD FOR A NON-MUSIC VIDEO'}},
     {s: [8, 10], kind: 'calendar', nodes: [{at: 'COMING', label: '2025', strike: false}], title: 'THE PROMISE'},
   ]},
  // CH20 — LEONIDA TOUR
  {palette: 'leonida', year: '2025',
   card: {number: '20', kick: 'CHAPTER 20 · MAY 2025', title: [{text: 'WELCOME TO'}, {text: 'LEONIDA', accent: true}], era: 'NOT A CITY · A STATE'},
   shots: [
     {s: [0, 2], kind: 'map', map: {region: 'leonida', pins: [{x: 0.62, y: 0.66, label: 'VICE CITY'}, {x: 0.56, y: 0.78, label: 'LEONIDA KEYS'}, {x: 0.42, y: 0.6, label: 'GRASSRIVERS'}, {x: 0.27, y: 0.34, label: 'PORT GELLHORN'}, {x: 0.45, y: 0.38, label: 'AMBROSIA'}, {x: 0.5, y: 0.2, label: 'MOUNT KALAGA'}]}, title: 'SIX REGIONS · ONE STATE'},
     {s: [3, 3], kind: 'env', env: 'vice', postcard: 'postcard_vice_city.png', title: 'VICE CITY', sub: 'OCEAN BEACH · LITTLE CUBA · STARFISH ISLAND · THE PORT'},
     {s: [4, 4], kind: 'env', env: 'keys', postcard: 'postcard_leonida_keys.png', title: 'LEONIDA KEYS', sub: 'THE GATEWAY TO PARADISE'},
     {s: [5, 5], kind: 'env', env: 'grass', title: 'GRASSRIVERS', sub: 'MANGROVES · AIRBOATS · ALLIGATORS'},
     {s: [6, 6], kind: 'env', env: 'port', postcard: 'postcard_port_gellhorn.png', title: 'PORT GELLHORN', sub: 'THE FORGOTTEN COAST'},
     {s: [7, 7], kind: 'env', env: 'ambrosia', title: 'AMBROSIA', sub: 'ALLIED CRYSTAL — KEEPING LEONIDA SWEET'},
     {s: [8, 8], kind: 'env', env: 'kalaga', postcard: 'postcard_kalaga.png', title: 'MOUNT KALAGA', sub: 'WILD COUNTRY ON THE BORDER'},
     {s: [9, 11], kind: 'kinetic', lines: ['EVERY REGION, A DIFFERENT FLORIDA.', 'EVERY ROAD, A STORY.'], env: 'sunset'},
   ]},
  // CH21 — JASON + LUCIA
  {palette: 'neon', year: '2025',
   card: {number: '21', kick: 'CHAPTER 21 · THE LEADS', title: [{text: 'JASON AND LUCIA'}, {text: 'A LOVE STORY', accent: true}], era: "ROCKSTAR'S OFFICIAL PREMISE"},
   shots: [
     {s: [0, 2], kind: 'doc', doc: {title: "ROCKSTAR'S OFFICIAL PREMISE", lines: ['"Jason and Lucia have always known', 'the deck is stacked against them…"', 'AN EASY SCORE GOES WRONG —', 'A CONSPIRACY ACROSS LEONIDA'], stamp: 'OFFICIAL'}},
     {s: [3, 5], kind: 'people', people: [{id: 'jason', name: 'JASON DUVAL', role: 'WORKS FOR DRUG RUNNERS · THE KEYS', photo: 'jason.png'}], env: 'keys'},
     {s: [6, 7], kind: 'people', people: [{id: 'lucia', name: 'LUCIA CAMINOS', role: 'RAISED IN LIBERTY CITY · FRESH OUT OF LEONIDA PENITENTIARY', photo: 'lucia.png'}], env: 'vice'},
     {s: [8, 9], kind: 'people', people: [{id: 'jason', name: 'JASON', role: 'PARTNERS', photo: 'jason.png'}, {id: 'lucia', name: 'LUCIA', role: 'LOVERS', photo: 'lucia.png'}], env: 'sunset'},
   ]},
  // CH22 — THE PEOPLE OF LEONIDA
  {palette: 'neon', year: '2025',
   card: {number: '22', kick: 'CHAPTER 22 · THE CAST', title: [{text: 'THE PEOPLE OF'}, {text: 'LEONIDA', accent: true}], era: 'EIGHT OFFICIAL PROFILES · MAY 2025'},
   shots: [
     {s: [0, 1], kind: 'people', people: [{id: 'cal', name: 'CAL HAMPTON', role: 'CONSPIRACY THEORIST · COAST GUARD RADIO', photo: 'cal.png'}, {id: 'brian', name: 'BRIAN HEDER', role: 'VETERAN SMUGGLER · JASON’S LANDLORD', photo: 'brian.png'}], env: 'keys'},
     {s: [2, 3], kind: 'people', people: [{id: 'boobie', name: 'BOOBIE IKE', role: 'STREET LEGEND → LEGITIMATE EMPIRE', photo: 'boobie.png'}, {id: 'dre', name: "DRE'QUAN PRIEST", role: 'ONLY RAW RECORDS · HUSTLER, NOT A GANGSTER', photo: 'dre.png'}], env: 'club'},
     {s: [4, 5], kind: 'people', people: [{id: 'dimez', name: 'REAL DIMEZ', role: 'BAE-LUXE + ROXY · VIRAL RAP STARS', photo: 'dimez.png'}, {id: 'raul', name: 'RAUL BATISTA', role: '"LIFE IS FULL OF SURPRISES, MY FRIEND"', photo: 'raul.png'}], env: 'vice'},
     {s: [6, 8], kind: 'doc', doc: {title: 'THE VOICES — OFFICIAL CREDITS', lines: ['DYLAN ROURKE — Jason · MANNI L. PEREZ — Lucia', 'BOBBY MOYNIHAN — Cal Hampton', 'STEPHEN ROOT — Brian Heder'], stamp: 'CAST'}},
     {s: [9, 11], kind: 'kinetic', lines: ['EIGHT PROFILES.', 'ONE STATE.', 'ONE ROAD.'], env: 'sunset'},
   ]},
  // CH23 — TRAILER TWO
  {palette: 'neon', year: '2025',
   card: {number: '23', kick: 'CHAPTER 23 · MAY 2025', title: [{text: 'TRAILER TWO'}, {text: 'BIGGER THAN EVERY', accent: true}, {text: 'MOVIE TRAILER'}], era: '6 MAY 2025 · THE SURPRISE DROP'},
   shots: [
     {s: [0, 1], kind: 'env', env: 'trailer', title: 'TRAILER TWO', sub: 'DROPPED WITHOUT WARNING · FOUR DAYS AFTER THE DELAY'},
     {s: [2, 3], kind: 'doc', doc: {title: 'CAPTURED IN-GAME — PLAYSTATION 5', lines: ['EVERY FRAME CAPTURED IN-GAME ON PS5', 'AN EQUAL MIX OF GAMEPLAY + CUTSCENES', 'WHAT YOU SAW WAS THE ACTUAL GAME'], stamp: 'PS5'}},
     {s: [4, 5], kind: 'counter', env: 'vice', counter: {to: 475, format: 'int', label: 'MILLION VIEWS IN 24 HOURS', qualifier: 'ALL PLATFORMS · BIGGEST VIDEO LAUNCH OF ALL TIME · ~84M ON YOUTUBE'}},
     {s: [6, 9], kind: 'calendar', nodes: [{at: '2025', label: 'THE PROMISE', strike: true}, {at: '2026', label: 'THE NEW DATE'}], title: 'THE DATE HAD CHANGED'},
   ]},
  // CH24 — THE DELAYS
  {palette: 'steel', year: '2025',
   card: {number: '24', kick: 'CHAPTER 24 · THE DELAYS', title: [{text: 'TWICE PROMISED,'}, {text: 'TWICE MOVED', accent: true}], era: 'FALL 2025 → MAY 2026 → NOVEMBER 2026'},
   shots: [
     {s: [0, 1], kind: 'calendar', nodes: [{at: 'FALL 2025', label: 'THE WINDOW', strike: true}, {at: '26 MAY 2026', label: 'DELAY ONE — 2 MAY 2025', strike: true}, {at: '19 NOV 2026', label: 'DELAY TWO — 6 NOV 2025'}], title: 'THE DATE CHAIN'},
     {s: [2, 4], kind: 'kinetic', lines: ['13 YEARS AFTER GTA V'], env: 'steel'},
     {s: [5, 6], kind: 'env', env: 'online', title: 'EVERY DELAY: MORE HUNGER', sub: 'MORE PRE-ORDERS · MORE VIEWS'},
     {s: [7, 9], kind: 'cards', cards: [{title: 'GTA IV', sub: 'DELAYED', tag: 'HISTORY'}, {title: 'RED DEAD REDEMPTION 2', sub: 'DELAYED TWICE', tag: 'HISTORY'}]},
     {s: [10, 12], kind: 'kinetic', lines: ['READY WHEN IT IS READY.'], env: 'steel'},
   ]},
  // CH25 — THE PRICE
  {palette: 'neon', year: '2026',
   card: {number: '25', kick: 'CHAPTER 25 · SUMMER 2026', title: [{text: 'THE PRICE OF'}, {text: 'A PHENOMENON', accent: true}], era: 'COVER ART · PRE-ORDERS · THE ARGUMENT'},
   shots: [
     {s: [0, 0], kind: 'cards', cards: [{title: 'THE COVER ART', sub: 'REVEALED 18 JUNE 2026', tag: 'GTA VI'}, {title: 'PRE-ORDERS OPEN', sub: '25 JUNE 2026', tag: 'LIVE'}]},
     {s: [1, 2], kind: 'split', split: {left: {title: 'STANDARD — $79.99', lines: ['ABOVE THE OLD $70 CEILING', 'THE PRICE ARGUMENT BEGINS']}, right: {title: 'ULTIMATE — $99.99', lines: ['EXCLUSIVE VEHICLES + WEAPONS', 'CLOTHING · EXTRA ACTION']}}},
     {s: [3, 4], kind: 'device', device: {kind: 'box', screen: ['NO DISC INSIDE', 'A DOWNLOAD CODE', 'PRE-LOAD — 12 NOVEMBER']}, env: 'store'},
     {s: [5, 6], kind: 'kinetic', lines: ['THE ARGUMENT RAGED ALL SUMMER.', 'IT CHANGED NOTHING.'], env: 'store'},
     {s: [7, 7], kind: 'counter', env: 'store', counter: {to: 32.5, format: 'plain', decimals: 1, label: 'MILLION PRE-ORDERS — BEFORE LAUNCH DAY', qualifier: 'A RECORD FOR AN UNRELEASED GAME'}},
     {s: [8, 11], kind: 'timeline', nodes: [{at: 'AUG 2026', label: 'EXTENDED LOOK — NETFLIX PREMIERE'}, {at: 'OCT 2026', label: 'LAUNCH TRAILER — SCORE BY JUSTICE'}, {at: '19 NOV 2026', label: 'MIDNIGHT'}], title: 'EVERYTHING IN PLACE'},
   ]},
  // CH26 — LAUNCH DAY
  {palette: 'neon', year: '2026',
   card: {number: '26', kick: 'CHAPTER 26 · LAUNCH DAY', title: [{text: 'THE BIGGEST DAY IN'}, {text: 'ENTERTAINMENT HISTORY', accent: true}], era: '19 NOVEMBER 2026 · A THURSDAY'},
   shots: [
     {s: [0, 2], kind: 'env', env: 'store', title: '19 NOVEMBER 2026', sub: 'PS5 · XBOX SERIES X|S · NO PC VERSION'},
     {s: [3, 4], kind: 'kinetic', lines: ['WHAT HAPPENED NEXT', 'HAD NEVER HAPPENED BEFORE'], env: 'nightcity'},
     {s: [5, 5], kind: 'counter', env: 'nightcity', counter: {to: 3.79, format: 'moneyB', decimals: 2, label: 'ESTIMATED RETAIL SALES — DAY ONE, INCL. PRE-ORDERS', qualifier: 'TAKE-TWO ANNOUNCEMENT · 20 NOV 2026'}},
     {s: [6, 7], kind: 'split', split: {left: {title: 'WHAT IT IS', lines: ['ESTIMATED RETAIL SPENDING', 'BY PLAYERS, AT STORES']}, right: {title: 'WHAT IT IS NOT', lines: ['✕ NOT COMPANY PROFIT', '✕ NOT COMPANY REVENUE']}}},
     {s: [8, 11], kind: 'kinetic', lines: ['ONE GAME.', 'ONE DAY.', '$3.79 BILLION.'], env: 'sunset'},
   ]},
  // CH27 — HONEST NUMBERS
  {palette: 'steel', year: '2026',
   card: {number: '27', kick: 'CHAPTER 27 · THE FIRST WEEK', title: [{text: 'THE HONEST'}, {text: 'NUMBERS', accent: true}], era: 'ESTIMATES — LABELLED AS ESTIMATES'},
   shots: [
     {s: [0, 2], kind: 'doc', doc: {title: 'ALINEA ANALYTICS — 27 NOVEMBER 2026', lines: ['TAKE-TWO HAS PUBLISHED NO OFFICIAL', 'FIRST-WEEK FIGURES FOR GTA VI', 'WHAT EXISTS IS A THIRD-PARTY ESTIMATE'], stamp: 'ESTIMATE'}},
     {s: [3, 3], kind: 'counter', env: 'steel', counter: {to: 53, format: 'int', label: 'MILLION COPIES — FIRST WEEK', qualifier: 'ALINEA ANALYTICS ESTIMATE — NOT OFFICIAL'}},
     {s: [3, 3], kind: 'counter', env: 'steel', counter: {to: 4.7, format: 'moneyB', decimals: 1, label: 'ESTIMATED FIRST-WEEK REVENUE', qualifier: 'ALINEA ANALYTICS ESTIMATE — PS5 ≈ THREE QUARTERS OF COPIES'}},
     {s: [4, 5], kind: 'kinetic', lines: ['THEY ARE ESTIMATES.', 'WE WILL KEEP CALLING THEM THAT.'], env: 'steel'},
     {s: [6, 7], kind: 'split', split: {left: {title: 'OFFICIAL', lines: ['$3.79B DAY ONE — TAKE-TWO', '32.5M PRE-ORDERS']}, right: {title: 'REPORTED', lines: ['METACRITIC — REPORTED 99', 'STORY — 60–80 HOURS, REVIEWER REPORTS']}}},
   ]},
  // CH28 — WHAT IS MISSING
  {palette: 'leonida', year: '2026',
   card: {number: '28', kick: 'CHAPTER 28 · THE OPEN QUESTIONS', title: [{text: 'WHAT IS STILL'}, {text: 'MISSING', accent: true}], era: 'NO PC · NO ONLINE — YET'},
   shots: [
     {s: [0, 1], kind: 'device', device: {kind: 'pc', screen: ['NO PC VERSION', 'NONE ANNOUNCED', 'GTA V TOOK 1.5 YEARS TO REACH PC']}, env: 'desk'},
     {s: [2, 3], kind: 'device', device: {kind: 'server', screen: ['NO ONLINE MODE ANNOUNCED', 'AS OF END OF NOVEMBER 2026']}, env: 'online'},
     {s: [4, 5], kind: 'split', split: {left: {title: 'LOS SANTOS — GTA ONLINE', lines: ['STILL RUNNING · STILL EARNING', 'MILLIONS OF PLAYERS WAITING']}, right: {title: 'LEONIDA — GTA VI', lines: ['THE DOOR IS STILL CLOSED', 'THE NEXT CHAPTER, UNWRITTEN']}}},
     {s: [6, 7], kind: 'kinetic', lines: ['THE LAUNCH WAS THE BIGGEST IN HISTORY.', 'THE EMPIRE COULD BE BIGGER STILL.'], env: 'sunset'},
   ]},
  // CH29 — THE VERDICT
  {palette: 'charcoal', year: '1987 → 2026',
   card: {number: '29', kick: 'CHAPTER 29 · THE VERDICT', title: [{text: 'FORTY YEARS'}, {text: 'IN THE MAKING', accent: true}], era: 'FROM LEMMINGS TO LEONIDA'},
   shots: [
     {s: [0, 3], kind: 'timeline', nodes: [{at: '1991', label: 'LEMMINGS'}, {at: '1997', label: 'GTA'}, {at: '2001', label: 'GTA III — THE CAMERA DROPS'}, {at: '2004', label: 'SAN ANDREAS'}], title: 'THE WHOLE ROAD'},
     {s: [4, 7], kind: 'timeline', nodes: [{at: '1986', label: 'NEON — VICE CITY'}, {at: '2005', label: 'THE SCANDAL'}, {at: '2008', label: "NIKO'S TRAGEDY"}, {at: '2013', label: 'GTA V + ONLINE'}], title: 'THE WHOLE ROAD'},
     {s: [8, 9], kind: 'timeline', nodes: [{at: '2022', label: 'THE LEAK'}, {at: '2023–25', label: 'TWO TRAILERS'}, {at: '2026', label: 'LAUNCH — $3.79B DAY ONE*'}], title: '*TAKE-TWO RETAIL-SPENDING ESTIMATE'},
     {s: [10, 11], kind: 'counter', env: 'nightcity', counter: {to: 480, format: 'int', label: 'MILLION COPIES — THE FRANCHISE', qualifier: 'NEARLY · TAKE-TWO · GTA V ≈ 235M OF THEM'}},
     {s: [12, 14], kind: 'kinetic', lines: ['THE WAIT FOR THE NEXT ONE', 'HAS ALREADY BEGUN.'], env: 'dark'},
   ]},
  // CH30 — CLOSING QUESTION
  {palette: 'leonida', year: '2026',
   card: {number: '30', kick: 'THE FINAL QUESTION', title: [{text: 'WAS IT WORTH'}, {text: 'THE WAIT?', accent: true}], era: 'ON TOP DOCUMENTARY'},
   shots: [
     {s: [0, 2], kind: 'env', env: 'sunset', title: 'WAS IT WORTH THE WAIT?', sub: 'WILL GTA VI STILL RULE IN 13 YEARS — LIKE GTA V DID?'},
     {s: [3, 4], kind: 'endcard'},
   ]},
];
