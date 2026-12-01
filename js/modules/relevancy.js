// ================= RELEVANCY =================
// Relevancy module: reports and menu topics.

registerModule({
  module: { id:'relevancy', title:'Relevancy', icon:'i-target', tag:'Quality', style:'c', description:'Relevant vs not relevant leads and the reasons.' },

  // reports: filters (built from the data), columns {key,label,fmt,total}, and build(sel) -> rows
  reports: [
    { id:'relevancy_summary', kind:'summary', title:'Relevancy Summary', description:'Relevant, not relevant and pending leads per project.',
      filters:[F.date(), F.source('leads'), F.agent('leads')],
      columns:[
        { key:'project', label:'Project', fmt:'text' },
        { key:'total', label:'Total Leads', fmt:'int', total:'sum' },
        { key:'relevant', label:'Relevant', fmt:'int', total:'sum' },
        { key:'notRelevant', label:'Not Relevant', fmt:'int', total:'sum' },
        { key:'pending', label:'Pending', fmt:'int', total:'sum' },
        { key:'rate', label:'Relevancy (%)', fmt:'pct', total:{ num:'relevant', den:'total' } },
        { key:'topReason', label:'Top Not-Relevant Reason', fmt:'text' }
      ],
      build(sel){
        const rows = applyRowFilters(DATA.leads, this.filters, sel);
        return [...groupBy(rows, 'project')].map(([project, g]) => {
          const relevant = count(g, r => r.relevancy === 'Relevant');
          const reasons = [...groupBy(g.filter(r => r.relevancy === 'Not Relevant'), 'reason')].sort((a, b) => b[1].length - a[1].length);
          return { project, total:g.length, relevant, notRelevant:count(g, r => r.relevancy === 'Not Relevant'),
            pending:count(g, r => r.relevancy === 'Pending'), rate:pct(relevant, g.length), topReason:reasons.length ? reasons[0][0] : '-' };
        }).sort((a, b) => b.total - a.total);
      } },
    { id:'relevancy_report', kind:'detail', title:'Relevancy Report', description:'Each lead with its relevancy result and reason.',
      filters:[F.date(), F.project('leads'), F.value('relevancy', 'Relevancy', 'leads', 'relevancy', 'All Results'), F.value('reason', 'Reason', 'leads', 'reason', 'All Reasons'), F.agent('leads')],
      columns:[
        { key:'id', label:'Lead ID', fmt:'text' }, { key:'date', label:'Date', fmt:'text' },
        { key:'name', label:'Name', fmt:'text' }, { key:'phone', label:'Phone', fmt:'text' },
        { key:'project', label:'Project', fmt:'text' }, { key:'source', label:'Source', fmt:'text' },
        { key:'relevancy', label:'Relevancy', fmt:'text' }, { key:'reason', label:'Reason', fmt:'text' },
        { key:'agent', label:'Agent', fmt:'text' }
      ],
      build(sel){ return applyRowFilters(DATA.leads, this.filters, sel); } }
  ],

  // menu topics: 'report_id' = a real report; { title, description } = coming soon
  topics: [
    { title:'Relevancy Summary', icon:'i-chart', reports:['relevancy_summary'] },
    { title:'Lead Relevancy', icon:'i-table', reports:['relevancy_report'] },
    { title:'Reasons', icon:'i-alert', reports:[
      { title:'Not-Relevant Reasons', description:'Most common reasons by project and source.' }] }
  ]
});
