// ================= ADSET =================
// AdSet Generator module: team picker, filters and ad set name generator.

// ---------- page ----------
addModuleView(`
    <!-- ADSET NAME GENERATOR -->
    <section id="viewAdsetGen" class="hidden space-y-5 mod-accent">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button onclick="AG.back()" class="self-start inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-ghost font-semibold text-xs active:scale-95">
          <svg class="icon" style="font-size:10px"><use href="#i-arrow-left"/></svg><span id="agBackLabel">Back</span>
        </button>
      </div>

      <div id="agPickHead" class="ag-pick-head">
        <div class="eyebrow text-xs">AdSet Generator</div>
        <h2 class="ag-pick-title">Select your team</h2>
        <p>Choose a team to open the ad set filters.</p>
      </div>
      <div class="ag-tabs" role="tablist" aria-label="Team" id="agTabs"></div>

      <form id="agForm" class="card p-5 space-y-4 hidden" onsubmit="event.preventDefault(); AG.generate()">
        <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider border-b pb-2" style="color:var(--ink-soft); border-color:var(--border)">
          <svg class="icon" style="color:var(--accent)"><use href="#i-sliders"/></svg><span>Filters</span>
        </div>
        <div class="ag-grid">
          <label class="ag-field"><span>Team name</span><input id="agTeam" type="text" readonly tabindex="-1"></label>
          <label class="ag-field"><span>Project</span><select id="agProject"></select></label>
          <label class="ag-field"><span>Objective</span><select id="agObjective"></select></label>
          <label class="ag-field"><span>Region</span><select id="agRegion" onchange="AG.fillCountries()"></select></label>
          <label class="ag-field"><span>Country name</span><select id="agCountry" onchange="AG.fillIso()"></select></label>
          <label class="ag-field"><span>ISO code (auto)</span><input id="agIso" type="text" readonly tabindex="-1" placeholder="Pick a country"></label>
          <label class="ag-field ag-wide"><span>Audience / custom tag</span><input id="agTag" type="text" maxlength="40" placeholder="e.g. Lookalike 1%, Retargeting, Doctors"></label>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t" style="border-color:var(--border)">
          <div class="text-xs" style="color:var(--ink-soft)">Format: <code class="ag-format">TEAM_PROJECT_OBJECTIVE_REGION_ISO_TAG</code></div>
          <div class="flex gap-2">
            <button type="button" onclick="AG.reset()" class="px-4 py-2 btn-ghost rounded-xl text-xs font-semibold">Clear</button>
            <button type="submit" class="px-5 py-2 btn-primary rounded-xl text-xs font-semibold inline-flex items-center gap-2"><svg class="icon"><use href="#i-sparkles"/></svg>Submit</button>
          </div>
        </div>
      </form>

      <div id="agResult" class="card p-5 hidden">
        <div class="text-[11px] font-semibold uppercase tracking-wider mb-2" style="color:var(--ink-soft)">Ad set name</div>
        <div class="ag-result-row">
          <code id="agName" class="ag-name"></code>
          <button type="button" onclick="AG.copy(document.getElementById('agName').textContent, this)" class="px-4 py-2 btn-primary rounded-xl text-xs font-semibold inline-flex items-center gap-2 shrink-0"><svg class="icon"><use href="#i-doc"/></svg><span>Copy</span></button>
        </div>
      </div>

      <div id="agHistoryCard" class="card p-5 hidden">
        <div class="flex items-center justify-between mb-2">
          <div class="text-[11px] font-semibold uppercase tracking-wider" style="color:var(--ink-soft)">Recent names · <span id="agHistTeam"></span></div>
          <button type="button" onclick="AG.clearHistory()" class="text-xs font-semibold" style="color:var(--ink-soft)">Clear list</button>
        </div>
        <div id="agHistory" class="ag-history"></div>
      </div>
    </section>
`);

registerModule({
  module: { id:'adset', title:'AdSet Generator', icon:'i-sparkles', tag:'Marketing', style:'g', description:'Build ad set names, audiences and upload sheets for campaigns.' },

  // reports: filters (built from the data), columns {key,label,fmt,total}, and build(sel) -> rows
  reports: [
    { id:'adset_name_generator', kind:'tool', custom:'adsetGen', title:'Ad Set Name Generator',
      description:'Pick a team, fill the filters and get a ready-to-copy ad set name.', filters:[], columns:[] }
  ],

  // menu topics: 'report_id' = a real report; { title, description } = coming soon
  topics: [
    { title:'Ad Set Builder', icon:'i-sparkles', reports:[
      'adset_name_generator'] },
    { title:'Audiences', icon:'i-users', reports:[
      { title:'Audience Presets', description:'Saved target audiences by project and country.' }] },
    { title:'Bulk Export', icon:'i-download', reports:[
      { title:'Bulk Ad Set Sheet', description:'Download many ad sets as Excel for Ads Manager upload.' }] }
  ]
});

// ================= ADSET NAME GENERATOR =================
// Name format: TEAM_PROJECT_OBJECTIVE_REGION_ISO_TAG (tag left out when empty). Edit the lists below to change the choices.
const AG = (function(){
  const TEAMS = [
    { code:'D01', color:'#16a34a' },
    { code:'D02', color:'#db2777' },
    { code:'D03', color:'#2563eb' }
  ];
  const PROJECTS = ['Bayfonte','Pentara','Waterdale','Oceana','Canterbury','Crest','Cressida','Greendale','Fedora','Serene Heights','Nova','Port City','Common','Event'];
  const OBJECTIVES = ['Leads','Messages','Traffic','Awareness','Engagement','Sales'];
  const REGIONS = [
    { name:'Sri Lanka', code:'LOCAL', countries:[['Sri Lanka','LK']] },
    { name:'Dubai region', code:'DUBAI', countries:[['United Arab Emirates','AE'],['Qatar','QA'],['Saudi Arabia','SA'],['Oman','OM'],['Bahrain','BH'],['Kuwait','KW']] },
    { name:'Oceania region', code:'OCEANIA', countries:[['Australia','AU'],['New Zealand','NZ']] },
    { name:'Europe region', code:'EUROPE', countries:[['United Kingdom','GB'],['Italy','IT'],['Germany','DE'],['France','FR'],['Switzerland','CH'],['Netherlands','NL'],['Belgium','BE'],['Sweden','SE'],['Norway','NO'],['Denmark','DK'],['Finland','FI'],['Ireland','IE'],['Austria','AT'],['Spain','ES'],['Portugal','PT'],['Cyprus','CY']] },
    { name:'Other countries', code:'OTHER', countries:[['Canada','CA'],['United States','US'],['Japan','JP'],['South Korea','KR'],['Singapore','SG'],['Maldives','MV'],['Israel','IL']] }
  ];
  const HIST_KEY = 'homelands_adset_history';
  let team = null, built = false;
  const $ = id => document.getElementById(id);
  const opts = (list, ph) => `<option value="">${ph}</option>` + list.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
  const clean = v => String(v || '').trim().toUpperCase().replace(/%/g, 'PCT').replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  function build(){
    if(built) return; built = true;
    $('agProject').innerHTML = opts(PROJECTS, 'Select project');
    $('agObjective').innerHTML = opts(OBJECTIVES, 'Select objective');
    $('agRegion').innerHTML = `<option value="">Select region</option>` + REGIONS.map(r => `<option value="${r.code}">${escapeHtml(r.name)}</option>`).join('');
    fillCountries();
    $('agForm').addEventListener('input', e => e.target.closest('.ag-field')?.classList.remove('invalid'));
    $('agForm').addEventListener('change', e => e.target.closest('.ag-field')?.classList.remove('invalid'));
  }
  // no team yet: big team cards. Team picked: small tabs (to switch) + the filters.
  function renderTabs(){
    const picking = !team;
    $('agTabs').classList.toggle('picking', picking);
    $('agTabs').classList.toggle('hidden', !picking);   // after a team is chosen, no switching here (use Back to teams)
    $('agPickHead').classList.toggle('hidden', !picking);
    $('agForm').classList.toggle('hidden', picking);
    $('agBackLabel').textContent = picking ? 'Back to Home' : 'Back to teams';
    $('agTabs').innerHTML = TEAMS.map((t, i) => `<button type="button" role="tab" aria-selected="${t.code === team}" class="ag-tab${t.code === team ? ' active' : ''}" style="--team:${t.color}; --i:${i}" onclick="AG.setTeam('${t.code}')">
      <span class="dot"></span><span class="ag-tab-code">${t.code}</span>${picking ? '<span class="ag-tab-sub">Generate ad set names</span><svg class="icon ag-tab-go"><use href="#i-chevron"/></svg>' : ''}</button>`).join('');
    $('agTeam').value = team || '';
  }
  function setTeam(code){
    const first = !team;
    team = code; renderTabs(); $('agResult').classList.add('hidden'); renderHistory();
    if(first) $('agForm').scrollIntoView({ behavior:'smooth', block:'nearest' });
  }
  function back(){
    if(team){ team = null; reset(); renderTabs(); renderHistory(); window.scrollTo({ top:0, behavior:'smooth' }); }
    else navigateToHome();
  }
  function fillCountries(){
    const r = REGIONS.find(x => x.code === $('agRegion').value);
    $('agCountry').innerHTML = r ? opts(r.countries.map(c => c[0]), 'Select country') : '<option value="">Select a region first</option>';
    if(r && r.countries.length === 1) $('agCountry').value = r.countries[0][0];
    fillIso();
  }
  function fillIso(){
    const r = REGIONS.find(x => x.code === $('agRegion').value);
    const c = r && r.countries.find(x => x[0] === $('agCountry').value);
    $('agIso').value = c ? c[1] : '';
  }
  function generate(){
    const need = ['agProject', 'agObjective', 'agRegion', 'agCountry'];
    const missing = need.filter(id => !$(id).value);
    need.forEach(id => $(id).closest('.ag-field').classList.toggle('invalid', missing.includes(id)));
    if(missing.length){ showToast('Please fill the highlighted filters.', 'info'); return; }
    const name = [team, clean($('agProject').value), clean($('agObjective').value), $('agRegion').value, $('agIso').value, clean($('agTag').value)]
      .filter(Boolean).join('_');
    $('agName').textContent = name;
    $('agResult').classList.remove('hidden');
    const n = $('agName'); n.style.animation = 'none'; void n.offsetWidth; n.style.animation = '';
    addHistory(name);
  }
  function reset(){
    $('agForm').reset(); $('agTeam').value = team || ''; fillCountries();
    document.querySelectorAll('#agForm .invalid').forEach(f => f.classList.remove('invalid'));
    $('agResult').classList.add('hidden');
  }
  async function copy(text, btn){
    try{ await navigator.clipboard.writeText(text); }
    catch(e){ const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try{ document.execCommand('copy'); }catch(_){} t.remove(); }
    showToast('Copied: ' + text, 'success');
    if(btn){ const lbl = btn.querySelector('span'); if(lbl){ const old = lbl.textContent; lbl.textContent = 'Copied'; setTimeout(() => lbl.textContent = old, 1400); } }
  }
  // recent names, kept in this browser per team
  const readHist = () => { try{ return JSON.parse(localStorage.getItem(HIST_KEY) || '{}'); }catch(e){ return {}; } };
  const writeHist = h => { try{ localStorage.setItem(HIST_KEY, JSON.stringify(h)); }catch(e){} };
  function addHistory(name){
    const h = readHist(), list = (h[team] || []).filter(x => x.name !== name);
    list.unshift({ name, at: Date.now() }); h[team] = list.slice(0, 10); writeHist(h); renderHistory();
  }
  function renderHistory(){
    const list = team ? (readHist()[team] || []) : [];
    $('agHistoryCard').classList.toggle('hidden', !list.length);
    $('agHistTeam').textContent = team;
    $('agHistory').innerHTML = list.map(x => `<div class="ag-hist-row"><code>${escapeHtml(x.name)}</code><small>${new Date(x.at).toLocaleString(undefined, { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}</small><button type="button" data-name="${escapeHtml(x.name)}" onclick="AG.copy(this.dataset.name)">Copy</button></div>`).join('');
  }
  function clearHistory(){ const h = readHist(); delete h[team]; writeHist(h); renderHistory(); }
  function open(){ build(); team = null; reset(); renderTabs(); renderHistory(); }
  return { open, back, setTeam, fillCountries, fillIso, generate, reset, copy, clearHistory };
})();
