// ================= CUSTOMERS =================
// Customer Data module: reports and menu topics.

registerModule({
  module: { id:'customers', title:'Customer Data', icon:'i-users', tag:'CRM', style:'d', description:'Customer details, purchases and birthdays.' },

  // reports: filters (built from the data), columns {key,label,fmt,total}, and build(sel) -> rows
  reports: [
    { id:'customer_details', kind:'detail', title:'Total Customer Data Details', description:'All customers with contact, project, unit and purchase value.',
      filters:[F.date('Purchase Date'), F.project('customers'), F.value('city', 'City', 'customers', 'city', 'All Cities')],
      columns:[
        { key:'id', label:'Customer ID', fmt:'text' }, { key:'name', label:'Name', fmt:'text' },
        { key:'phone', label:'Phone', fmt:'text' }, { key:'email', label:'Email', fmt:'text' },
        { key:'city', label:'City', fmt:'text' }, { key:'project', label:'Project', fmt:'text' },
        { key:'unit', label:'Unit', fmt:'text' }, { key:'purchaseDate', label:'Purchase Date', fmt:'text' },
        { key:'value', label:'Purchase Value (Rs)', fmt:'rs', total:'sum' }
      ],
      build(sel){ return applyRowFilters(DATA.customers, this.filters, sel); } },
    { id:'customer_birthdays', kind:'detail', title:'Customer Birthdays', description:'Upcoming customer birthdays, soonest first.',
      filters:[
        { key:'month', label:'Birthday Month', kind:'custom', options:['All Months','This Month','Next Month', ...MONTHS] },
        F.project('customers')
      ],
      columns:[
        { key:'name', label:'Name', fmt:'text' }, { key:'phone', label:'Phone', fmt:'text' },
        { key:'birthday', label:'Birthday', fmt:'text' }, { key:'dobText', label:'Date of Birth', fmt:'text' },
        { key:'turning', label:'Turning', fmt:'int' }, { key:'daysUntil', label:'Days Until', fmt:'int' },
        { key:'project', label:'Project', fmt:'text' }, { key:'unit', label:'Unit', fmt:'text' }
      ],
      build(sel){
        const t = DATA.today;
        let wantMonth = null;
        if(sel.month === 'This Month') wantMonth = t.getMonth();
        else if(sel.month === 'Next Month') wantMonth = (t.getMonth() + 1) % 12;
        else if(MONTHS.includes(sel.month)) wantMonth = MONTHS.indexOf(sel.month);
        return applyRowFilters(DATA.customers, this.filters, sel)
          .filter(c => wantMonth === null || c._dob.getMonth() === wantMonth)
          .map(c => {
            const nb = nextBirthday(c._dob);
            const d = c._dob;
            return { name:c.name, phone:c.phone, project:c.project, unit:c.unit,
              birthday:`${d.getDate()} ${MONTHS[d.getMonth()]}`,
              dobText:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,
              turning:nb.getFullYear() - d.getFullYear(), daysUntil:Math.round((nb - t) / 86400000) };
          })
          .sort((a, b) => a.daysUntil - b.daysUntil);
      } }
  ],

  // menu topics: 'report_id' = a real report; { title, description } = coming soon
  topics: [
    { title:'Customer Data', icon:'i-users', reports:['customer_details'] },
    { title:'Birthdays', icon:'i-calendar', reports:['customer_birthdays'] },
    { title:'Purchases', icon:'i-building', reports:[
      { title:'Sales by Project', description:'Purchase value per project and month.' }] }
  ]
});
