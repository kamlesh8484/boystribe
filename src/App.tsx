import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  type LucideIcon,
  Activity, ArrowDownRight, ArrowRight, Bell, BookOpen, BriefcaseBusiness, Bus, CalendarDays,
  Check, ChevronDown, CircleHelp, ClipboardCheck, Command, Compass, House, LayoutDashboard,
  LogIn, LogOut, Menu, MessageCircle, MessagesSquare, Moon, Search, Settings2, ShieldCheck,
  ShoppingBag, Sparkles, Sun, Users, Utensils, Wallet, X, CircleUserRound, SlidersHorizontal,
  MapPin, BedDouble, IndianRupee, Bookmark, ExternalLink, Plus, Clock3, TrendingUp, Zap,
} from 'lucide-react';
import { demoListings, modules, type Listing } from './data/demo';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { getStudentDirectory, type StudentDirectoryItem } from './lib/studentDirectory';

type Theme = 'midnight' | 'royal' | 'graphite' | 'light';
type PageId = typeof modules[number]['id'];
const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard, House, Users, Utensils, ShoppingBag, MessagesSquare, MessageCircle, CalendarDays,
  BookOpen, ClipboardCheck, Wallet, Bus, Search, BriefcaseBusiness, Sparkles, CircleUserRound, Settings2,
};
const money = (n:number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);

export default function App() {
  const [theme,setTheme] = useState<Theme>(() => (localStorage.getItem('bt_theme') as Theme) || 'midnight');
  const [mobileOpen,setMobileOpen] = useState(false);
  const [active,setActive] = useState<PageId>('home');
  const [search,setSearch] = useState('');
  const [showAuth,setShowAuth] = useState(false);
const [user,setUser] = useState<{name:string;email:string}|null>(null);
const [isAdmin,setIsAdmin] = useState(false);

  const [toast,setToast] = useState('');
  const [saved,setSaved] = useState<string[]>(() => JSON.parse(localStorage.getItem('bt_saved') || '[]'));
  const location = useLocation(); const navigate = useNavigate();

  useEffect(()=>{ document.documentElement.dataset.theme=theme; localStorage.setItem('bt_theme',theme); },[theme]);
  useEffect(()=>{ const found=modules.find(m=>m.id===location.pathname.replace('/',''))?.id; if(found) setActive(found); else if(location.pathname==='/' || location.pathname==='/boystribe/') setActive('home'); },[location.pathname]);
  
useEffect(() => {
  if (!supabase) {
    setIsAdmin(false);
    return;
  }

  let active = true;

  const syncSession = async (session: any) => {
    const u = session?.user;

    if (!u) {
      setUser(null);
      setIsAdmin(false);
      return;
    }

    setUser({
      name: u.user_metadata?.full_name || u.email?.split('@')[0] || 'Student',
      email: u.email || ''
    });
if (!supabase) {
  setIsAdmin(false);
  return;
}
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', u.id)
      .maybeSingle();

    if (active) {
      setIsAdmin(!error && profile?.role === 'admin');
    }
  };

  supabase.auth.getSession().then(({ data }) => {
    void syncSession(data.session);
  });

  const { data: { subscription } } =
    supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => {
        void syncSession(session);
      }, 0);
    });

  return () => {
    active = false;
    subscription.unsubscribe();
  };
}, []);
  useEffect(()=>{ if(!toast) return; const t=window.setTimeout(()=>setToast(''),2800); return ()=>window.clearTimeout(t); },[toast]);
  useEffect(()=>{localStorage.setItem('bt_saved',JSON.stringify(saved));},[saved]);

  const go = (id:PageId) => {setActive(id);navigate(id==='home'?'/':'/'+id);setMobileOpen(false);setSearch('');};
  const notify=(message:string)=>setToast(message);
  const groups=useMemo(()=>Array.from(new Set(modules.map(m=>m.group))),[]);

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'sidebar-open':''}`}>
      <div className="brand-row"><div className="brand-mark">BT</div><div><div className="brand-name">BOYSTRIBE<span>®</span></div><div className="brand-sub">STUDENT LIFE, CONNECTED</div></div><button className="icon-button sidebar-close" onClick={()=>setMobileOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
      <button className="workspace-switch"><span className="workspace-avatar">P</span><span className="workspace-copy"><b>Pune Campus</b><small>Student community</small></span><ChevronDown size={15}/></button>
      <div className="side-scroll">
        {groups.map(group=><section className="nav-group" key={group}><div className="nav-group-title">{group}</div>{modules.filter(m=>m.group===group).map(item=>{const Icon=iconMap[item.icon]||Compass;return <button key={item.id} className={`nav-item ${active===item.id?'active':''}`} onClick={()=>go(item.id as PageId)}><Icon size={17}/><span>{item.label}</span>{item.id==='chat'&&<i className="nav-dot"/>}</button>;})}</section>)}
      </div>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><div><b>Need a hand?</b><small>Visit the help centre</small></div><ArrowRight size={15}/></div><div className="sidebar-foot"><span>BOYSTRIBE v2.0</span><span className="status-live"><i/> System ready</span></div></div>
    </aside>
    {mobileOpen&&<button className="mobile-scrim" onClick={()=>setMobileOpen(false)} aria-label="Close navigation"/>}

    <div className="main-column">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={()=>setMobileOpen(true)} aria-label="Open menu"><Menu size={19}/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{modules.find(m=>m.id===active)?.label || 'Overview'}</strong></div></div><div className="topbar-actions"><label className="global-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search anything..."/><kbd>⌘ K</kbd></label><button className="icon-button theme-toggle" onClick={()=>setTheme(theme==='light'?'midnight':'light')} aria-label="Toggle light and dark theme">{theme==='light'?<Moon size={17}/>:<Sun size={17}/>}</button><button className="icon-button notification-button" onClick={()=>notify('You are all caught up!')} aria-label="Notifications"><Bell size={17}/><i/></button><button className="profile-trigger" onClick={()=>user?go('profile'):setShowAuth(true)}><span className="user-avatar">{user?.name?.[0]?.toUpperCase()||'G'}</span><span className="profile-trigger-copy"><b>{user?.name||'Guest User'}</b><small>{user?'Member account':'Explore as guest'}</small></span><ChevronDown size={14}/></button></div></header>
      <main className="page-wrap"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR CAMPUS COMPANION</div><h1>{active==='home'?'Find your space.':modules.find(m=>m.id===active)?.label}<span className="heading-period">{active==='home'?' Build your tribe.':''}</span></h1><p>{active==='home'?'Everything you need to make student life simpler, smarter and more connected.':modules.find(m=>m.id===active)?.desc}</p></div><div className="heading-actions"><button className="button button-secondary" onClick={()=>notify('Your activity centre is up to date.')}><Activity size={16}/> Activity</button><button className="button button-primary" onClick={()=>active==='rooms'?notify('Connect Supabase to publish a real listing.'):setShowAuth(true)}><Plus size={16}/> {active==='rooms'?'Add listing':'Get started'}</button></div></div>
        {search.trim()?<SearchResults query={search} onGo={go}/>:<PageContent active={active} saved={saved} setSaved={setSaved} notify={notify} onGo={go} user={user} onAuth={()=>setShowAuth(true)} theme={theme} setTheme={setTheme}/>}
        <footer className="page-footer"><span>© 2026 BOYSTRIBE. Built for student life in India.</span><div><span>Privacy</span><span>Terms</span><span>Help & support</span></div></footer>
      </main>
    </div>
    {showAuth&&<AuthModal onClose={()=>setShowAuth(false)} notify={notify}/>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function PageContent({active,saved,setSaved,notify,onGo,user,onAuth,theme,setTheme}:{active:PageId;saved:string[];setSaved:(v:string[]|((x:string[])=>string[]))=>void;notify:(s:string)=>void;onGo:(id:PageId)=>void;user:{name:string;email:string}|null;onAuth:()=>void;theme:Theme;setTheme:(v:Theme)=>void}) {
  switch(active){
    case 'home': return <Dashboard onGo={onGo} notify={notify}/>;
    case 'rooms': return <Rooms saved={saved} setSaved={setSaved} notify={notify}/>;
    case 'attendance': return <Attendance/>;
    case 'expenses': return <Expenses/>;
    case 'settings': return <Settings theme={theme} setTheme={setTheme} notify={notify}/>;
    case 'profile': return <Profile user={user} onAuth={onAuth}/>;
    case 'ai': return <AiSahayak notify={notify}/>;
    case 'student-directory': return <StudentDirectory user={user} onAuth={onAuth} />;
    default: return <ModuleLanding id={active} notify={notify} onGo={onGo}/>;
  }
}

function StudentDirectory({
  user,
  onAuth
}: {
  user: { name: string; email: string } | null;
  onAuth: () => void;
}) {
  const [students, setStudents] = useState<StudentDirectoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    if (!user) {
      setLoading(false);
      return;
    }

    getStudentDirectory()
      .then(data => {
        if (!cancelled) setStudents(data);
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message || 'Unable to load students.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) {
    return (
      <section className="panel">
        <h2>Student Directory</h2>
        <p>Please sign in to discover students.</p>
        <button className="button button-primary" onClick={onAuth}>
          Sign in
        </button>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="section-kicker">BOYSTRIBE COMMUNITY</div>
      <h2>Student Directory</h2>
      <p>Discover students across the community.</p>

      {loading && <p>Loading students...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && students.length === 0 && (
        <p>No students found.</p>
      )}

      {!loading && !error && students.map((student, index) => (
        <div
          key={student.member_code || index}
          style={{
            padding: '16px 0',
            borderBottom: '1px solid var(--border)'
          }}
        >
          <h3>{student.display_name}</h3>
          <p>Member ID: {student.member_code}</p>
          <p>City: {student.city}</p>
        </div>
      ))}
    </section>
  );
}

function Dashboard({onGo,notify}:{onGo:(id:PageId)=>void;notify:(s:string)=>void}) {
  return <>
    <section className="hero-panel"><div className="hero-content"><div className="hero-chip"><Sparkles size={13}/> THE STUDENT SUPER PLATFORM</div><h2>Your next chapter<br/><em>starts here.</em></h2><p>Find a place to stay, meet your people, discover opportunities and take control of your student life — all in one place.</p><div className="hero-actions"><button className="button button-hero" onClick={()=>onGo('rooms')}>Explore accommodation <ArrowRight size={16}/></button><button className="hero-link" onClick={()=>onGo('community')}>Discover the community</button></div><div className="hero-proof"><span><ShieldCheck size={15}/> Student-first platform</span><span><Zap size={15}/> Simple everyday tools</span></div></div><div className="hero-art"><div className="orb orb-one"/><div className="orb orb-two"/><div className="floating-card fc-one"><span className="fc-icon orange"><House size={16}/></span><div><b>Find your stay</b><small>PGs, hostels & rooms</small></div><ArrowDownRight size={16}/></div><div className="floating-card fc-two"><span className="fc-icon teal"><Users size={16}/></span><div><b>Meet your tribe</b><small>People who get you</small></div><span className="online-pips"><i/><i/><i/></span></div><div className="hero-monogram">BT<span>.</span></div><div className="hero-caption">BETTER TOGETHER.</div></div><div className="hero-grid-lines"/></section>
    <div className="section-heading"><div><div className="section-kicker">YOUR SPACE</div><h2>Everything in one place</h2><p>Jump into the tools and spaces you need today.</p></div><button className="text-action" onClick={()=>notify('All BOYSTRIBE modules are listed in the left menu.')}>View all modules <ArrowRight size={15}/></button></div>
    <div className="quick-grid">{[
      {id:'rooms',icon:House,title:'Find accommodation',desc:'Boys PGs, hostels & shared rooms',tone:'orange',tag:'EXPLORE STAYS'},
      {id:'roommates',icon:Users,title:'Meet a roommate',desc:'Find people with a similar lifestyle',tone:'blue',tag:'FIND YOUR MATCH'},
      {id:'mess',icon:Utensils,title:'Food that fits',desc:'Mess and tiffin options around you',tone:'green',tag:'DAILY LIVING'},
      {id:'community',icon:MessagesSquare,title:'Join your tribe',desc:'Connect with students and groups',tone:'purple',tag:'GET CONNECTED'},
    ].map(x=><button className="quick-card" key={x.id} onClick={()=>onGo(x.id as PageId)}><div className={`quick-icon ${x.tone}`}><x.icon size={19}/></div><div className="quick-tag">{x.tag}</div><h3>{x.title}</h3><p>{x.desc}</p><span className="quick-arrow"><ArrowRight size={17}/></span></button>)}</div>
    <div className="dashboard-columns"><section className="panel opportunities-panel"><div className="panel-heading"><div><div className="section-kicker">STUDENT TOOLKIT</div><h3>Make your day easier</h3></div><span className="soft-badge">4 TOOLS</span></div><div className="tool-list">{[{id:'attendance',icon:ClipboardCheck,name:'Attendance planner',desc:'Know how many classes you need to attend',color:'orange'},{id:'expenses',icon:Wallet,name:'Budget & rent split',desc:'Keep your monthly spending in check',color:'green'},{id:'bus',icon:Bus,name:'PMPML bus guide',desc:'Plan your everyday Pune commute',color:'blue'},{id:'notes',icon:BookOpen,name:'Notes & PYQ vault',desc:'Keep your learning resources together',color:'purple'}].map(t=><button className="tool-row" key={t.id} onClick={()=>onGo(t.id as PageId)}><span className={`tool-icon ${t.color}`}><t.icon size={17}/></span><span className="tool-copy"><b>{t.name}</b><small>{t.desc}</small></span><ArrowRight size={16}/></button>)}</div></section>
    <section className="panel right-panel"><div className="panel-heading"><div><div className="section-kicker">GOOD TO KNOW</div><h3>Stay one step ahead</h3></div><span className="panel-spark"><Sparkles size={17}/></span></div><div className="notice-card"><div className="notice-icon"><ShieldCheck size={18}/></div><div><b>Before you pay a deposit</b><p>Visit the property, verify the owner, read the agreement and collect a receipt. Never rush a payment.</p><button onClick={()=>onGo('rooms')}>Open safety checklist <ArrowRight size={14}/></button></div></div><div className="mini-stat-row"><div><span className="mini-stat-icon"><Compass size={15}/></span><b>One platform</b><small>For everyday student needs</small></div><div><span className="mini-stat-icon"><TrendingUp size={15}/></span><b>Built to grow</b><small>More campus tools ahead</small></div></div></section></div>
    <div className="disclaimer-line"><i/> <span>Accommodation and service cards currently contain sample content for layout preview. Always verify listings before making decisions.</span></div>
  </>;
}

function Rooms({saved,setSaved,notify}:{saved:string[];setSaved:(v:string[]|((x:string[])=>string[]))=>void;notify:(s:string)=>void}) {
  const [type,setType]=useState('All types');const [area,setArea]=useState('All areas');const [maxRent,setMaxRent]=useState('12000');const [query,setQuery]=useState('');
  const areas=['All areas',...Array.from(new Set(demoListings.map(x=>x.area)))];
  const filtered=demoListings.filter(x=>(type==='All types'||x.type===type)&&(area==='All areas'||x.area===area)&&x.rent<=Number(maxRent||999999)&&`${x.name} ${x.area} ${x.address}`.toLowerCase().includes(query.toLowerCase()));
  const toggle=(id:string)=>setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  return <><div className="room-intro panel"><div><div className="section-kicker">ACCOMMODATION DIRECTORY</div><h2>Find a place that feels like yours.</h2><p>Explore boys PGs, hostels and shared rooms. Compare rent, deposit and amenities before you enquire.</p></div><div className="room-intro-icon"><House size={30}/></div></div>
    <section className="filter-panel panel"><div className="filter-title"><SlidersHorizontal size={16}/><b>Refine your search</b><span>{filtered.length} sample results</span></div><div className="filter-controls"><label className="filter-field"><span>Search by name or area</span><div className="input-with-icon"><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. Katraj, student nest"/></div></label><label className="filter-field"><span>Accommodation type</span><select value={type} onChange={e=>setType(e.target.value)}><option>All types</option><option>Boys PG</option><option>Boys Hostel</option><option>Shared Room</option></select></label><label className="filter-field"><span>Preferred area</span><select value={area} onChange={e=>setArea(e.target.value)}>{areas.map(a=><option key={a}>{a}</option>)}</select></label><label className="filter-field"><span>Maximum rent · ₹{Number(maxRent).toLocaleString('en-IN')}</span><input type="range" min="3000" max="20000" step="500" value={maxRent} onChange={e=>setMaxRent(e.target.value)}/></label></div></section>
    <div className="listing-grid">{filtered.map(item=><ListingCard key={item.id} item={item} saved={saved.includes(item.id)} onSave={()=>toggle(item.id)} onEnquire={()=>notify('This is sample content. Connect an approved listing database before enquiries are enabled.')}/>)}</div>
    {!filtered.length&&<div className="empty-state panel"><Search size={25}/><h3>No matching places found</h3><p>Try increasing your budget or changing the filters.</p></div>}
    <div className="disclaimer-line"><i/><span>These are illustrative sample listings, not verified or live properties. No owner contact details or availability are being claimed.</span></div>
  </>;
}
function ListingCard({item,saved,onSave,onEnquire}:{item:Listing;saved:boolean;onSave:()=>void;onEnquire:()=>void}) {return <article className="listing-card"><div className="listing-image" style={{backgroundImage:`linear-gradient(180deg,transparent,rgba(8,14,24,.45)),url(${item.image})`}}><span className="listing-type">{item.type}</span><button className={`save-button ${saved?'is-saved':''}`} onClick={onSave} aria-label="Save listing"><Bookmark size={16} fill={saved?'currentColor':'none'}/></button><span className="sample-pill">SAMPLE</span></div><div className="listing-body"><div className="listing-area"><MapPin size={13}/>{item.area}, Pune</div><h3>{item.name}</h3><p className="listing-address">{item.address}</p><div className="listing-specs"><span><BedDouble size={14}/>{item.beds} beds</span><span><ShieldCheck size={14}/>Not verified</span></div><div className="amenity-row">{item.amenities.slice(0,3).map(a=><span key={a}>{a}</span>)}</div><div className="listing-bottom"><div><b>{money(item.rent)}<small>/month</small></b><span>Deposit {money(item.deposit)}</span></div><button className="button button-primary button-small" onClick={onEnquire}>View details <ArrowRight size={14}/></button></div></div></article>}

function Attendance(){const [held,setHeld]=useState('42');const [attended,setAttended]=useState('34');const h=Math.max(0,Number(held)||0),a=Math.max(0,Math.min(h,Number(attended)||0));const pct=h?Math.round(a/h*100):0;const target=75;const needed=Math.max(0,Math.ceil((target*h-a)/(1-target/100)));const miss=Math.max(0,Math.floor((a/target*100)-h));return <div className="two-col"><section className="panel calculator-panel"><div className="section-kicker">ACADEMIC PLANNER</div><h2>Attendance calculator</h2><p>Estimate your current attendance and plan how many consecutive classes you need to attend to reach 75%.</p><div className="form-grid"><label className="filter-field"><span>Total classes conducted</span><input type="number" min="0" value={held} onChange={e=>setHeld(e.target.value)}/></label><label className="filter-field"><span>Classes attended</span><input type="number" min="0" max={h} value={attended} onChange={e=>setAttended(e.target.value)}/></label></div><div className="calculator-result"><div className="result-label">CURRENT ATTENDANCE</div><div className="result-number">{pct}<small>%</small></div><div className="progress-track"><i style={{width:`${Math.min(100,pct)}%`}}/></div><div className="result-foot"><span>{a} attended out of {h}</span><span className={pct>=target?'good-text':'warn-text'}>{pct>=target?'Target achieved':'Target: 75%'}</span></div></div></section><section className="panel result-side"><div className="section-kicker">YOUR NEXT MOVE</div><h3>{pct>=75?'You are on track!':'Keep showing up.'}</h3><div className="big-result">{pct>=75?'✓':needed}<small>{pct>=75?'75% target met':'classes to attend'}</small></div><p>{pct>=75?'Your attendance is currently at or above the selected 75% target. Keep monitoring it.':`Attend the next ${needed} consecutive classes without missing one to reach at least 75%.`}</p><div className="tip-box"><ShieldCheck size={17}/><span>Check your college's official attendance rules. This calculator is an estimate, not an official academic record.</span></div></section></div>}

function Expenses(){const [rent,setRent]=useState('6000');const [people,setPeople]=useState('2');const [food,setFood]=useState('2500');const [travel,setTravel]=useState('1000');const [other,setOther]=useState('1500');const total=(Number(rent)||0)+(Number(food)||0)+(Number(travel)||0)+(Number(other)||0);const split=Math.max(1,Number(people)||1);return <div className="two-col"><section className="panel calculator-panel"><div className="section-kicker">MONEY MANAGEMENT</div><h2>Monthly student budget</h2><p>Enter your estimated monthly costs and split shared rent among roommates.</p><div className="form-grid">{[['Monthly rent',rent,setRent],['Food & tiffin',food,setFood],['Travel',travel,setTravel],['Other expenses',other,setOther]].map(([label,val,set]:any)=><label className="filter-field" key={label}><span>{label} · ₹</span><input type="number" min="0" value={val} onChange={e=>set(e.target.value)}/></label>)}<label className="filter-field"><span>People sharing rent</span><select value={people} onChange={e=>setPeople(e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n} value={n}>{n} {n===1?'person':'people'}</option>)}</select></label></div></section><section className="panel result-side"><div className="section-kicker">YOUR ESTIMATE</div><h3>Monthly spending plan</h3><div className="budget-total">{money(total)}<small>estimated total / month</small></div><div className="budget-lines"><div><span>Rent per person</span><b>{money((Number(rent)||0)/split)}</b></div><div><span>Food & tiffin</span><b>{money(Number(food)||0)}</b></div><div><span>Travel</span><b>{money(Number(travel)||0)}</b></div><div><span>Other</span><b>{money(Number(other)||0)}</b></div></div><div className="tip-box"><Wallet size={17}/><span>Planning estimate only. Actual costs, bills and deposits may vary.</span></div></section></div>}

function Settings({theme,setTheme,notify}:{theme:Theme;setTheme:(t:Theme)=>void;notify:(s:string)=>void}){const options:[Theme,string,string][]=[['midnight','Midnight Pro','#101827'],['royal','Royal Navy','#142747'],['graphite','Graphite Elite','#211c18'],['light','Arctic Light','#f3f6fb']];return <section className="panel settings-panel"><div className="section-kicker">PERSONALISE YOUR WORKSPACE</div><h2>Make BOYSTRIBE yours.</h2><p>Choose a visual theme. Your preference is saved on this device.</p><h3>Colour themes</h3><div className="theme-grid">{options.map(([id,name,color])=><button className={`theme-option ${theme===id?'selected':''}`} key={id} onClick={()=>{setTheme(id);notify(`${name} theme applied.`)}}><span className="theme-preview" style={{background:color}}><i/><i/><i/></span><span><b>{name}</b><small>{theme===id?'Currently active':'Click to apply'}</small></span>{theme===id&&<Check size={17}/>}</button>)}</div><div className="settings-note"><ShieldCheck size={18}/><div><b>Privacy and security</b><p>Authentication, profile privacy, messaging access and admin permissions must be enforced by Supabase Auth and database Row Level Security — never by hiding buttons in the browser.</p></div></div></section>}

function Profile({user,onAuth}:{user:{name:string;email:string}|null;onAuth:()=>void}){return <section className="panel profile-panel"><div className="profile-cover"/><div className="profile-main"><div className="profile-large-avatar">{user?.name?.[0]?.toUpperCase()||'G'}</div><div><h2>{user?.name||'Guest explorer'}</h2><p>{user?.email||'Sign in to create your BOYSTRIBE member profile.'}</p></div>{user?<span className="soft-badge">SIGNED IN</span>:<button className="button button-primary" onClick={onAuth}><LogIn size={15}/> Sign in / Create account</button>}</div><div className="profile-details"><div><small>MEMBER STATUS</small><b>{user?'Authenticated account':'Guest mode'}</b></div><div><small>PROFILE COMPLETION</small><b>{user?'Complete your details next':'Not started'}</b></div><div><small>ACCOUNT SECURITY</small><b>Supabase Auth integration</b></div></div><p className="muted">Your member profile and student verification workflow will be connected to the secure database in the next integration phase.</p></section>}

function ModuleLanding({id,notify,onGo}:{id:PageId;notify:(s:string)=>void;onGo:(id:PageId)=>void}){const item=modules.find(x=>x.id===id)!;const copy:Record<string,{title:string;body:string;features:string[];action:string}>={roommates:{title:'A better room starts with the right people.',body:'Discover potential roommates based on study habits, budget, preferred area and lifestyle.',features:['Budget and area preferences','Study and sleep schedule compatibility','Cleanliness and food preferences','Profile privacy and safe contact controls'],action:'Create roommate profile'},mess:{title:'Good food. Better everyday routines.',body:'Explore mess and tiffin services with transparent monthly plans and meal details.',features:['Breakfast, lunch and dinner plans','Monthly pricing and trial options','Dietary preferences and meal timings','Service ratings and issue reporting'],action:'Explore food plans'},market:{title:'Give useful things a second life.',body:'A student-first marketplace for books, cycles, furniture, electronics and essentials.',features:['Buy and sell student essentials','Category, price and location filters','Saved listings and seller profiles','Report suspicious listings'],action:'Browse marketplace'},community:{title:'Find your people. Share what you know.',body:'Join campus communities, study circles and interest-based groups.',features:['College and city-based groups','Study circles and peer discussions','Community guidelines and moderation','Report, block and privacy controls'],action:'Explore communities'},chat:{title:'Conversations that bring students closer.',body:'Private and group messaging designed around consent and safety.',features:['One-to-one and group conversations','Block and report controls','Message request permissions','Realtime delivery with Supabase'],action:'Sign in to continue'},events:{title:'Stay in the loop on campus.',body:'A shared noticeboard for events, announcements, workshops and student meetups.',features:['Campus events and registrations','Important notices and deadlines','Saved events and reminders','Verified organiser information'],action:'View noticeboard'},notes:{title:'Your study resources, organised.',body:'A structured vault for notes, previous year questions and useful learning links.',features:['Branch and semester filters','Notes, PDFs and PYQ collections','Community-submitted resources','Copyright and moderation checks'],action:'Explore study vault'},bus:{title:'Make your Pune commute simpler.',body:'A place to organise route information and useful public transport resources.',features:['From and to stop search','Route and interchange notes','Saved regular commutes','Link to official transport information'],action:'Plan a commute'},lost:{title:'Lost something? Help your community find it.',body:'Post a lost or found item with a safe contact workflow.',features:['Lost and found categories','Area and date filters','Hide personal contact details publicly','Report suspicious posts'],action:'Create a lost & found post'},jobs:{title:'Small steps towards your next opportunity.',body:'Explore internships, part-time work, fresher roles and career resources.',features:['Internship and fresher filters','Role, location and skills tags','Application deadline reminders','Employer verification and report tools'],action:'Explore opportunities'}};const c=copy[id]||{title:item.desc,body:'This module is part of the BOYSTRIBE 2.0 product roadmap.',features:['Responsive interface for phone and tablet','Secure Supabase data integration','Search, filters and saved items','Role-based moderation and reporting'],action:'Explore module'};return <section className="panel module-landing"><div className="module-hero-icon"><Sparkles size={24}/></div><div className="section-kicker">BOYSTRIBE MODULE</div><h2>{c.title}</h2><p>{c.body}</p><div className="feature-grid">{c.features.map(f=><div className="feature-item" key={f}><Check size={16}/>{f}</div>)}</div><div className="module-roadmap"><div><span className="soft-badge">INTEGRATION ROADMAP</span><h3>Designed for the real student experience.</h3><p>This starter includes the responsive product shell. Live records, realtime messaging and verified services require Supabase setup and approved data.</p></div><button className="button button-primary" onClick={()=>notify('This module UI is scaffolded. Connect Supabase and configure the module to enable live actions.')}>{c.action} <ArrowRight size={15}/></button></div><button className="text-action back-dashboard" onClick={()=>onGo('home')}>Back to overview <ArrowRight size={14}/></button></section>}

function AiSahayak({notify}:{notify:(s:string)=>void}){const [question,setQuestion]=useState('');const [answer,setAnswer]=useState('Namaste! I can help organise your student-life tasks. Live AI answers will be enabled after a secure server-side AI endpoint is connected.');return <section className="panel ai-panel"><div className="ai-orb"><Sparkles size={26}/></div><div className="section-kicker">YOUR STUDENT ASSISTANT</div><h2>Hey there. What can I help with?</h2><p>Ask about accommodation checklists, student budgeting, study planning or how to use BOYSTRIBE.</p><div className="ai-chat-box"><div className="ai-answer"><span className="ai-mini-icon"><Sparkles size={14}/></span><p>{answer}</p></div><div className="ai-input-row"><input value={question} onChange={e=>setQuestion(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&question.trim()){setAnswer('Thanks! Your question has been captured in this prototype. Connect a server-side AI endpoint to enable live answers.');setQuestion('');}}} placeholder="Ask something about student life..."/><button className="button button-primary" onClick={()=>{if(!question.trim())return;setAnswer('Thanks! Your question has been captured in this prototype. Connect a server-side AI endpoint to enable live answers.');setQuestion('');notify('Prototype response shown.')}}>Send <ArrowRight size={15}/></button></div></div><div className="suggestion-row">{['How do I check a PG before paying?','Help me plan a monthly budget','How can I reach 75% attendance?'].map(q=><button key={q} onClick={()=>setQuestion(q)}>{q}</button>)}</div></section>}

function SearchResults({query,onGo}:{query:string;onGo:(id:PageId)=>void}){const results=modules.filter(x=>(x.label+' '+x.desc+' '+x.group).toLowerCase().includes(query.toLowerCase()));return <section className="panel search-results"><div className="section-kicker">GLOBAL SEARCH</div><h2>Search results for “{query}”</h2>{results.length?results.map(r=>{const Icon=iconMap[r.icon]||Compass;return <button className="tool-row" key={r.id} onClick={()=>onGo(r.id as PageId)}><span className="tool-icon blue"><Icon size={17}/></span><span className="tool-copy"><b>{r.label}</b><small>{r.desc}</small></span><ArrowRight size={16}/></button>}):<p className="muted">No modules match this search. Try a different keyword.</p>}</section>}

function AuthModal({onClose,notify}:{onClose:()=>void;notify:(s:string)=>void}){const [mode,setMode]=useState<'login'|'signup'>('signup');const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const submit=async()=>{setError('');if(!supabase){setError('Supabase is not configured yet. Add your project URL and anon key to .env.local.');return;}if(!email||!password){setError('Enter your email and password.');return;}setBusy(true);try{if(mode==='signup'){const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name.trim()}}});if(error)throw error;notify('Account request submitted. Check your email for verification.');onClose();}else{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;notify('Welcome back to BOYSTRIBE.');onClose();}}catch(e){setError(e instanceof Error?e.message:'Authentication failed.');}finally{setBusy(false);}};return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><div className="auth-modal"><button className="modal-close icon-button" onClick={onClose}><X size={18}/></button><div className="brand-mark modal-brand">BT</div><div className="section-kicker">YOUR BOYSTRIBE ACCOUNT</div><h2>{mode==='signup'?'Join your tribe.':'Welcome back.'}</h2><p>Create an account or sign in using secure Supabase authentication.</p><div className="auth-tabs"><button className={mode==='signup'?'selected':''} onClick={()=>setMode('signup')}>Create account</button><button className={mode==='login'?'selected':''} onClick={()=>setMode('login')}>Sign in</button></div>{mode==='signup'&&<label className="filter-field"><span>Full name</span><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>}<label className="filter-field"><span>Email address</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label className="filter-field"><span>Password</span><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>{error&&<div className="auth-error">{error}</div>}<button className="button button-primary auth-submit" disabled={busy} onClick={submit}>{busy?'Please wait…':mode==='signup'?'Create account':'Sign in'} <ArrowRight size={16}/></button><small className="auth-legal">By continuing, you agree to use BOYSTRIBE respectfully and follow community guidelines.</small>{!isSupabaseConfigured&&<div className="setup-hint">Setup required: connect Supabase to enable account creation and sign-in.</div>}</div></div>}
