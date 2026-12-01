// ================= EVENT =================
// Event module: menu topics (reports coming soon).

registerModule({
  module: { id:'event', title:'Event', icon:'i-calendar', tag:'Events', style:'f', description:'Event leads, attendance and results.' },

  // reports: filters (built from the data), columns {key,label,fmt,total}, and build(sel) -> rows
  reports: [],

  // menu topics: 'report_id' = a real report; { title, description } = coming soon
  topics: [
    { title:'Event Leads', icon:'i-user', reports:[
      { title:'Event Lead Summary', description:'Leads collected at each event.' }] },
    { title:'Attendance', icon:'i-users', reports:[
      { title:'Event Attendance', description:'Registered vs attended visitors.' }] },
    { title:'Results', icon:'i-chart', reports:[
      { title:'Event Results', description:'Bookings and sales from each event.' }] }
  ]
});
