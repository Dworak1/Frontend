// Mock data for TMN prototype

const SOURCES = {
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

// Realistic-feeling article cover gradients (we don't have stock photos).
// We use layered conic/linear CSS gradients so cards look photographic but original.
const COVERS = {
  iran:      'linear-gradient(135deg,#5C7A99 0%,#3B5066 50%,#26323F 100%)',
  cricket:   'linear-gradient(135deg,#F2C744 0%,#E58A1F 60%,#7A3F0F 100%)',
  bank:      'linear-gradient(135deg,#1F2937 0%,#374151 60%,#0F172A 100%)',
  tech:      'linear-gradient(135deg,#5B21B6 0%,#7C3AED 50%,#1E1B4B 100%)',
  quantum:   'linear-gradient(135deg,#0EA5A4 0%,#0369A1 60%,#0B1437 100%)',
  olympics:  'linear-gradient(135deg,#EF4444 0%,#F97316 50%,#7C2D12 100%)',
  forest:    'linear-gradient(135deg,#16A34A 0%,#065F46 60%,#022C22 100%)',
  solar:     'linear-gradient(135deg,#FBBF24 0%,#F59E0B 50%,#7C2D12 100%)',
  alzheimer: 'linear-gradient(135deg,#60A5FA 0%,#1D4ED8 60%,#0F172A 100%)',
  wind:      'linear-gradient(135deg,#A7F3D0 0%,#10B981 50%,#064E3B 100%)',
  battery:   'linear-gradient(135deg,#F472B6 0%,#9333EA 60%,#1E1B4B 100%)',
  worldcup:  'linear-gradient(135deg,#FB923C 0%,#DC2626 60%,#3F0808 100%)',
  ocean:     'linear-gradient(135deg,#22D3EE 0%,#0284C7 50%,#0C2340 100%)',
  food:      'linear-gradient(135deg,#84CC16 0%,#15803D 60%,#052E16 100%)',
  ai:        'linear-gradient(135deg,#A78BFA 0%,#6366F1 50%,#1E1B4B 100%)',
  building:  'linear-gradient(135deg,#FCD34D 0%,#9A8866 50%,#3D2E1F 100%)',
  finance:   'linear-gradient(135deg,#F87171 0%,#991B1B 60%,#1F1010 100%)',
  city:      'linear-gradient(135deg,#94A3B8 0%,#475569 60%,#0F172A 100%)',
};

const ARTICLES = [
  {
    id:'a1', src:'timesofindia', cover:COVERS.iran, hero:true,
    title:'Is the war over or not? US–Iran trade fire amid ceasefire, UAE hit again; where things stand',
    excerpt:'The fragile ceasefire between the United States and Iran appeared dangerously close to collapse on Friday after fresh military exchanges in and around the Strait of Hormuz reignited fears of a wider Middle East conflict. The latest escalation came after the US military said it intercepted Iranian missiles, drones and fast attack boats targeting three American destroyers in the strategic waterway before launching retaliatory strikes on Iranian military sites.',
    body: `The landscape of geopolitical tension is undergoing a tectonic shift. What began as a brittle ceasefire has evolved into a sophisticated dance of deterrence and proxy escalation. For the first time in years, we are seeing simultaneous flashpoints in the Strait of Hormuz, the Red Sea, and contested airspace over the Levant.

Current intelligence suggests the next 72 hours will be decisive. Mediators in Doha and Muscat are working overnight to keep both capitals at the table. The fragile architecture of the truce hangs on three things: a back-channel hostage exchange, the resumption of oil flows, and an unspoken pause on cyber operations.

As we move further into this decade, integration of high-fidelity intelligence into open reporting will further blur the line between rumor and signal. Real-time satellite imagery and economic telemetry are no longer the exclusive preserve of state agencies — they are the next chapter of journalism.

The challenge remains: how do we maintain the essence of humanity when the interface becomes invisible? The answer lies in the curation of community over the accumulation of followers.`,
    quote:'"We aren\'t escaping reality; we are building a more accurate version of it, pixel by pixel, connection by connection."',
    author:{name:'Alex Rivera', role:'Senior Tech Editor • 6 min read', avatar:'assets/avatar.jpg'},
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

const CATEGORIES = [
  'Politics','Sports','Local','Technology','Entertainment','Business','World News','Health','Science','Travel','Arts','Education','Environment','Lifestyle'
];

const SPORTS_FIXTURE = {
  title:'The Final Round',
  date:'Saturday, Thu 7th',
  home:{ code:'SRH', score:'00', color:'#FF822A' },
  away:{ code:'RCB', score:'00', color:'#D81930' },
};

const STANDINGS = [
  { rank:1, club:'SRH', logo:'#FF822A', gp:38, w:29, d:6, l:3, f:99, a:26, gd:73, pts:93 },
  { rank:2, club:'PBKS', logo:'#A50044', gp:38, w:28, d:8, l:2, f:94, a:25, gd:68, pts:92 },
  { rank:3, club:'RCB', logo:'#D81930', gp:38, w:21, d:11, l:6, f:76, a:33, gd:43, pts:74 },
  { rank:4, club:'RR',  logo:'#EA1A85', gp:38, w:22, d:5, l:11, f:69, a:40, gd:29, pts:71 },
  { rank:5, club:'GT',  logo:'#1B2133', gp:38, w:22, d:3, l:13, f:61, a:46, gd:13, pts:69 },
  { rank:6, club:'CSK', logo:'#FFCB05', gp:38, w:18, d:10, l:12, f:57, a:57, gd:0,  pts:58 },
];

const COMMENTS = [
  { id:'c1', author:'Sarah Jenkins', avatar:'#F4A261', time:'2h ago', text:'The argument for AI hubs assumes we can manage the noise pollution in residential zones. I haven\'t seen a single study addressing the decibel levels of 500 drones taking off simultaneously.', likes:428,
    replies:[
      { id:'c1r1', author:'Dr. Aris Varma', badge:'PRO CONTRIBUTOR', avatar:'#2A9D8F', text:'Active noise cancellation tech is being integrated into the rotor design. It\'s actually quieter than a standard garbage truck.' }
    ]
  },
  { id:'c2', author:'Elena Rodriguez', avatar:'#E76F51', time:'5h ago', text:'Has anyone considered the energy grid requirements? We\'re talking about a 400% increase in local substation capacity for every hub.', likes:152, replies:[] }
];

window.TMN_DATA = { SOURCES, ARTICLES, CATEGORIES, SPORTS_FIXTURE, STANDINGS, COMMENTS, COVERS };
