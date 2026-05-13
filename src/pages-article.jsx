// Article detail page
const { ARTICLES: ART, COMMENTS } = window.TMN_DATA;

const Quote = ({ text }) => (
  <div style={{
    margin:'24px 0', padding:'22px 24px', background:'#FFF', border:'1px solid var(--red-tint)',
    borderLeft:'4px solid var(--red)', borderRadius:14, position:'relative',
  }}>
    <div style={{position:'absolute', top:-2, left:24}}>
      <Icon name="quote" size={28} color="var(--red)"/>
    </div>
    <div style={{fontFamily:'Epilogue', fontWeight:800, fontStyle:'italic', fontSize:18, lineHeight:1.5, color:'#1a1c1c', textWrap:'pretty'}}>
      {text}
    </div>
  </div>
);

const CommentItem = ({ c, depth=0 }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{display:'flex', gap:12, marginTop: depth?12:18, marginLeft:depth*48}}>
      <div style={{width:38, height:38, borderRadius:'50%', background:c.avatar, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontWeight:700}}>{c.author[0]}</div>
      <div style={{flex:1}}>
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <div style={{fontWeight:700, fontSize:13}}>{c.author}</div>
          {c.badge && <div style={{padding:'2px 6px', background:'var(--red-soft)', color:'var(--red)', fontSize:9, fontWeight:700, borderRadius:4, letterSpacing:'0.04em'}}>{c.badge}</div>}
          {c.time && <div style={{fontSize:11, color:'var(--muted)'}}>• {c.time}</div>}
        </div>
        <div style={{fontSize:13, lineHeight:1.55, color:'#1a1c1c', marginTop:6}}>{c.text}</div>
        <div style={{display:'flex', gap:18, alignItems:'center', marginTop:8, fontSize:11.5, color:'var(--muted-2)'}}>
          {c.likes!=null && <button style={{display:'flex', gap:5, alignItems:'center'}}><Icon name="thumbs-up" size={12}/> {c.likes}</button>}
          <button onClick={()=>setOpen(o=>!o)} style={{display:'flex', gap:5, alignItems:'center'}}><Icon name="comment" size={12}/> Reply</button>
          {!c.badge && <button>Upvote</button>}
        </div>
        {c.replies && c.replies.map(r => <CommentItem key={r.id} c={r} depth={depth+1}/>)}
      </div>
    </div>
  );
};

const ArticlePage = () => {
  const { route, go } = useRoute();
  const a = ART.find(x=>x.id===route.id) || ART[0];
  const open = (x)=>go({page:'article', id:x.id});
  const [following, setFollowing] = useState(false);
  const related = ART.filter(x=>x.id!==a.id).slice(0,4);

  return (
    <div className="fade-in" style={{padding:'24px 56px 24px', maxWidth:1280, margin:'0 auto'}}>
      <button onClick={()=>history.length>1?history.back():go({page:'home'})} style={{display:'flex', alignItems:'center', gap:8, fontSize:13, fontWeight:500, color:'#1a1c1c', marginBottom:12}}>
        <Icon name="arrow-left" size={16}/> Home &gt; {a.cat||'World'}
      </button>
      <div style={{maxWidth:760, margin:'0 auto'}}>
        <div style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:18, marginBottom:18}}>
          <div className="epilogue" style={{fontWeight:800, fontSize:32, lineHeight:1.15, textWrap:'pretty', flex:1}}>{a.title}</div>
          <button style={{display:'flex', alignItems:'center', gap:6, padding:'8px 14px', borderRadius:99, background:'var(--red)', color:'#fff', fontSize:12, fontWeight:600, flexShrink:0, marginTop:6}}>
            <Icon name="speaker" size={14} color="#fff"/> Listen
          </button>
        </div>
        <Cover cover={a.cover} height={340} radius={12}/>
        <div style={{fontSize:15, lineHeight:1.7, color:'#1a1c1c', marginTop:22}}>
          {a.excerpt || 'A developing story from the TMN newsroom.'}
        </div>
        <div style={{margin:'22px 0 18px'}}>
          <ActionRow article={a}/>
        </div>
        {/* author card */}
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:14, borderRadius:14, background:'var(--bg-soft)', marginBottom:22}}>
          <div style={{display:'flex', alignItems:'center', gap:12}}>
            <div style={{width:42, height:42, borderRadius:'50%', overflow:'hidden'}}>
              <img src="assets/avatar.jpg" style={{width:'100%', height:'100%', objectFit:'cover'}}/>
            </div>
            <div>
              <div style={{fontWeight:700, fontSize:14}}>{(a.author&&a.author.name)||'Alex Rivera'}</div>
              <div style={{fontSize:11.5, color:'var(--muted)'}}>{(a.author&&a.author.role)||'Senior Tech Editor • 6 min read'}</div>
            </div>
          </div>
          <button onClick={()=>setFollowing(f=>!f)} style={{padding:'8px 16px', borderRadius:99, background: following?'#fff':'var(--red)', color:following?'var(--red)':'#fff', border:following?'1px solid var(--red)':'none', fontSize:12, fontWeight:600}}>
            {following?'Following':'+ Follow'}
          </button>
        </div>
        {/* body */}
        <div style={{fontSize:15, lineHeight:1.75, color:'#1a1c1c', whiteSpace:'pre-wrap', textWrap:'pretty'}}>
          {(a.body||'').split('\n\n').map((p,i)=>(
            <React.Fragment key={i}>
              <p style={{margin:'0 0 18px'}}>{p}</p>
              {i===0 && a.quote && <Quote text={a.quote}/>}
              {i===2 && (
                <Cover cover={window.TMN_DATA.COVERS.tech} height={300} radius={12} style={{margin:'18px 0 6px'}}/>
              )}
              {i===2 && <div style={{textAlign:'center', fontSize:12, fontStyle:'italic', color:'var(--muted)', marginBottom:18}}>Digital workspaces are becoming the new town squares for the next generation.</div>}
            </React.Fragment>
          ))}
        </div>

        {/* comments */}
        <div style={{marginTop:36}}>
          <div className="epilogue" style={{fontWeight:800, fontSize:20, marginBottom:8}}>Comments</div>
          {COMMENTS.map(c=> <CommentItem key={c.id} c={c}/>)}
          <div style={{display:'flex', alignItems:'center', gap:10, marginTop:22, padding:'10px 14px 10px 16px', borderRadius:99, border:'1px solid #eee'}}>
            <Icon name="plus" size={18} color="#999"/>
            <input placeholder="Add to the discussion..." style={{flex:1, border:'none', outline:'none', background:'transparent', fontSize:13.5, padding:'6px 0'}}/>
            <button style={{fontSize:18}}>😊</button>
            <button style={{width:34, height:34, borderRadius:'50%', background:'var(--red)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center'}}>
              <Icon name="send" size={14} color="#fff"/>
            </button>
          </div>
        </div>
      </div>

      {/* Related */}
      <div style={{marginTop:48, paddingTop:24, borderTop:'1px solid #eee'}}>
        <div className="epilogue" style={{fontWeight:800, fontSize:20, marginBottom:14}}>Related stories</div>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:14}}>
          {related.map(r => <ArticleRow key={r.id} article={r} onOpen={open}/>)}
        </div>
      </div>
    </div>
  );
};

window.ArticlePage = ArticlePage;
