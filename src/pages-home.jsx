// Home page (main /briefing) and supporting widgets
const { ARTICLES: A, SOURCES: S, COVERS: C, SPORTS_FIXTURE, STANDINGS } = window.TMN_DATA;

const HeroCarousel = ({ articles, onOpen }) => {
  const [i, setI] = useState(0);
  useEffect(()=>{ const id=setInterval(()=>setI(x=>(x+1)%articles.length), 6000); return ()=>clearInterval(id); },[articles.length]);
  const a = articles[i];
  return (
    <div onClick={()=>onOpen(a)} style={{position:'relative', borderRadius:14, overflow:'hidden', cursor:'pointer', height:280}}>
      <Cover cover={a.cover} height={280} radius={14} label={a.tag||'TRENDING'} />
      <div style={{position:'absolute', inset:0, background:'linear-gradient(0deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.0) 55%)'}}/>
      <div style={{position:'absolute', left:18, right:18, bottom:60, color:'#fff'}}>
        <div className="epilogue" style={{fontWeight:800, fontSize:22, lineHeight:1.2, textWrap:'pretty'}}>
          {a.title}
        </div>
      </div>
      <div style={{position:'absolute', left:18, right:18, bottom:14, display:'flex', alignItems:'center', justifyContent:'space-between', color:'#fff'}}>
        <div style={{display:'flex', gap:18, alignItems:'center', fontSize:13, fontWeight:500}}>
          <span style={{display:'flex', alignItems:'center', gap:6}}><Icon name="thumbs-up" size={14} color="#fff"/>{a.likes||'12.4k'}</span>
          <span style={{display:'flex', alignItems:'center', gap:6}}><Icon name="comment" size={14} color="#fff"/>{a.comments||842}</span>
        </div>
        <Icon name="share" size={16} color="#fff"/>
      </div>
      <div onClick={e=>e.stopPropagation()} style={{position:'absolute', bottom:8, left:'50%', transform:'translateX(-50%)', display:'flex', gap:5}}>
        {articles.map((_,k)=>(
          <button key={k} onClick={()=>setI(k)} style={{width:k===i?14:6, height:4, borderRadius:2, background:k===i?'var(--red)':'rgba(255,255,255,0.55)', transition:'all .2s'}}/>
        ))}
      </div>
    </div>
  );
};

const TopStoriesCard = ({ onOpen }) => {
  const articles = [A[0], A[1], A[3], A[8], A[14]];
  return (
    <div style={{background:'var(--bg-soft)', borderRadius:18, padding:18}}>
      <SectionHeader title="Top stories" onAction={()=>{}} />
      <HeroCarousel articles={articles} onOpen={onOpen} />
    </div>
  );
};

const MostRecentCard = ({ onOpen }) => {
  const list = [A[14], A[1], A[2], A[3], A[7]];
  return (
    <div style={{background:'var(--bg-soft)', borderRadius:18, padding:18}}>
      <SectionHeader title="Most recent" onAction={()=>{}} />
      <div>
        {list.map(a => <CompactRow key={a.id} article={a} onOpen={onOpen} withImage={a !== list[0]} />)}
      </div>
    </div>
  );
};

const LocalStoriesCard = ({ onOpen }) => {
  const list = [A[1], A[2], A[3], A[4], A[5], A[14]];
  return (
    <div style={{background:'var(--bg-soft)', borderRadius:18, padding:'18px 20px'}}>
      <SectionHeader title="Local stories" onAction={()=>{}} />
      <div className="scroll-x" style={{display:'flex', gap:14, paddingBottom:4}}>
        {list.map(a=>(
          <div key={a.id} onClick={()=>onOpen(a)} style={{flex:'0 0 220px', cursor:'pointer'}}>
            <Cover cover={a.cover} height={110} radius={10}/>
            <div style={{padding:'8px 4px 0'}}>
              <SourceLine src={a.src} size={14} fontSize={10.5}/>
              <div className="epilogue" style={{fontWeight:700, fontSize:12.5, lineHeight:1.3, marginTop:6, textWrap:'pretty', display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical', overflow:'hidden'}}>{a.title}</div>
              <div style={{fontSize:10, color:'var(--muted)', marginTop:6}}>{a.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SportsWidget = () => {
  const f = SPORTS_FIXTURE;
  return (
    <div style={{background:'#FFEFF1', borderRadius:18, padding:18, position:'relative'}}>
      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14}}>
        <div className="epilogue" style={{fontWeight:800, fontSize:20}}>Sport stories</div>
        <button style={{display:'flex', alignItems:'center', gap:5, padding:'6px 12px', borderRadius:9, background:'#fff', fontSize:11, fontWeight:500, color:'var(--muted-2)'}}>
          Explore <Icon name="chevron-right" size={11}/>
        </button>
      </div>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1.2fr 1fr', gap:14}}>
        {/* mini calendar */}
        <div style={{background:'#fff', borderRadius:12, padding:'12px 14px'}}>
          <div className="epilogue" style={{fontWeight:700, fontSize:13, marginBottom:8}}>May 2026</div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:2, fontSize:9.5, color:'var(--muted)', textAlign:'center'}}>
            {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=><div key={d} style={{padding:'2px 0'}}>{d}</div>)}
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:2, fontSize:10.5, textAlign:'center', marginTop:2}}>
            {Array.from({length:35}).map((_,i)=>{
              const d = i-3; // start
              const isHighlight = d===2 || d===17 || d===27;
              const isToday = d===6;
              return <div key={i} style={{padding:'4px 0', borderRadius:4, background:isToday?'var(--red)':isHighlight?'#FFE0E2':'transparent', color:isToday?'#fff':d>0&&d<=31?'#1a1c1c':'#bbb', fontWeight:isToday?700:400}}>{d>0&&d<=31?d:''}</div>;
            })}
          </div>
        </div>
        {/* standings */}
        <div style={{background:'#fff', borderRadius:12, padding:'12px 14px'}}>
          <div style={{display:'grid', gridTemplateColumns:'18px 1fr 28px 22px 22px 22px 22px 28px 28px', gap:6, fontSize:9.5, color:'var(--muted)', fontWeight:600, paddingBottom:6, borderBottom:'1px solid #f1f1f1'}}>
            <div></div><div>Club</div><div style={{textAlign:'center'}}>GP</div><div style={{textAlign:'center'}}>W</div><div style={{textAlign:'center'}}>D</div><div style={{textAlign:'center'}}>L</div><div style={{textAlign:'center'}}>F</div><div style={{textAlign:'center'}}>GD</div><div style={{textAlign:'center'}}>Pts</div>
          </div>
          {STANDINGS.map(s=>(
            <div key={s.club} style={{display:'grid', gridTemplateColumns:'18px 1fr 28px 22px 22px 22px 22px 28px 28px', gap:6, fontSize:10.5, alignItems:'center', padding:'4px 0'}}>
              <div style={{color:'var(--muted)'}}>{s.rank}</div>
              <div style={{display:'flex', alignItems:'center', gap:6}}>
                <div style={{width:14, height:14, borderRadius:'50%', background:s.logo}}/>
                <span style={{fontWeight:600}}>{s.club}</span>
              </div>
              <div style={{textAlign:'center'}}>{s.gp}</div>
              <div style={{textAlign:'center'}}>{s.w}</div>
              <div style={{textAlign:'center'}}>{s.d}</div>
              <div style={{textAlign:'center'}}>{s.l}</div>
              <div style={{textAlign:'center'}}>{s.f}</div>
              <div style={{textAlign:'center'}}>{s.gd}</div>
              <div style={{textAlign:'center', fontWeight:700}}>{s.pts}</div>
            </div>
          ))}
        </div>
        {/* fixture */}
        <div style={{background:'#fff', borderRadius:12, padding:'12px 14px', display:'flex', flexDirection:'column'}}>
          <div className="epilogue" style={{fontWeight:700, fontSize:13, textAlign:'center'}}>{f.title}</div>
          <div style={{flex:1, display:'flex', alignItems:'center', justifyContent:'center', gap:18, padding:'12px 0'}}>
            <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:4}}>
              <div style={{width:36, height:36, borderRadius:'50%', background:f.home.color}}/>
              <div style={{fontSize:11, fontWeight:700}}>{f.home.code}</div>
            </div>
            <div className="epilogue" style={{fontWeight:900, fontSize:22, color:'var(--red)'}}>VS</div>
            <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:4}}>
              <div style={{width:36, height:36, borderRadius:'50%', background:f.away.color}}/>
              <div style={{fontSize:11, fontWeight:700}}>{f.away.code}</div>
            </div>
          </div>
          <div style={{fontSize:10, color:'var(--muted)', textAlign:'center', marginBottom:8}}>{f.date}</div>
          <div style={{display:'flex', alignItems:'center', gap:0, fontSize:11, fontWeight:700, color:'#fff', borderRadius:7, overflow:'hidden'}}>
            <div style={{flex:1, padding:'5px 0', background:f.home.color, textAlign:'center'}}>SRH</div>
            <div style={{display:'flex'}}>
              <div style={{padding:'5px 8px', background:'#1a1c1c'}}>00</div>
              <div style={{padding:'5px 8px', background:'#1a1c1c', borderLeft:'1px solid #444'}}>00</div>
            </div>
            <div style={{flex:1, padding:'5px 0', background:f.away.color, textAlign:'center'}}>RCB</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TopicTile = ({ title, articles, onOpen, onCategory }) => (
  <div style={{background:'var(--bg-soft)', borderRadius:14, padding:16}}>
    <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12}}>
      <div className="epilogue" style={{fontWeight:800, fontSize:16}}>{title}</div>
      <button onClick={onCategory} style={{display:'flex', alignItems:'center', gap:4, fontSize:11, fontWeight:500, color:'var(--muted-2)'}}>
        Show all <Icon name="chevron-right" size={11}/>
      </button>
    </div>
    <div>
      {articles.map((a,i) => <CompactRow key={a.id+i} article={a} onOpen={onOpen} withImage={i>0 && i<3}/>)}
    </div>
  </div>
);

const HomePage = () => {
  const { go } = useRoute();
  const open = (a)=>go({page:'article', id:a.id});
  const groups = useMemo(()=>{
    const pickFor = (cat) => A.filter(x=>x.cat===cat).slice(0,4);
    const fallback = (n)=>[A[0],A[1],A[2],A[3]].slice(0,n);
    return {
      'India': fallback(4),
      'World': fallback(4),
      'Technology': pickFor('Technology').length>=4? pickFor('Technology'):[A[14],A[6],A[8],A[11]],
      'Science': pickFor('Science').length>=4? pickFor('Science'):[A[14],A[3],A[2],A[8]],
      'Entertainment': [A[8], A[9], A[10], A[11]],
      'Sports': [A[8], A[9], A[10], A[11]],
    };
  },[]);
  return (
    <div className="fade-in" style={{padding:'24px 56px 0'}}>
      {/* briefing header */}
      <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:18}}>
        <div>
          <div className="epilogue" style={{fontWeight:800, fontSize:26}}>Your briefing</div>
          <div style={{fontSize:12, color:'#1a1c1c', marginTop:6}}>Wednesday, 6 May</div>
        </div>
        <div style={{display:'flex', alignItems:'center', gap:10, padding:'8px 14px', background:'rgba(236,236,236,0.54)', borderRadius:14}}>
          <div style={{fontSize:22}}>🌤️</div>
          <div>
            <div style={{fontSize:10.5, color:'rgba(0,0,0,0.55)'}}>Maharashtra</div>
            <div style={{fontSize:17, fontWeight:600, lineHeight:1}}>32°C <span style={{color:'rgba(0,0,0,0.45)', fontSize:14}}>27°C</span></div>
          </div>
        </div>
      </div>
      {/* top stories + most recent */}
      <div style={{display:'grid', gridTemplateColumns:'1.55fr 1fr', gap:18, marginBottom:18}}>
        <TopStoriesCard onOpen={open}/>
        <MostRecentCard onOpen={open}/>
      </div>
      <div style={{marginBottom:18}}><LocalStoriesCard onOpen={open}/></div>
      <div style={{marginBottom:24}}><SportsWidget/></div>
      {/* your topics */}
      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14}}>
        <div>
          <div className="epilogue" style={{fontWeight:800, fontSize:20}}>Your topics</div>
          <div style={{fontSize:11.5, color:'var(--muted)', marginTop:3}}>Recommended based on your interests</div>
        </div>
        <button style={{display:'flex', alignItems:'center', gap:8, padding:'10px 16px', borderRadius:14, background:'var(--grey-100)', fontSize:12, fontWeight:500, color:'var(--muted-2)'}}>
          <Icon name="plus" size={13} color="rgba(108,99,99,1)"/> Customise
        </button>
      </div>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:18, marginBottom:24}}>
        {Object.entries(groups).map(([k,v])=>(
          <TopicTile key={k} title={k} articles={v} onOpen={open} onCategory={()=>go({page:'category', cat:k})}/>
        ))}
      </div>
    </div>
  );
};

window.HomePage = HomePage;
