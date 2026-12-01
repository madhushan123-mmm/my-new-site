// ================= LEADS =================
// Leads module: reports, menu topics, and the Lead Summary page (live Supabase data, matrix, charts, Excel, print).

// ---------- page ----------
addModuleView(`
    <!-- LEAD SUMMARY (Lead Analytics & Report Matrix) -->
    <section id="viewLeadSummary" class="hidden space-y-5 mod-accent">
      <div class="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button onclick="navigateToModule('leads')" class="self-start inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-ghost font-semibold text-xs active:scale-95">
          <svg class="icon" style="font-size:10px"><use href="#i-arrow-left"/></svg><span>Back to Leads</span>
        </button>
        <span class="text-xs font-semibold px-3 py-1 chip rounded-full self-start sm:self-auto">Leads</span>
      </div>

      <div class="no-print card p-4 flex justify-end">
        <span id="lblView" hidden></span><span id="lblRef" hidden></span><span id="supabaseStatus" hidden></span>
        <div class="flex flex-wrap items-center justify-end gap-2">
          <button id="btnRefresh" onclick="LA.refresh()" title="Download the latest leads from Supabase" class="px-3.5 py-2 btn-ghost rounded-xl text-xs font-semibold active:scale-95 flex items-center gap-1.5">
            <svg class="icon" id="syncIcon"><use href="#i-reset"/></svg><span>Refresh</span>
          </button>
          <button onclick="LA.printReport()" class="px-3.5 py-2 btn-ghost rounded-xl text-xs font-semibold active:scale-95 flex items-center gap-1.5">
            <svg class="icon"><use href="#i-print"/></svg><span>Print</span>
          </button>
          <button onclick="toggleTheme()" class="px-3.5 py-2 btn-ghost rounded-xl text-xs font-semibold active:scale-95 flex items-center gap-1.5" aria-label="Switch light / dark theme">
            <svg class="icon" id="laThemeIcon"><use href="#i-moon"/></svg><span id="laThemeLabel">Dark</span>
          </button>
          <button onclick="LA.toggleConfigModal(true)" class="px-3.5 py-2 btn-ghost rounded-xl text-xs font-semibold active:scale-95 flex items-center gap-1.5" aria-label="Supabase settings">
            <svg class="icon"><use href="#i-gear"/></svg><span>Settings</span>
          </button>
          <button onclick="LA.exportToExcel()" id="btnExport" class="px-4 py-2 btn-primary rounded-xl text-xs font-semibold active:scale-95 flex items-center gap-1.5">
            <svg class="icon" id="exportIcon"><use href="#i-download"/></svg><span>Download Excel</span>
          </button>
        </div>
      </div>

      <div class="no-print card p-4 sm:p-5 space-y-3 la-filters">
        <div class="flex items-center justify-between border-b pb-2" style="border-color:var(--border)">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style="color:var(--ink-soft)">
            <svg class="icon" style="color:var(--accent)"><use href="#i-sliders"/></svg><span>Filters</span>
          </div>
          <div class="text-xs" style="color:var(--ink-soft)">Filtered leads: <span id="activeRecordCount" class="font-bold text-sm" style="color:var(--accent)">0</span></div>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="flex flex-col gap-1"><label class="text-[11px] font-semibold uppercase tracking-wider" style="color:var(--ink-soft)">Month</label><div class="msel" id="ms-month"></div></div>
          <div class="flex flex-col gap-1"><label class="text-[11px] font-semibold uppercase tracking-wider" style="color:var(--ink-soft)">Project</label><div class="msel" id="ms-project"></div></div>
          <div class="flex flex-col gap-1"><label class="text-[11px] font-semibold uppercase tracking-wider" style="color:var(--ink-soft)">Team</label><div class="msel" id="ms-team"></div></div>
          <div class="flex flex-col gap-1"><label class="text-[11px] font-semibold uppercase tracking-wider" style="color:var(--ink-soft)">Campaign</label><div class="msel" id="ms-campaign"></div></div>
        </div>
        <div id="dataWarnings" class="la-warn text-xs"></div>
      </div>

      <div class="no-print flex gap-2 overflow-x-auto pb-1">
        <button onclick="LA.switchTab('home')" id="btn-home" class="la-tab"><svg class="icon"><use href="#i-house"/></svg>Overview</button>
        <button onclick="LA.switchTab('tab1')" id="btn-tab1" class="la-tab"><svg class="icon"><use href="#i-table"/></svg>Project &amp; Team</button>
        <button onclick="LA.switchTab('tab2')" id="btn-tab2" class="la-tab"><svg class="icon"><use href="#i-megaphone"/></svg>Campaigns</button>
        <button onclick="LA.switchTab('tab3')" id="btn-tab3" class="la-tab"><svg class="icon"><use href="#i-globe"/></svg>Countries</button>
        <button onclick="LA.switchTab('tab4')" id="btn-tab4" class="la-tab"><svg class="icon"><use href="#i-layers"/></svg>Project / Team / Campaign / Country</button>
        <button onclick="LA.switchTab('tab5')" id="btn-tab5" class="la-tab"><svg class="icon"><use href="#i-plane"/></svg>Overseas Region</button>
      </div>

      <div id="la">
        <div id="printHeader" style="display:none">
          <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #b8860b;padding-bottom:4px;margin-bottom:6px">
            <div style="font-size:15px;font-weight:800;color:#0f172a">HOME LANDS · <span id="phTitle"></span></div>
            <div style="font-size:9px;color:#64748b" id="phDate"></div>
          </div>
          <div style="font-size:9px;color:#475569;margin-bottom:6px" id="phFilters"></div>
        </div>
        <div class="card overflow-hidden">
          <div class="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2" style="border-color:var(--border)">
            <h3 class="text-sm font-bold flex items-center gap-2"><svg class="icon" style="color:var(--accent)"><use href="#i-table"/></svg><span id="tabTitle"></span></h3>
            <span id="tabSubtitle" class="text-xs font-semibold px-2.5 py-1 chip rounded-md"></span>
          </div>
          <div id="homeView" class="hidden p-4 overflow-auto custom-scrollbar"></div>
          <div id="matrixWrap" class="overflow-auto custom-scrollbar" style="max-height: calc(100vh - 220px);">
            <table class="matrix-table" id="matrix"></table>
            <div id="emptyState" class="hidden p-6 text-center text-xs" style="color:var(--ink-soft)"></div>
          </div>
        </div>
      </div>
    </section>
`);

// Supabase settings window (opened from the Lead Summary page)
document.getElementById('toastContainer').insertAdjacentHTML('beforebegin', `
  <!-- SUPABASE SETTINGS (Lead Summary) -->
  <div id="configModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4" style="background:rgba(10,10,20,.55)" onclick="if(event.target===this) LA.toggleConfigModal(false)">
    <div class="card w-full max-w-lg p-5 space-y-4" style="max-height:85vh; overflow-y:auto">
      <div class="flex items-center justify-between">
        <h3 class="font-display font-semibold text-base flex items-center gap-2">
          <svg class="icon" style="color:var(--accent)"><use href="#i-database"/></svg> Supabase Connection
        </h3>
        <button onclick="LA.toggleConfigModal(false)" class="w-8 h-8 rounded-full btn-ghost flex items-center justify-center" aria-label="Close">
          <svg class="icon" style="font-size:0.8rem"><use href="#i-x-plain"/></svg>
        </button>
      </div>
      <div class="space-y-3 text-xs">
        <div><label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" style="color:var(--ink-soft)">Supabase URL</label>
          <input type="text" id="cfgUrl" class="w-full px-3 py-2 rounded-lg border font-mono text-xs focus:outline-none"></div>
        <div><label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" style="color:var(--ink-soft)">Anon (public) API key</label>
          <input type="password" id="cfgKey" placeholder="eyJhbGciOi..." class="w-full px-3 py-2 rounded-lg border font-mono text-xs focus:outline-none"></div>
        <div><label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" style="color:var(--ink-soft)">View / table name</label>
          <input type="text" id="cfgView" class="w-full px-3 py-2 rounded-lg border font-mono text-xs focus:outline-none"></div>
        <div><label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" style="color:var(--ink-soft)">Format of the date column (if stored as text)</label>
          <select id="cfgDateFmt" class="w-full px-3 py-2 rounded-lg border font-mono text-xs focus:outline-none">
            <option value="DMY">DD/MM/YYYY (e.g. 01/04/2026 = 1 April)</option>
            <option value="MDY">MM/DD/YYYY (e.g. 04/01/2026 = 1 April)</option>
          </select>
          <p class="text-[11px] mt-1" style="color:var(--ink-soft)">ISO dates (2026-04-01) and Postgres date columns are detected automatically.</p></div>
        <div><label class="block text-[11px] font-semibold uppercase tracking-wider mb-1" style="color:var(--ink-soft)">Stable sort columns (used for paging)</label>
          <input type="text" id="cfgOrder" class="w-full px-3 py-2 rounded-lg border font-mono text-xs focus:outline-none"></div>
        <p class="text-[11px]" style="color:var(--ink-soft)">Saved in this browser only. Live data loads when this page is opened from the downloaded file; the claude.ai link cannot contact outside sites.</p>
      </div>
      <div class="flex justify-end gap-2 pt-3 border-t" style="border-color:var(--border)">
        <button onclick="LA.toggleConfigModal(false)" class="px-4 py-2 btn-ghost rounded-xl text-xs font-semibold">Cancel</button>
        <button onclick="LA.saveSupabaseSettings()" class="px-4 py-2 btn-primary rounded-xl text-xs font-semibold">Save &amp; Load</button>
      </div>
    </div>
  </div>
`);

registerModule({
  module: { id:'leads', title:'Leads', icon:'i-user', tag:'Sales', style:'a', description:'Lead volume by source, project and agent.' },

  // reports: filters (built from the data), columns {key,label,fmt,total}, and build(sel) -> rows
  reports: [
    { id:'lead_summary', kind:'summary', custom:'leadAnalytics', title:'Lead Summary', description:'Daily lead matrix by project, team, campaign and country, with overview charts.',
      filters:[F.date(), F.project('leads'), F.agent('leads')],
      columns:[
        { key:'source', label:'Lead Source', fmt:'text' },
        { key:'total', label:'Total Leads', fmt:'int', total:'sum' },
        { key:'relevant', label:'Relevant', fmt:'int', total:'sum' },
        { key:'notRelevant', label:'Not Relevant', fmt:'int', total:'sum' },
        { key:'visits', label:'Site Visits', fmt:'int', total:'sum' },
        { key:'booked', label:'Booked', fmt:'int', total:'sum' },
        { key:'conv', label:'Conversion (%)', fmt:'pct', total:{ num:'booked', den:'total' } }
      ],
      build(sel){
        const rows = applyRowFilters(DATA.leads, this.filters, sel);
        return [...groupBy(rows, 'source')].map(([source, g]) => {
          const booked = count(g, r => r.status === 'Booked');
          return { source, total:g.length,
            relevant:count(g, r => r.relevancy === 'Relevant'), notRelevant:count(g, r => r.relevancy === 'Not Relevant'),
            visits:count(g, r => ['Site Visit','Negotiation','Booked'].includes(r.status)), booked, conv:pct(booked, g.length) };
        }).sort((a, b) => b.total - a.total);
      } },
    { id:'leads_data_report', kind:'detail', live:'supabaseLeads', title:'Leads Data Report', description:'All leads from the Supabase total_leads table.', hideDesc:true,
      filters:[DATE_RANGE(), F.project('leads'), F.source('leads'), F.agent('leads'), F.value('status', 'Status', 'leads', 'status', 'All Statuses')],
      columns:[
        { key:'id', label:'Lead ID', fmt:'text' }, { key:'date', label:'Date', fmt:'text' },
        { key:'name', label:'Name', fmt:'text' }, { key:'phone', label:'Phone', fmt:'text' },
        { key:'project', label:'Project', fmt:'text' }, { key:'source', label:'Source', fmt:'text' },
        { key:'agent', label:'Agent', fmt:'text' }, { key:'status', label:'Status', fmt:'text' }
      ],
      build(sel){ return applyRowFilters(DATA.leads, this.filters, sel); } }
  ],

  // menu topics: 'report_id' = a real report; { title, description } = coming soon
  topics: [
    { title:'Lead Summary', icon:'i-chart', reports:['lead_summary',
      { title:'Monthly Comparison', description:'Month-on-month lead totals by project.' }] },
    { title:'Lead Data', icon:'i-table', reports:['leads_data_report',
      { title:'Duplicate Leads', description:'Leads sharing the same phone number.' }] },
    { title:'Campaigns & Sources', icon:'i-megaphone', reports:[
      { title:'Campaign Performance', description:'Leads, relevancy and bookings per campaign.' },
      { title:'Source Mix', description:'Share of leads from each source by month.' }] },
    { title:'Teams & Agents', icon:'i-users', reports:[
      { title:'Team Performance', description:'Leads handled and converted by each team.' },
      { title:'Agent Allocation', description:'How new leads are spread across agents.' }] },
    { title:'Overseas', icon:'i-globe', reports:[
      { title:'Overseas Regions', description:'Dubai, Oceania and Europe leads by team.' },
      { title:'Country Breakdown', description:'Leads by country with monthly totals.' }] }
  ]
});

// ================= LEAD SUMMARY: Lead Analytics & Report Matrix =================
// Kept in its own scope so its names never clash with the rest of the site. Opened from Leads > Lead Summary.
const LA = (function () {
/* ------------------------------------------------------------------
   Config
------------------------------------------------------------------- */
const DEFAULT_CFG = {
  url: 'https://vvfpngoscjvwreixynyn.supabase.co',
  key: '',
  view: 'total_leads',
  dateFmt: 'DMY',
  orderBy: 'date,time,project,team,campaign,final_country,contact_number_1'
};
const CFG_STORE = 'leadDashCfg_v2';
const PAGE_SIZE = 1000;

// Preferred display order (same as the printed report). Any other project found in the data is appended.
const PROJECT_ORDER = ['BAYFONTE','PENTARA','WATERDALE','OCEANA','CANTERBURY','CREST','CRESSIDA',
  'GREENDALE','FEDORA','SERENE HEIGHTS','NOVA','PORT CITY','COMMON','EVENT'];
// Overseas regions (country names matched case-insensitively). Edit these lists to change a region.
const HOME_COUNTRIES = ['Sri Lanka'];   // everything else counts as OVERSEAS
const REGIONS = [
  { name: 'DUBAI REGION',   countries: ['United Arab Emirates', 'UAE', 'U.A.E', 'Qatar', 'Saudi Arabia', 'KSA', 'Oman', 'Bahrain', 'Kuwait'] },
  { name: 'OCEANIA REGION', countries: ['Australia'] },
  { name: 'EUROPE REGION',  countries: ['United Kingdom', 'UK', 'Germany', 'France', 'Italy', 'Spain', 'Netherlands', 'Belgium',
                                        'Switzerland', 'Sweden', 'Norway', 'Denmark', 'Finland', 'Ireland', 'Austria', 'Portugal'] }
];
const MONTH_NAMES = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];

let cfg = loadCfg();
let rows = [];            // normalised lead rows: {team, project, campaign, countryKey, ym, d}
let countryLabel = {};    // countryKey -> display name
let meta = { months: [], projects: [], teams: [], campaigns: [] };
let loadInfo = { fetched: 0, expected: null, badDate: 0, badSamples: [] };
let activeTab = 'home';
let currentLayout = null; // last rendered layout (used to keep print sizes = full-month sizes)
let loading = false;
let usingLive = false;
let usingLiveOnce = false;
let colMapLive = null;
let started = false;

// Sample leads (from the site's sample data) so the report shows its layout before Supabase is connected
function useSampleData() {
  const TEAMS = ['D01', 'D02', 'D03', 'WEBCO'];
  const COUNTRY = ['Sri Lanka','Sri Lanka','Sri Lanka','Sri Lanka','Sri Lanka','Sri Lanka','United Arab Emirates','Qatar','Australia','United Kingdom','Italy'];
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const data = (typeof DATA !== 'undefined' ? DATA.leads : []).map(l => ({
    date: l.date, project: l.project, team: TEAMS[Math.floor(rnd() * TEAMS.length)],
    campaign: l.source, final_country: COUNTRY[Math.floor(rnd() * COUNTRY.length)] }));
  colMap = { date: 'date', project: 'project', team: 'team', campaign: 'campaign', final_country: 'final_country' };
  loadInfo.fetched = data.length; loadInfo.expected = data.length;
  ingest(data);
  usingLive = false;
  populateFilters();
}

function loadCfg() {
  try { return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem(CFG_STORE) || '{}') }; }
  catch (e) { return { ...DEFAULT_CFG }; }
}
function persistCfg() { try { localStorage.setItem(CFG_STORE, JSON.stringify(cfg)); } catch (e) {} }

/* ------------------------------------------------------------------
   Helpers
------------------------------------------------------------------- */
const norm = v => (v == null ? '' : String(v)).trim().replace(/\s+/g, ' ').toUpperCase();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const daysInMonth = (y, m) => new Date(y, m, 0).getDate();
const ymKey = (y, m) => `${y}-${String(m).padStart(2, '0')}`;
const ymParts = k => k.split('-').map(Number);
const ymLabel = k => { const [y, m] = ymParts(k); return `${MONTH_NAMES[m - 1]} ${y}`; };
const ymDays = k => { const [y, m] = ymParts(k); return daysInMonth(y, m); };
// Days used for "avg per day": full month, or days elapsed so far if it is the current month.
function ymAvgDays(k) {
  const [y, m] = ymParts(k), now = new Date();
  if (now.getFullYear() === y && now.getMonth() + 1 === m) return now.getDate();
  return daysInMonth(y, m);
}

function parseDate(v) {
  if (v == null) return null;
  const s = String(v).trim();
  let y, mo, d, m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else {
    m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})(?!\d)/);
    if (!m) return null;
    if (cfg.dateFmt === 'MDY') { mo = +m[1]; d = +m[2]; } else { d = +m[1]; mo = +m[2]; }
    y = +m[3]; if (y < 100) y += 2000;
  }
  if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return null;
  return { y, mo, d };
}

/* ------------------------------------------------------------------
   Supabase fetch (PostgREST) – pages through ALL rows.
   Supabase returns max 1000 rows per request, so a single select
   silently truncates the data. We request pages with a stable ORDER BY
   until we have the exact count reported by the server.
------------------------------------------------------------------- */
// Field we need -> accepted column names in the view (matched case/space-insensitively)
const FIELD_ALIASES = {
  team:          ['team', 'team_name', 'team name'],
  date:          ['date', 'lead_date', 'lead date', 'created_date', 'created_at'],
  project:       ['project', 'project_name', 'project name'],
  campaign:      ['campaign', 'campaign_name', 'source', 'type'],
  final_country: ['final_country', 'final country', 'country']
};
const REQUIRED_FIELDS = ['date', 'project'];
let colMap = {}; // field -> actual column name in the view

function sbHeaders(extra = {}) { return { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, ...extra }; }
const colKey = s => String(s).toLowerCase().replace(/[\s_]+/g, '');
const quoteCol = c => /^[a-z_][a-z0-9_]*$/.test(c) ? c : `"${c.replace(/"/g, '""')}"`;

// Read one row to learn the view's real column names.
async function detectColumns(base) {
  const res = await fetch(`${base}?select=*&limit=1`, { headers: sbHeaders() });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const sample = await res.json();
  if (!sample.length) return null; // empty view
  const cols = Object.keys(sample[0]);
  const byKey = {}; cols.forEach(c => { byKey[colKey(c)] = c; });
  colMap = {};
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    const hit = aliases.map(colKey).find(k => byKey[k]);
    if (hit) colMap[field] = byKey[hit];
  }
  const missing = REQUIRED_FIELDS.filter(f => !colMap[f]);
  if (missing.length) throw new Error(`View has no ${missing.join(' / ')} column. Columns found: ${cols.join(', ')}`);
  return cols;
}

async function fetchAllRows(onProgress) {
  const base = `${cfg.url.replace(/\/+$/, '')}/rest/v1/${encodeURIComponent(cfg.view)}`;
  const cols = await detectColumns(base);
  if (!cols) return { data: [], total: 0 };
  const colSet = new Set(cols);
  const selected = Object.values(colMap);
  const params = new URLSearchParams({ select: selected.map(quoteCol).join(',') });
  // Stable order for paging: configured columns that exist + every selected column.
  // Rows identical on all selected columns are interchangeable for counting, so this
  // order is total enough that no lead is skipped or double-counted across pages.
  const order = [...new Set([...cfg.orderBy.split(',').map(c => c.trim()).filter(c => colSet.has(c)), ...selected])];
  params.set('order', order.map(c => `${quoteCol(c)}.asc.nullslast`).join(','));

  const out = [];
  let offset = 0, total = null;
  while (true) {
    const res = await fetch(`${base}?${params}`, {
      headers: sbHeaders({
        'Range-Unit': 'items',
        Range: `${offset}-${offset + PAGE_SIZE - 1}`,
        Prefer: 'count=exact'
      })
    });
    if (res.status === 416) break; // offset past end
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const batch = await res.json();
    if (total === null) {
      const cr = res.headers.get('content-range');
      const mm = cr && cr.match(/\/(\d+)$/);
      if (mm) total = +mm[1];
    }
    for (const r of batch) out.push(r);
    offset += batch.length;
    onProgress(out.length, total);
    if (batch.length === 0) break;
    if (total !== null ? offset >= total : batch.length < PAGE_SIZE) break;
  }
  return { data: out, total };
}

function ingest(data) {
  rows = []; countryLabel = {};
  loadInfo.badDate = 0; loadInfo.badSamples = [];
  for (const raw of data) {
    const r = {};
    for (const f in FIELD_ALIASES) r[f] = colMap[f] ? raw[colMap[f]] : null;
    const p = parseDate(r.date);
    if (!p) {
      loadInfo.badDate++;
      if (loadInfo.badSamples.length < 3) loadInfo.badSamples.push(String(r.date));
      continue;
    }
    const cRaw = (r.final_country == null ? '' : String(r.final_country)).trim().replace(/\s+/g, ' ');
    const cKey = norm(cRaw) || '(UNKNOWN)';
    const prev = countryLabel[cKey];
    if (!prev || (prev === prev.toLowerCase() && cRaw !== cRaw.toLowerCase())) countryLabel[cKey] = cRaw || '(Unknown)';
    rows.push({
      team: norm(r.team) || '(NO TEAM)',
      project: norm(r.project) || '(NO PROJECT)',
      campaign: norm(r.campaign) || '(NO CAMPAIGN)',
      countryKey: cKey,
      ym: ymKey(p.y, p.mo),
      d: p.d
    });
  }
  const uniq = f => [...new Set(rows.map(f))];
  meta.months = uniq(r => r.ym).sort();
  const projSet = new Set(uniq(r => r.project));
  meta.projects = [...PROJECT_ORDER.filter(p => projSet.has(p)),
                   ...[...projSet].filter(p => !PROJECT_ORDER.includes(p)).sort()];
  meta.teams = uniq(r => r.team).sort();
  meta.campaigns = uniq(r => r.campaign).sort();
}

async function loadData(force = false, onProgress) {
  updateHeaderLabels();
  started = true;
  if (!cfg.key) { useSampleData(); setStatus('warn', 'Sample data · add your Supabase key in Settings'); render(); return; }
  if (loading) return;
  loading = true;
  loadInfo.lastError = null;
  const icon = document.getElementById('syncIcon');
  icon.classList.add('la-spin');
  setStatus('busy', force ? 'Refreshing from Supabase…' : 'Loading…');
  try {
    const d = await getData({ force, onProgress: (n, t) => {
      setStatus('busy', `Loading ${n.toLocaleString()}${t != null ? ' / ' + t.toLocaleString() : ''} rows…`);
      if (onProgress) onProgress(n, t);
    } });
    colMap = { ...d.map };
    loadInfo.fetched = d.rows.length; loadInfo.expected = d.total;
    ingest(d.rows);
    usingLive = true;
    populateFilters();
    if (!usingLiveOnce) { usingLiveOnce = true; animMode = animMode || 'tab'; }
    if (d.total != null && d.total !== d.rows.length) setStatus('warn', `Got ${d.rows.length.toLocaleString()} of ${d.total.toLocaleString()} rows`);
    else setStatus('ok', `${d.rows.length.toLocaleString()} rows · loaded ${whenText(d.at)}`);
    if (force && typeof window.onSharedLeadsUpdated === 'function') window.onSharedLeadsUpdated();
  } catch (err) {
    console.error(err);
    const blocked = /failed to fetch|networkerror|load failed|content security/i.test(err.message);
    loadInfo.lastError = blocked
      ? 'Could not reach Supabase from this page. A page opened from its claude.ai link is not allowed to contact outside sites; open the downloaded file to load live data. Showing sample data.'
      : err.message + ' · Showing sample data.';
    setStatus('err', blocked ? 'Supabase not reachable here · sample data' : 'Load failed · sample data');
    if (!usingLive) useSampleData();
    if (force && typeof window.onSharedLeadsUpdated === 'function') window.onSharedLeadsUpdated(err);
  } finally {
    loading = false;
    icon.classList.remove('la-spin');
    render();
  }
}

/* ------------------------------------------------------------------
   UI state
------------------------------------------------------------------- */
function setStatus(kind, text) {
  const el = document.getElementById('supabaseStatus');
  const styles = {
    ok: 'la-pill la-pill-ok', busy: 'la-pill la-pill-busy', warn: 'la-pill la-pill-warn', err: 'la-pill la-pill-err'
  };
  el.className = 'inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ' + styles[kind];
  el.title = text;
  const rb = document.getElementById('btnRefresh');
  if (rb) rb.title = text + ' · click to download the latest leads';
  el.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-current mr-1.5 ${kind === 'busy' ? 'animate-pulse' : ''}"></span>${esc(text)}`;
}

function updateHeaderLabels() {
  document.getElementById('lblView').innerText = cfg.view;
  const ref = (cfg.url.match(/https?:\/\/([^.]+)\./) || [])[1] || cfg.url;
  document.getElementById('lblRef').innerText = ref;
}

/* ---------- Multi-select filters (nothing ticked = all) ---------- */
const FILTERS = {
  month:    { all: 'All Months',    values: () => meta.months,    fmt: ymLabel },
  project:  { all: 'All Projects',  values: () => meta.projects,  fmt: v => v },
  team:     { all: 'All Teams',     values: () => meta.teams,     fmt: v => v },
  campaign: { all: 'All Campaigns', values: () => meta.campaigns, fmt: v => v }
};
const filterState = { month: new Set(), project: new Set(), team: new Set(), campaign: new Set() };
let filtersInitialised = false;

function filterSummary(key) {
  const F = FILTERS[key], set = filterState[key];
  const all = F.values(), vals = all.filter(v => set.has(v));
  if (!vals.length || vals.length === all.length) return F.all;
  return vals.length === 1 ? F.fmt(vals[0]) : `${vals.length} selected`;
}
function buildFilterControl(key) {
  const F = FILTERS[key], set = filterState[key], box = document.getElementById('ms-' + key);
  const wasOpen = box.querySelector('.msel-panel') && !box.querySelector('.msel-panel').classList.contains('hidden');
  const vals = F.values();
  const items = vals.map((v, i) => `<label><input type="checkbox" data-i="${i}" ${set.has(v) ? 'checked' : ''}> <span>${esc(F.fmt(v))}</span><a class="only" data-only="${i}">only</a></label>`).join('');
  const tip = set.size ? vals.filter(v => set.has(v)).map(F.fmt).join(', ') : F.all;
  box.innerHTML = `<button type="button" class="msel-btn ${set.size ? 'active' : ''}" title="${esc(tip)}">${esc(filterSummary(key))}</button>
    <div class="msel-panel ${wasOpen ? '' : 'hidden'}">
      <div class="msel-actions"><button type="button" data-act="all">Select all</button><button type="button" data-act="clear">Clear</button></div>
      ${items || '<div class="text-slate-500 p-1">No values</div>'}
    </div>`;
  box.querySelector('.msel-btn').onclick = e => { e.stopPropagation(); const p = box.querySelector('.msel-panel'); const open = p.classList.contains('hidden'); closeAllPanels(); p.classList.toggle('hidden', !open); };
  box.querySelector('.msel-panel').onclick = e => e.stopPropagation();
  box.querySelectorAll('input[type=checkbox]').forEach(cb => cb.onchange = () => {
    const v = vals[+cb.dataset.i]; cb.checked ? set.add(v) : set.delete(v);
    onFilterChange(key);
  });
  box.querySelectorAll('[data-only]').forEach(a => a.onclick = e => { e.preventDefault(); set.clear(); set.add(vals[+a.dataset.only]); onFilterChange(key); });
  box.querySelector('[data-act=all]').onclick = () => { vals.forEach(v => set.add(v)); onFilterChange(key); };
  box.querySelector('[data-act=clear]').onclick = () => { set.clear(); onFilterChange(key); };
}
function onFilterChange(key) { buildFilterControl(key); render(); }
function closeAllPanels() { document.querySelectorAll('.msel-panel').forEach(p => p.classList.add('hidden')); }
document.addEventListener('click', closeAllPanels);

function populateFilters() {
  // drop selections that no longer exist in the data
  for (const key in FILTERS) { const valid = new Set(FILTERS[key].values()); [...filterState[key]].forEach(v => { if (!valid.has(v)) filterState[key].delete(v); }); }
  // First load: open on the latest month (like the printed monthly report)
  if (!filtersInitialised && meta.months.length) { filterState.month.add(meta.months[meta.months.length - 1]); filtersInitialised = true; }
  for (const key in FILTERS) buildFilterControl(key);
}

// Selected values in display order (all values when nothing is ticked)
const picked = key => { const set = filterState[key], all = FILTERS[key].values(); return set.size ? all.filter(v => set.has(v)) : all; };
const isFiltered = key => filterState[key].size > 0 && picked(key).length < FILTERS[key].values().length;

function getFilters() {
  return { months: picked('month'), projects: picked('project'), teams: picked('team'), campaigns: picked('campaign') };
}

function getFilteredData(ignoreMonth = false) {
  const m = ignoreMonth ? new Set() : filterState.month, p = filterState.project, t = filterState.team, c = filterState.campaign;
  return rows.filter(r =>
    (!m.size || m.has(r.ym)) && (!p.size || p.has(r.project)) &&
    (!t.size || t.has(r.team)) && (!c.size || c.has(r.campaign)));
}
function filterText() {
  return ['month', 'project', 'team', 'campaign'].map(k => {
    const name = k[0].toUpperCase() + k.slice(1);
    return `${name}: ${isFiltered(k) ? picked(k).map(FILTERS[k].fmt).join(', ') : 'All'}`;
  }).join(' · ');
}

function switchTab(tabId) { activeTab = tabId; animMode = 'tab'; render(); }
function renderActiveReport() { render(); }

/* ------------------------------------------------------------------
   Aggregation + generic matrix renderer
------------------------------------------------------------------- */
function newAcc() { return { total: 0, byDay: new Array(32).fill(0), byMonth: {}, byMonthDay: {} }; }
function addTo(acc, r) { acc.total++; acc.byDay[r.d]++; acc.byMonth[r.ym] = (acc.byMonth[r.ym] || 0) + 1; (acc.byMonthDay[r.ym] ||= new Array(32).fill(0))[r.d]++; }
function sumAccs(accs) { const a = newAcc(); accs.forEach(x => { a.total += x.total; x.byDay.forEach((v, i) => a.byDay[i] += v); for (const k in x.byMonth) a.byMonth[k] = (a.byMonth[k] || 0) + x.byMonth[k]; for (const k in x.byMonthDay) { const t = (a.byMonthDay[k] ||= new Array(32).fill(0)); x.byMonthDay[k].forEach((v, i) => t[i] += v); } }); return a; }

function layoutFor(f) {
  const months = f.months;
  if (months.length === 1) { const month = months[0]; return { mode: 'month', month, days: ymDays(month), shownDays: ymAvgDays(month), avgDays: ymAvgDays(month) }; } // current month: days after today hidden
  const cur = months[months.length - 1]; // daily breakdown of the latest selected month
  return { mode: 'all', months, dayMonth: cur, days: cur ? ymDays(cur) : 0, shownDays: cur ? ymAvgDays(cur) : 0 };
}

/* ---------- Colours ---------- */
// Team colours (same as the printed sheet). bg = section bar, dark = subtotal row, text = subtotal text.
const TEAM_COLORS = {
  D01:   { bg: '#16a34a', fg: '#ffffff', dark: '#14532d', text: '#bbf7d0' },   // green
  D02:   { bg: '#db2777', fg: '#ffffff', dark: '#831843', text: '#fbcfe8' },   // pink
  D03:   { bg: '#2563eb', fg: '#ffffff', dark: '#1e3a8a', text: '#bfdbfe' },   // blue
  WEBCO: { bg: '#7dd3fc', fg: '#082f49', dark: '#0c4a6e', text: '#e0f2fe' }    // light blue
};
const DEFAULT_GROUP_COLOR = { bg: '#f4ecd4', fg: '#121717', dark: '#121717', text: '#e2be55' }; // brand charcoal + gold
function teamColor(team) {
  const t = norm(team);
  if (t.includes('WEBCO')) return TEAM_COLORS.WEBCO;
  if (/(^|[^0-9])D0?1(?![0-9])/.test(t)) return TEAM_COLORS.D01;
  if (/(^|[^0-9])D0?2(?![0-9])/.test(t)) return TEAM_COLORS.D02;
  if (/(^|[^0-9])D0?3(?![0-9])/.test(t)) return TEAM_COLORS.D03;
  return null;
}
// One light colour per project (used on the Project / Team / Campaign / Country sheet only)
const PROJECT_COLORS = {
  'BAYFONTE': '#fecaca', 'PENTARA': '#fed7aa', 'WATERDALE': '#fde68a', 'OCEANA': '#bae6fd',
  'CANTERBURY': '#d9f99d', 'CREST': '#bbf7d0', 'CRESSIDA': '#fbcfe8', 'GREENDALE': '#99f6e4',
  'FEDORA': '#ddd6fe', 'SERENE HEIGHTS': '#c7d2fe', 'NOVA': '#a5f3fc', 'PORT CITY': '#fef08a',
  'COMMON': '#e2e8f0', 'EVENT': '#f5d0fe'
};
const OTHER_PROJECT_COLOR = '#e7e5e4'; // any project not in the list above
const projectColor = p => (PROJECT_ORDER.includes(p) || meta.projects.includes(p)) ? { bg: PROJECT_COLORS[p] || OTHER_PROJECT_COLOR, fg: '#0f172a' } : null;

// One colour per calendar month (header colour; body cells get a light tint of it)
const MONTH_COLORS = ['#0d9488', '#6366f1', '#65a30d', '#d97706', '#e11d48', '#9333ea',
                      '#ea580c', '#0891b2', '#ca8a04', '#c026d3', '#059669', '#64748b'];
const monthColor = k => MONTH_COLORS[ymParts(k)[1] - 1];
const tint = (hex, a = '2e') => hex + a;

function headerCells(layout) {
  if (layout.mode === 'month') {
    const c = monthColor(layout.month);
    let h = `<th class="min-w-[60px]" style="background:${c};color:#fff">${ymLabel(layout.month)}<br>TOTAL</th><th class="min-w-[50px]" style="background:${c};color:#fff">AVG<br>/DAY</th>`;
    for (let d = 1; d <= layout.days; d++) h += `<th class="min-w-[26px]${d > layout.shownDays ? ' future' : ''}" style="box-shadow: inset 0 -3px 0 ${c}">${d}</th>`;
    return h;
  }
  let h = '';
  layout.months.forEach(m => { const c = monthColor(m);
    h += `<th class="min-w-[60px]" style="background:${c};color:#fff;border-left:2px solid var(--la-sep)">${ymLabel(m)}<br>TOTAL</th><th class="min-w-[45px]" style="background:${c};color:#fff">AVG<br>/DAY</th>`; });
  if (layout.dayMonth) { const c = monthColor(layout.dayMonth);
    for (let d = 1; d <= layout.days; d++) h += `<th class="min-w-[26px]${d > layout.shownDays ? ' future' : ''}" style="box-shadow: inset 0 -3px 0 ${c};${d === 1 ? 'border-left:2px solid var(--la-sep)' : ''}" title="${ymLabel(layout.dayMonth)}">${d === 1 ? `<span style="color:${c}">${MONTH_NAMES[ymParts(layout.dayMonth)[1] - 1]}</span><br>` : ''}${d}</th>`; }
  return h;
}
function valueCells(acc, layout) {
  const n = v => `<td class="day ${v === 0 ? 'zero' : ''}">${v}</td>`;
  if (layout.mode === 'month') {
    const bg = `style="background:${tint(monthColor(layout.month))}"`;
    let c = `<td class="tot" ${bg}>${acc.total.toLocaleString()}</td><td class="avg" ${bg}>${Math.round(acc.total / layout.avgDays)}</td>`;
    for (let d = 1; d <= layout.days; d++) c += d > layout.shownDays ? '<td class="future"></td>' : n(acc.byDay[d]);
    return c;
  }
  let c = '';
  layout.months.forEach(m => { const v = acc.byMonth[m] || 0, t = tint(monthColor(m));
    c += `<td class="tot" style="background:${t};border-left:2px solid var(--la-sep)">${v.toLocaleString()}</td><td class="avg" style="background:${t}">${Math.round(v / ymAvgDays(m))}</td>`; });
  if (layout.dayMonth) { const md = acc.byMonthDay[layout.dayMonth] || [];
    for (let d = 1; d <= layout.days; d++) { const v = md[d] || 0, st = d === 1 ? ' style="border-left:2px solid var(--la-sep)"' : '';
      c += d > layout.shownDays ? '<td class="future"></td>' : `<td class="day ${v === 0 ? 'zero' : ''}"${st}>${v}</td>`; } }
  return c;
}
function valueColCount(layout) { return layout.mode === 'month' ? layout.days + 2 : layout.months.length * 2 + layout.days; }

/* groups: [{title, color, rows:[{labels:[], acc, color}], subtotalLabel}] ; grand: {label, acc}
   labelColors: optional fn(labelIndex, label) -> team colour, to colour a label cell (e.g. TEAM column) */
function renderMatrix(labelHeaders, groups, layout, grand, labelColors, opts = {}) {
  // Hide what has no leads for the current filters:
  //  hideEmptyRows   -> drop rows whose total is 0 (e.g. a campaign with no leads in the chosen months)
  //  hideEmptyGroups -> drop whole sections whose total is 0 (first section is always kept)
  if (opts.hideEmptyRows) groups = groups.map(g => ({ ...g, rows: g.rows.filter(r => r.acc.total > 0) }));
  if (opts.hideEmptyRows || opts.hideEmptyGroups)
    groups = groups.filter((g, i) => (i === 0 && opts.keepFirst) || g.rows.some(r => r.acc.total > 0));
  if (!groups.length) {
    const cols = labelHeaders.length + valueColCount(layout);
    return '<thead><tr>' + labelHeaders.map((h, i) => `<th class="${i === 0 ? 'sticky-left-col min-w-[120px]' : ''}">${esc(h)}</th>`).join('') + headerCells(layout) +
      `</tr></thead><tbody><tr><td colspan="${cols}" class="text-left" style="padding:12px !important;color:#94a3b8">No leads for the selected filters.</td></tr></tbody>`;
  }
  const nLabels = labelHeaders.length;
  const totalCols = nLabels + valueColCount(layout);
  const fut = layout.days - (layout.shownDays ?? layout.days); // hidden future-day columns
  let html = '<thead><tr>' + labelHeaders.map((h, i) =>
    `<th class="${i === 0 ? 'sticky-left-col min-w-[120px]' : 'min-w-[60px]'}">${esc(h)}</th>`).join('') + headerCells(layout) + '</tr></thead><tbody>';

  groups.forEach((g, gi) => {
    const gc = g.color || DEFAULT_GROUP_COLOR;
    if (g.title) html += `<tr class="section-row" style="--row-bg:${gc.bg};--row-fg:${gc.fg}"><td class="sticky-left-col">${esc(g.title)}</td><td colspan="${totalCols - 1 - fut}"></td>${fut ? `<td class="future" colspan="${fut}"></td>` : ''}</tr>`;
    g.rows.forEach(r => {
      const stripe = g.color ? `style="box-shadow: inset 4px 0 0 ${g.color.bg}"` : '';
      html += '<tr>' + r.labels.map((l, i) => {
        const lc = labelColors && labelColors(i, l);
        if (i === 0) return lc ? `<td class="sticky-left-col font-bold" style="background:${lc.bg};color:${lc.fg}${g.color ? `;box-shadow: inset 4px 0 0 ${g.color.bg}` : ''}">${esc(l)}</td>`
                               : `<td class="sticky-left-col text-slate-200" ${stripe}>${esc(l)}</td>`;
        return lc ? `<td class="text-left font-bold" style="background:${lc.bg};color:${lc.fg}">${esc(l)}</td>`
                  : `<td class="text-left text-slate-300">${esc(l)}</td>`;
      }).join('') + valueCells(r.acc, layout) + '</tr>';
    });
    if (g.subtotalLabel) {
      const st = sumAccs(g.rows.map(r => r.acc));
      html += `<tr class="subtotal-row" style="--row-bg:${gc.dark};--row-fg:${gc.text}"><td class="sticky-left-col">${esc(g.subtotalLabel)}</td>` + (nLabels > 1 ? `<td colspan="${nLabels - 1}"></td>` : '') + valueCells(st, layout) + '</tr>';
      // blank spacer row after each total row (not after the last one)
      if (opts.gapAfterTotal && gi < groups.length - 1) html += `<tr class="gap-row"><td colspan="${totalCols}"></td></tr>`;
    }
  });
  if (grand) html += `<tr class="grand-row"><td class="sticky-left-col">${esc(grand.label)}</td>` + (nLabels > 1 ? `<td colspan="${nLabels - 1}"></td>` : '') + valueCells(grand.acc, layout) + '</tr>';
  return html + '</tbody>';
}

// Group filtered rows by keyFn -> Map(key -> acc)
function aggregate(data, keyFn) {
  const m = new Map();
  for (const r of data) { const k = keyFn(r); let a = m.get(k); if (!a) { a = newAcc(); m.set(k, a); } addTo(a, r); }
  return m;
}
function projectsForRows(f) { return f.projects; }

/* ------------------------------------------------------------------
   Tabs
------------------------------------------------------------------- */
const TABS = {
  tab1: { title: 'Leads by Project — total and per team', build(data, f, layout) {
    const projects = projectsForRows(f);
    const all = aggregate(data, r => r.project);
    const groups = [{ title: 'ALL TEAMS', subtotalLabel: 'TOTAL LEADS',
      rows: projects.map(p => ({ labels: [p], acc: all.get(p) || newAcc() })) }];
    if (f.teams.length === 1) { const t = f.teams[0]; groups[0].title = `TEAM ${t}`; groups[0].color = teamColor(t); groups[0].subtotalLabel = `${t} TOTAL`; }
    else {
      if (isFiltered('team')) { groups[0].title = 'SELECTED TEAMS'; groups[0].subtotalLabel = 'SELECTED TEAMS TOTAL'; }
      const byTeam = aggregate(data, r => r.team + '|' + r.project);
      f.teams.forEach(t => groups.push({ title: `TEAM ${t}`, color: teamColor(t), subtotalLabel: `${t} TOTAL`,
        rows: projects.map(p => ({ labels: [p], acc: byTeam.get(t + '|' + p) || newAcc() })) }));
    }
    return renderMatrix(['PROJECT'], groups, layout, null, null, { gapAfterTotal: true, hideEmptyGroups: true, keepFirst: true });
  }},
  tab2: { title: 'Campaign Breakdown — project leads per campaign', build(data, f, layout) {
    const projects = projectsForRows(f);
    const camps = f.campaigns;
    const agg = aggregate(data, r => r.campaign + '|' + r.project);
    const groups = camps.map(c => ({ title: `${c} CAMPAIGN`, subtotalLabel: `${c} TOTAL`,
      rows: projects.map(p => ({ labels: [p], acc: agg.get(c + '|' + p) || newAcc() })) }));
    return renderMatrix(['PROJECT'], groups, layout, null, null, { gapAfterTotal: true, hideEmptyRows: true });
  }},
  tab3: { title: 'Leads by Country', build(data, f, layout) {
    const agg = aggregate(data, r => r.countryKey);
    const list = [...agg.entries()].sort((a, b) => b[1].total - a[1].total);
    const groups = [{ title: null, subtotalLabel: 'TOTAL LEADS', rows: list.map(([k, a]) => ({ labels: [countryLabel[k] || k], acc: a })) }];
    return renderMatrix(['COUNTRY'], groups, layout);
  }},
  tab4: { title: 'Granular Matrix — Project / Team / Campaign / Country', build(data, f, layout) {
    const agg = aggregate(data, r => [r.project, r.team, r.campaign, r.countryKey].join('|'));
    const pIdx = p => { const i = meta.projects.indexOf(p); return i < 0 ? 999 : i; };
    const list = [...agg.entries()].map(([k, a]) => ({ k: k.split('|'), a })).sort((x, y) =>
      pIdx(x.k[0]) - pIdx(y.k[0]) || x.k[1].localeCompare(y.k[1]) || x.k[2].localeCompare(y.k[2]) || y.a.total - x.a.total);
    const groups = [{ title: null, subtotalLabel: 'TOTAL LEADS',
      rows: list.map(({ k, a }) => ({ labels: [k[0], k[1], k[2], countryLabel[k[3]] || k[3]], acc: a })) }];
    return renderMatrix(['PROJECT', 'TEAM', 'CAMPAIGN', 'COUNTRY'], groups, layout, null, (i, l) => i === 0 ? projectColor(l) : i === 1 ? teamColor(l) : null);
  }},
  tab5: { title: 'Overseas Region — Overseas / Dubai / Oceania / Europe by team & type', build(data, f, layout) {
    const home = new Set(HOME_COUNTRIES.map(norm));
    const overseas = data.filter(r => !home.has(r.countryKey) && r.countryKey !== '(UNKNOWN)');
    const teams = f.teams;
    const camps = f.campaigns;
    // One block = rows of TEAM x TYPE (like the SUMIFS on country + type + team)
    const block = (title, rowsIn) => {
      const agg = aggregate(rowsIn, r => r.team + '|' + r.campaign);
      return { title, subtotalLabel: `${title} TOTAL`,
        rows: teams.flatMap(t => camps.map(c => ({ labels: [t, c], acc: agg.get(t + '|' + c) || newAcc() }))) };
    };
    const groups = [block('OVERSEAS', overseas)];
    REGIONS.forEach(rg => { const set = new Set(rg.countries.map(norm)); groups.push(block(rg.name, overseas.filter(r => set.has(r.countryKey)))); });
    // Overseas – all countries
    const byCountry = [...aggregate(overseas, r => r.countryKey).entries()].sort((a, b) => b[1].total - a[1].total);
    groups.push({ title: 'OVERSEAS – TOP 30 COUNTRIES', subtotalLabel: 'TOP 30 TOTAL',
      rows: byCountry.slice(0, 30).map(([k, a]) => ({ labels: [countryLabel[k] || k, ''], acc: a })) });
    // Overseas by project
    const byProj = aggregate(overseas, r => r.project);
    groups.push({ title: 'OVERSEAS – BY PROJECT', subtotalLabel: 'OVERSEAS TOTAL',
      rows: projectsForRows(f).map(p => ({ labels: [p, ''], acc: byProj.get(p) || newAcc() })) });
    return renderMatrix(['TEAM / COUNTRY', 'TYPE'], groups, layout, null, (i, l) => i === 0 ? teamColor(l) : null, { gapAfterTotal: true, hideEmptyRows: true });
  }}
};

/* ------------------------------------------------------------------
   HOME page
------------------------------------------------------------------- */
const fmtN = n => Number(n).toLocaleString();
function pctChange(a, b) { if (!b) return null; return Math.round((a - b) / b * 100); }
function changeBadge(pc, label) {
  if (pc == null) return `<span class="text-slate-500">${label}: –</span>`;
  const up = pc >= 0;
  return `<span style="color:${up ? '#34d399' : '#f87171'}"><svg class="icon"><use href="#i-arrow-${up ? 'up' : 'down'}"/></svg> ${Math.abs(pc)}%</span> <span class="text-slate-500">${label}</span>`;
}

// Vertical bar chart (SVG). items: [{label, value, color, tip}]
function barChartSVG(items, { height = 170, labelEvery = 1, showValues = false } = {}) {
  const W = 640, H = height, padL = 34, padB = 22, padT = showValues ? 16 : 8;
  const max = Math.max(1, ...items.map(i => i.value));
  const nice = (() => { const p = Math.pow(10, Math.floor(Math.log10(max))); return Math.ceil(max / p) * p; })();
  const bw = (W - padL) / items.length, plotH = H - padB - padT;
  let g = '';
  [0, 0.5, 1].forEach(t => { const y = padT + plotH * (1 - t);
    g += `<line x1="${padL}" x2="${W}" y1="${y}" y2="${y}" stroke="#1e293b" stroke-width="1"/><text x="${padL - 6}" y="${y + 3}" text-anchor="end" fill="#64748b" font-size="10">${fmtN(Math.round(nice * t))}</text>`; });
  items.forEach((it, i) => {
    const w = Math.max(2, Math.min(bw - 3, 64)), h = plotH * it.value / nice, x = padL + i * bw + (bw - w) / 2, y = padT + plotH - h;
    const r = Math.min(4, w / 2, h);
    // bar with rounded top (data end), square at baseline
    g += h > 0 ? `<path class="la-bar" data-bar="${i}" style="--i:${i}" d="M${x},${padT + plotH} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${padT + plotH} Z" fill="${it.color}"/>` : '';
    g += `<rect x="${padL + i * bw}" y="${padT}" width="${bw}" height="${plotH}" fill="transparent" data-tip="${esc(it.tip)}" data-bar="${i}" class="hit"/>`;
    if (showValues && it.value) g += `<text class="la-val" style="--i:${i}" x="${x + w / 2}" y="${y - 4}" text-anchor="middle" fill="#cbd5e1" font-size="10" font-weight="600">${fmtN(it.value)}</text>`;
    if (i % labelEvery === 0 || i === items.length - 1) g += `<text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" fill="#64748b" font-size="10">${esc(it.label)}</text>`;
  });
  return `<svg class="la-chart" viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:${H + 40}px;--n:${items.length}">${g}</svg>`;
}

function renderHome() {
  const el = document.getElementById('homeView');
  if (!rows.length) {
    el.innerHTML = `<div class="card text-center py-10"><svg class="icon text-emerald-400 text-3xl mb-3"><use href="#i-house"/></svg>
      <div class="text-slate-200 font-bold text-sm">Welcome to Home Lands Lead Analytics</div>
      <div class="text-slate-400 mt-1">${loading ? 'Loading leads…' : 'Connect Supabase with the gear icon to load your leads.'}</div></div>`;
    document.getElementById('tabSubtitle').innerText = '';
    return;
  }
  const f = getFilters();
  const base = getFilteredData(true);               // project/team/campaign filters, all months
  const cur = f.months[f.months.length - 1];         // "current" = latest selected month
  if (!cur) {                                        // selected month(s) have no leads
    el.innerHTML = `<div class="card text-center py-10"><div class="text-slate-200 font-bold text-sm">No leads for the selected month</div>
      <div class="text-slate-400 mt-1">Choose another month in the Month filter.</div></div>`;
    document.getElementById('tabSubtitle').innerText = '';
    return;
  }
  const idx = meta.months.indexOf(cur), prev = idx > 0 ? meta.months[idx - 1] : null;
  const curRows = base.filter(r => r.ym === cur), prevRows = prev ? base.filter(r => r.ym === prev) : [];
  const lastDay = curRows.reduce((m, r) => Math.max(m, r.d), 0);
  const days = ymAvgDays(cur);
  const dayCount = d => curRows.filter(r => r.d === d).length;
  const latest = dayCount(lastDay), dayBefore = lastDay > 1 ? dayCount(lastDay - 1) : null;
  const prevSamePeriod = prevRows.filter(r => r.d <= lastDay).length;
  const [cy, cm] = ymParts(cur);
  const dayName = lastDay ? `${lastDay} ${MONTH_NAMES[cm - 1]}` : '–';
  document.getElementById('tabSubtitle').innerText = `${ymLabel(cur)} · project / team / campaign filters applied`;

  // KPI tiles
  const kpis = `
    <div class="grid gap-3" style="grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));">
      <div class="card"><div class="kpi-lbl uppercase font-bold tracking-wide">Leads · ${ymLabel(cur)}</div><div class="kpi-val mt-1">${fmtN(curRows.length)}</div>
        <div class="kpi-lbl">${changeBadge(pctChange(curRows.length, prevSamePeriod), prev ? `vs ${MONTH_NAMES[ymParts(prev)[1] - 1]} 1–${lastDay}` : 'vs last month')}</div></div>
      <div class="card"><div class="kpi-lbl uppercase font-bold tracking-wide">Average per day</div><div class="kpi-val mt-1">${fmtN(Math.round(curRows.length / days))}</div>
        <div class="kpi-lbl">over ${days} day${days > 1 ? 's' : ''}${prev ? ` · ${MONTH_NAMES[ymParts(prev)[1] - 1]}: ${fmtN(Math.round(prevRows.length / ymAvgDays(prev)))}` : ''}</div></div>
      <div class="card"><div class="kpi-lbl uppercase font-bold tracking-wide">Latest day · ${dayName}</div><div class="kpi-val mt-1">${fmtN(latest)}</div>
        <div class="kpi-lbl">${changeBadge(dayBefore != null ? pctChange(latest, dayBefore) : null, 'vs previous day')}</div></div>
      <div class="card"><div class="kpi-lbl uppercase font-bold tracking-wide">Previous month${prev ? ' · ' + ymLabel(prev) : ''}</div><div class="kpi-val mt-1">${prev ? fmtN(prevRows.length) : '–'}</div>
        <div class="kpi-lbl">full month total</div></div>
    </div>`;

  // Team cards
  const teamAgg = new Map(); curRows.forEach(r => teamAgg.set(r.team, (teamAgg.get(r.team) || 0) + 1));
  const teamPrev = new Map(); prevRows.filter(r => r.d <= lastDay).forEach(r => teamPrev.set(r.team, (teamPrev.get(r.team) || 0) + 1));
  const teamCards = f.teams.map(t => {
    const c = teamColor(t) || { bg: '#475569', fg: '#fff' }, v = teamAgg.get(t) || 0, share = curRows.length ? Math.round(v / curRows.length * 100) : 0;
    return `<div class="card link-card" data-team="${esc(t)}" onclick="LA.openTeam(this.dataset.team)" style="border-top:4px solid ${c.bg}">
      <div class="flex items-center justify-between"><span class="font-bold text-xs" style="color:${c.bg === '#7dd3fc' ? '#0ea5e9' : c.bg}">${esc(t)}</span>
        <span class="text-[10px] font-bold px-1.5 py-0.5 rounded" style="background:${c.bg};color:${c.fg}">${share}%</span></div>
      <div class="kpi-val mt-2" style="font-size:22px">${fmtN(v)}</div>
      <div class="kpi-lbl">${fmtN(Math.round(v / days))}/day · ${changeBadge(pctChange(v, teamPrev.get(t) || 0), 'vs last month')}</div>
      <div class="hbar-track mt-2"><div class="hbar-fill" style="width:${share}%;background:${c.bg}"></div></div></div>`;
  }).join('');

  // Daily chart (current month)
  const dItems = []; for (let d = 1; d <= ymDays(cur); d++) { const future = d > ymAvgDays(cur), v = future ? 0 : dayCount(d); dItems.push({ label: String(d), value: v, color: monthColor(cur), tip: future ? `${d} ${MONTH_NAMES[cm - 1]} ${cy}: –` : `${d} ${MONTH_NAMES[cm - 1]} ${cy}: ${fmtN(v)} leads` }); }
  // Monthly trend
  const mAgg = new Map(); base.forEach(r => mAgg.set(r.ym, (mAgg.get(r.ym) || 0) + 1));
  const mItems = meta.months.map(m => ({ label: MONTH_NAMES[ymParts(m)[1] - 1], value: mAgg.get(m) || 0, color: monthColor(m), tip: `${ymLabel(m)}: ${fmtN(mAgg.get(m) || 0)} leads · ${fmtN(Math.round((mAgg.get(m) || 0) / ymAvgDays(m)))}/day` }));

  // Top projects
  const pAgg = new Map(); curRows.forEach(r => pAgg.set(r.project, (pAgg.get(r.project) || 0) + 1));
  const pList = [...pAgg.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10), pMax = pList.length ? pList[0][1] : 1;
  const projects = pList.map(([p, v]) => `<div class="grid items-center gap-2 py-1" style="grid-template-columns: 110px 1fr 48px" data-tip="${esc(p)}: ${fmtN(v)} leads (${Math.round(v / curRows.length * 100)}%)">
      <span class="text-slate-300 truncate">${esc(p)}</span><div class="hbar-track"><div class="hbar-fill" style="width:${v / pMax * 100}%;background:var(--accent)"></div></div>
      <span class="text-right text-slate-200 font-bold tabular-nums">${fmtN(v)}</span></div>`).join('') || '<div class="text-slate-500">No leads</div>';

  // Overseas regions
  const home = new Set(HOME_COUNTRIES.map(norm));
  const ov = curRows.filter(r => !home.has(r.countryKey) && r.countryKey !== '(UNKNOWN)');
  const regionTiles = [{ name: 'OVERSEAS', n: ov.length, icon: 'plane' },
    ...REGIONS.map(rg => { const set = new Set(rg.countries.map(norm)); return { name: rg.name, n: ov.filter(r => set.has(r.countryKey)).length, icon: rg.name.startsWith('DUBAI') ? 'building' : rg.name.startsWith('OCEANIA') ? 'globe' : 'landmark' }; })]
    .map(t => `<div class="card link-card" onclick="LA.switchTab('tab5')"><div class="kpi-lbl uppercase font-bold tracking-wide"><svg class="icon mr-1 text-emerald-400"><use href="#i-${t.icon}"/></svg>${esc(t.name.replace(' REGION', ''))}</div>
      <div class="kpi-val mt-1" style="font-size:20px">${fmtN(t.n)}</div><div class="kpi-lbl">${curRows.length ? Math.round(t.n / curRows.length * 100) : 0}% of leads</div></div>`).join('');

  // Quick links
  const links = [['tab1', 'table', 'Leads by Project & Team', 'Daily matrix per project, total and per team'],
    ['tab2', 'megaphone', 'Campaign Breakdown', 'Project leads for each campaign'],
    ['tab3', 'globe', 'Countries', 'Leads by country'],
    ['tab4', 'layers', 'Project / Team / Campaign / Country', 'Full detail matrix'],
    ['tab5', 'plane', 'Overseas Region', 'Dubai, Oceania, Europe by team & type']]
    .map(([id, ic, t, d]) => `<div class="card link-card flex items-start gap-3" onclick="LA.switchTab('${id}')"><svg class="icon text-emerald-400 text-base mt-0.5 shrink-0"><use href="#i-${ic}"/></svg>
      <div><div class="font-bold text-slate-200 text-xs">${t}</div><div class="text-slate-500 text-[11px] mt-0.5">${d}</div></div></div>`).join('');

  el.innerHTML = `
    <div class="space-y-3 pb-4">
      ${kpis}
      <div class="grid gap-3" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">${teamCards}</div>
      <div class="grid gap-3" style="grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));">
        <div class="card"><h3>Daily leads · ${ymLabel(cur)}</h3>${barChartSVG(dItems, { labelEvery: 2 })}</div>
        <div class="card"><h3>Monthly trend</h3>${barChartSVG(mItems, { showValues: true })}</div>
      </div>
      <div class="grid gap-3" style="grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
        <div class="card"><h3>Top projects · ${ymLabel(cur)}</h3>${projects}</div>
        <div class="card"><h3>Overseas regions · ${ymLabel(cur)}</h3><div class="grid gap-2" style="grid-template-columns: repeat(2, 1fr);">${regionTiles}</div></div>
      </div>
      <div><h3 class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Reports</h3>
        <div class="grid gap-3" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">${links}</div></div>
    </div>`;
}
function openTeam(t) { filterState.team.clear(); filterState.team.add(t); buildFilterControl('team'); switchTab('tab1'); }

// Shared hover tooltip for [data-tip] elements
let tipFor = null, hoverSvg = null;
function clearBarHover() {
  if (hoverSvg) { hoverSvg.classList.remove('has-hover'); hoverSvg.querySelectorAll('.la-bar.active').forEach(b => b.classList.remove('active')); hoverSvg = null; }
}
document.addEventListener('mousemove', e => {
  const tip = document.getElementById('tip'), t = e.target.closest && e.target.closest('[data-tip]');
  if (!t) { tip.classList.remove('show'); tipFor = null; clearBarHover(); return; }
  if (tipFor !== t) {
    tipFor = t;
    const txt = t.getAttribute('data-tip') || '';
    const k = txt.indexOf(':');
    tip.innerHTML = k > 0
      ? `<div class="tip-lbl">${esc(txt.slice(0, k))}</div><div class="tip-val">${esc(txt.slice(k + 1).trim())}</div>`
      : `<div class="tip-val">${esc(txt)}</div>`;
    clearBarHover();
    const svg = t.closest('svg.la-chart');
    if (svg && t.dataset.bar != null) {
      const bar = svg.querySelector(`.la-bar[data-bar="${t.dataset.bar}"]`);
      if (bar) { svg.classList.add('has-hover'); bar.classList.add('active'); hoverSvg = svg; }
    }
  }
  const w = tip.offsetWidth, h = tip.offsetHeight;
  let x = e.clientX + 14, y = e.clientY - h - 12;
  if (x + w > window.innerWidth - 8) x = e.clientX - w - 14;
  if (y < 8) y = e.clientY + 18;
  tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  tip.classList.add('show');
});
document.addEventListener('mouseleave', () => { document.getElementById('tip').classList.remove('show'); tipFor = null; clearBarHover(); });

let animMode = null; // 'open' | 'tab' | null (filter change)
const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function restartAnim(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function countUp(el, ms) {
  const raw = el.textContent.trim(), target = Number(raw.replace(/,/g, ''));
  if (!raw || !isFinite(target) || target <= 0) return;
  const t0 = performance.now(), ease = p => 1 - Math.pow(1 - p, 3);
  el.textContent = '0';
  const step = now => {
    const p = Math.min(1, (now - t0) / ms);
    el.textContent = Math.round(target * ease(p)).toLocaleString();
    if (p < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = raw;
  };
  requestAnimationFrame(step);
}
function playAnimations() {
  const mode = animMode; animMode = null;
  if (reduceMotion()) return;
  const view = document.getElementById('viewLeadSummary');
  if (mode === 'open') {
    [...view.children].forEach((el, i) => {
      el.style.setProperty('--i', i); restartAnim(el, 'la-enter');
      el.addEventListener('animationend', function done(ev) {
        if (ev.target !== el) return;
        el.classList.remove('la-enter'); el.removeEventListener('animationend', done);
      });
    });
  }
  const home = document.getElementById('homeView');
  if (!home.classList.contains('hidden')) {
    home.classList.toggle('la-quick', !mode);
    home.querySelectorAll('.card').forEach((c, i) => { c.style.setProperty('--i', Math.min(i, 18)); c.classList.add('la-in'); });
    home.querySelectorAll('.la-chart').forEach(svg => svg.classList.add('la-play'));
    home.querySelectorAll('.hbar-fill').forEach((b, i) => { b.style.setProperty('--i', i); b.classList.add('la-grow-x'); });
    home.querySelectorAll('.kpi-val').forEach(v => countUp(v, mode ? 1100 : 600));
  } else {
    restartAnim(document.getElementById('matrixWrap'), mode ? 'la-fade' : 'la-fade-quick');
  }
}
function render() { renderCore(); playAnimations(); }
function renderCore() {
  ['home', ...Object.keys(TABS)].forEach(id => {
    document.getElementById('btn-' + id).classList.toggle('active', id === activeTab);
  });

  const warn = [];
  if (loadInfo.lastError) warn.push(`<span class="text-red-400"><svg class="icon"><use href="#i-x"/></svg> ${esc(loadInfo.lastError)}</span>`);
  if (loadInfo.badDate) warn.push(`<svg class="icon"><use href="#i-alert"/></svg> ${loadInfo.badDate.toLocaleString()} rows skipped – unreadable date (e.g. "${loadInfo.badSamples.map(esc).join('", "')}")`);
  document.getElementById('dataWarnings').innerHTML = warn.join(' · ');

  const table = document.getElementById('matrix'), empty = document.getElementById('emptyState');
  const isHome = activeTab === 'home';
  document.getElementById('homeView').classList.toggle('hidden', !isHome);
  document.getElementById('matrixWrap').classList.toggle('hidden', isHome);
  document.getElementById('tabTitle').innerText = isHome ? 'Lead Overview' : TABS[activeTab].title;
  if (isHome) {
    document.getElementById('activeRecordCount').innerText = rows.length ? getFilteredData().length.toLocaleString() : '0';
    renderHome();
    return;
  }
  if (!rows.length) {
    table.innerHTML = ''; empty.classList.remove('hidden');
    empty.innerText = loading ? 'Loading leads…' : 'No data loaded yet. Open settings (gear icon) to connect Supabase.';
    document.getElementById('activeRecordCount').innerText = '0';
    document.getElementById('tabSubtitle').innerText = '';
    return;
  }
  empty.classList.add('hidden');
  const f = getFilters(), data = getFilteredData(), layout = layoutFor(f);
  currentLayout = layout;
  document.getElementById('activeRecordCount').innerText = data.length.toLocaleString();
  document.getElementById('tabSubtitle').innerText = layout.mode === 'month'
    ? `${ymLabel(layout.month)} · day 1–${layout.shownDays} · avg/day over ${layout.avgDays} day${layout.avgDays > 1 ? 's' : ''}`
    : `${isFiltered('month') ? f.months.map(ymLabel).join(', ') : 'All months'} · monthly totals and averages + daily breakdown of ${layout.dayMonth ? ymLabel(layout.dayMonth) : 'current month'}`;
  table.innerHTML = TABS[activeTab].build(data, f, layout);
}

/* ------------------------------------------------------------------
   Settings + export
------------------------------------------------------------------- */
function toggleConfigModal(show) {
  const m = document.getElementById('configModal');
  if (show) {
    document.getElementById('cfgUrl').value = cfg.url;
    document.getElementById('cfgKey').value = cfg.key;
    document.getElementById('cfgView').value = cfg.view;
    document.getElementById('cfgDateFmt').value = cfg.dateFmt;
    document.getElementById('cfgOrder').value = cfg.orderBy;
  }
  m.classList.toggle('hidden', !show);
}
// ONE shared copy of the Supabase table, used by Lead Summary AND Leads Data Report.
// It is loaded once, kept while the page is open, and saved in this browser so reopening the
// page is instant. Only the Refresh button (or new Supabase settings) downloads it again.
let shared = null, sharedLoading = null;
const progressFns = new Set();
const cacheKey = () => `${cfg.url}|${cfg.view}`;
function idbOpen() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('homelands_leads', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('cache');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function idbGet(key) {
  try { const db = await idbOpen(); return await new Promise((res, rej) => { const q = db.transaction('cache').objectStore('cache').get(key); q.onsuccess = () => res(q.result || null); q.onerror = () => rej(q.error); }); }
  catch (e) { return null; }
}
async function idbPut(key, val) {
  try { const db = await idbOpen(); await new Promise((res, rej) => { const tx = db.transaction('cache', 'readwrite'); tx.objectStore('cache').put(val, key); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
  catch (e) { /* storage blocked or full: the copy still lives for this session */ }
}
async function fetchFromSupabase(onProgress) {
  const base = `${cfg.url.replace(/\/+$/, '')}/rest/v1/${encodeURIComponent(cfg.view)}`;
  const cols = await detectColumns(base);
  if (!cols) return { cols: [], rows: [], map: {}, total: 0, view: cfg.view, at: Date.now() };
  const colSet = new Set(cols);
  const order = [...new Set([...cfg.orderBy.split(',').map(c => c.trim()).filter(c => colSet.has(c)),
                             ...(colSet.has('id') ? ['id'] : []), ...Object.values(colMap)])];
  const params = new URLSearchParams({ select: '*' });
  params.set('order', order.map(c => `${quoteCol(c)}.asc.nullslast`).join(','));
  const out = []; let offset = 0, total = null;
  while (true) {
    const res = await fetch(`${base}?${params}`, { headers: sbHeaders({ 'Range-Unit': 'items', Range: `${offset}-${offset + PAGE_SIZE - 1}`, Prefer: 'count=exact' }) });
    if (res.status === 416) break;
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const batch = await res.json();
    if (total === null) { const mm = (res.headers.get('content-range') || '').match(/\/(\d+)$/); if (mm) total = +mm[1]; }
    for (const r of batch) out.push(r);
    offset += batch.length; onProgress(out.length, total);
    if (batch.length === 0) break;
    if (total !== null ? offset >= total : batch.length < PAGE_SIZE) break;
  }
  return { cols, rows: out, map: { ...colMap }, total, view: cfg.view, at: Date.now() };
}
async function getData({ force = false, onProgress } = {}) {
  if (!cfg.key) { const e = new Error('No Supabase key'); e.code = 'no_key'; throw e; }
  const key = cacheKey();
  if (!force && shared && shared.key === key) return shared;
  if (onProgress) progressFns.add(onProgress);
  if (sharedLoading) return sharedLoading;
  sharedLoading = (async () => {
    if (!force) {
      const saved = await idbGet(key);
      if (saved && Array.isArray(saved.rows)) return { ...saved, key, source: 'saved' };
    }
    const d = await fetchFromSupabase((n, t) => progressFns.forEach(fn => { try { fn(n, t); } catch (e) {} }));
    d.key = key;
    await idbPut(key, d);
    return { ...d, source: 'supabase' };
  })();
  try { shared = await sharedLoading; return shared; }
  finally { sharedLoading = null; progressFns.clear(); }
}
const whenText = at => new Date(at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
async function refresh(onProgress) { await loadData(true, onProgress); }

function saveSupabaseSettings() {
  cfg = {
    url: document.getElementById('cfgUrl').value.trim() || DEFAULT_CFG.url,
    key: document.getElementById('cfgKey').value.trim(),
    view: document.getElementById('cfgView').value.trim() || DEFAULT_CFG.view,
    dateFmt: document.getElementById('cfgDateFmt').value,
    orderBy: document.getElementById('cfgOrder').value.trim()
  };
  persistCfg();
  shared = null;
  toggleConfigModal(false);
  loadData(true);
}

/* ------------------------------------------------------------------
   Excel export: one workbook, all 4 tabs as sheets, with the same colours.
   Uses the current filters (month / project / team / campaign).
------------------------------------------------------------------- */
const EXCELJS_URLS = [
  'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js',
  'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js'
];
async function loadExcelJS() {
  if (window.ExcelJS) return;
  for (const src of EXCELJS_URLS) {
    try {
      await new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
      if (window.ExcelJS) return;
    } catch (e) { /* try next */ }
  }
  throw new Error('Could not load the Excel library (check internet connection)');
}

// Any CSS colour (#rrggbb, #rrggbbaa, rgb(), rgba()) -> Excel ARGB, blending transparency onto white
function toArgb(v) {
  if (!v) return null;
  v = String(v).trim();
  let r, g, b, a = 1, m = v.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i);
  if (m) { r = parseInt(m[1], 16); g = parseInt(m[2], 16); b = parseInt(m[3], 16); if (m[4]) a = parseInt(m[4], 16) / 255; }
  else if ((m = v.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s\/]+([\d.]+))?/))) { r = +m[1]; g = +m[2]; b = +m[3]; if (m[4] != null) a = +m[4]; }
  else return null;
  if (a === 0) return null;
  const f = c => Math.round(c * a + 255 * (1 - a)).toString(16).padStart(2, '0');
  return ('FF' + f(r) + f(g) + f(b)).toUpperCase();
}
function cellText(td) {
  const c = td.cloneNode(true);
  c.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
  return c.textContent.trim();
}

async function exportToExcel() {
  if (!rows.length) { setStatus('warn', 'Nothing to export – load data first'); return; }
  const icon = document.getElementById('exportIcon');
  icon.classList.add('la-spin');
  try {
    await loadExcelJS();
    const f = getFilters(), data = getFilteredData(), layout = layoutFor(f);
    const monthText = !isFiltered('month') ? 'All months' : f.months.map(ymLabel).join(', ');
    const filterLine = `${filterText()} · Exported ${new Date().toLocaleString()}`;
    const SHEETS = [
      { id: 'tab1', name: 'Project & Team', labels: 1 },
      { id: 'tab2', name: 'Campaigns',      labels: 1 },
      { id: 'tab3', name: 'Countries',      labels: 1 },
      { id: 'tab4', name: 'Detail',         labels: 4 },
      { id: 'tab5', name: 'Overseas Region', labels: 2 }
    ];
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Lead Analytics Dashboard';
    const GRID = { style: 'thin', color: { argb: 'FFCBD5E1' } };
    const TOP = 3; // header row index (rows 1–2 are title + filters)

    for (const sh of SHEETS) {
      const tbl = document.createElement('table');
      tbl.innerHTML = TABS[sh.id].build(data, f, layout);
      const ws = wb.addWorksheet(sh.name, {
        views: [{ state: 'frozen', xSplit: sh.labels, ySplit: TOP }],
        // Print: fit to 1 page wide, height automatic, portrait A4, header row repeated on each page
        // Print: A4 portrait, 1 page wide, 90 rows per page (scale + page breaks set below)
        pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: false,
                     horizontalCentered: true, margins: { left: 0.25, right: 0.25, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 } },
        headerFooter: { oddFooter: '&L&8Home Lands · ' + sh.name + '&R&8Page &P of &N' }
      });
      ws.pageSetup.printTitlesRow = TOP + ':' + TOP;
      ws.getCell(1, 1).value = `${TABS[sh.id].title} — ${monthText}`;
      ws.getCell(1, 1).font = { bold: true, size: 14 };
      ws.getCell(2, 1).value = filterLine;
      ws.getCell(2, 1).font = { italic: true, size: 9, color: { argb: 'FF64748B' } };

      const widths = [];
      let r = TOP;
      for (const tr of tbl.rows) {
        if (tr.classList.contains('gap-row')) { ws.getRow(r).height = 8; r++; continue; } // blank spacer row
        const isHead = tr.parentElement.tagName === 'THEAD';
        const isSection = tr.classList.contains('section-row');
        const isSub = tr.classList.contains('subtotal-row');
        const rowBg = toArgb(tr.style.getPropertyValue('--row-bg'));
        const rowFg = toArgb(tr.style.getPropertyValue('--row-fg'));
        let c = 1;
        for (const td of tr.cells) {
          if (td.classList.contains('future')) continue; // future days are not exported
          const span = td.colSpan || 1, txt = cellText(td), cell = ws.getCell(r, c);
          if (/^-?[\d,]+$/.test(txt)) { cell.value = Number(txt.replace(/,/g, '')); cell.numFmt = '#,##0'; }
          else cell.value = txt;
          const isLabel = c <= sh.labels;
          let fill = null, font = { size: 10 };
          const align = { vertical: 'middle', horizontal: isLabel && !isHead ? 'left' : 'center', wrapText: isHead };
          const border = { top: GRID, left: GRID, bottom: GRID, right: GRID };

          if (isHead) {
            fill = toArgb(td.style.backgroundColor) || 'FF1E293B';
            font = { bold: true, size: 10, color: { argb: toArgb(td.style.color) || 'FFFFFFFF' } };
            const underline = toArgb(td.style.boxShadow);
            if (underline) border.bottom = { style: 'thick', color: { argb: underline } };
          } else if (isSection || isSub) {
            fill = rowBg; font = { bold: true, size: 10, color: { argb: rowFg || 'FF000000' } };
          } else {
            fill = toArgb(td.style.backgroundColor);
            if (td.classList.contains('tot')) font = { bold: true, size: 10, color: { argb: 'FF047857' } };
            else if (td.classList.contains('avg')) font = { size: 10, color: { argb: 'FF1D4ED8' } };
            else if (td.classList.contains('zero')) font = { size: 10, bold: true, color: { argb: 'FFA0AEC0' } };
            else if (td.classList.contains('day')) font = { size: 10, bold: true };
            else if (isLabel) font = { size: 10, bold: c === 1 };
            if (isLabel && fill) font = { bold: true, size: 10, color: { argb: toArgb(td.style.color) || 'FF000000' } };
            const stripe = toArgb(td.style.boxShadow);
            if (stripe) border.left = { style: 'thick', color: { argb: stripe } };
          }
          if (/border-left:\s*2px/.test(td.getAttribute('style') || '')) border.left = { style: 'medium', color: { argb: 'FF0F172A' } };
          if (fill) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fill } };
          cell.font = font; cell.alignment = align; cell.border = border;
          if (span > 1) {
            for (let k = 1; k < span; k++) { const x = ws.getCell(r, c + k); if (fill) x.fill = cell.fill; x.border = border; }
            if (!isSection) ws.mergeCells(r, c, r, c + span - 1);
          } else {
            const len = Math.max(...txt.split('\n').map(l => l.length));
            widths[c] = Math.max(widths[c] || 0, len);
          }
          c += span;
        }
        if (isHead) ws.getRow(r).height = 30;
        r++;
      }
      widths.forEach((w, i) => { if (w != null) ws.getColumn(i).width = i <= sh.labels ? Math.max(12, w + 3) : Math.max(5, Math.min(14, w + 2)); });

      // ---- Print: 90 data rows per page, 1 page wide, portrait ----
      const lastRow = r - 1, ROWS_PER_PAGE = 90, ROW_PT = 15, HEAD_PT = 30;
      for (let k = TOP + 1; k <= lastRow; k++) ws.getRow(k).height = ROW_PT;
      for (let k = TOP + ROWS_PER_PAGE; k < lastRow; k += ROWS_PER_PAGE) ws.getRow(k).addPageBreak();
      let widthPt = 0;
      for (let c = 1; c < widths.length; c++) widthPt += ((ws.getColumn(c).width || 9) * 7 + 5) * 0.75;
      const missingDays = layout.days - (layout.shownDays ?? layout.days);
      const shownPt = widthPt; widthPt += missingDays * ((5 * 7 + 5) * 0.75); // future day columns (width 5) not shown
      const pageWpt = 595 - 2 * 0.25 * 72, pageHpt = 842 - 2 * 0.4 * 72 - 10;
      const scale = Math.min(1, pageWpt / widthPt, pageHpt / (HEAD_PT + 35 + ROWS_PER_PAGE * ROW_PT));
      const pct = Math.max(10, Math.floor(scale * 100));
      ws.pageSetup.scale = pct;
      // Widen columns so the sheet fills the full page width at this print scale
      const fill = 0.98 * pageWpt / (widthPt * pct / 100);
      if (fill > 1.01) for (let c = 1; c < widths.length; c++) { const col = ws.getColumn(c); col.width = Math.round((col.width || 9) * fill * 100) / 100; }
    }

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const fileName = `Lead_Report_${!isFiltered('month') ? 'All_Months' : f.months.length === 1 ? ymLabel(f.months[0]).replace(' ', '_') : f.months.length + '_Months'}.xlsx`;
    const res = await saveFile(fileName, blob);
    if (res === 'saved' && typeof showToast === 'function') showToast(`Downloaded ${fileName}`, 'success');
  } catch (err) {
    console.error(err);
    setStatus('err', 'Export failed – ' + err.message.slice(0, 80));
  } finally {
    icon.classList.remove('la-spin');
  }
}

/* ------------------------------------------------------------------
   Print – current page, scaled to 1 page wide (height automatic)
------------------------------------------------------------------- */
const PRINT_PAGE_W_PX = 733;      // A4 portrait width minus 8mm margins, at 96 dpi
const PRINT_PAGE_H_PX = 1055;     // A4 portrait height minus 8mm margins
const PRINT_HEADER_PX = 52;       // "HOME LANDS" title + filter line on the printout
const PRINT_ROWS_FIRST_PAGE = 90; // page 1 also holds the HOME LANDS title + filters
const PRINT_ROWS_PER_PAGE = 95;   // every page after the first
function updatePrintHeader() {
  document.getElementById('phTitle').innerText = activeTab === 'home' ? 'Lead Overview' : TABS[activeTab].title;
  document.getElementById('phFilters').innerText = rows.length ? filterText() : '';
  document.getElementById('phDate').innerText = 'Printed ' + new Date().toLocaleString();
}
// Print: each page is built as its own A4 block (194mm x 279mm inside 8mm margins).
// Page 1 = title + up to 90 rows, other pages = up to 95 rows. Columns stretch to the full
// page width and rows stretch to the full page height, and rows can never spill onto an extra page.
const MM = 96 / 25.4;
function buildPrintPages() {
  const area = document.getElementById('printArea');
  resetPrintLayout();
  const src = document.getElementById('matrix');
  if (activeTab === 'home' || !src.rows.length || !src.tBodies.length) { document.body.classList.add('la-print-view'); return; }

  // 1. natural size of the printable table (future days removed)
  src.classList.add('printing');
  const body = [...src.tBodies[0].rows];
  const prevW = src.style.width; src.style.width = 'auto';
  const natW = src.scrollWidth, rowH = src.tBodies[0].offsetHeight / body.length, headH = src.tHead.offsetHeight;
  src.style.width = prevW; src.classList.remove('printing');

  // 2. split rows into pages
  const chunks = [];
  for (let i = 0, n = PRINT_ROWS_FIRST_PAGE; i < body.length; i += n, n = PRINT_ROWS_PER_PAGE) chunks.push(body.slice(i, i + n));

  // 3. render the pages at a given font size. Colours are printed stronger than on screen.
  const pageW = 194 * MM, pageH = 279 * MM, titleH = 16 * MM;
  const headHTML = src.tHead.outerHTML;
  const title = document.getElementById('printHeader').innerHTML;
  const strong = html => html.replace(/(#[0-9a-fA-F]{6})2e\b/g, '$166');   // month tints: 18% -> 40% colour
  const renderPages = (fontPx, stretch) => {
    area.innerHTML = chunks.map((rowsOnPage, pi) => {
      const capacity = pi === 0 ? PRINT_ROWS_FIRST_PAGE : PRINT_ROWS_PER_PAGE;
      const full = rowsOnPage.length >= capacity || chunks.length === 1 && rowsOnPage.length > capacity * 0.6;
      return `<div class="print-page">${pi === 0 ? `<div style="height:${titleH}px;overflow:hidden">${title}</div>` : ''}
        <div class="pp-body"><table class="matrix-table" style="--pz:${(fontPx / 11).toFixed(3)};font-size:${fontPx.toFixed(2)}px;${stretch && full ? 'height:100%' : 'height:auto'}">
          ${headHTML}<tbody>${strong(rowsOnPage.map(r => r.outerHTML).join(''))}</tbody></table></div></div>`;
    }).join('');
    // clean the copies: no future days, no screen-only minimum widths
    area.querySelectorAll('.future').forEach(el => el.remove());
    area.querySelectorAll('[class*="min-w-"]').forEach(el => el.className = el.className.replace(/\bmin-w-\[[^\]]+\]/g, ''));
  };

  // 4. measure at 12px, then pick the LARGEST font where the widest page fits the width
  //    and a full page (90 / 95 rows) fits the height
  area.classList.add('measuring');
  renderPages(12, false);
  let maxW = 0, hRatio = Infinity;
  area.querySelectorAll('.print-page').forEach((pg, pi) => {
    const t = pg.querySelector('table'), n = t.tBodies[0].rows.length;
    const cap = pi === 0 ? PRINT_ROWS_FIRST_PAGE : PRINT_ROWS_PER_PAGE;
    maxW = Math.max(maxW, t.scrollWidth);
    const needH = t.tHead.offsetHeight + t.tBodies[0].offsetHeight * (cap / n);
    hRatio = Math.min(hRatio, (pi === 0 ? pageH - titleH : pageH) / needH);
  });
  area.classList.remove('measuring');
  const fontPx = Math.max(5, Math.min(18, 12 * Math.min(pageW / maxW, hRatio) * 0.96));
  renderPages(fontPx, true);       // final: columns fill the width, full pages fill the height
  document.body.classList.add('print-pages');
}
function fitPrintWidth() { buildPrintPages(); } // kept for compatibility
function resetPrintLayout() {
  document.body.classList.remove('print-pages', 'la-print-view');
  const area = document.getElementById('printArea'); if (area) area.innerHTML = '';
}
function printReport() { closeAllPanels(); updatePrintHeader(); buildPrintPages(); setTimeout(() => window.print(), 50); }
window.addEventListener('beforeprint', () => { if (!isOpen()) return; updatePrintHeader(); buildPrintPages(); });
window.addEventListener('afterprint', resetPrintLayout);

function isOpen() { const v = document.getElementById('viewLeadSummary'); return v && !v.classList.contains('hidden'); }
function open() {
  animMode = 'open';
  if (!started) { updateHeaderLabels(); render(); loadData(); }
  else render();
}
return { open, switchTab, openTeam, loadData, refresh, exportToExcel, printReport, toggleConfigModal, saveSupabaseSettings,
  getData, whenText, parseDate, hasKey: () => !!cfg.key, viewName: () => cfg.view, isLoading: () => loading };
})();
