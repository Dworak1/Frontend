// Shared UI components

const { useState, useEffect, useRef, useMemo, createContext, useContext } = React;
const { SOURCES, ARTICLES, CATEGORIES, COVERS } = window.TMN_DATA;

// Routing context
const RouteCtx = createContext(null);
const useRoute = () => useContext(RouteCtx);

// App state context
const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

// Source pill avatar
const SourceDot = ({ src, size=18 }) => {
  const s = SOURCES[src] || { letter:'?', bg:'#999' };
  return (
    <div style={{
      width:size, height:size, borderRadius:'50%', background:s.bg, color:'#fff',
      display:'flex', alignItems:'center', justifyContent:'center',
      fontSize: size<=18 ? 8 : 10, fontWeight:700, fontFamily:'Inter', flexShrink:0,
      letterSpacing:'-0.02em',
    }}>{s.letter}</div>
  );
};

const SourceLine = ({ src, size=18, fontSize=12 }) => {
  const s = SOURCES[src] || { name:'tmn.news' };
  return (
    <div style={{display:'flex', alignItems:'center', gap:6}}>
      <SourceDot src={src} size={size} />
      <span style={{fontSize, color:'#1a1c1c', fontWeight:500}}>{s.name}</span>
    </div>
  );
};

// Image-style cover (we use gradients as photographic placeholders)
const Cover = ({ cover, height=120, radius=8, label, style, children }) => (
  <div style={{
    height, borderRadius:radius, background:cover || COVERS.tech,
    position:'relative', overflow:'hidden', flexShrink:0,
    boxShadow:'inset 0 0 0 1px rgba(0,0,0,0.04)',
    ...style
  }}>
    {/* subtle photo-like overlay */}
    <div style={{position:'absolute', inset:0, background:'radial-gradient(120% 80% at 30% 20%, rgba(255,255,255,0.18), transparent 60%), radial-gradient(80% 60% at 80% 100%, rgba(0,0,0,0.25), transparent 60%)'}}/>
    {label && (
      <div style={{position:'absolute', top:10, left:10, padding:'4px 9px', borderRadius:6, background:'var(--red)', color:'#fff', fontSize:10, fontWeight:700, letterSpacing:'0.04em'}}>
        {label}
      </div>
    )}
    {children}
  </div>
);

// Action row: like/dislike/comments + share/save
const ActionRow = ({ article, compact=false }) => {
  const app = useApp();
  const liked = app.likes[article.id];
  const saved = !!app.saved[article.id];
  const [bump, setBump] = useState(0);
  return (
    <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%'}}>
      <div style={{display:'flex', alignItems:'center', gap:18}}>
        <button onClick={()=>{app.toggleLike(article.id, true); setBump(b=>b+1);}} style={{display:'flex', alignItems:'center', gap:6, color: liked==='up'?'var(--red)':'#1a1c1c', fontSize:13, fontWeight:500}}>
          <Icon name={liked==='up'?'heart-fill':'thumbs-up'} size={16} />
          <span>{article.likes||'12.4k'}</span>
        </button>
        <button onClick={()=>app.toggleLike(article.id,false)} style={{color: liked==='down'?'var(--red)':'#1a1c1c'}}>
          <Icon name="thumbs-down" size={16} />
        </button>
        <button style={{display:'flex', alignItems:'center', gap:6, fontSize:13, fontWeight:500}}>
          <Icon name="comment" size={16} />
          <span>{article.comments||842}</span>
        </button>
      </div>
      <div style={{display:'flex', alignItems:'center', gap:14}}>
        <button><Icon name="share" size={16} /></button>
        <button onClick={()=>app.toggleSave(article.id)} style={{color: saved?'var(--red)':'#1a1c1c'}}>
          <Icon name={saved?'bookmark-fill':'bookmark'} size={16} />
        </button>
      </div>
    </div>
  );
};

// Card: horizontal article row (used in lists, feeds, saved)
const ArticleRow = ({ article, onOpen }) => {
  const app = useApp();
  const saved = !!app.saved[article.id];
  return (
    <div onClick={()=>onOpen(article)} style={{
      display:'flex', gap:14, padding:14, borderRadius:14, background:'#fff',
      boxShadow:'var(--shadow-card)', cursor:'pointer', transition:'transform .15s ease',
    }}
    onMouseEnter={e=>e.currentTarget.style.transform='translateY(-1px)'}
    onMouseLeave={e=>e.currentTarget.style.transform='none'}>
      <Cover cover={article.cover} height={88} radius={8} style={{width:120}}/>
      <div style={{flex:1, display:'flex', flexDirection:'column', gap:6, minWidth:0}}>
        <SourceLine src={article.src} size={16} fontSize={11.5} />
        <div className="epilogue" style={{fontWeight:700, fontSize:14, lineHeight:1.35, color:'#1a1c1c', textWrap:'pretty'}}>
          {article.title}
        </div>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'auto'}}>
          <div style={{fontSize:11, color:'var(--muted)'}}>{article.time}</div>
          <div style={{display:'flex', gap:12}} onClick={e=>e.stopPropagation()}>
            <button style={{color:'#666'}}><Icon name="share" size={15} /></button>
            <button onClick={()=>app.toggleSave(article.id)} style={{color: saved?'var(--red)':'#666'}}>
              <Icon name={saved?'bookmark-fill':'bookmark'} size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Compact text row (for "Most recent" / sidebar columns)
const CompactRow = ({ article, onOpen, withImage=false }) => (
  <div onClick={()=>onOpen(article)} style={{display:'flex', gap:10, padding:'10px 4px', cursor:'pointer', borderBottom:'1px solid rgba(0,0,0,0.04)'}}>
    {withImage && <Cover cover={article.cover} height={56} radius={6} style={{width:62}}/>}
    <div style={{flex:1, minWidth:0}}>
      <SourceLine src={article.src} size={14} fontSize={11} />
      <div className="epilogue" style={{fontWeight:700, fontSize:13, lineHeight:1.3, marginTop:4, textWrap:'pretty'}}>
        {article.title}
      </div>
      <div style={{fontSize:10.5, color:'var(--muted)', marginTop:5}}>{article.time}</div>
    </div>
  </div>
);

// Section header w/ Show all chip
const SectionHeader = ({ title, subtitle, action='Show all', onAction, icon }) => (
  <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14}}>
    <div>
      <div className="epilogue" style={{fontWeight:800, fontSize:20, color:'#000'}}>{title}</div>
      {subtitle && <div style={{fontSize:11.5, color:'var(--muted)', marginTop:2}}>{subtitle}</div>}
    </div>
    {action && (
      <button onClick={onAction} style={{
        display:'flex', alignItems:'center', gap:6, padding:'7px 12px', borderRadius:9,
        background:'var(--grey-100)', fontSize:11, fontWeight:500, color:'var(--muted-2)',
      }}>
        {icon && <Icon name={icon} size={12} />}
        {action}
        {!icon && <Icon name="chevron-right" size={11} color="rgba(62,50,50,0.5)" stroke={2} />}
      </button>
    )}
  </div>
);

// Top nav bar
const TopBar = () => {
  const { go, route } = useRoute();
  const app = useApp();
  const isActive = (k)=> route.page===k;
  const tabs = [
    { key:'home', label:'Home', icon:'home' },
    { key:'foryou', label:'For you', icon:'heart' },
    { key:'saved', label:'Saved', icon:'bookmark' },
  ];
  return (
    <div style={{position:'sticky', top:0, zIndex:50, background:'rgba(255,255,255,0.96)', backdropFilter:'blur(14px)', borderBottom:'1px solid rgba(0,0,0,0.04)'}}>
      {/* upper row */}
      <div style={{display:'flex', alignItems:'center', gap:24, padding:'14px 56px 6px'}}>
        <button onClick={()=>go({page:'home'})} style={{display:'flex', alignItems:'center'}}>
          <div style={{
            width:62, height:42, borderRadius:5, background:'#fff',
            border:'2px solid var(--red)', display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center', lineHeight:1,
          }}>
            <div className="epilogue" style={{fontWeight:900, fontSize:18, letterSpacing:'-0.04em', color:'var(--red)'}}>TMN</div>
            <div style={{fontSize:5.5, fontWeight:700, color:'var(--red)', letterSpacing:'0.08em', marginTop:1}}>TODAY MEDIA NETWORK</div>
          </div>
        </button>
        <div style={{flex:1, display:'flex', justifyContent:'center'}}>
          <SearchField />
        </div>
        <div style={{display:'flex', alignItems:'center', gap:14}}>
          <button style={{display:'flex', alignItems:'center', gap:6, padding:'6px 12px', borderRadius:99, border:'1px solid #ECECEC', fontSize:12, fontWeight:500}}>
            <Icon name="globe" size={13} color="var(--red)" />
            <span style={{color:'var(--red)'}}>English</span>
          </button>
          <button onClick={()=>go({page:'publish'})} title="Publish"><Icon name="edit" size={18} color="var(--red)" /></button>
          <button title="Notifications"><Icon name="bell" size={18} color="var(--red)" /></button>
          <button onClick={()=>go({page:'profile'})} style={{width:32, height:32, borderRadius:'50%', overflow:'hidden', border:'1.5px solid var(--red)'}}>
            <img src="assets/avatar.jpg" alt="" style={{width:'100%', height:'100%', objectFit:'cover', display:'block'}}/>
          </button>
        </div>
      </div>
      {/* lower row: tabs + categories */}
      <div style={{display:'flex', alignItems:'center', gap:14, padding:'8px 56px 14px'}}>
        <div style={{display:'flex', gap:4, alignItems:'center'}}>
          {tabs.map(t=>(
            <button key={t.key} onClick={()=>go({page:t.key})} style={{
              display:'flex', alignItems:'center', gap:6, padding:'7px 12px', borderRadius:99,
              background:isActive(t.key)?'#FFEFF1':'transparent',
              color:isActive(t.key)?'var(--red)':'#1a1c1c',
              fontWeight:isActive(t.key)?600:500, fontSize:13,
            }}>
              <Icon name={t.icon} size={15} color={isActive(t.key)?'var(--red)':'#1a1c1c'} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        <div style={{width:1, height:22, background:'#1a1c1c', borderRadius:2}}/>
        <div className="scroll-x" style={{flex:1, display:'flex', gap:8, paddingLeft:6}}>
          {CATEGORIES.map(c=>{
            const active = route.page==='category' && route.cat===c;
            return (
              <button key={c} onClick={()=>go({page:'category', cat:c})} style={{
                padding:'6px 14px', borderRadius:99,
                background:active?'var(--red)':'#F5F5F5',
                color:active?'#fff':'#1a1c1c',
                fontSize:12, fontWeight:500, whiteSpace:'nowrap', flexShrink:0,
              }}>{c}</button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Search field
const SearchField = ({ width=460 }) => {
  const [v, setV] = useState('');
  return (
    <div style={{
      width, height:40, borderRadius:99, background:'rgba(236,236,236,0.6)',
      display:'flex', alignItems:'center', gap:10, padding:'0 16px',
    }}>
      <Icon name="search" size={15} color="var(--red)" />
      <input value={v} onChange={e=>setV(e.target.value)} placeholder="Search"
        style={{flex:1, background:'transparent', border:'none', outline:'none', fontSize:13.5, color:'#1a1c1c'}}/>
      <Icon name="mic" size={15} color="var(--red)" />
    </div>
  );
};

// Footer
const Footer = () => (
  <div style={{padding:'40px 56px 60px', position:'relative'}}>
    <div style={{height:2, background:'var(--red)', borderRadius:2, marginBottom:30}}/>
    <div style={{display:'flex', justifyContent:'center', marginBottom:30}}>
      <SearchField width={460} />
    </div>
    <div style={{position:'absolute', left:56, top:62}}>
      <div style={{
        width:62, height:42, borderRadius:5, background:'#fff',
        border:'2px solid var(--red)', display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center', lineHeight:1,
      }}>
        <div className="epilogue" style={{fontWeight:900, fontSize:18, color:'var(--red)'}}>TMN</div>
        <div style={{fontSize:5.5, fontWeight:700, color:'var(--red)', letterSpacing:'0.08em', marginTop:1}}>TODAY MEDIA NETWORK</div>
      </div>
    </div>
    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:30, fontSize:13, fontWeight:600, color:'#1a1c1c'}}>
      <div style={{display:'flex', flexDirection:'column', gap:12}}>
        <a>About us</a><a>Terms of Use and Grievance Redressal Policy</a><a>Newsletter</a><a>Sitemap</a>
      </div>
      <div style={{display:'flex', flexDirection:'column', gap:12}}>
        <a>Archives</a><a>Feedback</a><a>Advertise with us</a><a>Create Your Own Ad</a>
      </div>
      <div style={{display:'flex', flexDirection:'column', gap:12}}>
        <a>RSS</a><a>ePaper</a><a>Privacy policy</a>
      </div>
    </div>
  </div>
);

// Pill button for "Show all" etc.
const Pill = ({ children, onClick, active }) => (
  <button onClick={onClick} style={{
    padding:'6px 12px', borderRadius:9, fontSize:11, fontWeight:500,
    background: active ? 'var(--red)' : 'var(--grey-100)',
    color: active ? '#fff' : 'var(--muted-2)',
  }}>{children}</button>
);

Object.assign(window, { Icon: window.Icon, SourceDot, SourceLine, Cover, ActionRow, ArticleRow, CompactRow, SectionHeader, TopBar, Footer, Pill, SearchField, RouteCtx, AppCtx, useRoute, useApp });
