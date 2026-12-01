// ================= MASTER =================
// Master Data module: reports and menu topics.

registerModule({
  module: { id:'master', title:'Master Data', icon:'i-database', tag:'Master', style:'e', description:'Every project in one place: units, leads, calls and sales.' },

  // reports: filters (built from the data), columns {key,label,fmt,total}, and build(sel) -> rows
  reports: [
    { id:'project_wise_data', kind:'summary', title:'All Project Wise Data', description:'Units, leads, relevancy, calls, customers and sales for every project.',
      filters:[F.date(), F.value('location', 'Location', 'customers', 'city', 'All Locations')],
      columns:[
        { key:'project', label:'Project', fmt:'text' }, { key:'location', label:'Location', fmt:'text' },
        { key:'units', label:'Total Units', fmt:'int', total:'sum' },
        { key:'sold', label:'Sold Units', fmt:'int', total:'sum' },
        { key:'available', label:'Available', fmt:'int', total:'sum' },
        { key:'leads', label:'Total Leads', fmt:'int', total:'sum' },
        { key:'relevant', label:'Relevant Leads', fmt:'int', total:'sum' },
        { key:'calls', label:'Total Calls', fmt:'int', total:'sum' },
        { key:'customers', label:'Customers', fmt:'int', total:'sum' },
        { key:'sales', label:'Sales Value (Rs)', fmt:'rs', total:'sum' }
      ],
      build(sel){
        const loc = sel.location;
        return PROJECTS.filter(p => !loc || loc === 'All Locations' || p.location === loc).map(p => {
          const leads = DATA.leads.filter(r => r.project === p.name && inDateRange(r._d, sel.date));
          const calls = DATA.calls.filter(r => r.project === p.name && inDateRange(r._d, sel.date));
          const custAll = DATA.customers.filter(c => c.project === p.name);
          const cust = custAll.filter(c => inDateRange(c._d, sel.date));
          const sold = Math.min(p.units, custAll.length);
          return { project:p.name, location:p.location, units:p.units, sold, available:p.units - sold,
            leads:leads.length, relevant:count(leads, r => r.relevancy === 'Relevant'), calls:calls.length,
            customers:cust.length, sales:cust.reduce((s, c) => s + c.value, 0) };
        });
      } }
  ],

  // menu topics: 'report_id' = a real report; { title, description } = coming soon
  topics: [
    { title:'Projects', icon:'i-building', reports:['project_wise_data'] },
    { title:'Units', icon:'i-layers', reports:[
      { title:'Unit Availability', description:'Sold and available units per project.' }] }
  ]
});

// Location options come from the project list, not customer cities
REPORTS_DATABASE.master[0].filters[1].options = ['All Locations', ...[...new Set(PROJECTS.map(p => p.location))].sort()];
