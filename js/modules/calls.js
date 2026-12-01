// ================= CALLS =================
// Calls module: reports and menu topics.

registerModule({
  module: { id:'calls', title:'Calls', icon:'i-phone', tag:'Call Center', style:'b', description:'Incoming and outgoing calls, answer rates and talk time.' },

  // reports: filters (built from the data), columns {key,label,fmt,total}, and build(sel) -> rows
  reports: [
    { id:'call_summary', kind:'summary', title:'Call Summary', description:'Calls per agent with answer rate and talk time.',
      filters:[F.date(), F.project('calls'), F.value('type', 'Call Type', 'calls', 'type', 'All Types')],
      columns:[
        { key:'agent', label:'Agent', fmt:'text' },
        { key:'total', label:'Total Calls', fmt:'int', total:'sum' },
        { key:'incoming', label:'Incoming', fmt:'int', total:'sum' },
        { key:'outgoing', label:'Outgoing', fmt:'int', total:'sum' },
        { key:'answered', label:'Answered', fmt:'int', total:'sum' },
        { key:'missed', label:'Missed / Busy', fmt:'int', total:'sum' },
        { key:'rate', label:'Answer Rate (%)', fmt:'pct', total:{ num:'answered', den:'total' } },
        { key:'talk', label:'Talk Time (Mins)', fmt:'dec', total:'sum' },
        { key:'avg', label:'Avg Call (Mins)', fmt:'dec', total:{ num:'talk', den:'answered', ratio:true } }
      ],
      build(sel){
        const rows = applyRowFilters(DATA.calls, this.filters, sel);
        return [...groupBy(rows, 'agent')].map(([agent, g]) => {
          const answered = count(g, r => r.status === 'Answered');
          const talk = g.reduce((s, r) => s + r.duration, 0);
          return { agent, total:g.length, incoming:count(g, r => r.type === 'Incoming'), outgoing:count(g, r => r.type === 'Outgoing'),
            answered, missed:g.length - answered, rate:pct(answered, g.length), talk, avg:answered ? talk / answered : 0 };
        }).sort((a, b) => b.total - a.total);
      } },
    { id:'call_data_report', kind:'detail', title:'Call Data Report', description:'Every call with time, customer, agent, type and duration.',
      filters:[F.date(), F.agent('calls'), F.value('type', 'Call Type', 'calls', 'type', 'All Types'), F.value('status', 'Call Status', 'calls', 'status', 'All Statuses'), F.project('calls')],
      columns:[
        { key:'date', label:'Date', fmt:'text' }, { key:'time', label:'Time', fmt:'text' },
        { key:'customer', label:'Customer', fmt:'text' }, { key:'phone', label:'Phone', fmt:'text' },
        { key:'agent', label:'Agent', fmt:'text' }, { key:'type', label:'Type', fmt:'text' },
        { key:'status', label:'Status', fmt:'text' }, { key:'duration', label:'Duration (Mins)', fmt:'dec', total:'sum' },
        { key:'project', label:'Project', fmt:'text' }
      ],
      build(sel){ return applyRowFilters(DATA.calls, this.filters, sel); } }
  ],

  // menu topics: 'report_id' = a real report; { title, description } = coming soon
  topics: [
    { title:'Call Summary', icon:'i-chart', reports:['call_summary'] },
    { title:'Call Data', icon:'i-table', reports:['call_data_report'] },
    { title:'Agent Performance', icon:'i-headset', reports:[
      { title:'Talk Time by Agent', description:'Daily talk time and answer rate per agent.' }] },
    { title:'Missed Calls', icon:'i-phone', reports:[
      { title:'Missed Call Follow-up', description:'Missed calls not yet called back.' }] }
  ]
});
