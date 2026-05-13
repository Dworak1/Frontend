// App shell + router
const App = () => {
  // simple history-based router
  const parseHash = () => {
    const h = (location.hash||'#/home').replace(/^#\/?/,'') || 'home';
    const [page, ...parts] = h.split('/');
    const params = {};
    for(let i=0;i<parts.length;i+=2){ params[parts[i]] = decodeURIComponent(parts[i+1]||''); }
    return { page: page||'home', ...params };
  };
  const [route, setRoute] = useState(parseHash());
  useEffect(()=>{
    const onHash = ()=> { setRoute(parseHash()); window.scrollTo({top:0,behavior:'instant'}); };
    window.addEventListener('hashchange', onHash);
    return ()=> window.removeEventListener('hashchange', onHash);
  },[]);
  const go = (r) => {
    const parts = [r.page];
    Object.entries(r).forEach(([k,v])=>{ if(k!=='page') parts.push(k, encodeURIComponent(v)); });
    location.hash = '#/' + parts.join('/');
  };

  // app state: saved bookmarks, likes
  const [saved, setSaved] = useState(()=> {
    try{ return JSON.parse(localStorage.getItem('tmn_saved')||'{}'); }catch(e){return {}}
  });
  const [likes, setLikes] = useState(()=> {
    try{ return JSON.parse(localStorage.getItem('tmn_likes')||'{}'); }catch(e){return {}}
  });
  useEffect(()=>{ localStorage.setItem('tmn_saved', JSON.stringify(saved)); },[saved]);
  useEffect(()=>{ localStorage.setItem('tmn_likes', JSON.stringify(likes)); },[likes]);

  const toggleSave = (id) => setSaved(s=>({ ...s, [id]: !s[id] }));
  const toggleLike = (id, up) => setLikes(s=>{
    const k = up?'up':'down';
    return { ...s, [id]: s[id]===k ? null : k };
  });

  const appCtx = { saved, likes, toggleSave, toggleLike };
  const routeCtx = { route, go };

  let Page;
  switch(route.page){
    case 'foryou':       Page = window.ForYouPage; break;
    case 'saved':        Page = window.SavedPage; break;
    case 'article':      Page = window.ArticlePage; break;
    case 'profile':      Page = window.ProfilePage; break;
    case 'your-articles':Page = window.YourArticlesPage; break;
    case 'publish':      Page = window.PublishPage; break;
    case 'category':     Page = window.CategoryPage; break;
    case 'home':
    default:             Page = window.HomePage; break;
  }

  return (
    <RouteCtx.Provider value={routeCtx}>
      <AppCtx.Provider value={appCtx}>
        <div style={{minHeight:'100vh', background:'#fff'}}>
          <TopBar/>
          <div key={route.page+(route.id||'')+(route.cat||'')} style={{maxWidth:1280, margin:'0 auto'}}>
            {Page ? <Page/> : <div style={{padding:60}}>Loading…</div>}
          </div>
          <Footer/>
        </div>
      </AppCtx.Provider>
    </RouteCtx.Provider>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
