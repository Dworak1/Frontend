// Publish article page
const PublishPage = () => {
  const { go } = useRoute();
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState(['Technology','Politics']);
  const [body, setBody] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [hero, setHero] = useState(null);
  const [gallery, setGallery] = useState([0,1]); // index of filled

  const ToolButton = ({ icon, label }) => (
    <button style={{display:'flex', alignItems:'center', gap:6, padding:'8px 14px', borderRadius:99, background:'#fff', border:'1px solid #eee', fontSize:12, fontWeight:500, color:'#1a1c1c'}}>
      <Icon name={icon} size={14} color="#999"/> {label}
    </button>
  );

  const galleryItem = (i) => {
    const filled = gallery.includes(i);
    if(!filled){
      return (
        <button key={i} style={{width:'100%', aspectRatio:'1/1', border:'1.5px dashed #D9D9D9', borderRadius:12, background:'#fff', display:'flex', alignItems:'center', justifyContent:'center', color:'#bbb'}}>
          <Icon name="image" size={28} color="#bbb"/>
        </button>
      );
    }
    const cover = i===0 ? window.TMN_DATA.COVERS.forest : window.TMN_DATA.COVERS.ocean;
    return (
      <div key={i} style={{position:'relative', width:'100%', aspectRatio:'1/1', borderRadius:12, overflow:'hidden'}}>
        <Cover cover={cover} height="100%" radius={12} style={{height:'100%', width:'100%'}}/>
        <button onClick={()=>setGallery(g=>g.filter(x=>x!==i))} style={{position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:40, height:40, borderRadius:'50%', background:'rgba(0,0,0,0.6)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center'}}>
          <Icon name="trash" size={16} color="#fff"/>
        </button>
      </div>
    );
  };

  return (
    <div className="fade-in" style={{padding:'20px 56px 24px'}}>
      <button onClick={()=>go({page:'home'})} style={{display:'flex', alignItems:'center', gap:8, color:'var(--red)', fontWeight:600, fontSize:14, marginBottom:18}}>
        <Icon name="arrow-left" size={16} color="var(--red)"/> Publish article
      </button>

      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 0.85fr', gap:20, marginBottom:14}}>
        <div>
          <div style={{fontSize:13, fontWeight:600, marginBottom:8}}>Title</div>
          <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="A headline that makes people stop scrolling..." style={{width:'100%', padding:'12px 16px', borderRadius:12, background:'var(--bg-soft)', border:'none', outline:'none', fontSize:14, fontWeight:600}}/>
        </div>
        <div>
          <div style={{fontSize:13, fontWeight:600, marginBottom:8}}>Add Tags</div>
          <div style={{padding:'8px 12px 8px 14px', borderRadius:12, background:'var(--bg-soft)', display:'flex', alignItems:'center', gap:6, flexWrap:'wrap'}}>
            {tags.map(t=>(
              <span key={t} style={{padding:'4px 10px', borderRadius:99, background:'var(--red-soft)', color:'var(--red)', fontSize:11.5, fontWeight:600, display:'flex', alignItems:'center', gap:5}}>
                {t}
                <button onClick={()=>setTags(tags.filter(x=>x!==t))} style={{color:'var(--red)', display:'flex'}}><Icon name="plus" size={11} stroke={2.5} color="var(--red)" style={{transform:'rotate(45deg)'}}/></button>
              </span>
            ))}
            <input value={tagInput} onChange={e=>setTagInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&tagInput.trim()){setTags([...tags, tagInput.trim()]); setTagInput('');}}} placeholder="Add tag..." style={{flex:1, minWidth:80, border:'none', outline:'none', background:'transparent', fontSize:13, padding:'4px 0'}}/>
            <button onClick={()=>{if(tagInput.trim()){setTags([...tags, tagInput.trim()]); setTagInput('');}}} style={{display:'flex', alignItems:'center', justifyContent:'center', width:24, height:24}}><Icon name="plus" size={16} color="#999"/></button>
          </div>
        </div>
        <div style={{gridRow:'span 2'}}>
          <div style={{fontSize:13, fontWeight:600, marginBottom:8}}>Add Image/Video</div>
          <button onClick={()=>setHero(true)} style={{width:'100%', height:280, borderRadius:14, border:'1.5px dashed #D9D9D9', background:'#fff', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14, color:'#aaa'}}>
            {hero ? (
              <div style={{position:'relative', width:'100%', height:'100%'}}>
                <Cover cover={window.TMN_DATA.COVERS.iran} height="100%" radius={12} style={{height:'100%'}}/>
              </div>
            ) : (
              <>
                <Icon name="video" size={40} color="#ccc"/>
                <div style={{fontSize:12, color:'var(--muted)'}}>Drop Video Here, Paste Or</div>
                <div style={{padding:'8px 18px', borderRadius:99, border:'1px solid #eee', fontSize:12, color:'#1a1c1c', display:'flex', alignItems:'center', gap:6}}>
                  <Icon name="plus" size={12}/> Select
                </div>
              </>
            )}
          </button>
          <button style={{marginTop:14, width:'100%', padding:'14px', borderRadius:99, background:'var(--red-soft)', color:'var(--red)', fontWeight:600, fontSize:14, display:'flex', alignItems:'center', justifyContent:'center', gap:10}}>
            Publish <Icon name="check" size={15} color="var(--red)"/>
          </button>
        </div>
      </div>

      <div style={{marginBottom:18}}>
        <div style={{fontSize:13, fontWeight:600, marginBottom:8}}>Explanation</div>
        <div style={{borderRadius:14, background:'var(--bg-soft)', padding:14}}>
          <div style={{display:'flex', gap:10, paddingBottom:10, borderBottom:'1px solid rgba(0,0,0,0.05)'}}>
            <ToolButton icon="image" label="Image"/>
            <ToolButton icon="palette" label="Color"/>
            <ToolButton icon="type" label="Text"/>
            <ToolButton icon="align" label="Align"/>
            <ToolButton icon="link" label="Link"/>
          </div>
          <textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="Type ..." style={{width:'100%', height:240, marginTop:10, border:'none', outline:'none', resize:'vertical', background:'#fff', borderRadius:10, padding:14, fontSize:14, lineHeight:1.6}}/>
        </div>
      </div>

      <div>
        <div style={{fontSize:13, fontWeight:600, marginBottom:10}}>Image Gallery</div>
        <div style={{borderRadius:14, background:'var(--bg-soft)', padding:14}}>
          <div style={{display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:10}}>
            {Array.from({length:12}).map((_,i)=> galleryItem(i))}
          </div>
        </div>
      </div>
    </div>
  );
};

window.PublishPage = PublishPage;
