// Compact icon set used across TMN
const Icon = ({ name, size=16, color='currentColor', stroke=1.7, style }) => {
  const props = { width:size, height:size, viewBox:'0 0 24 24', fill:'none', stroke:color, strokeWidth:stroke, strokeLinecap:'round', strokeLinejoin:'round', style };
  switch(name){
    case 'home': return <svg {...props}><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>;
    case 'heart': return <svg {...props}><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z"/></svg>;
    case 'heart-fill': return <svg {...props} fill={color} stroke="none"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z"/></svg>;
    case 'bookmark': return <svg {...props}><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>;
    case 'bookmark-fill': return <svg {...props} fill={color} stroke={color}><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></svg>;
    case 'search': return <svg {...props}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>;
    case 'mic': return <svg {...props}><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>;
    case 'globe': return <svg {...props}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/></svg>;
    case 'edit': return <svg {...props}><path d="M11 4H4v16h16v-7"/><path d="M18.5 2.5a2.12 2.12 0 113 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
    case 'bell': return <svg {...props}><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>;
    case 'thumbs-up': return <svg {...props}><path d="M7 22V11"/><path d="M14.4 4.5l-1.4 5.5h6.5a2 2 0 011.97 2.36l-1.5 7A2 2 0 0118 21H7"/></svg>;
    case 'thumbs-down': return <svg {...props}><path d="M17 2v11"/><path d="M9.6 19.5l1.4-5.5H4.5a2 2 0 01-1.97-2.36l1.5-7A2 2 0 016 3h11"/></svg>;
    case 'comment': return <svg {...props}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>;
    case 'share': return <svg {...props}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>;
    case 'arrow-left': return <svg {...props}><path d="M19 12H5M12 19l-7-7 7-7"/></svg>;
    case 'arrow-right': return <svg {...props}><path d="M5 12h14M12 5l7 7-7 7"/></svg>;
    case 'chevron-right': return <svg {...props}><path d="M9 18l6-6-6-6"/></svg>;
    case 'chevron-down': return <svg {...props}><path d="M6 9l6 6 6-6"/></svg>;
    case 'check': return <svg {...props}><path d="M20 6L9 17l-5-5"/></svg>;
    case 'plus': return <svg {...props}><path d="M12 5v14M5 12h14"/></svg>;
    case 'play': return <svg {...props} fill={color} stroke="none"><path d="M8 5v14l11-7z"/></svg>;
    case 'speaker': return <svg {...props}><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M19 12a4 4 0 00-2-3.46M22 12a8 8 0 00-4-6.93"/></svg>;
    case 'send': return <svg {...props} fill={color} stroke="none"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg>;
    case 'log-out': return <svg {...props}><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>;
    case 'image': return <svg {...props}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>;
    case 'video': return <svg {...props}><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>;
    case 'palette': return <svg {...props}><path d="M12 2a10 10 0 100 20c1.66 0 3-1.34 3-3 0-.79-.31-1.5-.81-2.03A2 2 0 0115.5 14H17a5 5 0 005-5c0-3.87-4.03-7-9-7z"/><circle cx="6.5" cy="11.5" r="1.5"/><circle cx="9.5" cy="7.5" r="1.5"/><circle cx="14.5" cy="7.5" r="1.5"/><circle cx="17.5" cy="11.5" r="1.5"/></svg>;
    case 'type': return <svg {...props}><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>;
    case 'align': return <svg {...props}><path d="M3 6h18M3 12h12M3 18h18"/></svg>;
    case 'link': return <svg {...props}><path d="M10 13a5 5 0 007.07 0l3-3a5 5 0 00-7.07-7.07L11 5"/><path d="M14 11a5 5 0 00-7.07 0l-3 3a5 5 0 007.07 7.07L13 19"/></svg>;
    case 'trash': return <svg {...props}><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>;
    case 'image-plus': return <svg {...props}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>;
    case 'medal': return <svg {...props}><circle cx="12" cy="14" r="6"/><path d="M8 14l-3-7h6m5 7l3-7h-6"/></svg>;
    case 'flame': return <svg {...props}><path d="M12 2s4 4 4 8a4 4 0 11-8 0c0-2 1-3 1-3s-2 1-2 4a6 6 0 1012 0c0-5-7-9-7-9z"/></svg>;
    case 'book': return <svg {...props}><path d="M4 4h7a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M20 4h-7a4 4 0 00-4 4v12h7a4 4 0 004-4z"/></svg>;
    case 'message-square': return <svg {...props}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>;
    case 'zap': return <svg {...props} fill={color}><path d="M13 2L3 14h7l-1 8 10-12h-7z"/></svg>;
    case 'quote': return <svg {...props} fill={color} stroke="none"><path d="M9 7c-3 1-5 4-5 8v3h6v-7H6c0-2 1-3 3-4zm9 0c-3 1-5 4-5 8v3h6v-7h-4c0-2 1-3 3-4z"/></svg>;
    default: return null;
  }
};
window.Icon = Icon;
