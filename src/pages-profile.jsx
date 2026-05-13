// Profile + Your Articles
const { ARTICLES: ART2 } = window.TMN_DATA;

const ProfilePage = () => {
  const { go } = useRoute();
  const app = useApp();
  const [dark, setDark] = useState(false);
  const [offline, setOffline] = useState(false);
  const [alerts, setAlerts] = useState(true);

  const Toggle = ({ on, onChange }) => (
    <button onClick={()=>onChange(!on)} style={{
      width:38, height:22, borderRadius:99, background: on?'var(--red)':'#D9D9D9', position:'relative', transition:'background .2s',
    }}>
      <div style={{position:'absolute', top:2, left: on?18:2, width:18, height:18, borderRadius:'50%', background:'#fff', transition:'left .2s'}}/>
    </button>
  );

  const SettingRow = ({ label, right, onClick, withChevron }) => (
    <div onClick={onClick} style={{
      display:'flex', alignItems:'center', justifyContent:'space-between',
      padding:'14px 18px', cursor: onClick?'pointer':'default', borderTop:'1px solid rgba(0,0,0,0.04)',
    }}>
      <div style={{fontWeight:600, fontSize:14}}>{label}</div>
      {right || (withChevron && <Icon name="chevron-right" size={16} color="#999"/>)}
    </div>
  );

  const Achievement = ({ icon, title, sub, color, bg }) => (
    <div style={{display:'flex', alignItems:'center', gap:10, padding:'10px 14px', borderRadius:14, background:'#fff', boxShadow:'var(--shadow-card)', flex:1}}>
      <div style={{width:34, height:34, borderRadius:'50%', background:bg, display:'flex', alignItems:'center', justifyContent:'center', color}}>
        <Icon name={icon} size={16} color={color}/>
      </div>
      <div>
        <div style={{fontWeight:700, fontSize:13}}>{title}</div>
        <div style={{fontSize:9.5, color:'var(--muted)', letterSpacing:'0.06em', fontWeight:600}}>{sub}</div>
      </div>
    </div>
  );

  return (
    <div className="fade-in" style={{padding:'20px 56px 24px'}}>
      <button onClick={()=>go({page:'home'})} style={{display:'flex', alignItems:'center', gap:8, color:'var(--red)', fontWeight:600, fontSize:14, marginBottom:14}}>
        <Icon name="arrow-left" size={16} color="var(--red)"/> Profile
      </button>

      {/* banner */}
      <div style={{position:'relative', height:200, borderRadius:18, overflow:'hidden', marginBottom:60, background:'linear-gradient(120deg,#7A0010 0%,#C41F1C 30%,#3A050A 70%,#1A0205 100%)'}}>
        <div style={{position:'absolute', inset:0, background:'repeating-linear-gradient(120deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0) 2px, rgba(0,0,0,0.08) 6px)'}}/>
        <button style={{position:'absolute', top:14, right:18, padding:'6px 12px', borderRadius:99, background:'rgba(255,255,255,0.18)', color:'#fff', fontSize:11.5, fontWeight:600, border:'1px solid rgba(255,255,255,0.3)'}}>
          Edit Profile
        </button>
        <div style={{position:'absolute', left:30, bottom:-44, width:108, height:108, borderRadius:'50%', overflow:'hidden', border:'4px solid #fff', boxShadow:'0 4px 20px rgba(0,0,0,0.15)'}}>
          <img src="assets/avatar.jpg" style={{width:'100%', height:'100%', objectFit:'cover'}}/>
        </div>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1.5fr 1fr', gap:24, padding:'0 18px'}}>
        <div>
          <div className="epilogue" style={{fontWeight:800, fontSize:32, color:'#000'}}>Alex Rivero</div>
          <div style={{display:'flex', alignItems:'center', gap:8, marginTop:6}}>
            <span style={{fontSize:13, fontWeight:500, color:'#1a1c1c'}}>Digital Anthropologist & News Curator</span>
          </div>
          <div style={{fontSize:12, color:'var(--muted)', marginTop:4, display:'flex', alignItems:'center', gap:6}}>
            Documenting the kinetic shift of global narratives. <span style={{display:'inline-block', width:10, height:10, background:'#5D3F3C'}}/> London / NYC
          </div>
        </div>
        <div style={{display:'flex', gap:24, alignItems:'center', justifyContent:'flex-end'}}>
          {[['12.4k','FOLLOWERS'],['892','FOLLOWING'],['45k','LIKES']].map(([n,l])=>(
            <div key={l} style={{textAlign:'center'}}>
              <div className="epilogue" style={{fontWeight:800, fontSize:22, color:'var(--red)'}}>{n}</div>
              <div style={{fontSize:9.5, fontWeight:700, color:'var(--muted-2)', letterSpacing:'0.08em', marginTop:2}}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* achievements */}
      <div style={{padding:'24px 18px 0'}}>
        <div style={{fontSize:10, fontWeight:700, letterSpacing:'0.18em', color:'var(--muted-2)', marginBottom:10}}>ACHIEVEMENTS</div>
        <div style={{display:'flex', gap:14}}>
          <Achievement icon="book" title="News Hound" sub="LEVEL 12" color="var(--red)" bg="var(--red-soft)"/>
          <Achievement icon="message-square" title="Comment Guru" sub="TOP 1%" color="#2A6FDB" bg="#E5EEFC"/>
          <Achievement icon="zap" title="Trend Spotter" sub="30 DAY STREAK" color="var(--red)" bg="var(--red-soft)"/>
        </div>
      </div>

      {/* settings + your articles */}
      <div style={{display:'grid', gridTemplateColumns:'1fr 1.2fr', gap:24, padding:'24px 18px 0'}}>
        <div style={{background:'var(--bg-soft)', borderRadius:18, padding:'8px 0'}}>
          <SettingRow label="Manage your Interests" withChevron onClick={()=>go({page:'home'})}/>
          <SettingRow label="Dark Theme" right={<Toggle on={dark} onChange={setDark}/>}/>
          <SettingRow label="Offline Mode" right={<Toggle on={offline} onChange={setOffline}/>}/>
          <SettingRow label="Alerts" right={<Toggle on={alerts} onChange={setAlerts}/>}/>
          <SettingRow label="Feedback" withChevron/>
          <div style={{padding:'18px'}}>
            <button style={{width:'100%', padding:'14px', borderRadius:99, background:'var(--red-soft)', color:'var(--red)', fontWeight:600, fontSize:14, display:'flex', alignItems:'center', justifyContent:'center', gap:10}}>
              Log Out <Icon name="log-out" size={16} color="var(--red)"/>
            </button>
          </div>
        </div>
        <div style={{background:'var(--bg-soft)', borderRadius:18, padding:18}}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12}}>
            <div className="epilogue" style={{fontWeight:800, fontSize:18}}>Your articles</div>
            <button onClick={()=>go({page:'your-articles'})} style={{display:'flex', alignItems:'center', gap:5, fontSize:12, fontWeight:500, color:'var(--muted-2)'}}>
              Show All <Icon name="chevron-right" size={11}/>
            </button>
          </div>
          {[ART2[14], ART2[1], ART2[2], ART2[3]].map((a,i)=> <CompactRow key={a.id+i} article={a} onOpen={(a)=>go({page:'article', id:a.id})} withImage={i>0}/>)}
        </div>
      </div>
    </div>
  );
};

const YourArticlesPage = () => {
  const { go } = useRoute();
  const open = (a)=>go({page:'article', id:a.id});
  const list = ART2.slice(1, 13);
  const hero = ART2[0];
  return (
    <div className="fade-in" style={{padding:'20px 56px 24px'}}>
      <button onClick={()=>go({page:'profile'})} style={{display:'flex', alignItems:'center', gap:8, color:'#1a1c1c', fontWeight:600, fontSize:14, marginBottom:14}}>
        <Icon name="arrow-left" size={16}/> Profile &gt; Your Articles
      </button>
      <FeedHero article={hero} onOpen={open}/>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:14}}>
        {list.map(a=> <ArticleRow key={a.id} article={a} onOpen={open}/>)}
      </div>
    </div>
  );
};

Object.assign(window, { ProfilePage, YourArticlesPage });
