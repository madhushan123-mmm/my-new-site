// ================= V3 =================
// Only index-v3.html loads this file (after app.js). It adds the 2026 layout on top of the shared site code:
// sidebar, breadcrumbs, Home page (pinned + recent reports, figures, module cards), and the Ctrl K search.
// Report pages, Lead Summary, AdSet Generator, filters and Excel all still come from app.js and js/modules/*.js.

const V3 = (function(){
  const $ = id => document.getElementById(id);
  const esc = s => escapeHtml(s == null ? '' : s);
  const store = {
    get(k, f){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; }catch(e){ return f; } },
    set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  };
  const PIN_KEY = 'hl3_pins', RECENT_KEY = 'hl3_recent', SIDE_KEY = 'hl3_side';
  const DEFAULT_PINS = ['leads:lead_summary', 'leads:leads_data_report', 'calls:call_summary', 'customers:customer_birthdays'];

  const colorOf = m => (m && MODULE_COLORS[m.style]) || '#b8860b';
  const modById = id => ENTERPRISE_MODULES.find(m => m.id === id);
  const repOf = (mid, rid) => (REPORTS_DATABASE[mid] || []).find(r => r.id === rid);
  const repIcon = r => r.custom === 'adsetGen' ? 'i-sparkles' : r.kind === 'summary' ? 'i-chart' : 'i-table';
  const icon = (id, cls = '') => `<svg class="icon ${cls}"><use href="#${id}"/></svg>`;
  const qIc = (m, ic) => `<span class="q-ic" style="--mod:${colorOf(m)}">${icon(ic)}</span>`;

  // ---------- pins + recents ----------
  const validKey = k => { const [m, r] = String(k).split(':'); return !!repOf(m, r); };
  const getPins = () => { const p = store.get(PIN_KEY, null); return (Array.isArray(p) ? p : DEFAULT_PINS).filter(validKey); };
  const getRecent = () => (store.get(RECENT_KEY, []) || []).filter(x => x && validKey(x.k));
  function pushRecent(mid, rid){
    const k = `${mid}:${rid}`;
    const list = getRecent().filter(x => x.k !== k);
    list.unshift({ k, t: Date.now() });
    store.set(RECENT_KEY, list.slice(0, 1));
  }
  function togglePin(){
    if(!currentModuleId || !currentReportId) return;
    const k = `${currentModuleId}:${currentReportId}`;
    const pins = getPins();
    const on = pins.includes(k);
    store.set(PIN_KEY, on ? pins.filter(x => x !== k) : [k, ...pins]);
    showToast(on ? 'Removed from pinned reports' : 'Pinned to Home', 'info');
    syncPin();
  }
  function clearRecent(){ store.set(RECENT_KEY, []); renderLists(); }

  const ago = t => {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if(s < 60) return 'just now';
    if(s < 3600) return `${Math.floor(s / 60)} min ago`;
    if(s < 86400) return `${Math.floor(s / 3600)} h ago`;
    const d = Math.floor(s / 86400);
    return d === 1 ? 'yesterday' : `${d} days ago`;
  };
  function qItem(k, sub){
    const [mid, rid] = k.split(':');
    const m = modById(mid), r = repOf(mid, rid);
    return `<button type="button" class="q-item" onclick="navigateToReport('${mid}','${rid}')">
      ${qIc(m, repIcon(r))}
      <span class="q-txt"><b>${esc(r.title)}</b><small>${esc(m.title)}${sub ? ' · ' + esc(sub) : ''}</small></span>
      ${icon('i-chevron', 'q-go')}</button>`;
  }
  function renderLists(){
    const pins = getPins(), rec = getRecent();
    $('v3Pinned').innerHTML = pins.length ? pins.slice(0, 5).map(k => qItem(k)).join('')
      : `<div class="q-empty">No pinned reports yet. Open a report and press the star in the top bar to keep it here.</div>`;
    $('v3Recent').innerHTML = rec.length ? rec.slice(0, 1).map(x => qItem(x.k, ago(x.t))).join('')
      : `<div class="q-empty">Reports you open will show up here, so you can get back to them in one click.</div>`;
    $('v3ClearRecent').hidden = !rec.length;
  }

  // ---------- sidebar ----------
  function renderSide(){
    $('v3SideMods').innerHTML = ENTERPRISE_MODULES.map(m => {
      const reps = (REPORTS_DATABASE[m.id] || []).filter(r => r.custom !== 'adsetGen');
      const n = m.reportCount || 0;
      return `<button type="button" class="side-link nav-item" data-mod="${m.id}" style="--mod:${colorOf(m)}" onclick="navigateToModule('${m.id}')" title="${esc(m.title)}">
          <span class="side-ic">${icon(m.icon)}</span><span class="side-txt">${esc(m.title)}</span><span class="side-count">${n}</span>
        </button>
        ${reps.length > 1 ? `<div class="side-sub" style="--mod:${colorOf(m)}">${reps.map(r =>
          `<button type="button" data-rep="${r.id}" onclick="navigateToReport('${m.id}','${r.id}')">${esc(r.title)}</button>`).join('')}</div>` : ''}`;
    }).join('');
  }
  const shell = () => $('shell');
  function toggleCollapse(){ const c = shell().classList.toggle('collapsed'); store.set(SIDE_KEY, c ? 'collapsed' : 'open'); }
  function openSide(){ shell().classList.add('side-open'); }
  function closeSide(){ shell().classList.remove('side-open'); }

  // ---------- Home: greeting ----------
  function renderGreeting(){
    const now = new Date(), h = now.getHours();
    $('v3Hello').textContent = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    $('v3Date').textContent = now.toLocaleDateString(undefined, { weekday:'long', day:'numeric', month:'long', year:'numeric' });
    const n = typeof PROJECT_PHOTOS !== 'undefined' ? PROJECT_PHOTOS.length : 0;
    if(n) $('v3PhotoNote').textContent = 'Reports for all our projects, ready to filter and download.';
  }

  // ---------- Home: figures (from the sample records in core.js) ----------
  function spark(vals){
    const w = 120, h = 40, max = Math.max(...vals), min = Math.min(...vals), span = max - min || 1;
    const pts = vals.map((v, i) => [i * w / (vals.length - 1), h - 3 - (v - min) / span * (h - 6)]);
    const line = pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <polygon class="ar" points="0,${h} ${line} ${w},${h}"/><polyline class="ln" points="${line}"/></svg>`;
  }
  function renderKpis(){
    const DAY = 86400000, T = DATA.today;
    const end = new Date(T.getTime() + DAY), a = new Date(end - 30 * DAY), b = new Date(end - 60 * DAY);
    const win = (rows, from, to) => rows.filter(r => r._d >= from && r._d < to);
    const months = [...Array(12)].map((_, i) => { const s = new Date(T.getFullYear(), T.getMonth() - 11 + i, 1); return [s, new Date(s.getFullYear(), s.getMonth() + 1, 1)]; });
    const byMonth = (rows, fn) => months.map(([s, e]) => fn(win(rows, s, e)));

    const relRate = g => { const done = g.filter(r => r.relevancy !== 'Pending'); return pct(count(done, r => r.relevancy === 'Relevant'), done.length); };
    const ansRate = g => pct(count(g, r => r.status === 'Answered'), g.length);
    const sales = g => g.reduce((s, r) => s + r.value, 0);
    const rs = v => v >= 1e9 ? `Rs ${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `Rs ${(v / 1e6).toFixed(1)}M` : `Rs ${Math.round(v).toLocaleString()}`;
    const yearAgo = new Date(end - 365 * DAY);

    const L = DATA.leads, C = DATA.calls, K = DATA.customers;
    const tiles = [
      { mod:'leads', label:'New leads', val:win(L, a, end).length, prev:win(L, b, a).length, fmt:v => v.toLocaleString(), sub:'last 30 days', series:byMonth(L, g => g.length), go:"navigateToReport('leads','lead_summary')" },
      { mod:'relevancy', label:'Relevant leads', val:relRate(win(L, a, end)), prev:relRate(win(L, b, a)), fmt:v => v.toFixed(1) + '%', sub:'of checked leads', series:byMonth(L, relRate), pts:true, go:"navigateToModule('relevancy')" },
      { mod:'calls', label:'Calls answered', val:ansRate(win(C, a, end)), prev:ansRate(win(C, b, a)), fmt:v => v.toFixed(1) + '%', sub:`${win(C, a, end).length.toLocaleString()} calls`, series:byMonth(C, ansRate), pts:true, go:"navigateToReport('calls','call_summary')" },
      { mod:'customers', label:'Sales value', val:sales(win(K, yearAgo, end)), prev:null, fmt:rs, sub:`${win(K, yearAgo, end).length} units · 12 months`, series:byMonth(K, sales), go:"navigateToModule('customers')" }
    ];
    $('v3Kpis').innerHTML = tiles.map(t => {
      const m = modById(t.mod);
      let delta = '';
      if(t.prev != null && (t.prev || t.val)){
        const d = t.pts ? t.val - t.prev : (t.prev ? (t.val - t.prev) / t.prev * 100 : 100);
        const up = d >= 0;
        delta = `<span class="delta ${up ? 'up' : 'down'}" title="Compared with the 30 days before">${icon(up ? 'i-arrow-up' : 'i-arrow-down')}${Math.abs(d).toFixed(1)}${t.pts ? ' pts' : '%'}</span>`;
      }
      return `<button type="button" class="tile kpi text-left" style="--mod:${colorOf(m)}" onclick="${t.go}">
        <div class="kpi-top">${qIc(m, m ? m.icon : 'i-chart')}${esc(t.label)}</div>
        <div class="kpi-val">${t.fmt(t.val)}</div>
        <div class="kpi-sub">${delta}<span>${esc(t.sub)}</span></div>
        ${spark(t.series)}</button>`;
    }).join('');
  }

  // ---------- Home: module cards ----------
  function renderModules(){
    let ready = 0;
    $('v3Modules').innerHTML = ENTERPRISE_MODULES.map((m, i) => {
      const topics = moduleTopics(m.id);
      const items = topics.flatMap(t => t.items);
      const live = items.filter(x => !x.soon).length || m.reportCount || 0;
      const total = Math.max(items.length, live);
      ready += live;
      return `<div class="tile mod" role="button" tabindex="0" style="--mod:${colorOf(m)}; --i:${i}" onclick="navigateToModule('${m.id}')" onkeydown="if(event.key==='Enter')navigateToModule('${m.id}')">
        <div class="mod-top">${qIc(m, m.icon)}<span class="mod-tagline">${esc(m.tag || '')}</span></div>
        <h3>${esc(m.title)}</h3>
        <p>${esc(m.description)}</p>
        ${topics.length ? `<div class="mod-topics">${topics.slice(0, 4).map(t => `<span>${esc(t.title)}</span>`).join('')}</div>` : ''}
        <div class="mod-foot"><span>${live ? `${live} ready` : 'Coming soon'}${total > live ? ` · ${total - live} soon` : ''}</span>
          <span class="mod-bar" aria-hidden="true"><i style="width:${total && live ? Math.max(4, live / total * 100) : 0}%"></i></span>${icon('i-chevron')}</div>
      </div>`;
    }).join('');
    $('v3ModCount').textContent = `${ENTERPRISE_MODULES.length} modules · ${ready} reports ready`;
  }

  // ---------- module page header ----------
  function renderModHead(){
    const m = modById(currentModuleId);
    if(!m) return;
    const items = moduleTopics(m.id).flatMap(t => t.items);
    const live = items.filter(x => !x.soon).length;
    $('v3ModHead').style.setProperty('--mod', colorOf(m));
    $('v3ModHead').innerHTML = `${qIc(m, m.icon)}
      <div><div class="eyebrow">${esc(m.tag || 'Module')}</div><h1>${esc(m.title)}</h1><p>${esc(m.description)}</p></div>
      <div class="stats"><div><b>${live}</b><small>Ready</small></div><div><b>${items.length - live}</b><small>Coming soon</small></div></div>`;
  }

  // ---------- breadcrumbs, pin button, sidebar state ----------
  function visibleView(){
    return ['viewHome', 'viewModuleReports', 'viewReportDetail', 'viewLeadSummary', 'viewAdsetGen'].find(id => { const el = $(id); return el && !el.classList.contains('hidden'); });
  }
  function syncPin(){
    const btn = $('v3PinBtn');
    const onReport = !!(currentModuleId && currentReportId && visibleView() !== 'viewModuleReports' && visibleView() !== 'viewHome');
    btn.hidden = !onReport;
    if(!onReport) return;
    const on = getPins().includes(`${currentModuleId}:${currentReportId}`);
    btn.classList.toggle('pinned', on);
    btn.setAttribute('aria-label', on ? 'Unpin this report' : 'Pin this report');
    btn.title = on ? 'Unpin from Home' : 'Pin this report to Home';
  }
  function sync(){
    const view = visibleView();
    const m = modById(currentModuleId);
    const r = m && currentReportId ? repOf(m.id, currentReportId) : null;
    const parts = [`<button type="button" onclick="navigateToHome()">Home</button>`];
    if(m && view !== 'viewHome'){
      const direct = typeof DIRECT_MODULES !== 'undefined' && DIRECT_MODULES[m.id];
      if(r && view !== 'viewModuleReports' && !direct) parts.push(`<button type="button" onclick="navigateToModule('${m.id}')">${esc(m.title)}</button>`);
      parts.push(`<span class="here">${esc(r && view !== 'viewModuleReports' ? r.title : m.title)}</span>`);
    }else{
      parts[0] = `<span class="here">Home</span>`;
    }
    $('v3Crumbs').innerHTML = parts.join(`<span class="sep">${icon('i-chevron')}</span>`);

    document.querySelectorAll('.side-sub button').forEach(b => b.classList.toggle('current', b.dataset.rep === currentReportId && view === 'viewReportDetail' || (b.dataset.rep === currentReportId && view === 'viewLeadSummary')));
    if(view === 'viewModuleReports') renderModHead();
    if(view === 'viewReportDetail' && m) $('v3RepModule').textContent = m.title;
    if(view === 'viewHome') renderLists();
    document.title = (r && view !== 'viewModuleReports' ? r.title : m && view !== 'viewHome' ? m.title : 'Home') + ' · HomeLands Data Center';
    syncPin();
    closeSide();
  }

  // run v3 after every page change made by app.js (works for links, menus and the search)
  const after = (name, fn) => {
    const orig = window[name];
    if(typeof orig !== 'function') return;
    window[name] = function(...args){ const out = orig.apply(this, args); try{ fn(...args); }catch(e){ console.error(e); } return out; };
  };
  after('navigateToHome', () => sync());
  after('navigateToModule', () => sync());
  after('navigateToReport', (mid, rid) => { if(repOf(mid, rid)) pushRecent(mid, rid); sync(); });

  // ---------- Ctrl K search ----------
  let cmdItems = [], cmdSel = 0;
  const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = (hay, ws) => ws.every(w => hay.includes(w));
  const mark = (text, ws) => {
    let out = esc(text);
    ws.forEach(w => { const re = new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'); out = out.replace(re, '<mark>$1</mark>'); });
    return out;
  };
  function allEntries(){
    const list = [];
    ENTERPRISE_MODULES.forEach(m => {
      moduleTopics(m.id).forEach(t => t.items.forEach(it => {
        const r = it.soon ? null : repOf(m.id, it.id);
        list.push({ group: it.soon ? 'Coming soon' : 'Reports', m, title: it.title, sub: `${m.title} · ${t.title}`, desc: it.description || '',
          icon: it.soon ? 'i-doc' : repIcon(r || {}), soon: !!it.soon, run: it.soon ? null : () => navigateToReport(m.id, it.id), key: it.soon ? null : `${m.id}:${it.id}` });
      }));
      if(DIRECT_MODULES[m.id] && !list.some(x => x.key === `${m.id}:${DIRECT_MODULES[m.id]}`)){
        list.push({ group:'Reports', m, title:m.title, sub:m.tag || '', desc:m.description, icon:m.icon, run:() => navigateToModule(m.id), key:`${m.id}:${DIRECT_MODULES[m.id]}` });
      }
      list.push({ group:'Modules', m, title:m.title, sub:`${m.reportCount || 0} reports`, desc:m.description, icon:m.icon, run:() => navigateToModule(m.id) });
    });
    list.push({ group:'Actions', title:'Switch light / dark theme', sub:'Appearance', icon:'i-moon', run:() => toggleTheme() });
    list.push({ group:'Actions', title:'Go to Home', sub:'Navigation', icon:'i-house', run:() => navigateToHome() });
    if(typeof LA !== 'undefined' && LA.toggleConfigModal) list.push({ group:'Actions', title:'Supabase connection settings', sub:'Live leads data', icon:'i-gear', run:() => LA.toggleConfigModal(true) });
    return list;
  }
  function renderCmd(){
    const q = $('cmdkInput').value.trim(), ws = words(q);
    const all = allEntries();
    let shown;
    if(!ws.length){
      const recent = getRecent().slice(0, 1).map(x => all.find(e => e.key === x.k)).filter(Boolean).map(e => ({ ...e, group:'Recent' }));
      shown = [...recent, ...all.filter(e => e.group === 'Modules'), ...all.filter(e => e.group === 'Actions')];
    }else{
      const order = { Reports:0, Modules:1, Actions:2, 'Coming soon':3 };
      shown = all.filter(e => hit(`${e.title} ${e.sub} ${e.desc}`.toLowerCase(), ws))
        .map(e => ({ e, s: order[e.group] * 10 + (e.title.toLowerCase().startsWith(ws[0]) ? 0 : hit(e.title.toLowerCase(), ws) ? 1 : 2) }))
        .sort((x, y) => x.s - y.s).map(x => x.e);
    }
    cmdItems = shown.filter(e => !e.soon);
    cmdSel = Math.min(cmdSel, Math.max(0, cmdItems.length - 1));
    if(!shown.length){ $('cmdkList').innerHTML = `<div class="cmdk-empty">No reports match “${esc(q)}”.</div>`; return; }
    let html = '', grp = '', idx = 0;
    shown.forEach(e => {
      if(e.group !== grp){ grp = e.group; html += `<div class="cmdk-group">${esc(grp)}</div>`; }
      const i = e.soon ? -1 : idx++;
      html += `<button type="button" class="cmdk-item${e.soon ? ' soon' : ''}${i === cmdSel ? ' sel' : ''}" ${e.soon ? 'disabled' : `data-i="${i}" role="option" aria-selected="${i === cmdSel}"`}>
        ${qIc(e.m, e.icon)}<span class="q-txt"><b>${mark(e.title, ws)}</b><small>${mark(e.soon ? e.sub + ' · Soon' : e.sub, ws)}</small></span>
        ${e.soon ? '' : icon('i-enter', 'q-go')}</button>`;
    });
    $('cmdkList').innerHTML = html;
  }
  function moveSel(d){
    if(!cmdItems.length) return;
    cmdSel = (cmdSel + d + cmdItems.length) % cmdItems.length;
    $('cmdkList').querySelectorAll('.cmdk-item[data-i]').forEach(b => { const on = +b.dataset.i === cmdSel; b.classList.toggle('sel', on); b.setAttribute('aria-selected', on); if(on) b.scrollIntoView({ block:'nearest' }); });
  }
  function runSel(i = cmdSel){ const e = cmdItems[i]; if(!e) return; closeCmd(); e.run(); }
  function openCmd(){
    closeSide();
    $('cmdk').hidden = false;
    $('cmdkInput').value = ''; cmdSel = 0; renderCmd();
    requestAnimationFrame(() => $('cmdkInput').focus());
  }
  function closeCmd(){ $('cmdk').hidden = true; }

  (function wire(){
    $('cmdkInput').addEventListener('input', () => { cmdSel = 0; renderCmd(); });
    $('cmdkInput').addEventListener('keydown', e => {
      if(e.key === 'ArrowDown'){ e.preventDefault(); moveSel(1); }
      else if(e.key === 'ArrowUp'){ e.preventDefault(); moveSel(-1); }
      else if(e.key === 'Enter'){ e.preventDefault(); runSel(); }
    });
    $('cmdkList').addEventListener('click', e => { const b = e.target.closest('.cmdk-item[data-i]'); if(b) runSel(+b.dataset.i); });
    $('cmdkList').addEventListener('mousemove', e => { const b = e.target.closest('.cmdk-item[data-i]'); if(b && +b.dataset.i !== cmdSel) moveSel(+b.dataset.i - cmdSel); });
    document.addEventListener('keydown', e => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'){ e.preventDefault(); $('cmdk').hidden ? openCmd() : closeCmd(); }
      else if(e.key === '/' && !typing && $('cmdk').hidden){ e.preventDefault(); openCmd(); }
      else if(e.key === 'Escape'){ if(!$('cmdk').hidden) closeCmd(); else closeSide(); }
    });
    if(store.get(SIDE_KEY, 'open') === 'collapsed') shell().classList.add('collapsed');
    // keep the Recent times fresh while the Home page stays open
    setInterval(() => { if(visibleView() === 'viewHome' && $('cmdk').hidden) renderLists(); }, 60000);
  })();

  // first paint (app.js fills the photo card and the hidden module grid on window load)
  window.addEventListener('load', () => {
    renderSide(); renderGreeting(); renderKpis(); renderModules(); renderLists();
    setActiveNav(null); sync();
  });

  return { openCmd, closeCmd, togglePin, clearRecent, toggleCollapse, openSide, closeSide };
})();
