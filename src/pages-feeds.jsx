// For You / Saved / Category feeds
const { ARTICLES: AR } = window.TMN_DATA;

const FeedHero = ({ article, onOpen }) => (
  <div onClick={()=>onOpen(article)} style={{display:'grid', gridTemplateColumns:'1fr 1.1fr', gap:18, padding:18, borderRadius:16, background:'#fff', boxShadow:'var(--shadow-card)', cursor:'pointer', marginBottom:18}}>
    <Cover cover={article.cover} height={240} radius={12}/>
    <div style={{display:'flex', flexDirection:'column'}}>
      <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:10}}>
        <SourceDot src={article.src} size={20}/>
        <span style={{fontSize:13, fontWeight:600}}>{(window.TMN_DATA.SOURCES[article.src]||{}).name}</span>
        <Icon name="check" size={12} color="var(--red)"/>
      </div>
      <div className="epilogue" style={{fontWeight:800, fontSize:24, lineHeight:1.2, textWrap:'pretty'}}>{article.title}</div>
      <div style={{fontSize:11.5, color:'var(--muted)', margin:'10px 0 12px'}}>{article.time}</div>
      <div style={{fontSize:13, lineHeight:1.55, color:'#3E3232', display:'-webkit-box', WebkitLineClamp:5, WebkitBoxOrient:'vertical', overflow:'hidden'}}>{article.excerpt}</div>
      <div style={{flex:1}}/>
      <div style={{paddingTop:12}}>
        <ActionRow article={article}/>
      </div>
    </div>
  </div>
);

const ForYouPage = () => {
  const { go } = useRoute();
  const open = (a)=>go({page:'article', id:a.id});
  const hero = AR[0];
  const list = AR.slice(1,15);
  return (
    <div className="fade-in" style={{padding:'24px 56px 24px'}}>
      <div style={{marginBottom:14}}>
        <div className="epilogue" style={{fontWeight:800, fontSize:24}}>For you</div>
        <div style={{fontSize:11.5, color:'var(--muted)', marginTop:3}}>Recommended based on your interests</div>
      </div>
      <FeedHero article={hero} onOpen={open}/>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:14}}>
        {list.map(a=> <ArticleRow key={a.id} article={a} onOpen={open}/>)}
      </div>
      <RelatedSection onOpen={open}/>
    </div>
  );
};

const SavedPage = () => {
  const app = useApp();
  const { go } = useRoute();
  const open = (a)=>go({page:'article', id:a.id});
  const ids = Object.keys(app.saved).filter(id=>app.saved[id]);
  const list = ids.length ? AR.filter(a=>app.saved[a.id]) : AR.slice(0,12);
  return (
    <div className="fade-in" style={{padding:'24px 56px 24px'}}>
      <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:18}}>
        <div>
          <div className="epilogue" style={{fontWeight:800, fontSize:26}}>Saved</div>
          <div style={{fontSize:12, color:'var(--muted)', marginTop:4}}>Articles you've bookmarked for later</div>
        </div>
        <div style={{display:'flex', alignItems:'center', gap:10, padding:'8px 14px', background:'rgba(236,236,236,0.54)', borderRadius:14}}>
          <div style={{fontSize:22}}>🌤️</div>
          <div>
            <div style={{fontSize:10.5, color:'rgba(0,0,0,0.55)'}}>Maharashtra</div>
            <div style={{fontSize:17, fontWeight:600, lineHeight:1}}>32°C <span style={{color:'rgba(0,0,0,0.45)', fontSize:14}}>27°C</span></div>
          </div>
        </div>
      </div>
      {!list.length ? (
        <div style={{padding:'80px 0', textAlign:'center', color:'var(--muted)'}}>
          <Icon name="bookmark" size={36} color="#ddd"/>
          <div style={{marginTop:12, fontSize:14}}>Nothing saved yet — tap the bookmark on any story to see it here.</div>
        </div>
      ) : (
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:14}}>
          {list.map(a=> <ArticleRow key={a.id} article={a} onOpen={open}/>)}
        </div>
      )}
    </div>
  );
};

const RelatedSection = ({ onOpen }) => {
  const { ARTICLES: AR } = window.TMN_DATA;
  const groups = {
    'India': [AR[14], AR[1], AR[2], AR[3]],
    'World': [AR[14], AR[1], AR[2], AR[3]],
    'Technology': [AR[6], AR[7], AR[2], AR[3]],
    'Science': [AR[14], AR[1], AR[2], AR[3]],
    'Entertainment': [AR[8], AR[9], AR[10], AR[11]],
    'Sports': [AR[8], AR[9], AR[10], AR[11]],
  };
  return (
    <div style={{marginTop:30, paddingTop:24, borderTop:'1px solid #eee'}}>
      <div className="epilogue" style={{fontWeight:800, fontSize:20, marginBottom:18}}>Recommended stories</div>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:18}}>
        {Object.entries(groups).map(([k,v])=>(
          <TopicTile key={k} title={k} articles={v} onOpen={onOpen} onCategory={()=>{}}/>
        ))}
      </div>
    </div>
  );
};

const CategoryPage = () => {
  const { route, go } = useRoute();
  const cat = route.cat || 'Politics';
  const open = (a)=>go({page:'article', id:a.id});
  const all = AR.filter(a=>a.cat===cat);
  const list = all.length>=2 ? all : AR;
  const hero = AR[0];
  const rest = list.slice(0, 12);
  return (
    <div className="fade-in" style={{padding:'24px 56px 24px'}}>
      <button onClick={()=>go({page:'home'})} style={{display:'flex', alignItems:'center', gap:8, color:'var(--red)', fontWeight:600, fontSize:14, marginBottom:8}}>
        <Icon name="arrow-left" size={16} color="var(--red)"/> Profile &gt; Category ({cat})
      </button>
      <div style={{marginBottom:18}}>
        <div className="epilogue" style={{fontWeight:800, fontSize:26}}>{cat}</div>
        <div style={{fontSize:11.5, color:'var(--muted)', marginTop:4}}>Recommended based on your interests</div>
      </div>
      <FeedHero article={hero} onOpen={open}/>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:14}}>
        {rest.map((a,i)=> <ArticleRow key={a.id+i} article={a} onOpen={open}/>)}
      </div>
      <RelatedSection onOpen={open}/>
    </div>
  );
};

Object.assign(window, { ForYouPage, SavedPage, CategoryPage, RelatedSection });
