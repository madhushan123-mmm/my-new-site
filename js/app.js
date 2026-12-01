// ================= APP =================
// The site: theme, logo, Home page, photos, navigation, module menus, report pages, date picker, tables, Excel export.

let currentModuleId = null;
let currentReportId = null;
let activeReportObj = null;
let activeDisplayedData = [];

// theme
(function initTheme(){
  try{
    const saved = localStorage.getItem('homelands_theme');
    // default is dark; a theme the user picked with the toggle is remembered
    document.documentElement.setAttribute('data-theme', (saved === 'light' || saved === 'dark') ? saved : 'dark');
  }catch(e){ document.documentElement.setAttribute('data-theme', 'dark'); }
  updateThemeIcon();
})();
function updateThemeIcon(){
  const explicit = document.documentElement.getAttribute('data-theme');
  const isDark = explicit === 'dark' || (!explicit && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const icon = document.getElementById('themeIcon');
  if(icon) icon.innerHTML = isDark ? '<use href="#i-sun"/>' : '<use href="#i-moon"/>';
  const laIcon = document.getElementById('laThemeIcon'), laLbl = document.getElementById('laThemeLabel');
  if(laIcon) laIcon.innerHTML = isDark ? '<use href="#i-sun"/>' : '<use href="#i-moon"/>';
  if(laLbl) laLbl.textContent = isDark ? 'Light' : 'Dark';
  applyLogo(isDark);
}
// The logo picture has a solid white background. Build two copies once: transparent (light theme)
// and transparent with the navy parts turned light (dark theme), then swap them with the theme.
var LOGO = { light:null, dark:null };   // var: updateThemeIcon() runs before this line on load
function applyLogo(isDark){
  const el = document.getElementById('brandLogo');
  if(el && LOGO && LOGO.light) el.src = isDark ? LOGO.dark : LOGO.light;
}
(function prepareLogo(){
  const el = document.getElementById('brandLogo');
  if(!el) return;
  const im = new Image();
  im.onload = () => {
    try{
      const w = im.naturalWidth, h = im.naturalHeight;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const src = x.getImageData(0, 0, w, h);
      const light = x.createImageData(w, h), dark = x.createImageData(w, h);
      for(let i = 0; i < src.data.length; i += 4){
        const r = src.data[i], g = src.data[i+1], b = src.data[i+2];
        // "un-blend" from white: how far the pixel is from white becomes its opacity
        const a = Math.max(255 - r, 255 - g, 255 - b) / 255;
        if(a < 0.04) continue;                                   // background -> fully transparent
        const ur = (r - 255 * (1 - a)) / a, ug = (g - 255 * (1 - a)) / a, ub = (b - 255 * (1 - a)) / a;
        light.data.set([ur, ug, ub, a * 255], i);
        const navy = ub > ur + 15 && ur < 120;                   // the navy "H", roof and tagline
        dark.data.set(navy ? [243, 240, 230, a * 255] : [ur, ug, ub, a * 255], i);
      }
      x.putImageData(light, 0, 0); LOGO.light = c.toDataURL('image/png');
      x.putImageData(dark, 0, 0);  LOGO.dark = c.toDataURL('image/png');
      updateThemeIcon();
    }catch(e){ /* keep the original logo */ }
  };
  im.src = el.src;
  if(window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', updateThemeIcon);
})();
function toggleTheme(){
  const current = document.documentElement.getAttribute('data-theme');
  const isDarkNow = current === 'dark' || (!current && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const next = isDarkNow ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try{ localStorage.setItem('homelands_theme', next); }catch(e){}
  updateThemeIcon();
}

const PROJECT_PHOTOS = [];

let bgImages = PROJECT_PHOTOS.slice();
let bgImageIds = [];
let bgRotateTimer = null;
let bgCursor = 0;
let dbRef = null, assetsRef = null, userRef = null;

// distance from the top of the page to the hero (header + top bar), so the hero can fill the rest of the screen
function measureHeroTop(){
  const hero = document.querySelector('.hero');
  if(!hero || hero.offsetParent === null) return;
  document.documentElement.style.setProperty('--hero-top', Math.round(hero.getBoundingClientRect().top + window.scrollY) + 'px');
}
window.addEventListener('resize', measureHeroTop);

window.onload = () => {
  renderModulesGrid(ENTERPRISE_MODULES);
  measureHeroTop();
  setActiveNav(null);
  startBackgroundRotation();
  applyIconSize(localGet('homelands_icon_size', 'm'));
  initCapabilities();
};

let bgActiveLayer = null;

function startBackgroundRotation(){
  if(bgRotateTimer){ clearInterval(bgRotateTimer); bgRotateTimer = null; }
  bgCursor = 0;
  renderHomeMedia();
  if(!bgImages.length){
    document.body.classList.remove('has-bg-photo','layer-a-active','layer-b-active');
    bgActiveLayer = null;
    return;
  }
  document.body.classList.add('has-bg-photo');
  showBgLayer(bgImages[bgCursor]);
  if(bgImages.length < 2) return;
  bgRotateTimer = setInterval(() => {
    bgCursor = (bgCursor + 1) % bgImages.length;
    showBgLayer(bgImages[bgCursor]);
    renderHomeMedia();
  }, 8000);
}

function showBgLayer(url){
  const next = bgActiveLayer === 'a' ? 'b' : 'a';
  document.body.style.setProperty(`--bg-photo-url-${next}`, `url('${url}')`);
  void document.body.offsetHeight;
  if(bgActiveLayer) document.body.classList.remove(`layer-${bgActiveLayer}-active`);
  document.body.classList.add(`layer-${next}-active`);
  bgActiveLayer = next;
}

function localGet(key, fallback){
  try{ return localStorage.getItem(key) || fallback; }catch(e){ return fallback; }
}
function localSet(key, val){
  try{ localStorage.setItem(key, val); }catch(e){}
}

async function initCapabilities(){
  if(typeof claude === 'undefined' || !claude.use){ startLocalBgMode(); return; }
  try{
    dbRef = await claude.use('db');
    assetsRef = await claude.use('assets');
    userRef = await claude.use('user');
  }catch(e){ dbRef = null; assetsRef = null; }
  if(!dbRef || !assetsRef){ dbRef = null; assetsRef = null; startLocalBgMode(); return; }

  try{
    dbRef.doc('settings/background').onSnapshot(snap => {
      const ids = (snap.exists && Array.isArray(snap.data().images)) ? snap.data().images : [];
      bgImageIds = ids;
      bgImages = ids.length ? ids.map(id => '/_blob/' + id) : PROJECT_PHOTOS.slice();
      startBackgroundRotation();
      renderBgThumbs();
    }, () => {});
  }catch(e){}

  try{
    dbRef.doc('settings/ui').onSnapshot(snap => {
      if(snap.exists && snap.data().iconSize) applyIconSize(snap.data().iconSize);
    }, () => {});
  }catch(e){}
}

// ================= LOCAL BACKGROUND STORAGE (downloaded file) =================
// When the page runs outside its published link, photos are kept in this browser's IndexedDB.
let bgLocalMode = false;
let bgLocalItems = []; // [{id, url}]
let bgMemoryStore = []; // used only if IndexedDB is unavailable: [{id, blob}]
let bgIdbOk = true;

function bgIdb(){
  return new Promise((resolve, reject) => {
    try{
      const req = indexedDB.open('homelands_bg', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('images', { keyPath:'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }catch(e){ reject(e); }
  });
}
async function bgIdbRun(mode, fn){
  const db = await bgIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('images', mode);
    const store = tx.objectStore('images');
    const req = fn(store);
    tx.oncomplete = () => resolve(req ? req.result : undefined);
    tx.onerror = () => reject(tx.error);
  });
}
async function localBgAll(){
  if(bgIdbOk){
    try{ return (await bgIdbRun('readonly', st => st.getAll())) || []; }
    catch(e){ bgIdbOk = false; }
  }
  return bgMemoryStore.slice();
}
async function localBgPut(item){
  if(bgIdbOk){
    try{ await bgIdbRun('readwrite', st => st.put(item)); return; }
    catch(e){ bgIdbOk = false; }
  }
  bgMemoryStore.push(item);
}
async function localBgDelete(id){
  if(bgIdbOk){
    try{ await bgIdbRun('readwrite', st => st.delete(id)); return; }
    catch(e){ bgIdbOk = false; }
  }
  bgMemoryStore = bgMemoryStore.filter(x => x.id !== id);
}

function shrinkImage(file, maxSide = 2200, quality = 0.85){
  return new Promise(resolve => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => resolve(b || file), 'image/jpeg', quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

async function refreshLocalBg(){
  bgLocalItems.forEach(it => URL.revokeObjectURL(it.url));
  const rows = (await localBgAll()).sort((a, b) => (a.added || 0) - (b.added || 0));
  bgLocalItems = rows.map(r => ({ id: r.id, url: URL.createObjectURL(r.blob) }));
  bgImageIds = bgLocalItems.map(it => it.id);
  bgImages = bgLocalItems.length ? bgLocalItems.map(it => it.url) : PROJECT_PHOTOS.slice();
  startBackgroundRotation();
  renderBgThumbs();
}

async function startLocalBgMode(){
  bgLocalMode = true;
  await refreshLocalBg();
}

async function uploadLocalBgFiles(files){
  const status = document.getElementById('bgAdminStatus');
  if(status) status.textContent = `Saving ${files.length} image${files.length > 1 ? 's' : ''}...`;
  let added = 0;
  for(const file of files){
    try{
      const blob = await shrinkImage(file);
      await localBgPut({ id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), blob, added: Date.now() + added });
      added++;
    }catch(e){}
  }
  await refreshLocalBg();
  if(status && added) status.textContent = `Added ${added} photo${added > 1 ? 's' : ''}.` + (bgIdbOk ? '' : ' (This browser blocks storage here, so they will clear when you close the page.)');
  const input = document.getElementById('bgFileInput');
  if(input) input.value = '';
}

// ================= BACKGROUND IMAGE ADMIN =================
function openBgAdmin(){
  document.getElementById('bgAdminOverlay').classList.remove('hidden');
  renderBgThumbs();
}
function closeBgAdmin(){
  document.getElementById('bgAdminOverlay').classList.add('hidden');
}

function renderBgThumbs(){
  const list = document.getElementById('bgImageList');
  const status = document.getElementById('bgAdminStatus');
  if(!list) return;
  if(bgLocalMode){
    status.textContent = bgLocalItems.length
      ? `${bgLocalItems.length} photo${bgLocalItems.length > 1 ? 's' : ''} rotating. Saved in this browser on this computer only.`
      : 'No photos added yet. Photos you add here are saved in this browser on this computer.';
    list.innerHTML = bgLocalItems.map(it => `
      <div class="bg-thumb">
        <img src="${it.url}" alt="">
        <button onclick="removeBgImage('${it.id}')" aria-label="Remove"><svg class="icon" style="font-size:0.6rem"><use href="#i-x-plain"/></svg></button>
      </div>
    `).join('');
    return;
  }
  if(!assetsRef || !dbRef){
    list.innerHTML = '';
    status.textContent = 'Loading…';
    return;
  }
  status.textContent = bgImageIds.length
    ? `${bgImageIds.length} photo${bgImageIds.length > 1 ? 's' : ''} rotating.`
    : 'No photos added yet — add some above.';
  list.innerHTML = bgImageIds.map(id => `
    <div class="bg-thumb">
      <img src="/_blob/${id}" alt="">
      <button onclick="removeBgImage('${id}')" aria-label="Remove"><svg class="icon" style="font-size:0.6rem"><use href="#i-x-plain"/></svg></button>
    </div>
  `).join('');
}

function handleBgUpload(fileList){
  const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
  if(files.length) uploadBgFiles(files);
}

async function uploadBgFiles(files){
  const status = document.getElementById('bgAdminStatus');
  if(bgLocalMode) return uploadLocalBgFiles(files);
  if(!assetsRef || !dbRef){
    if(status) status.textContent = 'Still connecting — try again in a moment.';
    return;
  }
  if(status) status.textContent = `Uploading ${files.length} image${files.length > 1 ? 's' : ''}...`;
  const newIds = [];
  for(const file of files){
    try{
      const res = await assetsRef.upload(file);
      newIds.push(res.id);
    }catch(e){
      if(status) status.textContent = 'One upload failed: ' + (e && e.code ? e.code : 'unknown error');
    }
  }
  if(newIds.length){
    const merged = bgImageIds.concat(newIds);
    try{
      await dbRef.doc('settings/background').set({ images: merged });
      if(status) status.textContent = `Added ${newIds.length} photo${newIds.length > 1 ? 's' : ''}.`;
    }catch(e){
      if(status) status.textContent = 'Could not save — try again.';
    }
  }
  const input = document.getElementById('bgFileInput');
  if(input) input.value = '';
}

async function removeBgImage(id){
  if(bgLocalMode){ await localBgDelete(id); await refreshLocalBg(); return; }
  if(!dbRef) return;
  const remaining = bgImageIds.filter(x => x !== id);
  try{
    await dbRef.doc('settings/background').set({ images: remaining });
    if(assetsRef) assetsRef.delete(id).catch(() => {});
  }catch(e){}
}

function wireBgDropzone(){
  const zone = document.getElementById('bgDropzone');
  if(!zone) return;
  ['dragenter','dragover'].forEach(evt => zone.addEventListener(evt, e => {
    e.preventDefault(); e.stopPropagation();
    zone.classList.add('drag-over');
  }));
  ['dragleave','drop'].forEach(evt => zone.addEventListener(evt, e => {
    e.preventDefault(); e.stopPropagation();
    zone.classList.remove('drag-over');
  }));
  zone.addEventListener('drop', e => {
    if(e.dataTransfer && e.dataTransfer.files) handleBgUpload(e.dataTransfer.files);
  });
}
wireBgDropzone();

// ================= MODULE ICON SIZE =================
const ICON_SIZES = { s: { box: '3.25rem', font: '1.4rem' }, m: { box: '4.25rem', font: '1.9rem' }, l: { box: '5.25rem', font: '2.4rem' } };
function applyIconSize(key){
  const cfg = ICON_SIZES[key] || ICON_SIZES.m;
  document.documentElement.style.setProperty('--icon-box', cfg.box);
  document.documentElement.style.setProperty('--icon-font', cfg.font);
  document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('active'));
  const active = document.getElementById('sizeBtn-' + key);
  if(active) active.classList.add('active');
  localSet('homelands_icon_size', key);
}
function setIconSize(key){
  applyIconSize(key);
  if(dbRef){ dbRef.doc('settings/ui').set({ iconSize: key }).catch(() => {}); }
}

function setActiveNav(moduleId){
  document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', (el.dataset.mod || null) === moduleId));
}

function navigateToHome(){
  currentModuleId = null; currentReportId = null; activeReportObj = null;
  document.getElementById('viewHome').classList.remove('hidden');
  document.getElementById('viewModuleReports').classList.add('hidden');
  document.getElementById('viewReportDetail').classList.add('hidden');
  document.getElementById('viewLeadSummary').classList.add('hidden');
  document.getElementById('viewAdsetGen').classList.add('hidden');
  setActiveNav(null);
  updateBreadcrumbs();
}

// modules that open their own page directly (no topics menu)
const DIRECT_MODULES = { adset:'adset_name_generator' };
function navigateToModule(moduleId){
  if(DIRECT_MODULES[moduleId]){ hideNavMega(true); navigateToReport(moduleId, DIRECT_MODULES[moduleId]); return; }
  const moduleObj = ENTERPRISE_MODULES.find(m => m.id === moduleId);
  if(!moduleObj) return;
  currentModuleId = moduleId; currentReportId = null; activeReportObj = null;

  hideNavMega(true);

  const reports = REPORTS_DATABASE[moduleId] || [];
  renderReportsGrid(reports, moduleObj);

  document.getElementById('viewHome').classList.add('hidden');
  document.getElementById('viewModuleReports').classList.remove('hidden');
  document.getElementById('viewReportDetail').classList.add('hidden');
  document.getElementById('viewLeadSummary').classList.add('hidden');
  document.getElementById('viewAdsetGen').classList.add('hidden');

  setActiveNav(moduleId);
  updateBreadcrumbs();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateToReport(moduleId, reportId){
  const moduleObj = ENTERPRISE_MODULES.find(m => m.id === moduleId);
  if(moduleObj) ['viewReportDetail', 'viewLeadSummary', 'viewAdsetGen'].forEach(id => document.getElementById(id).style.setProperty('--mod', MODULE_COLORS[moduleObj.style]));
  const reports = REPORTS_DATABASE[moduleId] || [];
  const report = reports.find(r => r.id === reportId);
  if(!moduleObj || !report) return;

  if(report.custom === 'adsetGen'){
    currentModuleId = moduleId; currentReportId = reportId; activeReportObj = null;
    ['viewHome','viewModuleReports','viewReportDetail','viewLeadSummary'].forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('viewAdsetGen').classList.remove('hidden');
    setActiveNav(moduleId);
    AG.open();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if(report.custom === 'leadAnalytics'){
    currentModuleId = moduleId; currentReportId = reportId; activeReportObj = null;
    ['viewHome','viewModuleReports','viewReportDetail','viewAdsetGen'].forEach(id => document.getElementById(id).classList.add('hidden'));
    document.getElementById('viewLeadSummary').classList.remove('hidden');
    setActiveNav(moduleId);
    LA.open();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  currentModuleId = moduleId; currentReportId = reportId;
  liveLoadToken++;
  setActiveNav(moduleId);

  document.getElementById('activeModuleBadge').textContent = moduleObj.title;
  document.getElementById('reportTitle').textContent = report.title;
  document.getElementById('reportDesc').textContent = report.hideDesc ? '' : report.description;
  document.getElementById('reportDesc').classList.toggle('hidden', !!report.hideDesc);
  document.getElementById('btnBackToModuleLabel').textContent = `Back to ${moduleObj.title}`;

  activeReportObj = report;
  document.getElementById('tableTitle').textContent = report.kind === 'summary' ? 'Summary' : 'Records';
  setReportSourceNote(null);
  if(report.live){
    activeReportObj = null;
    loadLiveReport(report);
  }else{
    buildInlineFilterRow(report.filters);
    applyFiltersAndRecalculate();
  }

  document.getElementById('viewHome').classList.add('hidden');
  document.getElementById('viewModuleReports').classList.add('hidden');
  document.getElementById('viewReportDetail').classList.remove('hidden');
  document.getElementById('viewLeadSummary').classList.add('hidden');
  document.getElementById('viewAdsetGen').classList.add('hidden');

  updateBreadcrumbs();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


// ================= LIVE: Leads Data Report from Supabase =================
let liveLoadToken = 0;
let liveReportMemo = { src: null, obj: null };
async function refreshLiveData(){
  if(LA.isLoading()) return;
  setReportSourceNote('busy', 'Refreshing from Supabase…');
  showTableMessage('Downloading the latest leads from Supabase…');
  await LA.refresh((n, t) => showTableMessage(`Downloading the latest leads from Supabase… ${n.toLocaleString()}${t != null ? ' / ' + t.toLocaleString() : ''} rows`));
}
function setReportSourceNote(kind, text, withSettings, withRefresh){
  const el = document.getElementById('reportSourceNote');
  if(!el) return;
  if(!kind){ el.classList.add('hidden'); el.innerHTML = ''; return; }
  el.classList.remove('hidden');
  el.innerHTML = `<span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold la-pill la-pill-${kind}">${escapeHtml(text)}</span>` +
    (withRefresh ? `<button onclick="refreshLiveData()" title="Download the latest leads from Supabase" class="px-3 py-1 btn-ghost rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"><svg class="icon"><use href="#i-reset"/></svg>Refresh</button>` : '') +
    (withSettings ? `<button onclick="LA.toggleConfigModal(true)" class="px-3 py-1 btn-ghost rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"><svg class="icon"><use href="#i-gear"/></svg>Supabase settings</button>` : '');
}
function prettyCol(c){
  return String(c).replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, ch => ch.toUpperCase());
}
function showTableMessage(msg){
  document.getElementById('tableHead').innerHTML = '';
  document.getElementById('tableFoot').innerHTML = '';
  document.getElementById('tableBody').innerHTML = `<tr><td class="px-5 py-10 text-center" style="color:var(--ink-soft)">${escapeHtml(msg)}</td></tr>`;
  document.getElementById('rowCountBadge').textContent = '';
}
function makeLiveLeadsReport(base, raw){
  const map = raw.map || {};
  const MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  const rows = raw.rows.map(r => {
    const p = map.date ? LA.parseDate(r[map.date]) : null;
    return { ...r, _d: p ? new Date(p.y, p.mo - 1, p.d) : null, _ym: p ? `${MON[p.mo - 1]} ${p.y}` : '', _k: p ? p.y * 100 + p.mo : 0 };
  }).sort((a, b) => (b._d || 0) - (a._d || 0));
  const distinct = col => [...new Set(rows.map(r => String(r[col] ?? '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const vf = (key, label, col, all) => col ? { key, label, kind:'value', field:col, options:[all, ...distinct(col)] } : null;
  const months = [...new Map(rows.filter(r => r._ym).map(r => [r._ym, r._k])).entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const filters = [
    DATE_RANGE('_d'),
    months.length ? { key:'month', label:'Month', kind:'value', field:'_ym', options:['All Months', ...months] } : null,
    vf('project', 'Project', map.project, 'All Projects'),
    vf('team', 'Team', map.team, 'All Teams'),
    vf('campaign', 'Campaign', map.campaign, 'All Campaigns'),
    vf('country', 'Country', map.final_country, 'All Countries')
  ].filter(Boolean);
  return { ...base, live:null, isLive:true, filters,
    columns: raw.cols.map(c => ({ key:c, label:prettyCol(c), fmt:'text' })),
    build(sel){ return applyRowFilters(rows, this.filters, sel); } };
}
async function loadLiveReport(report){
  const token = ++liveLoadToken;
  const fallback = (kind, msg, withSettings) => {
    if(token !== liveLoadToken) return;
    activeReportObj = report;
    setReportSourceNote(kind, msg, withSettings);
    buildInlineFilterRow(report.filters);
    applyFiltersAndRecalculate();
  };
  if(!LA.hasKey()){ fallback('warn', 'Sample data · add your Supabase key to see total_leads', true); return; }
  document.getElementById('inlineFilterRow').innerHTML = '';
  document.getElementById('activeFilterSummaryText').textContent = '';
  setReportSourceNote('busy', `Loading ${LA.viewName()} from Supabase…`);
  showTableMessage('Loading leads from Supabase…');
  try{
    const raw = await LA.getData({ onProgress: (n, t) => {
      if(token !== liveLoadToken) return;
      showTableMessage(`Loading leads from Supabase… ${n.toLocaleString()}${t != null ? ' / ' + t.toLocaleString() : ''} rows`);
    } });
    if(token !== liveLoadToken) return;
    if(liveReportMemo.src !== raw) liveReportMemo = { src: raw, obj: makeLiveLeadsReport(report, raw) };
    activeReportObj = liveReportMemo.obj;
    setReportSourceNote('ok', `Live · ${raw.view} · ${raw.rows.length.toLocaleString()} rows · loaded ${LA.whenText(raw.at)}`, false, true);
    buildInlineFilterRow(activeReportObj.filters);
    applyFiltersAndRecalculate();
  }catch(err){
    console.error(err);
    const blocked = /failed to fetch|networkerror|load failed|content security/i.test(err.message || '');
    fallback('err', blocked
      ? 'Supabase cannot be reached from this link · open the downloaded file for live data · showing sample data'
      : 'Supabase load failed: ' + String(err.message || err).slice(0, 120) + ' · showing sample data', !blocked);
  }
}
window.onSharedLeadsUpdated = window.onSupabaseSettingsSaved = () => {
  if(currentReportId && !document.getElementById('viewReportDetail').classList.contains('hidden')){
    const rep = (REPORTS_DATABASE[currentModuleId] || []).find(r => r.id === currentReportId);
    if(rep && rep.live) loadLiveReport(rep);
  }
};

function updateBreadcrumbs(){ /* nav tabs carry location now */ }

function renderModulesGrid(modules){
  const grid = document.getElementById('modulesGrid');
  grid.innerHTML = '';
  if(modules.length === 0){
    grid.innerHTML = `<div class="feature" style="grid-column:1/-1; cursor:default">No modules found.</div>`;
    return;
  }
  modules.forEach(mod => {
    const topics = (MODULE_TOPICS[mod.id] || []).map(t => t.title);
    const card = document.createElement('div');
    card.className = 'feature';
    card.style.setProperty('--i', modules.indexOf(mod));
    card.style.setProperty('--mod', MODULE_COLORS[mod.style] || 'var(--accent)');
    card.onclick = () => navigateToModule(mod.id);
    card.innerHTML = `
      <div class="module-icon-wrap wrap-${mod.style} flex items-center justify-center"><svg class="icon"><use href="#${mod.icon}"/></svg></div>
      <h3 class="font-display">${escapeHtml(mod.title)}</h3>
      <p>${escapeHtml(mod.description)}</p>
      ${topics.length ? `<div class="f-topics">${topics.slice(0, 3).map(escapeHtml).join(' · ')}${topics.length > 3 ? ' · …' : ''}</div>` : ''}
      <span class="f-more">${mod.reportCount} report${mod.reportCount === 1 ? '' : 's'} <svg class="icon"><use href="#i-chevron"/></svg></span>`;
    grid.appendChild(card);
  });
}

// Hero / strip photos come from the photos added with the image button
// skyline lights: a new random colour each time a light starts a new run
(function skyRunnerColours(){
  const COLORS = ['#f4b04a', '#5eead4', '#c4b5fd', '#fb7185', '#60a5fa', '#34d399', '#f472b6', '#facc15', '#fb923c', '#a3e635'];
  document.querySelectorAll('.sky-runner').forEach(g => {
    const pick = () => {
      const now = g.style.getPropertyValue('--c').trim();
      let c; do { c = COLORS[Math.floor(Math.random() * COLORS.length)]; } while(c === now);
      g.style.setProperty('--c', c);
    };
    pick();
    g.firstElementChild?.addEventListener('animationiteration', pick);
  });
})();
function renderHomeMedia(){
  document.querySelectorAll('.hero-media[data-photo]').forEach(box => {
    const n = bgImages.length;
    // the hero shows the photo after the one in the background, so the two never match
    const url = n ? bgImages[(bgCursor + 1 + (+box.dataset.photo || 0)) % n] : null;
    if(box.dataset.url === (url || '') && box.innerHTML) return;
    box.dataset.url = url || '';
    if(!url){
      box.innerHTML = `<div class="ph"><svg class="icon"><use href="#i-building"/></svg><span>Add project photos with the image button at the top</span></div>`;
      return;
    }
    box.querySelector('.ph')?.remove();
    const token = box._photoToken = (box._photoToken || 0) + 1;
    const img = new Image();
    img.alt = 'Home Lands project';
    img.className = 'hero-photo';
    img.onload = () => {
      if(box._photoToken !== token) return;                 // a newer photo was requested meanwhile
      const shown = box.querySelectorAll('img.hero-photo.show');
      box.appendChild(img);
      if(!shown.length){                                     // first photo: no crossfade
        img.classList.add('show', 'instant');
        box.querySelectorAll('img.hero-photo').forEach(o => { if(o !== img) o.remove(); });
        return;
      }
      requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add('show')));
      setTimeout(() => { if(box._photoToken === token) box.querySelectorAll('img.hero-photo').forEach(o => { if(o !== img) o.remove(); }); }, 1500);
    };
    img.src = url;
  });
}

function filterModules(){
  const query = document.getElementById('searchModulesInput').value.toLowerCase();
  const filtered = ENTERPRISE_MODULES.filter(m =>
    m.title.toLowerCase().includes(query) || m.description.toLowerCase().includes(query)
  );
  renderModulesGrid(filtered);
}

// Topics of a module, with each entry resolved to a real report or a "coming soon" placeholder
function moduleTopics(moduleId){
  const reports = REPORTS_DATABASE[moduleId] || [];
  const used = new Set();
  const topics = (MODULE_TOPICS[moduleId] || []).map(t => ({ ...t, items: t.reports.map(r => {
    if(typeof r === 'string'){
      const rep = reports.find(x => x.id === r);
      if(!rep) return null;
      used.add(r);
      return { id:rep.id, title:rep.title, description:rep.description, icon: rep.kind === 'summary' ? 'i-chart' : 'i-table' };
    }
    return { ...r, soon:true, icon:'i-doc' };
  }).filter(Boolean) }));
  const rest = reports.filter(r => !used.has(r.id));
  if(rest.length) topics.push({ title: topics.length ? 'Other reports' : 'All reports', icon:'i-doc',
    items: rest.map(rep => ({ id:rep.id, title:rep.title, description:rep.description, icon: rep.kind === 'summary' ? 'i-chart' : 'i-table' })) });
  return topics.filter(t => t.items.length);
}

// ================= TOP-BAR DROPDOWN =================
// Mouse on a module in the top bar -> its topics and reports drop down below the bar.
let navMegaMod = null, navMegaOpenT = null, navMegaCloseT = null;
const canHover = () => !window.matchMedia || window.matchMedia('(hover: hover)').matches;
function showNavMega(moduleId){
  const moduleObj = ENTERPRISE_MODULES.find(m => m.id === moduleId);
  if(!moduleObj) return;
  clearTimeout(navMegaCloseT);
  if(navMegaMod !== moduleId){
    renderReportsGrid(null, moduleObj, document.getElementById('navMegaBody'));
    navMegaMod = moduleId;
  }
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('mega-on', b.dataset.mod === moduleId));
  const el = document.getElementById('navMega');
  el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
}
function hideNavMega(now){
  clearTimeout(navMegaOpenT); clearTimeout(navMegaCloseT);
  const close = () => {
    const el = document.getElementById('navMega');
    if(!el) return;
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('.nav-item.mega-on').forEach(b => b.classList.remove('mega-on'));
  };
  if(now) close(); else navMegaCloseT = setTimeout(close, 220);
}
(function wireNavMega(){
  const mega = document.getElementById('navMega');
  document.querySelectorAll('.nav-item').forEach(b => {
    b.addEventListener('mouseenter', () => {
      if(!canHover()) return;
      clearTimeout(navMegaOpenT); clearTimeout(navMegaCloseT);
      if(!b.dataset.mod || DIRECT_MODULES[b.dataset.mod]){ hideNavMega(true); return; }   // Home / direct modules: no dropdown
      const open = mega.classList.contains('open');
      navMegaOpenT = setTimeout(() => showNavMega(b.dataset.mod), open ? 60 : 140);
    });
    b.addEventListener('mouseleave', () => { clearTimeout(navMegaOpenT); hideNavMega(); });
    b.addEventListener('click', () => hideNavMega(true));
  });
  mega.addEventListener('mouseenter', () => clearTimeout(navMegaCloseT));
  mega.addEventListener('mouseleave', () => hideNavMega());
  mega.addEventListener('click', e => { if(e.target.closest('[data-report]')) hideNavMega(true); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape') hideNavMega(true); });
})();

const MODULE_COLORS = { a:'#1e3a72', b:'#f4792b', c:'#0d9488', d:'#7c3aed', e:'#be123c', f:'#b45309', g:'#db2777' };
let mmHoverTimer = null;
function renderReportsGrid(reports, moduleObj, box = document.getElementById('reportsMenu')){
  const topics = moduleTopics(moduleObj.id);
  if(!topics.length){
    box.innerHTML = `<div class="mm" style="display:block"><div class="mm-empty">No reports in this module yet.</div></div>`;
    return;
  }
  box.innerHTML = `
    <div class="mm" style="--mod:${MODULE_COLORS[moduleObj.style] || 'var(--gold)'}">
      <div class="mm-side" role="tablist" aria-label="${escapeHtml(moduleObj.title)} topics">
        ${topics.map((t, i) => `
          <button type="button" class="mm-topic" role="tab" data-topic="${i}">
            <svg class="icon"><use href="#${t.icon || 'i-doc'}"/></svg>
            <span>${escapeHtml(t.title)}</span>
            <span class="mm-count">${t.items.length}</span>
          </button>`).join('')}
      </div>
      <div class="mm-main" role="tabpanel"><div class="mm-head"><h3></h3><span></span></div><div class="mm-grid"></div></div>
    </div>`;

  const show = i => {
    const t = topics[i];
    box.querySelectorAll('.mm-topic').forEach(b => { const on = +b.dataset.topic === i; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
    box.querySelector('.mm-head h3').textContent = t.title;
    const ready = t.items.filter(x => !x.soon).length;
    box.querySelector('.mm-head span').textContent = `${ready} report${ready === 1 ? '' : 's'}` + (ready < t.items.length ? ` · ${t.items.length - ready} coming soon` : '');
    const grid = box.querySelector('.mm-grid');
    grid.innerHTML = t.items.map(it => it.soon
      ? `<div class="mm-item soon"><h4><svg class="icon"><use href="#${it.icon}"/></svg>${escapeHtml(it.title)} <span class="mm-soon">Soon</span></h4><p>${escapeHtml(it.description || '')}</p></div>`
      : `<button type="button" class="mm-item" data-report="${escapeHtml(it.id)}"><h4><svg class="icon"><use href="#${it.icon}"/></svg>${escapeHtml(it.title)}</h4><p>${escapeHtml(it.description || '')}</p></button>`).join('');
    grid.classList.remove('mm-swap'); void grid.offsetWidth; grid.classList.add('mm-swap');
    grid.querySelectorAll('[data-report]').forEach(b => b.onclick = () => navigateToReport(moduleObj.id, b.dataset.report));
  };

  box.querySelectorAll('.mm-topic').forEach(b => {
    const i = +b.dataset.topic;
    // hover opens the topic (short delay so crossing other topics on the way to the reports doesn't switch)
    b.addEventListener('mouseenter', () => { clearTimeout(mmHoverTimer); mmHoverTimer = setTimeout(() => { if(!b.classList.contains('active')) show(i); }, 90); });
    b.addEventListener('mouseleave', () => clearTimeout(mmHoverTimer));
    b.addEventListener('click', () => { clearTimeout(mmHoverTimer); if(!b.classList.contains('active')) show(i); });
    b.addEventListener('focus', () => { if(!b.classList.contains('active')) show(i); });
  });
  show(0);
}

function buildInlineFilterRow(filters){
  if(typeof closeDateRangePicker === 'function' && DRP.idx !== null) closeDateRangePicker();
  const container = document.getElementById('inlineFilterRow');
  container.innerHTML = '';
  filters.forEach((f, idx) => {
    if(f.kind === 'daterange'){
      dateRangeState[idx] = { from:'', to:'' };
      const w = document.createElement('div');
      w.className = 'flex flex-col gap-1';
      w.innerHTML = `
      <label class="text-[11px] font-semibold uppercase tracking-wider" style="color:var(--ink-soft)">${f.label}</label>
      <button type="button" id="filter_control_${idx}" onclick="openDateRangePicker(${idx}, this)" class="drp-trigger w-full px-3 py-1.5 rounded-lg text-xs font-medium text-left flex items-center gap-2">
        <svg class="icon shrink-0" style="color:var(--accent)"><use href="#i-calendar"/></svg><span class="truncate flex-1">All dates</span><span style="color:var(--ink-soft)">▾</span>
      </button>`;
      container.appendChild(w);
      return;
    }
    const wrapper = document.createElement('div');
    wrapper.className = 'flex flex-col gap-1';
    const optionsHtml = f.options.map(opt => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join('');
    wrapper.innerHTML = `
      <label class="text-[11px] font-semibold uppercase tracking-wider" style="color:var(--ink-soft)">${f.label}</label>
      <select id="filter_control_${idx}" onchange="applyFiltersAndRecalculate()" class="w-full px-3 py-1.5 rounded-lg text-xs font-medium focus:outline-none">
        ${optionsHtml}
      </select>`;
    container.appendChild(wrapper);
  });
  const search = document.getElementById('tableSearchInput');
  if(search) search.value = '';
}

// ================= DATE RANGE PICKER (one box → calendar, pick start then end) =================
const dateRangeState = {};
const DRP = { idx:null, anchor:null, from:'', to:'', hover:'', view:null };
const DRP_MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function setDateRange(idx, from, to){
  dateRangeState[idx] = { from, to };
  const btn = document.getElementById(`filter_control_${idx}`);
  if(btn){
    btn.querySelector('span').textContent = dateRangeText({ from, to }) || 'All dates';
    btn.classList.toggle('active', !!(from || to));
  }
}
function drpPresets(){
  const t = new Date(); t.setHours(0,0,0,0);
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const y = t.getFullYear(), m = t.getMonth();
  return [
    ['Today', t, t], ['Yesterday', add(t,-1), add(t,-1)],
    ['Last 7 days', add(t,-6), t], ['Last 30 days', add(t,-29), t],
    ['This month', new Date(y, m, 1), t], ['Last month', new Date(y, m-1, 1), new Date(y, m, 0)],
    ['This year', new Date(y, 0, 1), t], ['All dates', null, null]
  ].map(([label, a, b]) => ({ label, from: a ? ymd(a) : '', to: b ? ymd(b) : '' }));
}
function openDateRangePicker(idx, anchor){
  const cur = dateRangeState[idx] || { from:'', to:'' };
  if(DRP.idx === idx && !document.getElementById('drp').classList.contains('hidden')){ closeDateRangePicker(); return; }
  Object.assign(DRP, { idx, anchor, from:cur.from, to:cur.to, hover:'' });
  const base = cur.from ? ymdToDate(cur.from) : new Date();
  const twoMonths = window.innerWidth >= 700;
  DRP.view = new Date(base.getFullYear(), base.getMonth() - (twoMonths && !cur.from ? 1 : 0), 1);
  renderDateRangePicker();
  document.getElementById('drp').classList.remove('hidden');
  positionDateRangePicker();
}
function closeDateRangePicker(){ document.getElementById('drp').classList.add('hidden'); DRP.idx = null; }
function positionDateRangePicker(){
  const pop = document.getElementById('drp'), r = DRP.anchor.getBoundingClientRect();
  const w = pop.offsetWidth, vw = document.documentElement.clientWidth;
  let left = r.left + window.scrollX;
  if(left + w > window.scrollX + vw - 12) left = Math.max(window.scrollX + 12, window.scrollX + vw - 12 - w);
  pop.style.left = left + 'px';
  pop.style.top = (r.bottom + window.scrollY + 6) + 'px';
}
function drpMonthHTML(first){
  const y = first.getFullYear(), m = first.getMonth();
  const startDow = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  const today = ymd(new Date());
  const lo = DRP.from, hi = DRP.to || (DRP.from && DRP.hover ? DRP.hover : '');
  const [a, b] = lo && hi && hi < lo ? [hi, lo] : [lo, hi];
  let cells = '';
  for(let i = 0; i < startDow; i++) cells += '<span></span>';
  for(let d = 1; d <= days; d++){
    const k = ymd(new Date(y, m, d));
    const cls = ['drp-day'];
    if(k === today) cls.push('today');
    if(a && b && k > a && k < b) cls.push('in-range');
    if(k === a) cls.push('start');
    if(k === b || (k === a && !b)) cls.push('end');
    cells += `<button type="button" class="${cls.join(' ')}" data-d="${k}">${d}</button>`;
  }
  return `<div class="drp-month"><div class="drp-title">${DRP_MON[m]} ${y}</div>
    <div class="drp-grid drp-dow"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div>
    <div class="drp-grid">${cells}</div></div>`;
}
function renderDateRangePicker(){
  const pop = document.getElementById('drp');
  const twoMonths = window.innerWidth >= 700;
  const v = DRP.view, next = new Date(v.getFullYear(), v.getMonth() + 1, 1);
  const presets = drpPresets().map(p => {
    const on = p.from === DRP.from && p.to === DRP.to;
    return `<button type="button" class="drp-preset${on ? ' active' : ''}" data-from="${p.from}" data-to="${p.to}">${p.label}</button>`;
  }).join('');
  const sel = DRP.from ? dateRangeText({ from:DRP.from, to:DRP.to || DRP.from }) : 'Select a start date';
  const hint = DRP.from && !DRP.to ? 'now select the end date' : '';
  pop.innerHTML = `
    <div class="drp-body">
      <div class="drp-presets">${presets}</div>
      <div class="drp-cal">
        <div class="drp-nav">
          <button type="button" class="drp-arrow" data-nav="-1" aria-label="Previous month">‹</button>
          <button type="button" class="drp-arrow" data-nav="1" aria-label="Next month">›</button>
        </div>
        <div class="drp-months">${drpMonthHTML(v)}${twoMonths ? drpMonthHTML(next) : ''}</div>
      </div>
    </div>
    <div class="drp-foot">
      <div class="drp-sel"><strong>${escapeHtml(sel)}</strong> <span>${hint}</span></div>
      <div class="flex gap-2">
        <button type="button" class="px-3 py-1.5 btn-ghost rounded-lg text-xs font-semibold" data-act="clear">Clear</button>
        <button type="button" class="px-4 py-1.5 btn-primary rounded-lg text-xs font-semibold" data-act="apply" ${DRP.from ? '' : 'disabled style="opacity:.5"'}>Apply</button>
      </div>
    </div>`;
}
function applyDateRangePick(from, to){
  const idx = DRP.idx;
  closeDateRangePicker();
  setDateRange(idx, from, to);
  applyFiltersAndRecalculate();
}
(function wireDateRangePicker(){
  const pop = document.createElement('div');
  pop.id = 'drp'; pop.className = 'drp hidden';
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Choose date range');
  document.body.appendChild(pop);
  pop.addEventListener('click', e => {
    e.stopPropagation();
    const t = e.target.closest('button'); if(!t) return;
    if(t.dataset.nav){ DRP.view = new Date(DRP.view.getFullYear(), DRP.view.getMonth() + Number(t.dataset.nav), 1); renderDateRangePicker(); return; }
    if(t.classList.contains('drp-preset')){ applyDateRangePick(t.dataset.from, t.dataset.to); return; }
    if(t.dataset.act === 'clear'){ applyDateRangePick('', ''); return; }
    if(t.dataset.act === 'apply'){ if(DRP.from) applyDateRangePick(DRP.from, DRP.to || DRP.from); return; }
    if(t.dataset.d){
      const d = t.dataset.d;
      if(!DRP.from || DRP.to){ DRP.from = d; DRP.to = ''; }
      else if(d < DRP.from){ DRP.to = DRP.from; DRP.from = d; }
      else DRP.to = d;
      DRP.hover = '';
      renderDateRangePicker();
    }
  });
  pop.addEventListener('mouseover', e => {
    const t = e.target.closest('.drp-day');
    if(t && DRP.from && !DRP.to && DRP.hover !== t.dataset.d){ DRP.hover = t.dataset.d; renderDateRangePicker(); }
  });
  document.addEventListener('click', e => {
    if(DRP.idx === null) return;
    if(e.target.closest('#drp') || e.target.closest('.drp-trigger')) return;
    closeDateRangePicker();
  });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && DRP.idx !== null) closeDateRangePicker(); });
  window.addEventListener('resize', () => { if(DRP.idx !== null){ renderDateRangePicker(); positionDateRangePicker(); } });
})();

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
}

function resetReportFilters(){
  if(!activeReportObj) return;
  activeReportObj.filters.forEach((f, idx) => {
    if(f.kind === 'daterange'){ setDateRange(idx, '', ''); return; }
    const el = document.getElementById(`filter_control_${idx}`);
    if(el) el.selectedIndex = 0;
  });
  const search = document.getElementById('tableSearchInput');
  if(search) search.value = '';
  applyFiltersAndRecalculate();
  showToast('Filters reset', 'info');
}

function currentSelections(){
  const sel = {};
  activeReportObj.filters.forEach((f, idx) => {
    if(f.kind === 'daterange'){ sel[f.key] = { ...(dateRangeState[idx] || { from:'', to:'' }) }; return; }
    const el = document.getElementById(`filter_control_${idx}`);
    sel[f.key] = el ? el.value : f.options[0];
  });
  return sel;
}

function applyFiltersAndRecalculate(){
  if(!activeReportObj) return;
  const sel = currentSelections();
  const active = activeReportObj.filters
    .map(f => f.kind === 'daterange' ? (dateRangeText(sel[f.key]) ? `${f.label}: ${dateRangeText(sel[f.key])}` : '') : (sel[f.key] !== f.options[0] ? `${f.label}: ${sel[f.key]}` : ''))
    .filter(Boolean);
  document.getElementById('activeFilterSummaryText').textContent = active.length ? active.join(' | ') : 'Showing all data';

  let rows = activeReportObj.build(sel);
  const q = (document.getElementById('tableSearchInput')?.value || '').trim().toLowerCase();
  if(q){
    rows = rows.filter(r => activeReportObj.columns.some(c => String(r[c.key] ?? '').toLowerCase().includes(q)));
  }
  activeDisplayedData = rows;
  renderSummaryTable(activeReportObj.columns, rows);
}

function fmtValue(v, fmt){
  if(v === null || v === undefined || v === '') return '-';
  if(fmt === 'int') return Math.round(v).toLocaleString();
  if(fmt === 'dec') return Number(v).toLocaleString(undefined, { minimumFractionDigits:1, maximumFractionDigits:1 });
  if(fmt === 'pct') return Number(v).toFixed(1) + '%';
  if(fmt === 'rs') return 'Rs ' + Math.round(v).toLocaleString();
  if(typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

function computeTotals(columns, rows){
  const sums = {};
  columns.forEach(c => { if(c.fmt !== 'text') sums[c.key] = rows.reduce((s, r) => s + (Number(r[c.key]) || 0), 0); });
  const totals = {};
  columns.forEach((c, i) => {
    if(i === 0){ totals[c.key] = 'Total'; return; }
    if(!c.total){ totals[c.key] = null; return; }
    if(c.total === 'sum') totals[c.key] = sums[c.key];
    else if(c.total === 'avg') totals[c.key] = rows.length ? sums[c.key] / rows.length : 0;
    else if(typeof c.total === 'object'){
      const num = sums[c.total.num] || 0, den = sums[c.total.den] || 0;
      totals[c.key] = den ? (c.total.ratio ? num / den : num / den * 100) : 0;
    }
  });
  return totals;
}

let rowRenderLimit = 1000;
function showMoreRows(){ rowRenderLimit += 2000; renderSummaryTable(activeReportObj.columns, activeDisplayedData, true); }
function renderSummaryTable(columns, dataRows, keepLimit){
  if(!keepLimit) rowRenderLimit = 1000;
  const tHead = document.getElementById('tableHead');
  const tBody = document.getElementById('tableBody');
  const tFoot = document.getElementById('tableFoot');
  const countBadge = document.getElementById('rowCountBadge');

  tHead.innerHTML = ''; tBody.innerHTML = ''; tFoot.innerHTML = '';
  countBadge.textContent = `${dataRows.length.toLocaleString()} ${dataRows.length === 1 ? 'row' : 'rows'}`;

  const trHead = document.createElement('tr');
  columns.forEach(c => {
    const th = document.createElement('th');
    th.className = 'px-5 py-3 whitespace-nowrap' + (c.fmt !== 'text' ? ' text-right' : '');
    th.textContent = c.label;
    trHead.appendChild(th);
  });
  tHead.appendChild(trHead);

  if(!dataRows.length){
    tBody.innerHTML = `<tr><td colspan="${columns.length}" class="px-5 py-10 text-center" style="color:var(--ink-soft)">No records match these filters.</td></tr>`;
    return;
  }

  const frag = document.createDocumentFragment();
  dataRows.slice(0, rowRenderLimit).forEach(row => {
    const tr = document.createElement('tr');
    tr.className = 'hover-row transition-colors';
    columns.forEach((c, colIdx) => {
      const td = document.createElement('td');
      td.className = 'px-5 py-3 whitespace-nowrap font-medium' + (c.fmt !== 'text' ? ' text-right tabular-nums' : '');
      td.textContent = fmtValue(row[c.key], c.fmt);
      if(colIdx === 0) td.classList.add('font-bold');
      tr.appendChild(td);
    });
    frag.appendChild(tr);
  });
  tBody.appendChild(frag);
  if(dataRows.length > rowRenderLimit){
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="${columns.length}" class="px-5 py-4 text-xs" style="color:var(--ink-soft)">Showing ${rowRenderLimit.toLocaleString()} of ${dataRows.length.toLocaleString()} rows. Use the filters or search to narrow it down — Download Excel includes every row.
      <button onclick="showMoreRows()" class="ml-2 px-3 py-1 btn-ghost rounded-lg font-semibold">Show more</button></td>`;
    tBody.appendChild(tr);
  }

  if(!columns.some(c => c.total)) return;
  const totals = computeTotals(columns, dataRows);
  const trFoot = document.createElement('tr');
  columns.forEach((c, i) => {
    const td = document.createElement('td');
    td.className = 'px-5 py-3.5 whitespace-nowrap' + (c.fmt !== 'text' ? ' text-right tabular-nums' : '');
    td.textContent = i === 0 ? 'Total' : (totals[c.key] === null ? '' : fmtValue(totals[c.key], c.fmt));
    trFoot.appendChild(td);
  });
  tFoot.appendChild(trFoot);
}

// Save a generated file: through the claude.ai viewer when the page runs there, else a normal browser download.
async function saveFile(filename, blob){
  if(typeof claude !== 'undefined' && claude.use){
    let d = null;
    try{ d = await claude.use('downloads'); }catch(e){ d = null; }
    if(d){
      try{ await d.save({ filename, data: blob }); return 'saved'; }
      catch(e){
        const code = e && e.code;
        if(code === 'declined') return 'declined';
        if(code === 'rate_limited') throw new Error('Another download is waiting for your answer.');
        if(!['unavailable','not_granted','capability_disabled','capability_removed'].includes(code)) throw new Error((e && e.message) || 'Download failed');
      }
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return 'saved';
}

async function exportToExcel(){
  if(!activeReportObj) return;
  if(!activeDisplayedData.length){ showToast('Nothing to download for these filters.', 'info'); return; }
  try{
    const sel = currentSelections();
    const cols = activeReportObj.columns;
    const aoa = [
      [`HOMELANDS REPORT: ${activeReportObj.title.toUpperCase()}`],
      [`Module: ${document.getElementById('activeModuleBadge').textContent}`],
      [`Generated On: ${new Date().toLocaleString()}`],
      ...activeReportObj.filters.map(f => [`${f.label}:`, f.kind === 'daterange' ? (dateRangeText(sel[f.key]) || 'All dates') : sel[f.key]]),
      [],
      cols.map(c => c.label),
      ...activeDisplayedData.map(r => cols.map(c => {
        const v = r[c.key];
        if(c.fmt === 'pct' || c.fmt === 'dec') return Number(Number(v).toFixed(1));
        return v ?? '';
      }))
    ];
    if(cols.some(c => c.total)){
      const t = computeTotals(cols, activeDisplayedData);
      aoa.push(cols.map((c, i) => i === 0 ? 'Total' : (t[c.key] === null ? '' : (c.fmt === 'pct' || c.fmt === 'dec' ? Number(t[c.key].toFixed(1)) : t[c.key]))));
    }
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = cols.map(c => ({ wch: Math.max(c.label.length + 4, 16) }));
    XLSX.utils.book_append_sheet(wb, ws, activeReportObj.title.slice(0, 31));
    const fileName = `${activeReportObj.id}_${new Date().toISOString().split('T')[0]}.xlsx`;
    const out = XLSX.write(wb, { bookType:'xlsx', type:'array' });
    const res = await saveFile(fileName, new Blob([out], { type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    if(res === 'saved') showToast(`Downloaded ${fileName}`, 'success');
  }catch(err){
    console.error(err);
    showToast('Export failed.', 'error');
  }
}


function showToast(message, type = 'success'){
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  const icons = {
    success: 'i-check',
    error: 'i-x',
    info: 'i-info'
  };
  toast.className = 'toast pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-xs font-semibold';
  toast.innerHTML = `<svg class="icon"><use href="#${icons[type] || icons.success}"/></svg><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}
