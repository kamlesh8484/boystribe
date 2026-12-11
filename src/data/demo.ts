export type Listing = {
  id: string; name: string; type: 'Boys PG' | 'Boys Hostel' | 'Shared Room'; area: string;
  address: string; rent: number; deposit: number; beds: number; amenities: string[];
  verified: boolean; image: string; note: string;
};

// Clearly-labelled illustrative data. Replace with approved Supabase listings before launch.
export const demoListings: Listing[] = [
  { id:'pg-01', name:'Student Nest Boys PG', type:'Boys PG', area:'Katraj', address:'Near Bharati Vidyapeeth Gate, Katraj, Pune, Maharashtra', rent:5800, deposit:5000, beds:3, amenities:['Wi-Fi','Laundry','RO Water','CCTV'], verified:false, image:'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900&q=80', note:'Illustrative listing — owner details not verified.' },
  { id:'pg-02', name:'Campus Corner Hostel', type:'Boys Hostel', area:'Wakad', address:'Datta Mandir Road, Wakad, Pune, Maharashtra', rent:7200, deposit:7000, beds:2, amenities:['Wi-Fi','Meals','Study Room','Security'], verified:false, image:'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=80', note:'Illustrative listing — confirm availability directly.' },
  { id:'pg-03', name:'Urban Student Rooms', type:'Shared Room', area:'Karve Nagar', address:'Near Cummins College Road, Karve Nagar, Pune, Maharashtra', rent:4500, deposit:4500, beds:1, amenities:['Kitchen','Water','Bike Parking'], verified:false, image:'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900&q=80', note:'Illustrative listing — sample data only.' },
  { id:'pg-04', name:'Metro Boys Residence', type:'Boys PG', area:'Shivajinagar', address:'Model Colony, Shivajinagar, Pune, Maharashtra', rent:8500, deposit:10000, beds:2, amenities:['Wi-Fi','AC Option','Laundry','CCTV'], verified:false, image:'https://images.unsplash.com/photo-1560185008-b033106af5c3?w=900&q=80', note:'Illustrative listing — sample data only.' },
];

export const modules = [
  { id:'home', label:'Overview', group:'Workspace', icon:'LayoutDashboard', desc:'Your student life at a glance' },
  { id:'rooms', label:'Boys PG & Hostels', group:'Find a place', icon:'House', desc:'Find a safe place to stay' },
  { id:'roommates', label:'Roommate Match', group:'Find a place', icon:'Users', desc:'Find compatible roommates' },
  { id:'mess', label:'Mess & Tiffin', group:'Daily living', icon:'Utensils', desc:'Explore food plans' },
  { id:'market', label:'Student Market', group:'Daily living', icon:'ShoppingBag', desc:'Buy and sell student essentials' },
  { id:'community', label:'Communities', group:'Connect', icon:'MessagesSquare', desc:'Join student circles' },
  { id:'chat', label:'Messages', group:'Connect', icon:'MessageCircle', desc:'Your conversations' },
  { id:'events', label:'Events & Noticeboard', group:'Connect', icon:'CalendarDays', desc:'Campus updates and events' },
  { id:'notes', label:'Notes & PYQ Vault', group:'Learn', icon:'BookOpen', desc:'Study resources and previous papers' },
  { id:'attendance', label:'Attendance Planner', group:'Student tools', icon:'ClipboardCheck', desc:'Track your attendance target' },
  { id:'expenses', label:'Budget & Rent Split', group:'Student tools', icon:'Wallet', desc:'Plan monthly expenses' },
  { id:'bus', label:'PMPML Bus Guide', group:'Student tools', icon:'Bus', desc:'Plan your local commute' },
  { id:'lost', label:'Lost & Found', group:'Connect', icon:'Search', desc:'Report or find missing items' },
  { id:'jobs', label:'Jobs & Internships', group:'Career', icon:'BriefcaseBusiness', desc:'Discover student opportunities' },
  { id:'ai', label:'AI Sahayak', group:'Assistant', icon:'Sparkles', desc:'Student-life helper' },
  { id:'student-directory', label:'Student Directory', group:'Connect', icon:'Users', desc:'Discover students across the community' },
  { id:'profile', label:'My Profile', group:'Account', icon:'CircleUserRound', desc:'Manage your member profile' },
  { id:'settings', label:'Preferences', group:'Account', icon:'Settings2', desc:'Themes, language and privacy' },
];
