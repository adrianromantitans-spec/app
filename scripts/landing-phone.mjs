const icons = {
  home: '<path d="m3 10 9-7 9 7v10H15v-7H9v7H3z"/>',
  users: '<circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><path d="M2 21v-2a5 5 0 0 1 5-5h1a5 5 0 0 1 5 5v2zm13 0h7v-2a5 5 0 0 0-5-5h-2"/>',
  add: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M8 12h8m-4-4v8" stroke="white"/>',
  person: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="2.5"/><path d="M6 18a6 6 0 0 1 12 0"/>',
  bars: '<rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  more: '<path d="M5 12h.01m7 0h.01m7 0h.01" stroke-width="2.5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1-2 3 2 2-1 3 2 3 3-1 3 2 3-2 3 1 2-3-1-3 2-2-2-3-3-1-1-3Z"/>',
  task: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m7 12 3 3 7-7"/>',
  cart: '<path d="M3 3h2l3 12h10l3-9H6M9 21h.01M18 21h.01"/>',
  poll: '<path d="M5 21V11m7 10V3m7 18v-7"/>',
  plane: '<path d="m2 12 8 1 5 7h3l-2-7h4a1 1 0 0 0 0-2h-4l2-7h-3l-5 7-8 1Z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  receipt: '<path d="M5 3v18l3-2 4 2 4-2 3 2V3l-3 2-4-2-4 2-3-2Zm4 6h6m-6 4h6"/>',
  food: '<path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18m12 0V3c-3 2-4 5-4 9h4"/>',
  wifi: '<path d="M3 9a15 15 0 0 1 18 0M6 13a10 10 0 0 1 12 0m-9 4a5 5 0 0 1 6 0m-3 3h.01"/>',
};
const icon = name => `<svg class="phone-icon" viewBox="0 0 24 24"><use href="#phone-${name}"/></svg>`;
const iconLibrary = `<svg class="phone-symbols" width="0" height="0"><defs>${Object.entries(icons).map(([id, path]) =>
  `<symbol id="phone-${id}" viewBox="0 0 24 24">${path}</symbol>`).join('')}</defs></svg>`;
const cover = kind => `<img class="phone-cover" src="./assets/landing/demo-${kind}.webp" width="96" height="96" alt="" decoding="async" fetchpriority="low">`;
const avatar = (initials, color = 'violet') => `<span class="phone-avatar ${color}">${initials}</span>`;
const chip = (label, glyph = '', classes = '') => `<span class="phone-chip ${classes}">${glyph ? icon(glyph) : ''}${label}</span>`;
const action = (glyph, classes = '') => `<span class="phone-icon-button ${classes}">${icon(glyph)}</span>`;
const row = ({lead, title, note = '', value = '', status = '', tone = '', trail = ''}) => `
  <li class="phone-row">
    ${lead}<div class="phone-row-text"><strong>${title}</strong>${note ? `<small>${note}</small>` : ''}</div>
    ${value ? `<span class="phone-value ${tone}">${status ? `<small>${status}</small>` : ''}<b>${value}</b></span>` : ''}${trail}
  </li>`;
const tag = (glyph, color = 'violet') => `<span class="phone-tag ${color}">${icon(glyph)}</span>`;
const trip = 'Lisbon Getaway';
const expenses = [
  {title:'Alfama Apartment', date:'30 Oct', payer:'You paid', amount:'€43.00', status:'You lent', value:'€32.25', tone:'positive', glyph:'home', color:'violet'},
  {title:'Flights', date:'29 Oct', payer:'Pablo paid', amount:'€312.00', status:'You owe', value:'€78.00', tone:'negative', glyph:'plane', color:'blue'},
  {title:'Dinner Reservation', date:'28 Oct', payer:'Marta paid', amount:'€64.00', status:'You owe', value:'€16.00', tone:'negative', glyph:'food', color:'peach'},
];
const screen = (id, html, visible = false) => `<div class="phone-screen phone-${id}" data-screen="${id}"${visible ? ' data-visible' : ''}>${html}</div>`;
const sheet = (id, html) => `<div class="phone-sheet phone-sheet-${id}" data-sheet="${id}"><span class="phone-handle"></span>${html}</div>`;

const friends = screen('friends', `
  <h2>Friends</h2>
  <div class="phone-line phone-actions">${action('search')}${chip('Add friends', 'plus')}</div>
  <div class="phone-card friends-balance">
    <strong>Total balance</strong><small class="negative">You owe</small><b class="negative">€55.75</b>
  </div>
  <ul class="phone-card">
    ${row({lead:avatar('M'),title:'Marta',note:'@marta',status:'Owes you',value:'€6.00',tone:'positive'})}
    ${row({lead:avatar('P'),title:'Pablo',note:'@pablo',status:'You owe',value:'€61.75',tone:'negative'})}
  </ul>
  <p class="phone-show-settled">Show settled friends</p>`, true);

const plans = screen('plans', `
  <div class="phone-line phone-title-line"><h2>Plans</h2>${chip('New group', 'plus', 'phone-new-group')}</div>
  <ul class="phone-card">
    ${row({lead:cover('travel'),title:trip,note:'Trip · Lisbon, Portugal<br>4 people · 30 Oct',value:'−€61.75',tone:'negative',trail:icon('next')})}
    ${row({lead:cover('home'),title:'Our Little Place',note:'Shared home · Madrid, Spain<br>2 people',value:'Settled up',tone:'muted',trail:icon('next')})}
    ${row({lead:cover('summer'),title:'A Slow Summer',note:'Trip · Costa Brava, Spain<br>4 people',value:'Settled up',tone:'muted',trail:icon('next')})}
  </ul>`);

const create = sheet('create', `
  <div class="phone-line phone-sheet-head"><span>Cancel</span><strong>Create group</strong><span class="phone-create-submit">Create</span></div>
  <div class="phone-card phone-name">${cover('travel')}<span class="phone-name-text"><span>Group name</span><strong>${trip}</strong></span></div>
  <span class="phone-label">Group type</span>
  <div class="phone-types">
    <span class="selected">${icon('plane')}Trip${icon('check')}</span>
    <span>${icon('home')}Shared home</span>
    <span>${icon('heart')}Couple</span>
    <span>${icon('users')}Plan with friends</span>
  </div>
  <div class="phone-card phone-line phone-setting"><span>${icon('calendar')}Add dates</span><i class="phone-toggle"></i></div>
  <div class="phone-card phone-settings">
    <div class="phone-line phone-setting"><b>Group currency</b><span>EUR ${icon('down')}</span></div>
    <div class="phone-line phone-setting"><b>Details</b>${icon('down')}</div>
  </div>`);

const group = screen('group', `
  <div class="phone-line phone-actions">${action('back')}${action('settings')}</div>
  <h2>${trip}</h2>
  <div class="phone-trip-balance">
    <span><i></i>You owe 1 person</span><b>€61.75</b>
    <div class="phone-line">${chip('Settle up')}<div class="phone-members">${avatar('AL')}${avatar('MA','pink')}${avatar('PA','blue')}${avatar('LU','peach')}</div></div>
  </div>
  <div class="phone-shortcuts">${[['task','Tasks'], ['cart','Shopping'], ['poll','Vote']].map(([glyph, label]) => `<span data-shortcut="${glyph}">${action(glyph)}${label}</span>`).join('')}</div>
  <div class="phone-line phone-list-heading"><span>RECENT EXPENSES</span><b>View all</b></div>
  <ul class="phone-card">
    ${expenses.map(e => row({...e, lead:tag(e.glyph,e.color),note:`${e.payer} ${e.amount} · ${e.date}`})).join('')}
  </ul>`);

const add = sheet('add', `
  <div class="phone-line phone-sheet-head"><strong>What would you like to add?</strong>${action('close')}</div>
  <div class="phone-group-picker">${cover('travel')}Add in ${trip}${icon('down')}</div>
  <div class="phone-add-expense">${tag('receipt')}<strong>Add expense</strong>${icon('next')}</div>
  <ul class="phone-card">
    ${[['person','Direct expense','Between two people, outside a group'],['task','Task'],['cart','Shopping list'],['poll','Poll']]
      .map(([glyph, title, note]) => row({lead:icon(glyph),title,note,trail:icon('next')})).join('')}
  </ul>
  <span class="phone-label">Groups</span>
  <div class="phone-card phone-create-link">${icon('users')}Create</div>`);

const tasks = screen('tasks', `
  <div class="phone-line phone-actions">${action('back')}<div>${action('more')}${action('plus')}</div></div>
  <h2>Tasks</h2><p class="phone-subtitle">${trip}</p>
  <span class="phone-label">To do</span>
  <ul class="phone-card">
    ${row({lead:'<i class="phone-check-circle"></i>',title:'Find places for dinner',trail:avatar('MA','pink')})}
    ${row({lead:'<i class="phone-check-circle"></i>',title:'Make the trip playlist',trail:avatar('LU','peach')})}
  </ul>
  <div class="phone-line phone-completed"><span>Completed (2)</span>${icon('next')}</div>`);

const segmented = labels => `<div class="phone-segmented">${labels.map(([label, selected]) =>
  `<span${selected ? ' class="selected"' : ''}>${label}</span>`).join('')}</div>`;
const activity = screen('activity', `
  <div class="phone-line phone-title-line"><h2>Activity</h2><b>${trip} ${icon('down')}</b></div>
  ${segmented([['Week'],['Month',true],['Year']])}
  <div class="phone-line phone-month">${icon('back')}<b>October 2026 ${icon('down')}</b>${icon('next')}</div>
  <div class="phone-total"><b>419.00 <small>EUR</small></b><span>Your share <strong>€104.75</strong></span></div>
  <div class="phone-card phone-line phone-expense-count"><b>3 expenses</b><small>0 awaiting confirmation</small></div>
  <div class="phone-card phone-breakdown">
    ${segmented([['Categories',true],['Who paid']])}
    <div class="phone-chart"><div class="phone-chart-ring"></div><div><span>Group total</span><b>€419.00</b></div></div>
    <ul class="phone-categories">
      ${[['Transport','€312.00','74%'],['Food','€64.00','15%'],['Accommodation','€43.00','10%']].map(([label, amount, share]) =>
      `<li><i></i><span>${label}</span><b>${amount}</b><small>${share}</small></li>`).join('')}
    </ul>
  </div>
  <span class="phone-label">Recent</span>
  <ul class="phone-card">
    ${expenses.map(e => row({...e, lead:tag('receipt'),note:`${e.date} · ${e.payer}`,status:'',value:`${e.tone === 'positive' ? '+' : '−'}${e.value}`})).join('')}
  </ul>`);

export const phonePreview = `<div class="phone-anchor" aria-hidden="true" lang="en">
  <div class="scene-device">
    <div class="scene-artwork">
      ${iconLibrary}
      <div class="phone-status"><span>9:36</span><div><i class="phone-signal"></i>${icon('wifi')}<i class="phone-battery">34</i></div></div>
      <div class="phone-pages">${friends}${plans}${group}${tasks}${activity}</div>
      <div class="phone-dock" data-tab="home"><i></i>${[['home','Home'],['users','Plans'],['add','Add'],['bars','Activity'],['person','Account']]
         .map(([glyph, label]) => `<span data-tab-icon="${label.toLowerCase()}">${icon(glyph)}${label}</span>`).join('')}</div>
      <div class="phone-dimmer"></div>
      ${create}${add}
    </div>
  </div>
</div>`;
