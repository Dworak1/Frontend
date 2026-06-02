export const SOURCES: Record<string, { name: string; letter: string; bg: string }> = {
  tmn:         { name: 'tmn.news',          letter: 'T', bg: '#E31B23' },
  applefans:   { name: 'applefans.com',     letter: 'A', bg: '#0B0B0B' },
  tataipl:     { name: 'tataipl.com',       letter: 'IPL', bg: '#1F46AC' },
  anthropic:   { name: 'anthropic.com',     letter: 'A', bg: '#D97757' },
  techinsights:{ name: 'techinsights.com',  letter: 'T', bg: '#0F1B2D' },
  sportsdaily: { name: 'sportsdaily.net',   letter: 'S', bg: '#0E7C66' },
  ecoplanet:   { name: 'ecoplanet.org',     letter: 'E', bg: '#3F8B3A' },
  greentech:   { name: 'greentechnews.com', letter: 'G', bg: '#138A45' },
  healthwatch: { name: 'healthwatch.org',   letter: 'H', bg: '#2A6FDB' },
  futurenews:  { name: 'futurenews.io',     letter: 'F', bg: '#7A2BD8' },
  greenenergy: { name: 'greenenergyhub.com',letter: 'GE',bg: '#1B7F4B' },
  timesofindia:{ name: 'timesofindia',      letter: 'TI',bg: '#D32F2F' },
};

export const COVERS = {
  iran:      'https://images.unsplash.com/photo-1555848962-6e79363ec58f?q=80&w=1000&auto=format&fit=crop',
  cricket:   'https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=1000&auto=format&fit=crop',
  bank:      'https://images.unsplash.com/photo-1501167786227-4cba60f6d58f?q=80&w=1000&auto=format&fit=crop',
  tech:      'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1000&auto=format&fit=crop',
  quantum:   'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=1000&auto=format&fit=crop',
  olympics:  'https://images.unsplash.com/photo-1565445012354-9426f3750800?q=80&w=1000&auto=format&fit=crop',
  forest:    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1000&auto=format&fit=crop',
  solar:     'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=1000&auto=format&fit=crop',
  alzheimer: 'https://images.unsplash.com/photo-1576091160550-2173bdd99621?q=80&w=1000&auto=format&fit=crop',
  wind:      'https://images.unsplash.com/photo-1466611653911-95282fc3656d?q=80&w=1000&auto=format&fit=crop',
  battery:   'https://images.unsplash.com/photo-1568252542512-9fe8fe9c87bb?q=80&w=1000&auto=format&fit=crop',
  worldcup:  'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1000&auto=format&fit=crop',
  ocean:     'https://images.unsplash.com/photo-1439405326854-014607f694d7?q=80&w=1000&auto=format&fit=crop',
  food:      'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1000&auto=format&fit=crop',
  ai:        'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1000&auto=format&fit=crop',
  building:  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000&auto=format&fit=crop',
  finance:   'https://images.unsplash.com/photo-1611974714018-6623a73f939a?q=80&w=1000&auto=format&fit=crop',
  city:      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=1000&auto=format&fit=crop',
};

export const ARTICLES = [
  {
    id:'a1', src:'timesofindia', cover:COVERS.iran, hero:true,
    title:'Is the war over or not? US–Iran trade fire amid ceasefire, UAE hit again; where things stand',
    excerpt:'The fragile ceasefire between the United States and Iran appeared dangerously close to collapse on Friday after fresh military exchanges in and around the Strait of Hormuz reignited fears of a wider Middle East conflict.',
    body: `The landscape of geopolitical tension is undergoing a tectonic shift...`,
    time:'5 minutes ago • by Aman Gupta', tag:'TRENDING', cat:'World',
    likes:'12.4k', comments:842,
  },
  { id:'a2', src:'tataipl', cover:COVERS.cricket, title:"CSK vs DC Highlights, IPL 2026: Ton-up Samson stars in CSKs' first win of the season", time:'25 minutes ago • by Dhoni', cat:'Sports' },
  { id:'a3', src:'anthropic', cover:COVERS.bank, title:'Wall Street banks try out Anthropic\u2019s Mythos as US urges', time:'15 minutes ago • by Claude', cat:'Business' },
  { id:'a4', src:'techinsights', cover:COVERS.quantum, title:'Breakthrough in Quantum Computing: New Chip Promises Exponential Speed Gains', time:'10 minutes ago • by Lisa Wong', cat:'Science' },
  { id:'a5', src:'sportsdaily', cover:COVERS.olympics, title:'Olympics 2028 Preview: Rising Stars Poised to Make History', time:'30 minutes ago • by Raj Patel', cat:'Sports' },
  { id:'a6', src:'ecoplanet', cover:COVERS.forest, title:'Global Reforestation Efforts Accelerate with Innovative Drone Technology', time:'5 minutes ago • by Maria Hernandez', cat:'Environment' },
  { id:'a7', src:'greentech', cover:COVERS.solar, title:'Solar Panel Efficiency Hits New High with Novel Material Innovation', time:'20 minutes ago • by Elena Torres', cat:'Technology' },
  { id:'a8', src:'healthwatch', cover:COVERS.alzheimer, title:'Breakthrough Alzheimer\u2019s Treatment Shows Promising Results in Early Trials', time:'40 minutes ago • by Dr. Samir Patel', cat:'Health' },
  { id:'a9', src:'futurenews', cover:COVERS.ai, title:'AI Ethics Debate Heats Up as New Guidelines Proposed for Global Tech Firms', time:'12 minutes ago • by Anya Singh', cat:'Technology' },
  { id:'a10', src:'healthwatch', cover:COVERS.food, title:'Nutritional Breakthrough: Plant-Based Diet Lowers Heart Disease Risk', time:'18 minutes ago • by Dr. Leah Kim', cat:'Health' },
  { id:'a11', src:'greenenergy', cover:COVERS.wind, title:'Wind Power Surges in Europe, Reaching New Capacity Records', time:'22 minutes ago • by Erik Johansson', cat:'Environment' },
  { id:'a12', src:'techinsights', cover:COVERS.battery, title:'Revolutionary Battery Tech Promises Week-Long Smartphone Usage', time:'8 minutes ago • by Michael Chen', cat:'Technology' },
  { id:'a13', src:'sportsdaily', cover:COVERS.worldcup, title:'Women\u2019s World Cup 2026: Underdogs Poised for Stunning Upsets', time:'14 minutes ago • by Sara Gomez', cat:'Sports' },
  { id:'a14', src:'ecoplanet', cover:COVERS.ocean, title:'Ocean Cleanup Initiative Deploys Autonomous Drones Successfully', time:'6 minutes ago • by Maria Hernandez', cat:'Environment' },
  { id:'a15', src:'applefans', cover:COVERS.tech, title:'iPhone 17 dominates, but the world\u2019s best-selling Android isn\u2019t Galaxy S25 Ultra', time:'15 minutes ago • by Aman Gupta', cat:'Technology' },
  { id:'a16', src:'tataipl', cover:COVERS.building, title:'India tightens energy import strategy as Brent crude rallies past $98', time:'45 minutes ago • by Priya Nair', cat:'Business' },
  { id:'a17', src:'futurenews', cover:COVERS.finance, title:'Markets close mixed as Fed signals patience on rate cuts', time:'1 hour ago • by Jordan Lee', cat:'Business' },
  { id:'a18', src:'sportsdaily', cover:COVERS.city, title:'City marathon returns with record entries after a five-year pause', time:'2 hours ago • by Vihaan Rao', cat:'Local' },
];

export const CATEGORIES = [
  'Politics','Sports','Local','Technology','Entertainment','Business','World News','Health','Science','Travel','Arts','Education','Environment','Lifestyle'
];

export const SPORTS_FIXTURE = {
  title:'The Final Round',
  date:'Saturday, Thu 7th',
  home:{ code:'SRH', score:'00', color:'#FF822A' },
  away:{ code:'RCB', score:'00', color:'#D81930' },
};

export const STANDINGS = [
  { rank:1, club:'SRH', logo:'#FF822A', gp:38, w:29, d:6, l:3, f:99, a:26, gd:73, pts:93 },
  { rank:2, club:'PBKS', logo:'#A50044', gp:38, w:28, d:8, l:2, f:94, a:25, gd:68, pts:92 },
  { rank:3, club:'RCB', logo:'#D81930', gp:38, w:21, d:11, l:6, f:76, a:33, gd:43, pts:74 },
  { rank:4, club:'RR',  logo:'#EA1A85', gp:38, w:22, d:5, l:11, f:69, a:40, gd:29, pts:71 },
  { rank:5, club:'GT',  logo:'#1B2133', gp:38, w:22, d:3, l:13, f:61, a:46, gd:13, pts:69 },
  { rank:6, club:'CSK', logo:'#FFCB05', gp:38, w:18, d:10, l:12, f:57, a:57, gd:0,  pts:58 },
];

export const TRENDING_TOPICS = [
  { hashtag: '#TrumpVsIran', label: 'Global Tensions' },
  { hashtag: '#SanjuSamson', label: 'IPL Trending' },
  { hashtag: '#ArijitSingh', label: 'Trending in Music' },
  { hashtag: '#SaturdayVibes', label: 'Trending Locally' },
  { hashtag: '#HaarKumar', label: 'Trending in Politics' },
];
