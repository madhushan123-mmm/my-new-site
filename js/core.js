// ================= CORE =================
// Shared by every module: the module registry, sample data and filter helpers.
// Each module lives in js/modules/<name>.js and calls registerModule(...) once.

const ENTERPRISE_MODULES = [];   // module cards, in the order the module files are loaded
const REPORTS_DATABASE = {};     // moduleId -> reports
const MODULE_TOPICS = {};        // moduleId -> left-side topics in the module menu

function registerModule({ module, reports = [], topics = [] }){
  ENTERPRISE_MODULES.push(module);
  REPORTS_DATABASE[module.id] = reports;
  MODULE_TOPICS[module.id] = topics;
  module.reportCount = reports.length;
}

// A module's own page (HTML) is added where index.html has <div id="moduleViews">.
function addModuleView(html){
  document.getElementById('moduleViews').insertAdjacentHTML('beforebegin', html);
}

// ================= SAMPLE DATA =================
// Sample records generated for layout and testing. Replace with real data when ready.
const PROJECTS = [
  { name:'Green Valley', location:'Kandy', units:48, price:28500000 },
  { name:'City Heights', location:'Colombo', units:120, price:42000000 },
  { name:'Lake View Residencies', location:'Kurunegala', units:64, price:19500000 },
  { name:'Palm Gardens', location:'Negombo', units:36, price:24000000 },
  { name:'Ocean Breeze', location:'Galle', units:52, price:31000000 }
];
const AGENTS = ['Nimal Perera','Kasun Silva','Dilini Fernando','Tharushi Jayasinghe','Ruwan Bandara'];
const SOURCES = ['Facebook','Instagram','Google Ads','Website','Walk-in','Referral','Hotline'];
const NOT_RELEVANT_REASONS = ['Budget mismatch','Location mismatch','Wrong number','Just browsing','Duplicate lead','No response'];
const FIRST_NAMES = ['Amal','Sunil','Chamari','Dinesh','Hiruni','Lahiru','Madhavi','Nuwan','Pradeep','Sanduni','Tharindu','Upeksha','Vimukthi','Yasas','Shehani','Isuru','Kavindi','Roshan','Gayani','Mahesh','Nadeesha','Chathura','Ishara','Supun'];
const LAST_NAMES = ['Perera','Fernando','Silva','Jayawardena','Wickramasinghe','Dissanayake','Rajapaksha','Gunasekara','Herath','Wijesinghe','Karunaratne','Senanayake','Abeysekara','Ratnayake'];
const CITIES = ['Colombo','Kandy','Galle','Negombo','Kurunegala','Gampaha','Matara','Dubai','Doha'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const DATA = (function buildSampleData(){
  let seed = 20261103;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const pad = (n, w) => String(n).padStart(w, '0');
  const today = new Date(); today.setHours(0,0,0,0);
  const daysAgo = d => { const x = new Date(today); x.setDate(x.getDate() - d); return x; };
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1,2)}-${pad(d.getDate(),2)}`;
  const phone = () => `07${Math.floor(rnd()*9)} ${pad(Math.floor(rnd()*1000),3)} ${pad(Math.floor(rnd()*10000),4)}`;
  const person = () => `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;

  const leads = [];
  for(let i = 1; i <= 320; i++){
    const age = Math.floor(rnd() * 365);
    const d = daysAgo(age);
    const r = rnd();
    let relevancy, reason = '-', status;
    if(age < 21 && r < 0.45){ relevancy = 'Pending'; status = 'New'; }
    else if(r < 0.58){
      relevancy = 'Relevant';
      const s = rnd();
      status = s < 0.40 ? 'Contacted' : s < 0.70 ? 'Site Visit' : s < 0.86 ? 'Negotiation' : 'Booked';
    }else{
      relevancy = 'Not Relevant'; reason = pick(NOT_RELEVANT_REASONS); status = 'Closed';
    }
    leads.push({ id:'L' + pad(i,4), date:iso(d), _d:d, name:person(), phone:phone(), project:pick(PROJECTS).name,
      source:pick(SOURCES), agent:pick(AGENTS), relevancy, reason, status });
  }

  const calls = [];
  for(let i = 1; i <= 700; i++){
    const lead = pick(leads);
    const leadAge = Math.round((today - lead._d) / 86400000);
    const d = daysAgo(Math.max(0, leadAge - Math.floor(rnd() * Math.min(30, leadAge + 1))));
    const type = rnd() < 0.68 ? 'Outgoing' : 'Incoming';
    const s = rnd();
    const status = s < 0.72 ? 'Answered' : s < 0.90 ? 'Missed' : 'Busy';
    const duration = status === 'Answered' ? Number((0.5 + rnd() * 14).toFixed(1)) : 0;
    calls.push({ date:iso(d), _d:d, time:`${pad(8 + Math.floor(rnd()*11),2)}:${pad(Math.floor(rnd()*60),2)}`,
      customer:lead.name, phone:lead.phone, agent:lead.agent, type, status, duration, project:lead.project });
  }
  calls.sort((a, b) => b._d - a._d || b.time.localeCompare(a.time));

  const customers = [];
  for(let i = 1; i <= 90; i++){
    const proj = pick(PROJECTS);
    const name = person();
    const pd = daysAgo(Math.floor(rnd() * 1100));
    const dob = new Date(today.getFullYear() - (26 + Math.floor(rnd() * 40)), Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 28));
    customers.push({ id:'C' + pad(i,3), name, phone:phone(),
      email:name.toLowerCase().replace(' ', '.') + '@example.com', city:pick(CITIES), project:proj.name,
      unit:`${String.fromCharCode(65 + Math.floor(rnd()*4))}-${pad(1 + Math.floor(rnd()*proj.units/2),2)}`,
      purchaseDate:iso(pd), _d:pd, value:Math.round(proj.price * (0.88 + rnd() * 0.24) / 1000) * 1000, dob, _dob:dob });
  }
  customers.sort((a, b) => b._d - a._d);
  leads.sort((a, b) => b._d - a._d);
  return { leads, calls, customers, today };
})();

// ================= FILTER HELPERS =================
const DATE_OPTIONS = ['All Time','This Month','Last Month','Last 3 Months','Last 6 Months','This Year'];
function inDateRange(d, opt){
  if(!opt || opt === 'All Time') return true;
  if(!d) return false;
  const t = DATA.today, y = t.getFullYear(), m = t.getMonth();
  if(opt === 'This Month') return d.getFullYear() === y && d.getMonth() === m;
  if(opt === 'Last Month'){ const lm = new Date(y, m - 1, 1); return d.getFullYear() === lm.getFullYear() && d.getMonth() === lm.getMonth(); }
  if(opt === 'Last 3 Months') return d >= new Date(y, m - 2, 1);
  if(opt === 'Last 6 Months') return d >= new Date(y, m - 5, 1);
  if(opt === 'This Year') return d.getFullYear() === y;
  return true;
}
// From / To date filter (two calendar pickers). Value: {from:'YYYY-MM-DD', to:'YYYY-MM-DD'}
const DATE_RANGE = (field = '_d') => ({ key:'date', label:'Date Range', kind:'daterange', field });
const ymdToDate = s => { if(!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtYmd = s => { const d = ymdToDate(s); return d ? d.toLocaleDateString(undefined, { day:'numeric', month:'short', year:'numeric' }) : ''; };
function dateRangeText(v){
  if(!v || (!v.from && !v.to)) return '';
  if(v.from && v.to) return `${fmtYmd(v.from)} – ${fmtYmd(v.to)}`;
  return v.from ? `from ${fmtYmd(v.from)}` : `up to ${fmtYmd(v.to)}`;
}
const uniq = (rows, field) => [...new Set(rows.map(r => r[field]))].sort();
const F = {
  date: (label = 'Date Range', field = '_d') => ({ key:'date', label, kind:'date', field, options:DATE_OPTIONS }),
  value: (key, label, src, field, allLabel) => ({ key, label, kind:'value', field, options:[allLabel || `All ${label}s`, ...uniq(DATA[src], field)] }),
  project: src => F.value('project', 'Project', src, 'project', 'All Projects'),
  agent: src => F.value('agent', 'Agent', src, 'agent', 'All Agents'),
  source: src => F.value('source', 'Lead Source', src, 'source', 'All Sources')
};
function applyRowFilters(rows, filters, sel){
  return rows.filter(r => filters.every(f => {
    const v = sel[f.key];
    if(f.kind === 'date') return inDateRange(r[f.field], v);
    if(f.kind === 'daterange'){
      if(!v || (!v.from && !v.to)) return true;
      const d = r[f.field]; if(!d) return false;
      const a = ymdToDate(v.from), b = ymdToDate(v.to);
      return (!a || d >= a) && (!b || d <= b);
    }
    if(f.kind === 'value') return !v || v === f.options[0] || String(r[f.field] ?? '').trim() === v;
    return true;
  }));
}
function groupBy(rows, field){
  const m = new Map();
  rows.forEach(r => { const k = r[field]; if(!m.has(k)) m.set(k, []); m.get(k).push(r); });
  return m;
}
const pct = (a, b) => b ? (a / b) * 100 : 0;
const count = (rows, fn) => rows.reduce((n, r) => n + (fn(r) ? 1 : 0), 0);

function nextBirthday(dob){
  const t = DATA.today;
  let nb = new Date(t.getFullYear(), dob.getMonth(), dob.getDate());
  if(nb < t) nb = new Date(t.getFullYear() + 1, dob.getMonth(), dob.getDate());
  return nb;
}
