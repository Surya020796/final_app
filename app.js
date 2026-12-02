/* OneFit Connect prototype: screens and interactions (no framework, no build step). */
(function () {
  'use strict';
  var app = document.getElementById('app'), layer = document.getElementById('layer');
  var CFG = window.ONEFIT_CONFIG || {};
  var ui = { loc: 'HOME', day: 0, type: 'ALL', sday: 0, rLevel: 'ALL', rLoc: 'ALL', sFilter: 'ALL', bTab: 'up', sType: 'ALL', sview: 'grid', stab: 'att', sqm: '', stLoc: 'LOC01', stF: 'ALL', cLoc: 'LOC01', cLevel: 'High', cq: '', mLoc: 'ALL', nt: { name: '', cap: 30, color: '#F97316', icon: 'Zumba', img: 'cls_spin.jpg', desc: '' }, feed: false, modal: null, toast: null, auth: 'login', lu: '', su: { first: '', last: '', email: '', phone: '', home: '' }, plan: 'Standard', pay: { method: 'card', num: '', exp: '', cvv: '', zip: '' }, hTab: 'week', mp: '', sq: '', lr: '', mLoc: 'ALL', mDay: 0, nc: { loc: 'LOC01', day: 0, slot: 'EM', type: 'Yoga', instr: '' } };
  var session = rd('of_session'), tour = rd('of_tour') || { on: false, i: 0 };
  function rd(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }
  function wr(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function setSession(s) { session = s; wr('of_session', s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var DB = function () { return OF.db; };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function dayLabel(n) { var d = OF.addDays(new Date(), n); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : DAYS[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate(); }
  function dAgo(n) { return n === 0 ? 'Today' : n === 1 ? '1 day ago' : n + ' days ago'; }
  function tm(c) { return OF.fmtTime(OF.SLOTS[c.slot]); }
  function first(n) { return n.split(' ')[0]; }
  function ago(ts) { var s = Math.round((Date.now() - ts) / 1000); if (s < 5) return 'now'; if (s < 60) return s + 's'; if (s < 3600) return Math.round(s / 60) + 'm'; return Math.round(s / 3600) + 'h'; }
  function lvlChip(r) { return '<span class="chip ' + (r.level === 'High' ? 'red' : r.level === 'Medium' ? 'amber' : 'green') + '">' + r.level + '</span>'; }

  // ---------- navigation and shell ----------
  var NAV = {
    member: [['home', 'Home', 'gym_lift.jpg', 'home'], ['classes', 'Book a Class', 'cls_spin.jpg', 'cal'], ['bookings', 'My Bookings', 'cls_pilates.jpg', 'check'], ['inbox', 'Inbox', 'gym_floor.jpg', 'mail'], ['activity', 'My Activity', 'cls_strength.jpg', 'trend'], ['profile', 'Profile', 'cls_yoga.jpg', 'user']],
    staff: [['roster', 'Classes', 'cls_hiit.jpg', 'cal'], ['members', 'Members', 'gym_duo.jpg', 'users']],
    manager: [['overview', 'Overview', 'gym_floor.jpg', 'grid'], ['revenue', 'Revenue', '', 'dollar'], ['staff', 'Staff', 'staff.jpg', 'users'], ['addclass', 'Add new class', 'cls_cardio.jpg', 'plus'], ['churn', 'Member churn', 'member.jpg', 'alert'], ['dash', 'Dashboard', '', 'trend'], ['flow', 'Data flow', '', 'flow']]
  };
  var TOUR = {
    member: [
      ['member/home', 'Your membership works everywhere', 'One membership books classes at all three locations.'],
      ['member/classes', 'Find and book a class', 'Pick a location and a class type, choose a day, then press Book class. Seats update for everyone the moment you book.'],
      ['member/classes', 'Try to double-book', 'Open the same class again and book it. The system blocks the duplicate booking.'],
      ['member/bookings', 'Your bookings as cards', 'Each class is a card. Show your check-in code, cancel, or rate classes you attended. Reminders reduce no-shows.'],
      ['member/inbox', 'Your inbox', 'Booking confirmations, waitlist updates and messages from the front desk arrive here.'],
      ['member/activity', 'Track your progress', 'See your weekly attendance, favorite classes and which locations you have used.'],
      ['member/profile', 'Your plan and profile', 'Change your plan or home location. Open the Data feed button (bottom right) to see each API call and where the data went.']
    ],
    staff: [
      ['staff/roster', 'One card per class', 'Each card shows how many members registered and checked in. The row above totals registrations for each class type.'],
      ['staff/roster', 'Open a class', 'Press a card to see who attended and who did not. Check members in, add a walk-in, and send a reminder to no-shows.'],
      ['staff/roster', 'Close attendance', 'Press Mark attendance complete when the class ends. Anyone not checked in is recorded as a no-show.'],
      ['staff/members', 'Add a new member', 'Press Add new member to sign someone up. Then use Send message on members who have not visited in a while.']
    ],
    manager: [
      ['manager/overview', 'Live numbers for all locations', 'See members per location, which class types get the most and the fewest bookings, and seat utilization.'],
      ['manager/revenue', 'Revenue and profit', 'Revenue from member plans, estimated costs and profit for each location. Change a cost assumption and profit updates.'],
      ['manager/staff', 'Staff information', 'Open a location to see its staff and how customers rate them. Plan coaching for anyone who needs support.'],
      ['manager/addclass', 'Add a new class type', 'Create Zumba or Meditation, then schedule it. It appears in the member app and on the staff class cards.'],
      ['manager/churn', 'Member churn by location', 'Open each location card to see how many members are at high churn risk and why.'],
      ['manager/flow', 'How the data moves', 'See the pipeline and the live event log of every API call.']
    ]
  };

  var BANNER = { member: ['staff.jpg', 'center 62%'], staff: ['hero.jpg', 'center 55%'], manager: ['hero.jpg', 'center 22%'] };
  function go(hash) { if (location.hash === '#/' + hash) render(); else location.hash = '#/' + hash; }
  function shell(role, tab, body) {
    var d = DB(), who, sub;
    if (role === 'member') { var m = OF.member(session.memberId); who = m.name; sub = 'Member · home ' + OF.LOCS[m.home].name; }
    else if (role === 'staff') { who = 'Front desk'; sub = OF.LOCS[session.loc].name + ' · ' + session.loc; }
    else { who = 'Manager'; sub = OF.LOCS[ui.mLoc] ? OF.LOCS[ui.mLoc].name : 'All 3 locations'; }
    var nav = '<nav class="ctabs">' + NAV[role].map(function (n) {
      var bd = role === 'member' && n[0] === 'inbox' && unread(session.memberId) ? '<i class="nb">' + unread(session.memberId) + '</i>' : '';
      return '<a href="#/' + role + '/' + n[0] + '" class="ctab ' + (n[0] === tab ? 'on' : '') + '"><span class="ph g-' + n[0] + '"' + (n[2] ? ' style="background-image:url(' + n[2] + ')"' : '') + '>' + ic(n[3]) + bd + '</span><b>' + n[1] + '</b></a>';
    }).join('') + '</nav>';
    var ev = d.events.slice(0, 40).map(function (e) {
      return '<div class="e"><span class="muted small">' + ago(e.ts) + '</span><div><code>' + esc(e.endpoint) + '</code><div class="' + (e.level === 'warn' ? 'w' : '') + '">' + esc(e.summary) + '</div>' +
        '<div class="muted small">' + e.flow.join(' → ') + '</div></div></div>';
    }).join('') || '<p class="muted">Nothing yet. Book a class or check someone in to see data move through the system.</p>';
    var t = '';
    if (tour.on && TOUR[role]) {
      var st = TOUR[role][tour.i], total = TOUR[role].length;
      t = '<div class="tour"><span class="chip amber">Guided tour · step ' + (tour.i + 1) + ' of ' + total + '</span><h4>' + st[1] + '</h4><p>' + st[2] + '</p><div class="row between">' +
        '<button class="btn sec sm" data-act="tour-end">End tour</button><div class="row">' +
        (tour.i > 0 ? '<button class="btn sec sm" data-act="tour-prev">Back</button>' : '') +
        '<button class="btn sm" data-act="tour-next">' + (tour.i === total - 1 ? 'Finish' : 'Next') + '</button></div></div></div>';
    }
    var locSel = '', lopt = role === 'staff' ? OF.LOC_KEYS.map(function (l) { return [l, OF.LOCS[l].name]; }) : role === 'manager' ? [['ALL', 'All locations']].concat(OF.LOC_KEYS.map(function (l) { return [l, OF.LOCS[l].name]; })) : [], lcur = role === 'staff' ? session.loc : ui.mLoc;
    if (lopt.length) {
      locSel = '<div class="hloc"><div class="lpills" role="tablist" aria-label="Change location">' + lopt.map(function (o) { return '<button role="tab" class="' + (o[0] === lcur ? 'on' : '') + '" data-act="hloc" data-v="' + o[0] + '">' + (o[0] === 'ALL' ? ic('grid') : ic('pin')) + o[1] + '</button>'; }).join('') + '</div>' +
        '<select class="lsel" data-act="hloc" aria-label="Change location">' + lopt.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === lcur ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
    }
    return '<header class="hdr"><a class="logo" href="#/landing"><i>◎</i>OneFit Connect</a><span class="pill">' + role.charAt(0).toUpperCase() + role.slice(1) + '</span><div class="sp"></div>' + locSel +
      '<div class="who"><b>' + esc(who) + '</b>' + esc(sub) + '</div>' +
      '<button class="hbtn" data-act="tour-start">Tour</button><a class="hbtn" href="#/tutorial" style="text-decoration:none">Tutorial</a><button class="hbtn" data-act="logout">Switch role</button></header>' +
      nav + '<main>' + body + '</main>' +
      '<div class="foot">OneFit Connect prototype · Team 4 · Saint Louis University. Demo data is synthetic and stored only in this browser.</div>' +
      '<button class="fab" data-act="feed-toggle">Data feed<b>' + d.events.length + '</b></button>' +
      '<aside class="drawer ' + (ui.feed ? 'open' : '') + '"><header><h3>Live data feed</h3><button class="btn sec sm" data-act="feed-toggle">Close</button></header><div class="body ev">' + ev + '</div></aside>' + t;
  }

  // ---------- landing ----------
  function landing() {
    var d = DB(), lopts = OF.LOC_KEYS.map(function (l) { return '<option value="' + l + '">' + OF.LOCS[l].name + ' (' + l + ')</option>'; }).join('');
    var today = OF.ymd(new Date()), nCls = d.classes.filter(function (c) { return c.date === today; }).length;
    var nBk = d.bookings.filter(function (x) { return x.status !== 'cancelled'; }).length;
    var mq = WK.map(function (w) { return '<span>' + w[0] + '</span>'; }).join(''); mq = mq + mq;
    function word(t, w, cls) { return '<span class="' + (cls || '') + '"><b style="--w:' + w + '">' + t + '</b></span>'; }
    return '<header class="hdr"><a class="logo" href="#/landing"><i>◎</i>OneFit Connect</a><div class="sp"></div><a class="hbtn" href="#/tutorial" style="text-decoration:none">Tutorial</a><button class="hbtn" data-act="go-login">Member login</button></header><main>' +
      '<section class="lhero"><span class="kick"><i class="live"></i>Live across 3 locations</span>' +
      '<h1 class="bighead">' + word('One', 0) + word('Membership.', 1, 'ac') + word('Three', 2) + word('Locations.', 3, 'org') + '</h1>' +
      '<p class="lsub">Book any class, at any gym, with one account. Check in with one tap. Get nudged before you lose your streak.</p>' +
      '<div class="cta"><button class="btn" data-act="go-login">Member login</button><button class="btn sec" data-act="go-signup">Join now</button></div>' +
      '</section>' +
      '<div class="marq"><div>' + mq + mq + '</div></div>' +
      '<div class="roles">' +
      '<div class="rcard rv tilt" data-act="go-login" style="--i:0"><div class="im" style="background-image:url(gym_lift.jpg);background-position:30% center"></div><span class="num">01</span><h3>Member</h3><p>Book classes, track your streak and goals, join and pick a plan.</p><span class="go">Open member portal &rarr;</span></div>' +
      '<div class="rcard rv tilt" data-act="login-staff" style="--i:1"><div class="im" style="background-image:url(gym_racks.jpg)"></div><span class="num">02</span><h3>Front desk</h3><p>See every class as a card, check members in, and remind no-shows with one tap.</p><span class="go">Open front desk portal &rarr;</span></div>' +
      '<div class="rcard rv tilt" data-act="login-manager" style="--i:2"><div class="im" style="background-image:url(gym_floor.jpg);background-position:70% center"></div><span class="num">03</span><h3>Manager</h3><p>See revenue, staff ratings, class popularity and churn risk for all three locations.</p><span class="go">Open manager portal &rarr;</span></div></div>' +
      '<div class="locs3">' + OF.LOC_KEYS.map(function (l, i) { return '<div class="l rv" style="--i:' + i + '"><b>0' + (i + 1) + '</b><div><div style="font-weight:700">' + OF.LOCS[l].name + '</div><span>' + l + ' · same membership, same app</span></div></div>'; }).join('') + '</div></main>' +
      '<div class="foot">Team 4: Sree Kavya, Siddhartha, Surya Sunder, Krishna Vamsi · Saint Louis University, Information Systems.</div>';
  }
  function tourCardLanding() { return ''; }

  // ---------- tutorial ----------
  function tutorial() {
    return '<header class="hdr"><a class="logo" href="#/landing"><i>◎</i>OneFit Connect</a><div class="sp"></div><a class="hbtn" href="#/landing" style="text-decoration:none">Back to prototype</a></header><main>' +
      '<div class="pagehead"><h1>Tutorial: how to try OneFit Connect</h1><p>About 3 minutes. No login or password is needed.</p></div>' +
      '<div class="card"><h3>Quick demo path</h3><ol class="steps">' +
      '<li><b>Member:</b> click the <i>Member</i> card and enter the username <b>M001</b> (Aisha Khan, no password needed). Or press <i>Join now</i>, choose a plan and pay with the demo card to join as a new member. Then open <i>Book a class</i>, filter to another location and press <b>Book</b>.</li>' +
      '<li><b>Member:</b> press <b>Book</b> on the same class again. The duplicate booking is blocked.</li>' +
      '<li><b>Staff:</b> click the <i>Front desk</i> card (Downtown is the default location; staff can change it inside the portal if available). Open the class card to see the new booking, then press <b>Check in</b>.</li>' +
      '<li><b>Staff:</b> open <i>Members</i>, press <b>Add new member</b>, then press <b>Send message</b> on a member who has not visited in a while.</li>' +
      '<li><b>Manager:</b> switch role, open <i>Overview</i> for members per location and the most and fewest booked classes, then <i>Revenue</i>, <i>Staff</i>, <i>Add new class</i> (create Zumba or Meditation) and <i>Member churn</i>.</li>' +
      '<li><b>Anyone:</b> press <b>Data feed</b> (bottom right) or open <i>Data flow</i> to see each API call and where the data went.</li></ol></div>' +
      '<div class="grid g3" style="margin-top:14px">' +
      '<div class="card"><h3>Member screens</h3><p class="small muted" style="margin:0">Home: weekly progress, recommended classes and your plan. Book a Class: pick a location and class type, live seats, book or waitlist. My Bookings: class cards with cancel, check-in code and ratings. Inbox: confirmations and messages from staff. My activity and Profile: history, plan, home location and cancelling a membership. Class Details has Add to calendar.</p></div>' +
      '<div class="card"><h3>Staff screens</h3><p class="small muted" style="margin:0">Classes: a card for every class with registered and checked-in counts. Open one to check members in, add walk-ins, see no-shows, send reminders and mark attendance complete. Members: search, view a member profile, add a new member, reactivate a cancelled one, and send SMS or email to members who stopped coming (it arrives in the member Inbox).</p></div>' +
      '<div class="card"><h3>Manager screens</h3><p class="small muted" style="margin:0">Overview (members per location, most and fewest booked classes), Revenue and profit by location, Staff information with customer ratings, Add new class (new class types and scheduling), Member churn by location, and the data-flow pipeline with event log.</p></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Data integration logic</h3><div class="tablewrap"><table><tr><th>Step</th><th>What happens</th><th>Where you see it</th></tr>' +
      '<tr><td><b>Entered</b></td><td>New members and plan payments, bookings, cancellations, check-ins, ratings, win-back messages</td><td>Member and staff screens</td></tr>' +
      '<tr><td><b>Validated</b></td><td>Duplicate, time-conflict and full-class rules run in the Booking API before anything is saved</td><td>Warning messages when a booking is blocked</td></tr>' +
      '<tr><td><b>Stored</b></td><td>One Shared DB for all three locations (this demo uses browser storage)</td><td>Every screen reads the same records</td></tr>' +
      '<tr><td><b>Processed</b></td><td>Waitlist promotion and the churn engine, which re-scores a member after every visit, cancellation or rating</td><td>Churn risk graphs, Data flow</td></tr>' +
      '<tr><td><b>Retrieved</b></td><td>Class availability, rosters, KPIs and risk lists are queried live from the Shared DB</td><td>Find a class, Roster, Overview</td></tr></table></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Notes</h3><p class="small muted" style="margin:0">This is a prototype. Data is synthetic and stays in your browser (use <i>Reset demo data</i> on the Data flow screen to start over). Messaging, payments (the Payment Gateway step) and real authentication are represented by the API log, not connected to live services.</p></div></main>';
  }

  // ---------- member ----------
  // ---------- member helpers (history is demo data built from each member's visit counts) ----------
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DOWN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var GOAL = 4, MINS = 45, CAL_PER_MIN = 6;
  function ic(n) {
    var P = { cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>', check: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 14l3 3 5-6M8 3v4M16 3v4"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
      pin: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>', flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14.5L7 21l5-3 5 3-1.5-6.5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', phone: '<path d="M6 3h4l2 5-2.5 1.5a11 11 0 005 5L16 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 013-2z"/>',
      home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', dollar: '<path d="M12 2v20M17 6.5C16 5 14.5 4.5 12 4.5c-3 0-5 1.4-5 3.5s2 3 5 3.5 5 1.4 5 3.5-2 3.5-5 3.5c-2.5 0-4.2-.7-5.2-2.2"/>',
      plus: '<path d="M12 5v14M5 12h14"/>', alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', flow: '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7 6h10M6 8l5 8M18 8l-5 8"/>',
      bell: '<path d="M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16 4.5a3.5 3.5 0 010 7M22 20c0-3-2-4.8-4.5-5.3"/>' };
    return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + P[n] + '</svg>';
  }
  function planOf(m) { return OF.PLANS[m.plan] || OF.PLANS.Standard; }
  function fmtDate(d) { return MON[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); }
  function nextBill(m) { var t = new Date(), day = (parseInt(m.id.slice(1), 10) * 7) % 27 + 1, n = new Date(t.getFullYear(), t.getMonth(), day); if (n <= t) n = new Date(t.getFullYear(), t.getMonth() + 1, day); return n; }
  function hashS(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function prng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hist(m) {   // attended classes in the last 30 days, newest first
    var today = new Date(), real = [], keys = {};
    OF.memberBookings(m.id).forEach(function (b) {
      var c = OF.cls(b.classId); if (b.status !== 'attended' || !c) return;
      var age = OF.daysBetween(OF.parseYmd(c.date), today); if (age < 0 || age > 29) return;
      real.push({ key: c.date, type: c.type, loc: c.loc, rating: b.rating, real: true }); keys[c.date] = true;
    });
    var need = Math.max(0, (m.v30 || 0) - real.length), r = prng(hashS(m.id + OF.ymd(today))), last = OF.parseYmd(m.lastVisit), out = real.slice(), types = Object.keys(OF.CLASSES), cand = [];
    for (var k = 0; k < 30; k++) { var d = OF.addDays(today, -k); if (d <= last && !keys[OF.ymd(d)]) cand.push(d); }
    var pick = [];
    if (cand.length && OF.daysBetween(last, today) < 30 && !keys[OF.ymd(last)]) { pick.push(cand.filter(function (d) { return OF.ymd(d) === OF.ymd(last); })[0]); }
    pick = pick.filter(Boolean);
    var rest = cand.filter(function (d) { return pick.indexOf(d) < 0; }).sort(function () { return r() - 0.5; });
    while (pick.length < need && rest.length) pick.push(rest.shift());
    pick.slice(0, need).forEach(function (d) {
      var loc = r() < 0.72 ? m.home : OF.LOC_KEYS[Math.floor(r() * 3)];
      out.push({ key: OF.ymd(d), type: types[Math.floor(r() * types.length)], loc: loc, rating: r() < 0.6 ? 4 + Math.round(r()) : null, real: false });
    });
    return out.sort(function (a, z) { return a.key < z.key ? 1 : -1; });
  }
  function weekRange(off) { var t = new Date(), dow = (t.getDay() + 6) % 7, st = OF.addDays(t, -dow + off * 7); return st; }
  function countIn(h, from, days) { var a = OF.ymd(from), b = OF.ymd(OF.addDays(from, days - 1)); return h.filter(function (x) { return x.key >= a && x.key <= b; }).length; }
  function ring(pct) { var c = 2 * Math.PI * 34, o = c * (1 - pct / 100); return '<svg class="ring" viewBox="0 0 84 84"><circle cx="42" cy="42" r="34" fill="none" stroke="#e6eef9" stroke-width="9"/><circle cx="42" cy="42" r="34" fill="none" stroke="#2F80ED" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + o.toFixed(1) + '" transform="rotate(-90 42 42)"/><text x="42" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#0B2E6B">' + pct + '%</text></svg>'; }
  function recommended(m) {
    var now = new Date(), h = hist(m), cnt = {}; h.forEach(function (x) { cnt[x.type] = (cnt[x.type] || 0) + 1; });
    var fav = Object.keys(cnt).sort(function (a, z) { return cnt[z] - cnt[a]; })[0];
    return DB().classes.filter(function (c) { return OF.startOf(c) > now && OF.seatsTaken(c.id) < c.cap && !OF.activeBooking(m.id, c.id); })
      .map(function (c) { return { c: c, sc: (c.type === fav ? 2 : 0) + (c.loc === m.home ? 1 : 0) }; })
      .sort(function (a, z) { return z.sc - a.sc || OF.startOf(a.c) - OF.startOf(z.c); }).slice(0, 3).map(function (x) { return x.c; });
  }
  function usedThisMonth(m) {
    var ym = OF.ymd(new Date()).slice(0, 7); return DB().bookings.filter(function (x) { var o = OF.cls(x.classId); return x.memberId === m.id && OF.CONF.indexOf(x.status) > -1 && o && o.date.slice(0, 7) === ym; }).length;
  }
  function planLine(m) { var p = planOf(m); return p.limit ? usedThisMonth(m) + ' of ' + p.limit + ' classes used this month' : 'Unlimited classes'; }

  // ---------- shared visual helpers ----------
  var TI = {
    HIIT: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    Spin: '<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h5l3 8M10 9l3 8H6M8 6h3M15 5h3"/>',
    Yoga: '<circle cx="12" cy="5" r="2"/><path d="M12 8v6M12 11c-3 .5-5 2-6 4M12 11c3 .5 5 2 6 4M5 20c4-3 10-3 14 0"/>',
    Cardio: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
    Strength: '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
    Pilates: '<circle cx="12" cy="10" r="6"/><circle cx="12" cy="10" r="3.2"/><path d="M4 20h16"/>',
    Zumba: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    Meditation: '<path d="M12 4c2 2 3 4 3 6s-1 4-3 5c-2-1-3-3-3-5s1-4 3-6zM4 10c3 0 6 2 8 5M20 10c-3 0-6 2-8 5M6 19c3 1 9 1 12 0"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
  };
  function tIcon(k, c) { return '<svg class="' + (c || 'ti') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (TI[k] || TI.star) + '</svg>'; }
  function typeKey(t) { var T = OF.CLASSES[t]; return T && T.icon && TI[T.icon] ? T.icon : (TI[t] ? t : 'star'); }
  function clsImg(t) { var T = OF.CLASSES[t]; return (T && T.img) || 'gym_floor.jpg'; }
  function typeCol(t) { return (OF.CLASSES[t] || {}).color || '#2F6FDB'; }
  function tileIc(t) { return '<span class="tic" style="--c:' + typeCol(t) + '">' + tIcon(typeKey(t)) + '</span>'; }
  function cover(t, cl) { return '<div class="' + (cl || 'cv') + '" style="background-image:url(' + clsImg(t) + ')"></div>'; }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function endT(c) { var e = new Date(OF.startOf(c).getTime() + MINS * 60000); return OF.fmtTime(p2(e.getHours()) + ':' + p2(e.getMinutes())); }
  function rangeT(c) { return tm(c) + ' to ' + endT(c); }
  function clock(d) { return OF.fmtTime(p2(d.getHours()) + ':' + p2(d.getMinutes())); }
  function longDay(c) { var di = OF.daysBetween(new Date(), OF.parseYmd(c.date)), d = OF.parseYmd(c.date); return (di === 0 ? 'Today' : di === 1 ? 'Tomorrow' : DAYS[d.getDay()]) + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); }
  function initials(n) { return n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map(function (x) { return x[0]; }).join('').slice(0, 2).toUpperCase(); }
  function avatar(n) { return '<span class="av" style="--h:' + (hashS(n) % 360) + '">' + initials(n) + '</span>'; }
  function stars(r) { var f = Math.round(r), s = ''; for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= f ? 'on' : '') + '">&#9733;</i>'; return '<span class="starline">' + s + '</span>'; }
  function money(n) { return (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : (/s$/.test(w) ? 'es' : 's')); }
  function kp2(icon, col, v, l) { return '<div class="card ov ' + col + '">' + ic(icon) + '<div><div class="v">' + v + '</div><div class="l">' + l + '</div></div></div>'; }


  // ---------- member ----------
  function memberHome() {
    var m = OF.member(session.memberId), now = new Date(), h = hist(m), p = planOf(m);
    var ups = OF.memberBookings(m.id).filter(function (b) { var c = OF.cls(b.classId); return b.status === 'booked' && OF.startOf(c) >= now; });
    var ws = weekRange(0), thisW = countIn(h, ws, 7), lastW = countIn(h, weekRange(-1), 7), a30 = h.length;
    var glance = DOWN.map(function (d, i) {
      var dt = OF.addDays(ws, i), on = h.some(function (x) { return x.key === OF.ymd(dt); }), fut = dt > now && OF.ymd(dt) !== OF.ymd(now);
      return '<div class="dayc"><span class="cir ' + (on ? 'on' : fut ? 'fut' : '') + '">' + (on ? '✓' : '') + '</span><small>' + d + '</small></div>';
    }).join('');
    var goalPct = Math.min(100, Math.round(thisW / GOAL * 100));
    var tab = ui.hTab, cls_ = tab === 'week' ? thisW : a30, cmp = tab === 'week' ? lastW : (m.vPrev || 0), gp = tab === 'week' ? goalPct : Math.min(100, Math.round(a30 / (GOAL * 4) * 100));
    var vs = cmp > 0 ? (Math.round((cls_ - cmp) / cmp * 100) >= 0 ? '+' : '') + Math.round((cls_ - cmp) / cmp * 100) + '%' : (cls_ > 0 ? 'New' : '0%');
    var mins = cls_ * MINS, cal = Math.round(cls_ * MINS * CAL_PER_MIN / 10) * 10;
    var recs = recommended(m).map(function (c) {
      var di = OF.daysBetween(now, OF.parseYmd(c.date));
      return '<div class="rec"><img src="' + clsImg(c.type) + '" alt=""><div><b>' + c.type + '</b><div class="muted small">' + dayLabel(di) + ', ' + tm(c) + '</div><div class="muted small">' + OF.LOCS[c.loc].name + '</div>' +
        '<button class="btn sec sm" data-act="book" data-c="' + c.id + '">Book</button></div></div>';
    }).join('') || '<p class="muted small">No open classes to recommend right now.</p>';
    return '<section class="hello rv"><h1>Hi, <em>' + esc(first(m.name)) + '</em>.<br>Time to train.</h1><p>' + (m.joined === OF.ymd(now) ? 'Welcome to OneFit Connect.' : 'Welcome back.') + ' One membership. Three locations.</p><span class="chip pinchip">' + ic('pin') + 'Home: ' + OF.LOCS[m.home].name + '</span> ' + (a30 > 0 ? '<span class="streak"><i class="flame">&#128293;</i>' + a30 + ' classes in the last 30 days</span>' : '<span class="streak"><i class="flame">&#128293;</i>Book your first class today</span>') + '</section>' +
      (unread(m.id) ? '<a class="unreadbar" href="#/member/inbox">You have ' + unread(m.id) + ' unread message' + (unread(m.id) === 1 ? '' : 's') + '. Open your inbox ›</a>' : '') + '<h2 class="sech">Your overview</h2><div class="grid g4 ovr">' +
      '<div class="card ov b">' + ic('check') + '<div><div class="v">' + a30 + '</div><div class="l">Classes attended (last 30 days)</div></div></div>' +
      '<div class="card ov g">' + ic('cal') + '<div><div class="v">' + ups.length + '</div><div class="l">Upcoming classes</div></div></div>' +
      '<div class="card ov y">' + ic('star') + '<div><div class="v">' + (m.ratingN ? m.rating.toFixed(1) + ' / 5' : 'None yet') + '</div><div class="l">Average class rating</div></div></div>' +
      '<div class="card ov p">' + ic('pin') + '<div><div class="v">3</div><div class="l">Locations access (Downtown, Central West End and Clayton)</div></div></div></div>' +
      '<div class="grid g2" style="margin-top:14px;align-items:start"><div class="stackcol">' +
      '<div class="card"><div class="row between"><h3>' + ic('cal') + ' This week at a glance</h3><a href="#/member/activity" class="small" style="font-weight:700;text-decoration:none">View activity ›</a></div>' +
      '<div class="row between small" style="margin:6px 0 4px"><span>Classes attended: ' + thisW + ' of ' + GOAL + ' goal</span><b>' + thisW + '/' + GOAL + '</b></div><div class="bar"><i style="width:' + goalPct + '%"></i></div><div class="week">' + glance + '</div></div>' +
      '<div class="card"><div class="row between"><h3>' + ic('flame') + ' Recommended for you</h3><a href="#/member/classes" class="small" style="font-weight:700;text-decoration:none">View all ›</a></div><p class="muted small" style="margin:0 0 8px">Open classes based on your activity and home location.</p><div class="recs">' + recs + '</div></div></div>' +
      '<div class="stackcol"><div class="card"><div class="row between"><h3>' + ic('trend') + ' Your fitness insights</h3>' + seg('hTab', [['week', 'This week'], ['month', 'This month']], ui.hTab) + '</div>' +
      '<div class="ins"><div class="goal">' + ring(gp) + '<div><b>Goal progress</b><div class="muted small">' + (tab === 'week' ? thisW + ' of ' + GOAL + ' weekly goal' : a30 + ' of ' + GOAL * 4 + ' monthly goal') + '</div></div></div>' +
      '<div class="stat">' + ic('flame') + '<b>' + cal.toLocaleString() + '</b><span class="muted small">Est. calories burned</span></div><div class="stat">' + ic('clock') + '<b>' + mins + ' min</b><span class="muted small">Total workout time</span></div><div class="stat">' + ic('trend') + '<b>' + vs + '</b><span class="muted small">vs. ' + (tab === 'week' ? 'last week' : 'previous 30 days') + '</span></div></div>' +
      '<p class="muted small" style="margin:8px 0 0">Estimates use ' + MINS + ' minutes per class.</p></div>' +
      '<div class="card"><h3>' + ic('award') + ' Membership</h3><div class="memrow"><div><span class="chip blue big">' + p.name + ' Plan</span> <span class="chip green">Active</span><div class="muted small" style="margin-top:8px">' + planLine(m) + ' · All 3 locations</div></div>' +
      '<div class="small"><div>Next billing: <b>' + fmtDate(nextBill(m)) + '</b></div><div>$' + p.price.toFixed(2) + ' / month</div></div><button class="btn sec" data-act="plan-open">Manage plan ›</button></div></div></div></div>';
  }

  function memberActivity() {
    var m = OF.member(session.memberId), h = hist(m), ws = weekRange(0), N = h.length;
    var wk = [3, 2, 1, 0].map(function (k) { var st = weekRange(-k); return { l: k === 0 ? 'This week' : MON[st.getMonth()] + ' ' + st.getDate(), n: countIn(h, st, 7) }; });
    var mx = Math.max.apply(null, wk.map(function (x) { return x.n; }).concat([1]));
    var cols = wk.map(function (x) { return '<div><span style="font-weight:700;color:#0B2E6B">' + x.n + '</span><i style="height:' + Math.max(3, Math.round(x.n / mx * 100)) + '%"></i><span>' + x.l + '</span></div>'; }).join('');
    function tally(f) { var o = {}; h.forEach(function (x) { var k = f(x); o[k] = (o[k] || 0) + 1; }); return Object.keys(o).sort(function (a, z) { return o[z] - o[a]; }).map(function (k) { return [k, o[k]]; }); }
    function bars(arr) { return arr.map(function (x) { return '<div class="r"><span>' + x[0] + '</span><div class="t"><i style="width:' + Math.round(x[1] / Math.max(N, 1) * 100) + '%"></i></div><b>' + x[1] + '</b></div>'; }).join('') || '<p class="muted small">No classes yet.</p>'; }
    var cross = h.filter(function (x) { return x.loc !== m.home; }).length, rated = h.filter(function (x) { return x.rating; });
    var rows = h.slice(0, 12).map(function (x) {
      var dt = OF.parseYmd(x.key);
      return '<tr><td>' + MON[dt.getMonth()] + ' ' + dt.getDate() + '</td><td><b>' + x.type + '</b></td><td>' + OF.LOCS[x.loc].name + (x.loc !== m.home ? ' <span class="chip blue">Cross-location</span>' : '') + '</td><td>' + (x.rating ? '<span style="color:#F5A524">' + '★'.repeat(x.rating) + '</span>' : '<span class="muted small">Not rated</span>') + '</td></tr>';
    }).join('') || '<tr><td colspan="4" class="muted">Attended classes will appear here.</td></tr>';
    return pagehead('My activity', 'Your last 30 days: attendance, favorite classes and the locations you use.') +
      '<div class="grid g4" style="margin-bottom:14px">' + kpi(N, 'Classes attended (30 days)') + kpi(cross, 'Cross-location classes (last 30 days)') + kpi(m.ratingN ? m.rating.toFixed(1) : 'None yet', 'Average rating') + kpi(m.lastVisit === OF.ymd(new Date()) ? 'Today' : dAgo(OF.daysBetween(OF.parseYmd(m.lastVisit), new Date())), 'Last visit') + '</div>' +
      '<div class="grid g3"><div class="card"><h3>Classes per week</h3><div class="cols">' + cols + '</div></div><div class="card"><h3>By class type</h3><div class="hbars">' + bars(tally(function (x) { return x.type; }).slice(0, 5)) + '</div></div><div class="card"><h3>By location</h3><div class="hbars">' + bars(tally(function (x) { return OF.LOCS[x.loc].name; })) + '</div></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Recent classes</h3><div class="tablewrap"><table><tr><th>Date</th><th>Class</th><th>Location</th><th>Your rating</th></tr>' + rows + '</table></div></div>';
  }

  function memberProfile() {
    var m = OF.member(session.memberId), p = planOf(m), opts = OF.LOC_KEYS.map(function (l) { return '<option value="' + l + '"' + (l === m.home ? ' selected' : '') + '>' + OF.LOCS[l].name + '</option>'; }).join('');
    function row(i, l, v) { return '<div class="prow">' + ic(i) + '<div><div class="muted small">' + l + '</div><b>' + v + '</b></div></div>'; }
    return pagehead('Profile', 'Your account, plan and preferences.') +
      '<div class="grid g2" style="align-items:start"><div class="card"><h3>Account</h3>' + row('user', 'Name', esc(m.name)) + row('lock', 'Username', m.id) + row('mail', 'Email', esc(m.contact || 'Not set')) + row('phone', 'Phone', esc(m.phone || 'Not set')) + row('cal', 'Member since', fmtDate(OF.parseYmd(m.joined || OF.ymd(new Date())))) +
      '<label class="lbl" for="homeloc">Home location</label><select id="homeloc" data-act="homeloc">' + opts + '</select><p class="muted small" style="margin:6px 0 0">Your membership works at all three locations whatever you choose here.</p></div>' +
      '<div class="stackcol"><div class="card"><h3>Membership</h3><div class="memrow"><div><span class="chip blue big">' + p.name + ' Plan</span> <span class="chip green">Active</span><div class="muted small" style="margin-top:8px">' + planLine(m) + '</div></div><div class="small"><div>$' + p.price.toFixed(2) + ' / month</div><div>Next billing: <b>' + fmtDate(nextBill(m)) + '</b></div></div></div>' +
      '<ul class="small" style="margin:10px 0 12px;padding-left:18px">' + p.perks.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><button class="btn" data-act="plan-open">Manage plan</button></div>' +
      '<div class="card"><h3>Payment method</h3><p class="small" style="margin:0 0 4px"><b>' + (m.card ? 'Card ending ' + esc(m.card) : 'Card on file (demo)') + '</b></p><p class="muted small" style="margin:0">Demo only: no real payment is processed in this prototype.</p></div>' +
      '<div class="card"><div class="row between"><div><h3>Class reminders</h3><div class="muted small">SMS and push reminders help you remember your class.</div></div><button class="btn ' + (m.remind ? '' : 'sec') + '" data-act="remind">' + (m.remind ? 'Reminders on' : 'Reminders off') + '</button></div></div>' +
      '<div class="row"><button class="btn sec" data-act="logout">Log out</button><button class="btn danger" data-act="leave-open">Cancel membership</button></div></div></div>';
  }

  // ---------- workout categories (shown on landing and login) ----------
  var WK = [
    ['Pilates', 'Core, balance, control', '<circle cx="32" cy="26" r="16"/><circle cx="32" cy="26" r="10.5"/><rect x="6" y="48" width="52" height="7" rx="3.5"/>'],
    ['Yoga', 'Flexibility and calm', '<circle cx="32" cy="13" r="5.5"/><path d="M32 20v15M32 26c-8 1-15 6-18 14M32 26c8 1 15 6 18 14"/><path d="M12 47c7-5 13-5 20 0 7-5 13-5 20 0"/>'],
    ['HIIT', 'Short, hard intervals', '<path d="M37 5 17 36h13l-4 23 21-32H33z"/>'],
    ['Spin', 'Cardio on the bike', '<circle cx="15" cy="43" r="10"/><circle cx="49" cy="43" r="10"/><path d="M15 43 28 22h14l7 21M28 22l8 21H15M23 15h9M41 12h7"/>'],
    ['Strength', 'Weights and power', '<rect x="5" y="25" width="7" height="14" rx="2"/><rect x="12" y="19" width="7" height="26" rx="2"/><rect x="45" y="19" width="7" height="26" rx="2"/><rect x="52" y="25" width="7" height="14" rx="2"/><path d="M19 32h26"/>'],
    ['Cardio', 'Stamina and heart', '<path d="M32 54S10 41 10 25a12 12 0 0122-6.5A12 12 0 0154 25c0 16-22 29-22 29z"/>']
  ];
  function wkSvg(p, cls) { return '<svg class="' + (cls || 'wk') + '" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; }
  function catPanels() {
    return '<div class="catbg" aria-hidden="true">' + WK.map(function (w, i) {
      return '<div class="cp" style="--img:url(cls_' + w[0].toLowerCase() + '.jpg);--d:' + (i * -4) + 's">' + wkSvg(w[2], 'big') + '<div class="lab"><b>' + w[0] + '</b><span>' + w[1] + '</span></div></div>';
    }).join('') + '</div>';
  }
  function catChips() {
    return '<div class="catrow">' + WK.map(function (w) { return '<span class="cc">' + wkSvg(w[2]) + w[0] + '</span>'; }).join('') + '</div>';
  }

  // ---------- member portal (login, sign up) and plan + payment ----------
  function portalHead(back) {
    return '<header class="hdr"><a class="logo" href="#/landing"><i>◎</i>OneFit Connect</a><div class="sp"></div><a class="hbtn" href="#/tutorial" style="text-decoration:none">Tutorial</a><button class="hbtn" data-act="back-landing">' + (back || 'Switch role') + '</button></header>';
  }
  function portal() {
    var su = ui.su, lopts = '<option value="">Select your home location</option>' + OF.LOC_KEYS.map(function (l) { return '<option value="' + l + '"' + (su.home === l ? ' selected' : '') + '>' + OF.LOCS[l].name + '</option>'; }).join('');
    var feat = [['cal', 'Book classes at any location', 'Choose from classes at Downtown, Central West End or Clayton.'], ['user', 'Manage your bookings', 'View, cancel, and check in to your classes.'], ['star', 'Track your progress', 'See your visits, ratings, and upcoming classes.']].map(function (f) { return '<div class="feat"><span>' + ic(f[0]) + '</span><div><b>' + f[1] + '</b><div class="small">' + f[2] + '</div></div></div>'; }).join('');
    var body;
    if (ui.auth === 'login') {
      body = '<h2>Welcome back, <span style="color:var(--lime)">champ</span></h2><p class="muted small">Log in to access your classes, bookings, and member profile.</p>' +
        '<label class="lbl" for="lu">Username, email or name</label><div class="inp">' + ic('user') + '<input type="text" id="lu" data-lu="1" value="' + esc(ui.lu) + '" placeholder="e.g. M001 or Aisha Khan" autocomplete="off"></div>' +
        '<label class="lbl" for="lp">Password</label><div class="inp pw">' + ic('lock') + '<input type="password" id="lp" placeholder="Any value works in this demo" autocomplete="off"><button type="button" class="eye" data-act="eye">Show</button></div>' +
        '<div class="autherr" id="autherr"></div>' +
        '<button class="btn big" data-act="do-login" style="margin-top:14px">Log In</button>' +
        '<div class="quick"><h4>Or tap a demo member</h4><div class="qrow">' + quickMembers() + '</div></div>' +
        '<div class="or"><span>New to OneFit Connect?</span></div><button class="btn sec big" data-act="auth-tab" data-v="signup">Create a new account</button>';
    } else {
      body = '<h2>Create your account</h2><p class="muted small">Join once and book classes at all three locations.</p>' +
        '<div class="two"><div><label class="lbl">First name <b class="req">*</b></label><div class="inp"><input type="text" data-su="first" value="' + esc(su.first) + '" placeholder="Enter first name"></div></div><div><label class="lbl">Last name <b class="req">*</b></label><div class="inp"><input type="text" data-su="last" value="' + esc(su.last) + '" placeholder="Enter last name"></div></div></div>' +
        '<label class="lbl">Email <b class="req">*</b></label><div class="inp">' + ic('mail') + '<input type="text" data-su="email" value="' + esc(su.email) + '" placeholder="Enter your email (e.g., aisha@email.com)"></div>' +
        '<label class="lbl">Phone <b class="req">*</b></label><div class="inp">' + ic('phone') + '<input type="tel" data-su="phone" value="' + esc(su.phone) + '" placeholder="Enter your phone number (e.g., 314 555 0123)"></div>' +
        '<label class="lbl">Password</label><div class="inp">' + ic('lock') + '<input type="password" placeholder="Enter password" autocomplete="off"></div><div class="note">Password is not required because this is just a prototype.</div>' +
        '<label class="lbl">Home location <b class="req">*</b></label><div class="inp">' + ic('pin') + '<select data-su="home">' + lopts + '</select></div>' +
        '<div class="row" style="margin-top:14px"><button class="btn sec big grow" data-act="auth-tab" data-v="login">Cancel</button><button class="btn big grow" data-act="su-next">Create account</button></div>';
    }
    return portalHead() + '<div class="portalbg">' + catPanels() + '<div class="pwrap"><div class="ptitle"><h2>Pick your workout. One membership, three locations.</h2>' + catChips() + '</div><div class="portal"><div class="pleft"><h1>Train <em>anywhere.</em><br>Be <em>everywhere.</em></h1><p>One membership. Three locations. Zero excuses.</p>' + feat +
      '<div class="plocs">' + ic('pin') + '<b>Downtown</b><i></i><b>Central West End</b><i></i><b>Clayton</b></div></div><div class="pright">' +
      '<div class="ptabs"><button class="' + (ui.auth === 'login' ? 'on' : '') + '" data-act="auth-tab" data-v="login">Login (Existing Member)</button><button class="' + (ui.auth === 'signup' ? 'on' : '') + '" data-act="auth-tab" data-v="signup">Sign Up (New Member)</button></div>' + body + '</div></div></div></div>';
  }
  function quickMembers() {
    var ms = DB().members.filter(function (m) { return !m.left; }).slice(0, 4);
    return ms.map(function (m) { var ini = m.name.split(' ').map(function (x) { return x[0]; }).join('').slice(0, 2); return '<button type="button" class="qm" data-act="quick-login" data-v="' + m.id + '"><span class="av">' + ini + '</span><span>' + esc(first(m.name)) + '<small>' + m.id + '</small></span></button>'; }).join('');
  }
  function stepper(cur) {
    return '<div class="stepper">' + ['Create Account', 'Select Plan', 'Payment', 'Get Started'].map(function (t, i) { return '<div class="st ' + (i + 1 < cur ? 'done' : i + 1 === cur ? 'cur' : '') + '"><span>' + (i + 1 < cur ? '✓' : i + 1) + '</span>' + t + '</div>' + (i < 3 ? '<i></i>' : ''); }).join('') + '</div>';
  }
  function planPage() {
    var pk = Object.keys(OF.PLANS), P = OF.PLANS[ui.plan], pay = ui.pay;
    var cards = pk.map(function (k) {
      var p = OF.PLANS[k];
      return '<div class="plan ' + (k === ui.plan ? 'sel' : '') + '" data-act="plan-pick" data-v="' + k + '">' + (k === 'Standard' ? '<em>Most Popular</em>' : '') + '<span class="radio"></span><h3>' + p.name + '</h3><p class="muted small">' + p.tag + '</p><div class="price">$' + p.price + '<small> / month</small></div><ul>' + p.perks.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    var tiles = ['HIIT', 'Yoga', 'Cardio', 'Spin', 'Pilates', 'Strength'].map(function (t) { return '<div class="tile"><img src="' + clsImg(t) + '" alt=""><span>' + t + '</span></div>'; }).join('');
    var card = pay.method === 'card' ? '<label class="lbl">Card number <b class="req">*</b></label><div class="inp"><input type="text" data-pay="num" value="' + esc(pay.num) + '" placeholder="4242 4242 4242 4242" autocomplete="off" inputmode="numeric"></div>' +
      '<div class="three"><div><label class="lbl">Expiration date <b class="req">*</b></label><div class="inp"><input type="text" data-pay="exp" value="' + esc(pay.exp) + '" placeholder="MM / YY" autocomplete="off"></div></div><div><label class="lbl">CVV <b class="req">*</b></label><div class="inp"><input type="text" data-pay="cvv" value="' + esc(pay.cvv) + '" placeholder="123" autocomplete="off" inputmode="numeric"></div></div><div><label class="lbl">Billing ZIP <b class="req">*</b></label><div class="inp"><input type="text" data-pay="zip" value="' + esc(pay.zip) + '" placeholder="63103" autocomplete="off" inputmode="numeric"></div></div></div>' +
      '<div class="note">Prototype only: no real payment is processed. Use any test numbers, for example 4242 4242 4242 4242, 12 / 30, 123.</div>' : '<div class="note">Prototype only: ' + (pay.method === 'paypal' ? 'PayPal' : 'Apple Pay') + ' is simulated, so no sign-in or card details are needed.</div>';
    return portalHead('Back') + '<main class="planmain">' + stepper(2) + '<h1 style="margin-top:14px">Choose your membership plan</h1><p class="muted" style="margin:4px 0 14px">One membership. Book classes at all 3 locations.</p>' +
      '<div class="planrow"><div class="plans">' + cards + '</div><div class="card"><h3>Explore our classes</h3><p class="muted small" style="margin:0 0 8px">Included in all plans. Book the classes you love.</p><div class="tiles">' + tiles + '</div></div></div>' +
      '<div class="grid g2pay" style="margin-top:14px;align-items:start"><div class="card"><h3>Payment details</h3><p class="muted small" style="margin:0 0 10px">Your payment information is secure and encrypted (demo).</p>' +
      '<div class="paym">' + [['card', 'Credit / Debit Card'], ['paypal', 'PayPal'], ['apple', 'Apple Pay']].map(function (x) { return '<button class="' + (pay.method === x[0] ? 'on' : '') + '" data-act="pay-method" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' + card + '</div>' +
      '<div class="card sum"><h3>Order Summary</h3><div class="srow"><span>Plan</span><span>' + P.name + '</span></div><div class="srow"><span>Billing</span><span>Monthly</span></div><div class="srow"><span>Monthly Price</span><span>$' + P.price.toFixed(2) + '</span></div><div class="srow tot"><span>Total Due Today</span><span>$' + P.price.toFixed(2) + '</span></div>' +
      '<button class="btn big" data-act="pay-complete" style="width:100%;margin-top:10px">Complete Membership</button><p class="muted small" style="margin:8px 0 0">Account for ' + esc(ui.su.first + ' ' + ui.su.last) + ' (' + esc(ui.su.email) + ')</p></div></div></main>';
  }
  function planModal() {
    var m = OF.member(session.memberId), sel = ui.mp || m.plan;
    ui.modal = '<div class="overlay"><div class="modal" style="max-width:560px"><h3>Manage plan</h3><p class="muted small">You are on the <b>' + m.plan + '</b> plan. The new price starts at your next billing date.</p><div class="mplans">' +
      Object.keys(OF.PLANS).map(function (k) { var p = OF.PLANS[k]; return '<div class="plan ' + (k === sel ? 'sel' : '') + '" data-act="mp-pick" data-v="' + k + '"><span class="radio"></span><h3>' + p.name + '</h3><div class="price">$' + p.price + '<small> / month</small></div><ul>' + p.perks.slice(0, 3).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }).join('') +
      '</div><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sec" data-act="close">Cancel</button><button class="btn" data-act="plan-confirm">Change plan</button></div></div></div>';
    render();
  }

  function unread(mid) { return (DB().inbox || []).filter(function (n) { return n.memberId === mid && !n.read; }).length; }
  function download(name, text, mime) { try { var b = new Blob([text], { type: mime || 'text/plain' }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 500); } catch (e) { toast('Download is not available in this browser.', 'err'); } }
  function csv(rows) { return rows.map(function (r) { return r.map(function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n'); }
  function icsFor(c) {
    function f(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00'; }
    var st = OF.startOf(c), en = new Date(st.getTime() + MINS * 60000);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//OneFit Connect//EN', 'BEGIN:VEVENT', 'UID:' + c.id + '@onefit-connect', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(st), 'DTEND:' + f(en), 'SUMMARY:' + c.type + ' at OneFit ' + OF.LOCS[c.loc].name, 'LOCATION:OneFit Connect ' + OF.LOCS[c.loc].name, 'DESCRIPTION:Instructor ' + c.instructor, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function classModal(cid) {
    var c = OF.cls(cid); if (!c) return; var m = OF.member(session.memberId), now = new Date(), taken = OF.seatsTaken(cid), left = c.cap - taken, mine = OF.activeBooking(m.id, cid), started = OF.startOf(c) < now;
    var peak = (c.slot === 'EM' || c.slot === 'EVE');
    var act = mine && mine.status === 'waitlist' ? '<span class="chip amber">On waitlist</span>' : mine ? '<button class="btn danger" data-act="cancel" data-b="' + mine.id + '">Cancel booking</button>' : started ? '<button class="btn" disabled>Started</button>' : left <= 0 ? '<button class="btn warn" data-act="waitlist" data-c="' + c.id + '">Join waitlist</button>' : '<button class="btn" data-act="book" data-c="' + c.id + '">Book this class</button>';
    ui.modal = '<div class="overlay"><div class="modal"><div class="row"><img src="' + clsImg(c.type) + '" alt="" style="width:84px;height:84px;border-radius:12px;object-fit:cover"><div><h3>' + c.type + '</h3><div class="muted small">' + dayLabel(OF.daysBetween(now, OF.parseYmd(c.date))) + ' · ' + tm(c) + ' · ' + MINS + ' min</div><div style="margin-top:4px"><span class="chip gray">' + OF.LOCS[c.loc].name + '</span> <span class="chip ' + (peak ? 'amber' : 'green') + '">' + (peak ? 'Peak time' : 'Off-peak') + '</span>' + (m.home !== c.loc ? ' <span class="chip blue">Cross-location</span>' : '') + '</div></div></div>' +
      '<p class="small" style="margin:12px 0 6px">' + esc(OF.CLASSES[c.type].desc || '') + '</p><table><tr><td class="muted small">Instructor</td><td><b>' + esc(c.instructor) + '</b></td></tr><tr><td class="muted small">Seats</td><td><b>' + (left <= 0 ? 'Full' : left + ' of ' + c.cap + ' left') + '</b></td></tr>' + (mine ? '<tr><td class="muted small">Your status</td><td><b>' + (mine.status === 'waitlist' ? 'Waitlist' : 'Booked') + '</b></td></tr>' : '') + '</table>' +
      '<div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sec" data-act="close">Close</button><button class="btn sec" data-act="ics" data-c="' + c.id + '">Add to calendar</button>' + act + '</div></div></div>';
    render();
  }
  function memberInbox() {
    var m = OF.member(session.memberId), items = (DB().inbox || []).filter(function (n) { return n.memberId === m.id; }), k = { message: ['blue', 'From the gym'], booking: ['green', 'Booking'], waitlist: ['amber', 'Waitlist'], plan: ['gray', 'Membership'], info: ['gray', 'Info'] };
    var list = items.map(function (n) {
      var c = k[n.kind] || k.info;
      return '<div class="card inb ' + (n.read ? '' : 'unread') + '"><div class="row between"><div><span class="chip ' + c[0] + '">' + c[1] + '</span> <b>' + esc(n.title) + '</b></div><span class="muted small">' + ago(n.ts) + ' ago</span></div><p class="small" style="margin:6px 0 0">' + esc(n.text) + '</p></div>';
    }).join('') || '<div class="card muted">No messages yet. Booking confirmations, waitlist updates and messages from the front desk appear here.</div>';
    return pageheadBtn('Inbox', 'Booking confirmations, waitlist updates and messages from the front desk.', '<div class="row"><button class="btn sec" data-act="inbox-read">Mark all as read</button><button class="btn danger" data-act="inbox-clear">Clear</button></div>') + '<div class="list">' + list + '</div>';
  }
  function pageheadBtn(t, p, btn) { return '<div class="pagehead row between"><div><h1>' + t + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + btn + '</div>'; }
  function pagehead(t, p) { return '<div class="pagehead"><h1>' + t + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>'; }
  function seg(act, items, cur) { return '<div class="seg">' + items.map(function (i) { return '<button data-act="' + act + '" data-v="' + i[0] + '" class="' + (String(i[0]) === String(cur) ? 'on' : '') + '">' + i[1] + '</button>'; }).join('') + '</div>'; }

  function memberClasses() {
    var m = OF.member(session.memberId), now = new Date(), dstr = OF.ymd(OF.addDays(now, ui.day));
    var sl = OF.LOCS[ui.loc] ? ui.loc : m.home;
    var allDay = DB().classes.filter(function (c) { return c.date === dstr; });
    var list = allDay.filter(function (c) { return c.loc === sl && (ui.type === 'ALL' || c.type === ui.type); });
    var dword = ui.day === 0 ? 'today' : ui.day === 1 ? 'tomorrow' : dayLabel(ui.day);
    var locCards = OF.LOC_KEYS.map(function (l) {
      var n = allDay.filter(function (c) { return c.loc === l; }).length;
      return '<button class="lp ' + (l === sl ? 'on' : '') + '" data-act="loc" data-v="' + l + '"><span class="pin">' + ic('pin') + '</span><span class="lt"><b>' + OF.LOCS[l].name + (l === m.home ? ' <em>Home</em>' : '') + '</b><small>' + OF.LOCS[l].area + ' &middot; ' + plural(n, 'class') + ' ' + dword + '</small></span>' + (l === sl ? '<i class="tick">&#10003;</i>' : '') + '</button>';
    }).join('');
    var types = ['ALL'].concat(Object.keys(OF.CLASSES));
    var tiles = types.map(function (t) {
      return '<button class="tp ' + (ui.type === t ? 'on' : '') + '" data-act="type" data-v="' + t + '">' + (t === 'ALL' ? '<span class="tic" style="--c:#2F6FDB">' + ic('grid') + '</span>' : tileIc(t)) + '<b>' + (t === 'ALL' ? 'All' : t) + '</b></button>';
    }).join('');
    var dopts = ''; for (var i = 0; i < 7; i++) { var dd = OF.addDays(now, i); dopts += '<option value="' + i + '"' + (i === ui.day ? ' selected' : '') + '>' + (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAYS[dd.getDay()]) + ', ' + MON[dd.getMonth()] + ' ' + dd.getDate() + '</option>'; }
    var rows = list.map(function (c) {
      var taken = OF.seatsTaken(c.id), left = c.cap - taken, pct = Math.round(taken / c.cap * 100), mine = OF.activeBooking(m.id, c.id), started = OF.startOf(c) < now, cross = m.home !== c.loc, act;
      if (mine && mine.status === 'waitlist') act = '<span class="chip amber">On waitlist</span>';
      else if (mine) act = '<span class="chip green">Booked &#10003;</span>';
      else if (started) act = '<button class="btn sm" disabled>Started</button>';
      else if (left <= 0) act = '<button class="btn warn" data-act="waitlist" data-c="' + c.id + '">Join waitlist</button>';
      else act = '<button class="btn" data-act="book" data-c="' + c.id + '">Book class</button>';
      return '<article class="crow" data-act="cdetail" data-c="' + c.id + '">' + cover(c.type, 'cv') + '<div class="cbody"><h4>' + c.type + ' <span class="chip gray">' + OF.LOCS[c.loc].name + '</span>' + (cross ? ' <span class="chip blue">Cross-location</span>' : '') + '</h4>' +
        '<div class="cmeta"><span>' + ic('clock') + rangeT(c) + '</span><span>' + ic('user') + esc(c.instructor) + '</span><span class="chip ' + ((c.slot === 'EM' || c.slot === 'EVE') ? 'amber' : 'green') + '">' + ((c.slot === 'EM' || c.slot === 'EVE') ? 'Peak' : 'Off-peak') + '</span></div></div>' +
        '<div class="seat"><b>' + (left <= 0 ? 'Full' : left + ' / ' + c.cap) + '</b><small>' + (left <= 0 ? 'class is full' : 'seats left') + '</small><div class="bar ' + (pct >= 100 ? 'full' : pct >= 80 ? 'mid' : '') + '"><i style="width:' + Math.min(100, pct) + '%"></i></div></div><div class="cact">' + act + '</div></article>';
    }).join('') || '<div class="empty">' + ic('cal') + '<b>No classes match</b><span>Try another day, location or class type.</span></div>';
    return pagehead('Book a Class', 'Choose your location, class type and a time that works for you.') +
      '<div class="bk"><aside class="card bkside"><h3><i class="num">1</i> Select location</h3><div class="lps">' + locCards + '</div><h3 style="margin-top:20px"><i class="num">2</i> Select class type</h3><div class="tps">' + tiles + '</div></aside>' +
      '<section class="card bkmain"><div class="row between"><h3>' + ic('pin') + ' Available classes at ' + OF.LOCS[sl].name + '</h3><div class="dsel">' + ic('cal') + '<select data-act="dayp">' + dopts + '</select></div></div>' +
      (ui.type !== 'ALL' ? '<h4 class="grp">' + tileIc(ui.type) + ui.type + ' classes</h4>' : '') + '<div class="list">' + rows + '</div></section></div>';
  }

  function memberBookings() {
    var m = OF.member(session.memberId), now = new Date(), all = DB().bookings.filter(function (b) { return b.memberId === m.id; }).map(function (b) { return { b: b, c: OF.cls(b.classId) }; }).filter(function (x) { return x.c; });
    var up = all.filter(function (x) { return (x.b.status === 'booked' || x.b.status === 'waitlist') && OF.startOf(x.c) >= now; }).sort(function (a, z) { return OF.startOf(a.c) - OF.startOf(z.c); });
    var done = all.filter(function (x) { return x.b.status === 'attended'; }).sort(function (a, z) { return OF.startOf(z.c) - OF.startOf(a.c); });
    var can = all.filter(function (x) { return x.b.status === 'cancelled'; }).sort(function (a, z) { return OF.startOf(z.c) - OF.startOf(a.c); });
    var tab = ui.bTab, items = tab === 'done' ? done : tab === 'can' ? can : up;
    function card(x) {
      var c = x.c, b = x.b, tag, acts;
      if (tab === 'up') {
        tag = b.status === 'waitlist' ? '<span class="tag amber">Waitlist</span>' : '<span class="tag green">Booked</span>';
        acts = (b.status === 'booked' ? '<button class="btn sm" data-act="code" data-b="' + b.id + '">Check-in code</button><button class="btn sec sm" data-act="ics" data-c="' + c.id + '">Add to calendar</button>' : '') + '<button class="btn sec sm" data-act="cdetail" data-c="' + c.id + '">Details</button><button class="btn danger sm" data-act="cancel" data-b="' + b.id + '">Cancel</button>';
      } else if (tab === 'done') {
        tag = '<span class="tag green">Attended</span>';
        acts = '<div class="rate"><small>' + (b.rating ? 'You rated ' + b.rating + ' of 5' : 'Rate this class') + '</small><span class="stars">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-act="rate" data-b="' + b.id + '" data-v="' + n + '" class="' + (b.rating && n <= b.rating ? 'on' : '') + '">&#9733;</button>'; }).join('') + '</span></div>';
      } else {
        tag = '<span class="tag gray">Cancelled</span>';
        acts = '<button class="btn sec sm" data-act="cdetail" data-c="' + c.id + '">View class</button>';
      }
      return '<article class="bcard"><div class="bimg" style="background-image:url(' + clsImg(c.type) + ')">' + tag + tileIc(c.type) + '</div><div class="bbody"><h4>' + c.type + '</h4><div class="bl">' + ic('cal') + longDay(c) + '</div><div class="bl">' + ic('clock') + rangeT(c) + '</div><div class="bl">' + ic('pin') + OF.LOCS[c.loc].name + ' &middot; ' + OF.LOCS[c.loc].area + (b.cross ? ' <span class="chip blue">Cross-location</span>' : '') + '</div><div class="bl">' + ic('user') + 'with ' + esc(c.instructor) + '</div><div class="bact">' + acts + '</div></div></article>';
    }
    var empty = tab === 'up' ? '<div class="empty">' + ic('cal') + '<b>No upcoming bookings</b><span>Pick a class and it will appear here as a card.</span><a class="btn" href="#/member/classes" style="text-decoration:none">Book a class</a></div>' : tab === 'done' ? '<div class="empty">' + ic('check') + '<b>No attended classes yet</b><span>Classes you attend appear here so you can rate them.</span></div>' : '<div class="empty">' + ic('check') + '<b>No cancelled bookings</b></div>';
    return pagehead('My Bookings', 'Your classes as cards: show a check-in code, cancel, or rate a class you attended.') +
      '<div class="row between" style="margin-bottom:14px">' + seg('bTab', [['up', 'Upcoming (' + up.length + ')'], ['done', 'Attended (' + done.length + ')'], ['can', 'Cancelled (' + can.length + ')']], tab) + '<a class="btn" href="#/member/classes" style="text-decoration:none">+ Book a class</a></div>' +
      '<div class="bgrid">' + (items.slice(0, 18).map(card).join('') || empty) + '</div>' +
      '<div class="card" style="margin-top:16px"><div class="row between"><div><h3>Class reminders</h3><div class="muted small">SMS and push reminders before each class help reduce no-shows.</div></div>' +
      '<button class="btn ' + (m.remind ? '' : 'sec') + '" data-act="remind">' + (m.remind ? 'Reminders on' : 'Reminders off') + '</button></div></div>';
  }

  function codeSvg(id) {
    var h = 2166136261; for (var i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); } h >>>= 0;
    var cells = '', n = 11, s = 14;
    function finder(x, y) { return '<rect x="' + x * s + '" y="' + y * s + '" width="' + 3 * s + '" height="' + 3 * s + '" fill="#0B2E6B"/><rect x="' + (x * s + 4) + '" y="' + (y * s + 4) + '" width="' + (3 * s - 8) + '" height="' + (3 * s - 8) + '" fill="#fff"/><rect x="' + (x * s + 14) + '" y="' + (y * s + 14) + '" width="' + (s - 0) + '" height="' + s + '" fill="#0B2E6B"/>'; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if ((x < 3 && y < 3) || (x > n - 4 && y < 3) || (x < 3 && y > n - 4)) continue;
      h = (Math.imul(h, 1103515245) + 12345) >>> 0; if ((h >>> 16) & 1) cells += '<rect x="' + x * s + '" y="' + y * s + '" width="' + s + '" height="' + s + '" fill="#0B2E6B"/>';
    }
    return '<svg width="' + n * s + '" height="' + n * s + '" viewBox="0 0 ' + n * s + ' ' + n * s + '" style="border:8px solid #fff;outline:1px solid #D3E1F2;border-radius:6px">' + cells + finder(0, 0) + finder(n - 3, 0) + finder(0, n - 3) + '</svg>';
  }

  // ---------- staff ----------
  function classStats(c) {
    var bs = OF.classBookings(c.id, OF.CONF), started = OF.startOf(c) < new Date();
    var att = bs.filter(function (b) { return b.status === 'attended'; }).length;
    var ns = bs.filter(function (b) { return b.status === 'noshow' || (started && b.status === 'booked'); }).length;
    return { bs: bs, n: bs.length, att: att, ns: ns, yet: bs.length - att, started: started, wl: OF.classBookings(c.id, ['waitlist']).length };
  }
  function staffRoster() {
    var d = DB(), dstr = OF.ymd(OF.addDays(new Date(), ui.sday)), loc = session.loc, now = new Date();
    var cl = d.classes.filter(function (c) { return c.date === dstr && c.loc === loc; }), st = {};
    cl.forEach(function (c) { st[c.id] = classStats(c); });
    var reg = 0, att = 0, guests = 0;
    cl.forEach(function (c) { reg += st[c.id].n; att += st[c.id].att; st[c.id].bs.forEach(function (b) { if (b.cross) guests++; }); });
    var days = [[0, 'Today'], [1, 'Tomorrow'], [2, dayLabel(2)]];
    var byT = {}; cl.forEach(function (c) { (byT[c.type] = byT[c.type] || []).push(c); });
    var tcards = Object.keys(byT).sort().map(function (t) {
      var arr = byT[t], r = 0; arr.forEach(function (c) { r += st[c.id].n; });
      return '<button class="ts ' + (ui.sType === t ? 'on' : '') + '" data-act="stype" data-v="' + t + '"><span class="th">' + tileIc(t) + '<span><b>' + t + '</b><small>' + plural(arr.length, 'class') + ' &middot; ' + r + ' registered</small></span></span><span class="tl">' + arr.map(function (c) { return '<span>' + tm(c) + '<b>' + st[c.id].n + '/' + c.cap + '</b></span>'; }).join('') + '</span></button>';
    }).join('') || '<div class="muted small">No classes this day.</div>';
    var shown = cl.filter(function (c) { return ui.sType === 'ALL' || c.type === ui.sType; });
    var cards = shown.map(function (c) {
      var s = st[c.id], pct = Math.min(100, Math.round(s.n / c.cap * 100)), soon = !s.started && OF.startOf(c) - now < 7200000;
      var sub = s.started ? s.att + ' / ' + s.n + ' Checked in' : s.n + ' / ' + c.cap + ' Registered';
      var tag = s.started ? (c.closed ? '<span class="chip gray">Closed</span> ' : '') + (s.ns ? '<span class="chip red">' + plural(s.ns, 'no-show') + '</span>' : '<span class="chip green">All present</span>') : (soon ? '<span class="chip amber">Starting soon</span>' : '<span class="chip blue">Upcoming</span>');
      return '<article class="sc" data-act="sclass" data-c="' + c.id + '">' + cover(c.type, 'scimg') + '<div class="scb">' + tileIc(c.type) + '<div class="sct"><h4>' + c.type + '</h4><div class="muted small">' + tm(c) + ' &middot; ' + esc(c.instructor) + '</div><div class="small"><b>' + sub + '</b></div></div><span class="arr">&rsaquo;</span></div><div class="scf"><div class="bar ' + (pct >= 100 ? 'full' : pct >= 80 ? 'mid' : '') + '"><i style="width:' + pct + '%"></i></div>' + tag + '</div></article>';
    }).join('') || '<div class="empty">' + ic('cal') + '<b>No classes match</b></div>';
    var vt = '<div class="vt"><button class="' + (ui.sview === 'grid' ? 'on' : '') + '" data-act="sview" data-v="grid" aria-label="Grid view">' + ic('grid') + '</button><button class="' + (ui.sview === 'list' ? 'on' : '') + '" data-act="sview" data-v="list" aria-label="List view">' + ic('list') + '</button></div>';
    return pageheadBtn('Classes at ' + OF.LOCS[loc].name, 'Every booking from every app lands here. Open a class to check members in, see no-shows and send reminders.', '<button class="btn" data-act="addmember-open">+ Add new member</button>') +
      '<div class="grid g3" style="margin-bottom:14px">' + kp2('cal', 'b', cl.length, 'Classes (' + dayLabel(ui.sday).toLowerCase() + ')') + kp2('users', 'g', att + '/' + reg, 'Checked in') + kp2('pin', 'p', guests, 'Members visiting from other locations (' + dayLabel(ui.sday).toLowerCase() + ')') + '</div>' +
      '<div class="row between" style="margin-bottom:12px">' + seg('sday', days, ui.sday) + '</div>' +
      '<div class="row between" style="margin:6px 0 8px"><h3 class="sech3">Registrations by class type</h3>' + (ui.sType !== 'ALL' ? '<button class="btn sec sm" data-act="stype" data-v="' + ui.sType + '">Show all types</button>' : '') + '</div><div class="tsw">' + tcards + '</div>' +
      '<div class="row between" style="margin:20px 0 10px"><h2 class="sech2">' + (ui.sday === 0 ? "Today's" : dayLabel(ui.sday)) + ' classes (' + shown.length + ')</h2>' + vt + '</div><div class="scs ' + (ui.sview === 'list' ? 'list' : '') + '">' + cards + '</div>';
  }

  function staffClassModal(cid) {
    var c = OF.cls(cid); if (!c) { ui.modal = null; render(); return; }
    var s = classStats(c), tab = ui.stab || 'att', q = (ui.sqm || '').toLowerCase(), order = { attended: 0, noshow: 1, booked: 2 };
    var rows = s.bs.map(function (b) { return { b: b, m: OF.member(b.memberId) }; }).sort(function (a, z) { return order[a.b.status] - order[z.b.status] || (a.m.name < z.m.name ? -1 : 1); });
    var inClass = {}; rows.forEach(function (x) { inClass[x.m.id] = 1; });
    var nsList = rows.filter(function (x) { return x.b.status === 'noshow' || (s.started && x.b.status === 'booked'); });
    var trs = rows.map(function (x) {
      var b = x.b, isNs = b.status === 'noshow' || (s.started && b.status === 'booked'), key = (x.m.name + ' ' + x.m.id).toLowerCase();
      var chip = b.status === 'attended' ? '<span class="chip green">&#10003; Attended</span>' : isNs ? '<span class="chip red">&#10005; No-Show</span>' : '<span class="chip gray">Booked</span>';
      var t = b.status === 'attended' ? clock(b.at ? new Date(b.at) : new Date(OF.startOf(c).getTime() + ((hashS(b.id) % 9) + 1) * 60000)) : '<span class="muted">Not checked in</span>';
      var act = b.status === 'attended' ? '<span class="muted small">Present</span>' : '<button class="btn sec sm" data-act="ci2" data-b="' + b.id + '">Check in</button> <button class="ib" data-act="remind-one" data-b="' + b.id + '" title="Send reminder" aria-label="Send reminder to ' + esc(x.m.name) + '">' + ic('mail') + '</button>';
      return '<tr data-q="' + esc(key) + '"' + (q && key.indexOf(q) < 0 ? ' style="display:none"' : '') + '><td class="cb"><input type="checkbox" class="ck" data-b="' + b.id + '" data-ns="' + (isNs ? 1 : 0) + '" aria-label="Select ' + esc(x.m.name) + '"></td><td>' + avatar(x.m.name) + '<b>' + esc(x.m.name) + '</b> <span class="muted small">(' + x.m.id + ')</span>' + (b.cross ? ' <span class="chip blue">Visiting from ' + OF.LOCS[x.m.home].name + '</span>' : '') + '</td><td>' + chip + '</td><td class="small">' + t + '</td><td class="right">' + act + '</td></tr>';
    }).join('') || '<tr><td colspan="5" class="muted">No bookings yet.</td></tr>';
    var opts = OF.activeMembers().filter(function (m) { return !inClass[m.id]; }).map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + ' (' + m.id + ')</option>'; }).join('');
    var rate = s.n ? Math.round(s.att / s.n * 100) : 0, plans = { Basic: 0, Standard: 0, Premium: 0 }, vis = 0;
    rows.forEach(function (x) { plans[x.m.plan] = (plans[x.m.plan] || 0) + 1; if (x.b.cross) vis++; });
    function bar(l, v, col) { return '<div class="r"><span>' + l + '</span><div class="t"><i style="width:' + (s.n ? Math.round(v / s.n * 100) : 0) + '%;background:' + col + '"></i></div><b>' + v + '</b></div>'; }
    var summary = '<div class="sumt"><div class="goal">' + ring(rate) + '<div><b>Attendance rate</b><div class="muted small">' + s.att + ' of ' + s.n + ' booked members checked in</div></div></div>' +
      '<div class="hbars">' + bar('Attended', s.att, '#12A66B') + bar(s.started ? 'No-show' : 'Yet to arrive', s.started ? s.ns : s.yet, s.started ? '#E5484D' : '#F2A33A') + bar('Waitlist', s.wl, '#7C5CD6') + '</div>' +
      '<div class="sumg"><div><small>Basic plan</small><b>' + plans.Basic + '</b></div><div><small>Standard plan</small><b>' + plans.Standard + '</b></div><div><small>Premium plan</small><b>' + plans.Premium + '</b></div><div><small>Visiting from other locations</small><b>' + vis + '</b></div></div></div>';
    var remindMenu = '<details class="menu"><summary class="btn">' + ic('bell') + ' Send reminder &#9662;</summary><div class="mp">' + (s.started ? '<button data-act="remind-ns">No-show members (' + nsList.length + ')</button>' : '<button data-act="remind-all">Everyone booked (' + s.n + ')</button>') + '<button data-act="remind-sel">Selected members only</button></div></details>';
    var d0 = OF.parseYmd(c.date);
    ui.modal = '<div class="overlay"><div class="modal xl" data-cid="' + cid + '"><button class="mx" data-act="close" aria-label="Close">&times;</button>' +
      '<div class="mh">' + cover(c.type, 'mhimg') + '<div class="mhi"><div class="row" style="gap:12px;flex-wrap:nowrap">' + tileIc(c.type) + '<h2>' + c.type + '</h2></div><div class="mmeta"><span>' + ic('cal') + longDay(c) + '</span><span>' + ic('clock') + rangeT(c) + '</span><span>' + ic('pin') + OF.LOCS[c.loc].name + '</span></div>' +
      '<div class="mst"><div class="g"><b>' + s.att + '</b><small>Attended</small></div><div class="r"><b>' + (s.started ? s.ns : s.yet) + '</b><small>' + (s.started ? 'No-Show' : 'Yet to arrive') + '</small></div><div class="n"><b>' + s.n + '</b><small>Total booked</small></div></div></div><div class="mhr">' + remindMenu + '</div></div>' +
      '<div class="tbs"><div class="tbl"><button class="tb ' + (tab === 'att' ? 'on' : '') + '" data-act="stab" data-v="att">Attendees (' + s.n + ')</button><button class="tb ' + (tab === 'sum' ? 'on' : '') + '" data-act="stab" data-v="sum">' + ic('trend') + ' Attendance summary</button></div>' +
      (tab === 'att' ? '<div class="tbr"><div class="inp srch">' + ic('search') + '<input type="text" id="sqm" data-sqm="1" value="' + esc(ui.sqm) + '" placeholder="Search member" autocomplete="off"></div><details class="addm"><summary class="btn sec sm">+ Add member</summary><div class="mp wide"><select id="walkm">' + opts + '</select><button class="btn sm" data-act="walkin2">Add walk-in</button></div></details></div>' : '') + '</div>' +
      (tab === 'att' ? '<div class="tablewrap mtab"><table><tr><th class="cb"></th><th>Member</th><th>Status</th><th>Check-in time</th><th></th></tr>' + trs + '</table></div>' +
        '<div class="mfoot"><label class="selns"><input type="checkbox" data-act="selns"> Select no-show members (' + nsList.length + ')</label><div class="row"><button class="btn sec" data-act="remind-sel">' + ic('mail') + ' Send reminder to selected</button><button class="btn" data-act="complete">' + ic('check') + ' Mark attendance complete</button></div></div>' : summary) +
      '</div></div>';
    render();
  }
  function staffAfter(r, cid) { if (r) toast(r.message, r.ok ? '' : 'warn'); staffClassModal(cid); }

  function staffMembers() {
    var loc = session.loc, q = ui.sq.trim().toLowerCase();
    var all = DB().members.filter(function (m) { return m.home === loc; }).map(function (m) { return { m: m, r: OF.risk(m) }; }).sort(function (a, z) { return (a.m.left ? 1 : 0) - (z.m.left ? 1 : 0) || z.r.score - a.r.score; });
    var need = all.filter(function (x) { return !x.m.left && x.r.level !== 'Low'; });
    var list = (ui.sFilter === 'NEED' ? need : all).filter(function (x) { return !q || x.m.name.toLowerCase().indexOf(q) > -1 || x.m.id.toLowerCase().indexOf(q) > -1 || (x.m.contact || '').toLowerCase().indexOf(q) > -1; });
    var rows = list.slice(0, 40).map(function (x) {
      var act = x.m.left ? '<button class="btn sm" data-act="reactivate" data-m="' + x.m.id + '">Reactivate</button>' : (x.r.contacted ? '<span class="chip green">Messaged</span>' : (x.r.level === 'Low' ? '' : '<button class="btn sm" data-act="outreach" data-m="' + x.m.id + '">Send message</button>'));
      return '<tr><td><b>' + esc(x.m.name) + '</b> <span class="muted small">' + x.m.id + ' · ' + x.m.plan + '</span>' + (x.m.kind === 'new' ? ' <span class="chip blue">New</span>' : '') + (x.m.left ? ' <span class="chip gray">Cancelled</span>' : '') + '</td>' +
        '<td class="small">' + dAgo(x.r.since) + '</td><td>' + (x.m.left ? '' : lvlChip(x.r)) + '</td><td class="right"><button class="btn sec sm" data-act="mview" data-m="' + x.m.id + '">View</button> ' + act + '</td></tr>';
    }).join('') || '<tr><td colspan="4" class="muted">No members match.</td></tr>';
    var f = [['ALL', 'All members (' + all.length + ')'], ['NEED', 'Not coming lately (' + need.length + ')']];
    return pageheadBtn('Members · ' + OF.LOCS[loc].name, 'Search members, view a profile, add new members and message anyone who has stopped coming.', '<button class="btn" data-act="addmember-open">+ Add new member</button>') +
      '<div class="card flat" style="margin-bottom:14px"><div class="row between"><div>' + seg('sFilter', f, ui.sFilter) + '</div><div style="flex:1;min-width:220px;max-width:340px"><input type="text" id="sq" data-sq="1" value="' + esc(ui.sq) + '" placeholder="Search by name, ID or email" autocomplete="off"></div></div></div>' +
      '<div class="card"><div class="tablewrap"><table><tr><th>Member</th><th>Last visit</th><th>Churn risk</th><th></th></tr>' + rows + '</table></div></div>';
  }
  function memberView(mid) {
    var m = OF.member(mid), r = OF.risk(m), p = OF.PLANS[m.plan] || OF.PLANS.Standard, now = new Date();
    var ups = OF.memberBookings(mid).filter(function (b) { var c = OF.cls(b.classId); return c && (b.status === 'booked' || b.status === 'waitlist') && OF.startOf(c) >= now; }).sort(function (a, z) { return OF.startOf(OF.cls(a.classId)) - OF.startOf(OF.cls(z.classId)); })
      .map(function (b) { var c = OF.cls(b.classId); return '<li>' + c.type + ' · ' + dayLabel(OF.daysBetween(now, OF.parseYmd(c.date))) + ' ' + tm(c) + ' · ' + OF.LOCS[c.loc].name + (b.status === 'waitlist' ? ' <span class="chip amber">Waitlist</span>' : '') + '</li>'; }).join('') || '<li class="muted">No upcoming bookings.</li>';
    function row(l, v) { return '<tr><td class="muted small">' + l + '</td><td><b>' + v + '</b></td></tr>'; }
    ui.modal = '<div class="overlay"><div class="modal"><h3>' + esc(m.name) + (m.left ? ' <span class="chip gray">Cancelled</span>' : '') + '</h3><p class="muted small" style="margin-top:2px">' + m.id + ' · home ' + OF.LOCS[m.home].name + '</p>' +
      '<table>' + row('Plan', p.name + ' ($' + p.price + ' a month)') + row('Email', esc(m.contact || 'Not set')) + row('Phone', esc(m.phone || 'Not set')) + row('Member since', fmtDate(OF.parseYmd(m.joined || OF.ymd(now)))) +
      row('Last visit', dAgo(r.since)) + row('Visits (last 30 days)', m.v30) + row('Churn risk', m.left ? 'Cancelled (' + esc(m.left.reason) + ')' : r.level) + '</table>' +
      '<h4 style="margin:12px 0 4px;font-size:14px">Upcoming bookings</h4><ul class="small" style="margin:0;padding-left:18px">' + ups + '</ul>' +
      '<div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sec" data-act="close">Close</button>' + (m.left ? '<button class="btn" data-act="reactivate" data-m="' + m.id + '">Reactivate</button>' : (r.level !== 'Low' && !r.contacted ? '<button class="btn" data-act="outreach" data-m="' + m.id + '">Send message</button>' : '')) + '</div></div></div>';
    render();
  }

  // ---------- manager ----------
  function weekStats() {
    var d = DB(), r = { cap: 0, taken: 0, today: 0, cross: 0, offCap: 0, offTaken: 0, loc: {}, day: [] };
    OF.LOC_KEYS.forEach(function (l) { r.loc[l] = { cap: 0, taken: 0 }; });
    for (var i = 0; i < 7; i++) r.day.push({ cap: 0, taken: 0 });
    var today = OF.ymd(new Date());
    d.classes.forEach(function (c) {
      var bs = OF.classBookings(c.id, OF.CONF), di = OF.daysBetween(new Date(), OF.parseYmd(c.date));
      r.cap += c.cap; r.taken += bs.length; if (c.slot !== 'EM' && c.slot !== 'EVE') { r.offCap += c.cap; r.offTaken += bs.length; } r.loc[c.loc].cap += c.cap; r.loc[c.loc].taken += bs.length;
      if (di >= 0 && di < 7) { r.day[di].cap += c.cap; r.day[di].taken += bs.length; }
      if (c.date === today) r.today += bs.length;
      bs.forEach(function (b) { if (b.cross) r.cross++; });
    });
    return r;
  }
  function riskList() { return OF.activeMembers().map(function (m) { return { m: m, r: OF.risk(m) }; }).sort(function (a, z) { return z.r.score - a.r.score; }); }
  function kpi(v, l) { return '<div class="card kpi"><div class="v">' + v + '</div><div class="l">' + l + '</div></div>'; }
  function locInfo() {
    var o = {}, now = new Date(), today = OF.ymd(now);
    OF.LOC_KEYS.forEach(function (l) { o[l] = { loc: l, members: 0, rev: 0, high: 0, med: 0, low: 0, cap: 0, taken: 0, today: 0, classes: 0 }; });
    OF.activeMembers().forEach(function (m) { var x = o[m.home], r = OF.risk(m); x.members++; x.rev += planOf(m).price; x[r.level === 'High' ? 'high' : r.level === 'Medium' ? 'med' : 'low']++; });
    DB().classes.forEach(function (c) {
      var x = o[c.loc], di = OF.daysBetween(now, OF.parseYmd(c.date)); if (di < 0 || di > 6) return;
      var bs = OF.classBookings(c.id, OF.CONF); x.cap += c.cap; x.taken += bs.length; x.classes++; if (c.date === today) x.today += bs.length;
    });
    return o;
  }
  function staffRows() {
    var now = new Date();
    return DB().staff.map(function (s) { var wk = DB().classes.filter(function (c) { return c.loc === s.loc && c.instructor === s.name && OF.daysBetween(now, OF.parseYmd(c.date)) < 7; }).length; return { s: s, wk: wk }; });
  }
  function perf(r) { return r >= 4.6 ? ['green', 'Top performer'] : r >= 4.2 ? ['blue', 'Doing well'] : r >= 4.0 ? ['amber', 'Average'] : ['red', 'Needs improvement']; }
  function typeBookings(only) {
    var byT = {}; Object.keys(OF.CLASSES).forEach(function (t) { byT[t] = { t: t, n: 0, cap: 0, classes: 0, loc: { LOC01: 0, LOC02: 0, LOC03: 0 }, rev: 0 }; });
    DB().classes.forEach(function (c) {
      if (only && c.loc !== only) return;
      var x = byT[c.type]; if (!x) return; var bs = OF.classBookings(c.id, OF.CONF);
      x.n += bs.length; x.cap += c.cap; x.classes++; x.loc[c.loc] += bs.length;
      bs.forEach(function (b) { var m = OF.member(b.memberId), p = m ? planOf(m) : OF.PLANS.Standard; x.rev += p.price / (p.limit || 12); });
    });
    return Object.keys(byT).map(function (k) { return byT[k]; }).sort(function (a, z) { return z.n - a.n; });
  }

  function mgrOverview() {
    var w = weekStats(), d = DB(), L = locInfo(), rl = riskList(), high = rl.filter(function (x) { return x.r.level === 'High'; }).length;
    var util = Math.round(w.taken / w.cap * 1000) / 10, mrr = 0, act = OF.activeMembers(); act.forEach(function (m) { mrr += planOf(m).price; });
    var avgR = d.staff.reduce(function (a, s) { return a + s.rating; }, 0) / d.staff.length;
    var ml = OF.LOCS[ui.mLoc] ? ui.mLoc : '', rank = typeBookings(ml), sched = rank.filter(function (x) { return x.classes > 0; }), top = sched[0], low = sched[sched.length - 1], mx = (top && top.n) || 1;
    var rankH = rank.map(function (x) {
      var lbl = x.classes === 0 ? '<span class="chip gray">Not scheduled yet</span>' : (top && x.t === top.t) ? '<span class="chip green">Most booked</span>' : (low && x.t === low.t) ? '<span class="chip red">Fewest bookings</span>' : '';
      return '<div class="rk"><div class="rkh">' + tileIc(x.t) + '<b>' + x.t + '</b>' + lbl + '</div><div class="rkb"><div class="t"><i style="width:' + Math.round(x.n / mx * 100) + '%;background:' + typeCol(x.t) + '"></i></div><b>' + x.n + '</b></div><small class="muted">' + plural(x.classes, 'class') + ' this week &middot; ' + (x.cap ? Math.round(x.n / x.cap * 100) : 0) + '% full</small></div>';
    }).join('');
    var nMem = act.length, bToday = w.today;
    if (ml) { var lx = L[ml], ss = d.staff.filter(function (q) { return q.loc === ml; }); nMem = lx.members; mrr = lx.rev; util = lx.cap ? Math.round(lx.taken / lx.cap * 1000) / 10 : 0; bToday = lx.today; high = lx.high; avgR = ss.length ? ss.reduce(function (a, q) { return a + q.rating; }, 0) / ss.length : avgR; }
    var hm = 0; rank.forEach(function (x) { OF.LOC_KEYS.forEach(function (l) { hm = Math.max(hm, x.loc[l]); }); });
    var heat = rank.map(function (x) {
      return '<tr><td><b>' + x.t + '</b></td>' + OF.LOC_KEYS.map(function (l) { var v = x.loc[l]; return '<td class="hc" style="background:rgba(47,111,219,' + (hm ? (0.06 + v / hm * 0.5).toFixed(2) : 0) + ')">' + v + '</td>'; }).join('') + '<td class="hc"><b>' + x.n + '</b></td></tr>';
    }).join('');
    var lcards = OF.LOC_KEYS.filter(function (l) { return !ml || l === ml; }).map(function (l) {
      var x = L[l], u = x.cap ? Math.round(x.taken / x.cap * 100) : 0;
      return '<div class="card lcard"><div class="lhd"><span class="pin">' + ic('pin') + '</span><div><b>' + OF.LOCS[l].name + '</b><small>' + OF.LOCS[l].area + '</small></div></div><div class="big">' + x.members + '<small>members</small></div>' +
        '<div class="lrow"><span>Seat utilization<b>' + u + '%</b></span><span>Bookings today<b>' + x.today + '</b></span><span>High churn risk<b class="rd">' + x.high + '</b></span></div></div>';
    }).join('');
    return pagehead('Overview', ml ? 'Live numbers for ' + OF.LOCS[ml].name + ', calculated from the shared records. Use the Location menu at the top to switch.' : 'Live numbers for all three locations, calculated from the shared records. Use the Location menu at the top to focus on one.') +
      '<div class="grid g3" style="margin-bottom:14px">' + kp2('users', 'b', nMem, 'Active members') + kp2('dollar', 'g', money(mrr), 'Monthly membership revenue') + kp2('trend', 'p', util + '%', 'Seat utilization (7 days)') +
      kp2('cal', 'y', bToday, 'Bookings today') + kp2('alert', 'r', high, 'Members at high churn risk') + kp2('star', 'y', avgR.toFixed(1) + ' / 5', 'Average staff rating') + '</div>' +
      '<h3 class="sech3">Members by location</h3><div class="grid g3" style="margin-bottom:16px">' + lcards + '</div>' +
      '<div class="grid g2" style="align-items:start"><div class="card"><div class="row between"><h3>Class popularity (next 7 days)</h3></div><p class="muted small" style="margin:0 0 6px">Which class types get the most and the fewest bookings.</p>' + rankH + '</div>' +
      '<div class="card"><h3>Bookings by class type and location</h3><p class="muted small" style="margin:0 0 8px">Darker cells mean more bookings.</p><div class="tablewrap"><table class="heat"><tr><th>Class</th>' + OF.LOC_KEYS.map(function (l) { return '<th>' + OF.LOCS[l].name + '</th>'; }).join('') + '<th>Total</th></tr>' + heat + '</table></div></div></div>' +
      '<div class="row" style="margin-top:16px"><button class="btn warn" data-act="rush">Simulate rush (25 booking requests)</button>' +
      '<button class="btn sec" data-act="export-bookings">Export bookings (CSV)</button><button class="btn sec" data-act="export-members">Export members (CSV)</button>' + (CFG.DASHBOARD_URL ? '<a class="btn sec" href="#/manager/dash" style="text-decoration:none">Open KPI dashboard</a>' : '') + '</div>';
  }

  function mgrRevenue() {
    var L = locInfo(), c = DB().costs || OF.COSTS0, now = new Date(), staff = DB().staff, tot = { rev: 0, cost: 0 }, per = {};
    OF.LOC_KEYS.forEach(function (l) {
      var x = L[l], cm = Math.round(x.classes * 30 / 7), desk = staff.filter(function (s) { return s.loc === l && s.role === 'Front desk'; }).length;
      var cost = cm * c.perClass + desk * c.desk + c.fixed; per[l] = { rev: x.rev, cost: cost, profit: x.rev - cost, members: x.members, cm: cm, desk: desk };
      tot.rev += x.rev; tot.cost += cost;
    });
    var profit = tot.rev - tot.cost, margin = tot.rev ? Math.round(profit / tot.rev * 100) : 0;
    var lcards = OF.LOC_KEYS.map(function (l) {
      var x = per[l], m = x.rev ? Math.round(x.profit / x.rev * 100) : 0, cp = x.rev ? Math.max(0, Math.min(100, Math.round(x.cost / x.rev * 100))) : 100;
      return '<div class="card lcard"><div class="lhd"><span class="pin">' + ic('dollar') + '</span><div><b>' + OF.LOCS[l].name + '</b><small>' + OF.LOCS[l].area + ' &middot; ' + plural(x.members, 'member') + '</small></div></div><div class="big">' + money(x.rev) + '<small>revenue / month</small></div>' +
        '<div class="pbar"><i class="c" style="width:' + cp + '%"></i><i class="p" style="width:' + (100 - cp) + '%"></i></div><div class="lrow"><span>Est. costs<b>' + money(x.cost) + '</b></span><span>Est. profit<b class="' + (x.profit < 0 ? 'rd' : 'gn') + '">' + money(x.profit) + '</b></span><span>Margin<b>' + m + '%</b></span></div></div>';
    }).join('');
    var months = []; for (var k = 5; k >= 0; k--) { var e = k === 0 ? new Date() : new Date(now.getFullYear(), now.getMonth() - k + 1, 0, 23, 59, 59); months.push({ e: e, l: MON[e.getMonth()], v: { LOC01: 0, LOC02: 0, LOC03: 0 } }); }
    DB().members.forEach(function (m) { var jd = OF.parseYmd(m.joined || OF.ymd(now)); months.forEach(function (mo) { if (jd <= mo.e && (!m.left || m.left.ts > mo.e.getTime())) mo.v[m.home] += planOf(m).price; }); });
    var mmax = 1; months.forEach(function (mo) { mo.t = mo.v.LOC01 + mo.v.LOC02 + mo.v.LOC03; mmax = Math.max(mmax, mo.t); });
    var trend = months.map(function (mo) {
      return '<div class="sb"><span class="sv">' + money(mo.t) + '</span><div class="stk" style="height:' + Math.round(mo.t / mmax * 100) + '%">' + OF.LOC_KEYS.map(function (l, i) { return '<i class="l' + (i + 1) + '" style="flex:' + mo.v[l] + '" title="' + OF.LOCS[l].name + ': ' + money(mo.v[l]) + '"></i>'; }).join('') + '</div><span>' + mo.l + '</span></div>';
    }).join('');
    var pl = { Basic: [0, 0], Standard: [0, 0], Premium: [0, 0] }; OF.activeMembers().forEach(function (m) { pl[m.plan][0]++; pl[m.plan][1] += planOf(m).price; });
    var pmax = Math.max(pl.Basic[1], pl.Standard[1], pl.Premium[1], 1);
    var planH = Object.keys(pl).map(function (k) { return '<div class="r" style="grid-template-columns:110px 1fr 120px"><span>' + k + ' ($' + OF.PLANS[k].price + ')</span><div class="t"><i style="width:' + Math.round(pl[k][1] / pmax * 100) + '%"></i></div><b>' + money(pl[k][1]) + ' &middot; ' + pl[k][0] + '</b></div>'; }).join('');
    var rank = typeBookings(), rmax = Math.max.apply(null, rank.map(function (x) { return x.rev; }).concat([1]));
    var typeH = rank.map(function (x) { return '<div class="r" style="grid-template-columns:110px 1fr 70px"><span>' + x.t + '</span><div class="t"><i style="width:' + Math.round(x.rev / rmax * 100) + '%;background:' + typeCol(x.t) + '"></i></div><b>' + money(x.rev) + '</b></div>'; }).join('');
    var inputs = [['perClass', 'Instructor cost per class', c.perClass], ['desk', 'Front desk pay per person, per month', c.desk], ['fixed', 'Facility cost per location, per month', c.fixed]].map(function (f) {
      return '<div><label class="lbl">' + f[1] + ' ($)</label><input type="number" min="0" step="1" data-cost="' + f[0] + '" value="' + f[2] + '"></div>';
    }).join('');
    return pagehead('Revenue and profit', 'Membership revenue from the plans members pay for, minus estimated running costs, for each location.') +
      '<div class="grid g4" style="margin-bottom:14px">' + kp2('dollar', 'g', money(tot.rev), 'Revenue per month') + kp2('alert', 'y', money(tot.cost), 'Estimated costs') + kp2('trend', 'b', money(profit), 'Estimated profit') + kp2('award', 'p', margin + '%', 'Profit margin') + '</div>' +
      '<div class="grid g3" style="margin-bottom:16px">' + lcards + '</div>' +
      '<div class="grid g2" style="align-items:start"><div class="card"><h3>Revenue over the last 6 months</h3><div class="strend">' + trend + '</div><div class="legend2"><span><s class="l1"></s>' + OF.LOCS.LOC01.name + '</span><span><s class="l2"></s>' + OF.LOCS.LOC02.name + '</span><span><s class="l3"></s>' + OF.LOCS.LOC03.name + '</span></div></div>' +
      '<div class="stackcol"><div class="card"><h3>Revenue by plan</h3><div class="hbars">' + planH + '</div></div><div class="card"><h3>Booking value by class type (next 7 days)</h3><p class="muted small" style="margin:0 0 4px">Each booking is worth the plan price divided by the classes that plan covers.</p><div class="hbars">' + typeH + '</div></div></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Cost assumptions</h3><p class="muted small" style="margin:0 0 8px">The prototype holds a sample of ' + OF.activeMembers().length + ' members, so costs are set at sample scale. Change a number and the profit figures update.</p><div class="grid g3">' + inputs + '</div></div>';
  }

  function mgrStaff() {
    var all = staffRows(), L = {}, sel = OF.LOCS[ui.stLoc] ? ui.stLoc : 'LOC01', f = ui.stF;
    OF.LOC_KEYS.forEach(function (l) { var rs = all.filter(function (x) { return x.s.loc === l; }), sum = rs.reduce(function (a, x) { return a + x.s.rating; }, 0); L[l] = { n: rs.length, ins: rs.filter(function (x) { return x.s.role === 'Instructor'; }).length, avg: sum / rs.length, top: rs.filter(function (x) { return x.s.rating >= 4.6; }).length, low: rs.filter(function (x) { return x.s.rating < 4.0; }).length }; });
    var cards = OF.LOC_KEYS.map(function (l) {
      var x = L[l];
      return '<button class="card lcard pick ' + (sel === l ? 'on' : '') + '" data-act="stLoc" data-v="' + l + '"><div class="lhd"><span class="pin">' + ic('users') + '</span><div><b>' + OF.LOCS[l].name + '</b><small>' + OF.LOCS[l].area + '</small></div></div><div class="big">' + x.n + '<small>staff (' + x.ins + ' instructors)</small></div>' +
        '<div class="lrow"><span>Customer rating<b>' + x.avg.toFixed(1) + ' / 5</b></span><span>Top performers<b class="gn">' + x.top + '</b></span><span>Needs improvement<b class="rd">' + x.low + '</b></span></div><span class="open">' + (sel === l ? 'Showing below' : 'Open staff list') + ' &rsaquo;</span></button>';
    }).join('');
    var rs = all.filter(function (x) { return x.s.loc === sel; }).sort(function (a, z) { return z.s.rating - a.s.rating; });
    var best = rs[0], worst = rs[rs.length - 1];
    var list = rs.filter(function (x) { return f === 'ALL' || (f === 'TOP' && x.s.rating >= 4.6) || (f === 'LOW' && x.s.rating < 4.2); });
    var sc = list.map(function (x) {
      var s = x.s, p = perf(s.rating), sd = OF.parseYmd(s.since);
      return '<article class="card staffc ' + p[0] + '"><div class="sh">' + avatar(s.name) + '<div><b>' + esc(s.name) + '</b><small>' + s.role + ' &middot; ' + OF.LOCS[s.loc].name + '</small></div><span class="chip ' + p[0] + '">' + p[1] + '</span></div>' +
        '<div class="sr"><b>' + s.rating.toFixed(1) + '</b>' + stars(s.rating) + '<small>' + s.n + ' customer ratings</small></div><div class="bar ' + (s.rating < 4 ? 'full' : s.rating < 4.4 ? 'mid' : '') + '"><i style="width:' + Math.round(s.rating / 5 * 100) + '%"></i></div>' +
        '<div class="sm"><span>' + (s.role === 'Instructor' ? plural(x.wk, 'class') + ' this week' : 'Front desk shifts') + '</span><span>Since ' + MON[sd.getMonth()] + ' ' + sd.getFullYear() + '</span></div>' +
        (s.rating < 4.2 || s.coach ? '<button class="btn ' + (s.coach ? 'sec' : 'warn') + ' sm" data-act="coach" data-s="' + s.id + '">' + (s.coach ? '&#10003; Coaching planned (undo)' : 'Plan coaching') + '</button>' : '') + '</article>';
    }).join('') || '<div class="card muted">No staff match this filter.</div>';
    return pagehead('Staff information', 'See how many staff each location has and how customers rate them, so you know who is doing well and who needs support.') +
      '<div class="grid g3" style="margin-bottom:16px">' + cards + '</div>' +
      '<div class="row between" style="margin-bottom:12px"><h3 class="sech3">' + OF.LOCS[sel].name + ' staff (' + rs.length + ')</h3>' + seg('stF', [['ALL', 'All staff'], ['TOP', 'Top performers'], ['LOW', 'Needs improvement']], f) + '</div>' +
      '<div class="grid g2" style="margin-bottom:14px"><div class="card ov g">' + ic('award') + '<div><div class="v">' + esc(best.s.name) + ' &middot; ' + best.s.rating.toFixed(1) + '</div><div class="l">Best rated at ' + OF.LOCS[sel].name + '</div></div></div><div class="card ov r">' + ic('alert') + '<div><div class="v">' + esc(worst.s.name) + ' &middot; ' + worst.s.rating.toFixed(1) + '</div><div class="l">Lowest rated at ' + OF.LOCS[sel].name + '</div></div></div></div>' +
      '<div class="sgrid">' + sc + '</div>';
  }

  var SUG = [['Zumba', 30, '#F97316', 'Zumba', 'cls_spin.jpg', 'Dance-based cardio to upbeat music. No dance experience needed.'], ['Meditation', 30, '#8B5CF6', 'Meditation', 'cls_yoga.jpg', 'Guided breathing and mindfulness to reduce stress and improve focus.'], ['Boxing', 20, '#DC2626', 'HIIT', 'cls_hiit.jpg', 'Pad work and bag drills for cardio, coordination and power.'], ['Barre', 24, '#EC4899', 'Pilates', 'cls_pilates.jpg', 'Ballet-inspired strength work for posture, legs and core.']];
  var PHOTOS = ['cls_hiit.jpg', 'cls_spin.jpg', 'cls_yoga.jpg', 'cls_cardio.jpg', 'cls_strength.jpg', 'cls_pilates.jpg', 'gym_floor.jpg', 'gym_lift.jpg', 'gym_racks.jpg'];
  var COLORS = ['#F97316', '#8B5CF6', '#DC2626', '#EC4899', '#12A594', '#2F6FDB', '#F59E0B', '#0EA5E9'];
  var ICONS = ['Zumba', 'Meditation', 'HIIT', 'Cardio', 'Yoga', 'Strength', 'Spin', 'Pilates'];
  function slotsFor(day) { var dw = OF.addDays(new Date(), day).getDay(); return (dw === 0 || dw === 6) ? ['WKM', 'WKA'] : ['EM', 'MID', 'AFT', 'EVE']; }
  function mgrAddClass() {
    var now = new Date(), nc = ui.nc, nt = ui.nt, sl = slotsFor(nc.day); if (sl.indexOf(nc.slot) < 0) nc.slot = sl[0];
    var ins = DB().staff.filter(function (s) { return s.loc === nc.loc && s.role === 'Instructor'; }); if (!ins.some(function (s) { return s.name === nc.instr; })) nc.instr = ins[0].name;
    var types = Object.keys(OF.CLASSES);
    function opts(arr, cur) { return arr.map(function (x) { return '<option value="' + x[0] + '"' + (String(x[0]) === String(cur) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); }
    var days = []; for (var i = 0; i < 7; i++) days.push([i, dayLabel(i)]);
    var sug = SUG.map(function (s) { var have = !!OF.CLASSES[s[0]]; return '<button class="chipb" data-act="nt-sug" data-v="' + s[0] + '"' + (have ? ' disabled' : '') + '>' + (have ? '&#10003; ' : '+ ') + s[0] + '</button>'; }).join('');
    var photoSel = PHOTOS.indexOf(nt.img) < 0 ? '<button class="on" data-act="nt-img" data-v="__up" style="background-image:url(' + nt.img + ')" title="Your photo"></button>' : '';
    var form = '<div class="card"><h3>' + ic('plus') + ' Create a new class type</h3><p class="muted small" style="margin:0 0 10px">Add a class such as Zumba or Meditation. It then appears in the member app and on the staff class cards.</p><div class="sug"><span class="muted small">Quick start:</span>' + sug + '</div>' +
      '<div class="tf"><div><label class="lbl" for="ntname">Class name</label><input type="text" id="ntname" data-nt="name" value="' + esc(nt.name) + '" maxlength="20" placeholder="e.g. Zumba" autocomplete="off">' +
      '<div class="two"><div><label class="lbl">Capacity (seats)</label><input type="number" min="6" max="60" data-nt="cap" value="' + nt.cap + '"></div><div><label class="lbl">Colour</label><div class="sw">' + COLORS.map(function (c) { return '<button class="' + (nt.color === c ? 'on' : '') + '" data-act="nt-col" data-v="' + c + '" style="background:' + c + '" aria-label="Colour ' + c + '"></button>'; }).join('') + '</div></div></div>' +
      '<label class="lbl">Icon</label><div class="ipk">' + ICONS.map(function (k) { return '<button class="' + (nt.icon === k ? 'on' : '') + '" data-act="nt-icon" data-v="' + k + '" aria-label="' + k + ' icon" title="' + k + '">' + tIcon(k) + '</button>'; }).join('') + '</div>' +
      '<label class="lbl">Description</label><textarea data-nt="desc" rows="3" placeholder="One or two sentences members will read">' + esc(nt.desc) + '</textarea></div>' +
      '<div><label class="lbl">Cover photo</label><div class="cpk">' + photoSel + PHOTOS.map(function (p) { return '<button class="' + (nt.img === p ? 'on' : '') + '" data-act="nt-img" data-v="' + p + '" style="background-image:url(' + p + ')"></button>'; }).join('') + '</div>' +
      '<label class="btn sec sm upl">Upload your own photo<input type="file" accept="image/*" data-nt-file="1" hidden></label>' +
      '<label class="lbl">Preview</label><article class="crow prev"><div class="cv" style="background-image:url(' + nt.img + ')"></div><div class="cbody"><h4><span class="tic" style="--c:' + nt.color + '">' + tIcon(nt.icon) + '</span> <span id="ntpn">' + esc(nt.name || 'Class name') + '</span></h4><div class="cmeta"><span>' + ic('clock') + '6:00 AM to 6:45 AM</span><span>' + ic('users') + nt.cap + ' seats</span></div></div></article>' +
      '<button class="btn big" data-act="nt-save" style="margin-top:12px">Create class type</button></div></div></div>';
    var sched = '<div class="card" style="margin-top:14px"><h3>' + ic('cal') + ' Schedule a class</h3><p class="muted small" style="margin:0 0 10px">Put any class type into an empty slot. Members can book it straight away and the utilization numbers update.</p><div class="grid g6 sform">' +
      '<div><label class="lbl">Location</label><select data-nc="loc">' + opts(OF.LOC_KEYS.map(function (l) { return [l, OF.LOCS[l].name]; }), nc.loc) + '</select></div>' +
      '<div><label class="lbl">Day</label><select data-nc="day">' + opts(days, nc.day) + '</select></div>' +
      '<div><label class="lbl">Time</label><select data-nc="slot">' + opts(sl.map(function (k) { return [k, OF.fmtTime(OF.SLOTS[k]) + ((k === 'EM' || k === 'EVE') ? ' (peak)' : ' (off-peak)')]; }), nc.slot) + '</select></div>' +
      '<div><label class="lbl">Class type</label><select data-nc="type">' + opts(types.map(function (t) { return [t, t]; }), nc.type) + '</select></div>' +
      '<div><label class="lbl">Instructor</label><select data-nc="instr">' + opts(ins.map(function (s) { return [s.name, s.name + ' (' + s.rating.toFixed(1) + ')']; }), nc.instr) + '</select></div>' +
      '<div style="align-self:end"><button class="btn" data-act="addclass" style="width:100%">Add class</button></div></div></div>';
    var tc = typeBookings().map(function (x) {
      var T = OF.CLASSES[x.t];
      return '<article class="card tcard">' + cover(x.t, 'tcimg') + '<div class="tcb">' + tileIc(x.t) + '<div><b>' + x.t + '</b>' + (T.custom ? ' <span class="chip blue">New</span>' : '') + '<small>' + T.cap + ' seats &middot; ' + plural(x.classes, 'class') + ' this week &middot; ' + x.n + ' bookings</small></div></div><button class="btn sec sm" data-act="nc-type" data-v="' + x.t + '">Schedule this class</button></article>';
    }).join('');
    var dstr = OF.ymd(OF.addDays(now, ui.mDay)), list = DB().classes.filter(function (c) { return c.date === dstr && (ui.mLoc === 'ALL' || c.loc === ui.mLoc); });
    var rows = list.map(function (c) {
      var t = OF.seatsTaken(c.id), p = Math.round(t / c.cap * 100), future = OF.startOf(c) > now, pk = (c.slot === 'EM' || c.slot === 'EVE');
      return '<tr><td><b>' + tm(c) + '</b></td><td>' + tileIc(c.type) + ' ' + c.type + '</td><td>' + OF.LOCS[c.loc].name + '</td><td class="small">' + esc(c.instructor) + '</td><td style="min-width:130px"><div class="bar ' + (p >= 100 ? 'full' : p >= 80 ? 'mid' : '') + '" style="margin:0"><i style="width:' + Math.min(100, p) + '%"></i></div><span class="small muted">' + t + '/' + c.cap + ' (' + p + '%)</span></td><td><span class="chip ' + (pk ? 'amber' : 'green') + '">' + (pk ? 'Peak' : 'Off-peak') + '</span></td><td class="right">' + (future ? '<button class="btn danger sm" data-act="cancelclass" data-c="' + c.id + '">Cancel class</button>' : '<span class="muted small">Started</span>') + '</td></tr>';
    }).join('') || '<tr><td colspan="7" class="muted">No classes match.</td></tr>';
    var locs = [['ALL', 'All locations']].concat(OF.LOC_KEYS.map(function (l) { return [l, OF.LOCS[l].name]; }));
    return pagehead('Add new class', 'Create new class types and schedule classes. Cancelling a class notifies every member who booked it.') + form + sched +
      '<h3 class="sech3" style="margin-top:20px">All class types (' + types.length + ')</h3><div class="tcards">' + tc + '</div>' +
      '<h3 class="sech3" style="margin-top:20px">Scheduled classes</h3><div class="card flat" style="margin-bottom:14px"><div class="grid" style="gap:10px"><div>' + seg('mLoc', locs, ui.mLoc) + '</div><div>' + seg('mDay', days, ui.mDay) + '</div></div></div>' +
      '<div class="card"><div class="tablewrap"><table><tr><th>Time</th><th>Class</th><th>Location</th><th>Instructor</th><th>Seats</th><th>Hours</th><th></th></tr>' + rows + '</table></div></div>';
  }

  function reasonBars(loc) {
    var lv = (DB().leaves || []).filter(function (x) { return !loc || x.loc === loc; }), o = {}; lv.forEach(function (x) { o[x.reason] = (o[x.reason] || 0) + 1; });
    var ks = Object.keys(o).sort(function (a, z) { return o[z] - o[a]; });
    return ks.length ? '<div class="hbars">' + ks.map(function (k) { return '<div class="r" style="grid-template-columns:190px 1fr 40px"><span>' + esc(k) + '</span><div class="t"><i style="width:' + Math.round(o[k] / lv.length * 100) + '%"></i></div><b>' + o[k] + '</b></div>'; }).join('') + '</div>' : '<p class="muted small" style="margin:0">No cancellations here yet. When a member cancels from their Profile, the reason shows up here.</p>';
  }
  function mgrChurn() {
    var all = riskList(), L = locInfo(), sel = OF.LOCS[ui.cLoc] ? ui.cLoc : 'LOC01', lv = ui.cLevel, col = { High: 'red', Medium: 'amber', Low: 'green' };
    var tot = { High: 0, Medium: 0, Low: 0 }; all.forEach(function (x) { tot[x.r.level]++; });
    var cards = OF.LOC_KEYS.map(function (l) {
      var x = L[l], n = x.members || 1;
      return '<button class="card lcard pick churn ' + (sel === l ? 'on' : '') + '" data-act="cLoc" data-v="' + l + '"><div class="lhd"><span class="pin">' + ic('pin') + '</span><div><b>' + OF.LOCS[l].name + '</b><small>' + OF.LOCS[l].area + '</small></div></div>' +
        '<div class="big rd">' + x.high + '<small>members at high churn risk</small></div><div class="stack"><i class="red" style="width:' + x.high / n * 100 + '%"></i><i class="amber" style="width:' + x.med / n * 100 + '%"></i><i class="green" style="width:' + x.low / n * 100 + '%"></i></div>' +
        '<div class="lrow"><span>Medium<b>' + x.med + '</b></span><span>Low<b>' + x.low + '</b></span><span>Members<b>' + x.members + '</b></span></div><span class="open">' + (sel === l ? 'Showing below' : 'Open members') + ' &rsaquo;</span></button>';
    }).join('');
    var inLoc = all.filter(function (x) { return x.m.home === sel; }), cq = (ui.cq || '').trim().toLowerCase(), shown = inLoc.filter(function (x) { return cq ? (x.m.name + ' ' + x.m.id).toLowerCase().indexOf(cq) > -1 : (lv === 'ALL' || x.r.level === lv); });
    var cnt = { High: 0, Medium: 0, Low: 0 }; inLoc.forEach(function (x) { cnt[x.r.level]++; });
    var buckets = [0, 0, 0, 0]; inLoc.forEach(function (x) { buckets[x.r.since < 7 ? 0 : x.r.since < 14 ? 1 : x.r.since < 21 ? 2 : 3]++; });
    var mx = Math.max.apply(null, buckets.concat([1])), bl = ['0-6 days', '7-13 days', '14-20 days', '21+ days'];
    var cols = buckets.map(function (v, i) { return '<div><span style="font-weight:700;color:#14213D">' + v + '</span><i class="' + (i === 3 ? 'red' : i === 2 ? 'amber' : '') + '" style="height:' + Math.max(3, Math.round(v / mx * 100)) + '%"></i><span>' + bl[i] + '</span></div>'; }).join('');
    var mc = shown.slice(0, 24).map(function (x) {
      return '<article class="card chm ' + col[x.r.level] + '"><div class="sh">' + avatar(x.m.name) + '<div><b>' + esc(x.m.name) + '</b><small>' + x.m.id + ' &middot; ' + x.m.plan + ' plan</small></div>' + lvlChip(x.r) + '</div>' +
        '<div class="rs"><div class="bar ' + (x.r.level === 'High' ? 'full' : x.r.level === 'Medium' ? 'mid' : '') + '"><i style="width:' + x.r.score + '%"></i></div><small>Risk score ' + x.r.score + ' of 100 &middot; last visit ' + dAgo(x.r.since) + '</small></div>' +
        '<div class="whys">' + (x.r.why.map(function (w) { return '<span class="why">' + esc(w) + '</span>'; }).join('') || '<span class="muted small">No warning signs</span>') + '</div>' +
        (x.r.level === 'Low' ? '' : x.r.contacted ? '<span class="chip green">Messaged this week</span>' : '<button class="btn sm" data-act="outreach" data-m="' + x.m.id + '">Send win-back message</button>') + '</article>';
    }).join('') || '<div class="card muted">' + (cq ? 'No member matches your search.' : 'No members at this level.') + '</div>';
    return pagehead('Member churn', 'Pick a location to see how many members are at risk of leaving and why. The score updates after every check-in, cancellation and rating.') +
      '<div class="grid g3" style="margin-bottom:10px">' + kp2('alert', 'r', tot.High, 'High risk, all locations') + kp2('trend', 'y', tot.Medium, 'Medium risk, all locations') + kp2('check', 'g', tot.Low, 'Low risk, all locations') + '</div>' +
      '<h3 class="sech3">Choose a location</h3><div class="grid g3" style="margin-bottom:16px">' + cards + '</div>' +
      '<div class="row between" style="margin-bottom:12px"><h3 class="sech3">' + OF.LOCS[sel].name + ': ' + plural(cnt.High, 'member') + ' at high churn risk</h3>' + seg('cLevel', [['High', 'High (' + cnt.High + ')'], ['Medium', 'Medium (' + cnt.Medium + ')'], ['Low', 'Low (' + cnt.Low + ')'], ['ALL', 'All']], lv) + '</div>' +
      '<div class="card flat" style="margin-bottom:12px"><div style="max-width:420px">' + '<input type="text" id="cq" data-cq="1" value="' + esc(ui.cq) + '" placeholder="Search member by name or ID" autocomplete="off"></div></div>' +
      '<div class="chg">' + mc + '</div>' +
      '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>Days since last visit (' + OF.LOCS[sel].name + ')</h3><div class="cols">' + cols + '</div></div><div class="card"><h3>Why members cancelled (' + OF.LOCS[sel].name + ')</h3>' + reasonBars(sel) + '</div></div>';
  }

  function mgrDash() {
    var url = CFG.DASHBOARD_URL || '';
    if (!url) return pagehead('Dashboard', 'The Before vs After dashboard has not been linked yet.') + '<div class="card empty"><p>Set DASHBOARD_URL in config.js to show the dashboard here.</p></div>';
    return pageheadBtn('Dashboard', 'The Before vs After dashboard, built from the same 2,700-session dataset, shown inside the app.', '<a class="btn sec" href="' + esc(url) + '" target="_blank" rel="noopener" style="text-decoration:none">Open in a new tab</a>') +
      '<div class="dframe"><iframe src="' + esc(url) + '" title="OneFit Connect Before vs After dashboard" loading="lazy"></iframe></div>';
  }

  function mgrFlow() {
    var d = DB(), names = ['Member App', 'Staff App', 'Booking API', 'Payment Gateway', 'Shared DB', 'Churn Engine', 'Manager Dashboard', 'Messaging'], sub = {
      'Payment Gateway': 'plans, payments',
      'Member App': 'book, cancel, rate', 'Staff App': 'check-in, walk-ins', 'Booking API': 'validate + route', 'Shared DB': 'one record store', 'Churn Engine': 'risk scoring', 'Manager Dashboard': 'KPIs + alerts', 'Messaging': 'reminders, win-back' };
    var pipe = names.map(function (n, i) {
      return '<div class="node ' + (d.lastFlow.indexOf(n) > -1 ? 'lit' : '') + '"><b>' + n + '</b><span>' + (d.nodes[n] || 0) + '</span><small>' + sub[n] + '</small></div>' + (i < names.length - 1 ? '<div class="arrow">&rarr;</div>' : '');
    }).join('');
    var ev = d.events.slice(0, 25).map(function (e) { return '<tr><td class="muted small">' + ago(e.ts) + '</td><td><code>' + esc(e.endpoint) + '</code></td><td class="' + (e.level === 'warn' ? 'w' : '') + '">' + esc(e.summary) + '</td><td class="muted small">' + e.flow.join(' &rarr; ') + '</td></tr>'; }).join('') || '<tr><td colspan="4" class="muted">No events yet. Use the Member or Staff screens, or press Simulate rush.</td></tr>';
    return pagehead('Data flow', 'Counters show how many events passed through each component; the last event is highlighted.') +
      '<div class="card"><div class="pipe">' + pipe + '</div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Event log (latest 25)</h3><div class="tablewrap ev"><table><tr><th>Age</th><th>API call</th><th>What happened</th><th>Path</th></tr>' + ev + '</table></div></div>' +
      '<div class="row" style="margin-top:14px"><button class="btn warn" data-act="rush">Simulate rush (25 booking requests)</button><button class="btn danger" data-act="reset">Reset demo data</button></div>';
  }

  // ---------- render ----------
  function toast(msg, type) {
    var old = document.getElementById('toast'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'toast'; el.className = 'toast ' + (type || ''); el.textContent = msg; document.body.appendChild(el);
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.remove(); }, 4200);
  }
  function render() {
    var parts = (location.hash || '#/landing').replace(/^#\/?/, '').split('/'), role = parts[0] || 'landing', tab = parts[1], html;
    layer.innerHTML = ui.modal || '';
    if (role === 'landing') { app.innerHTML = landing(); return; }
    if (role === 'login') { app.innerHTML = portal(); window.scrollTo(0, 0); return; }
    if (role === 'plan') { if (!ui.su.first || !ui.su.email) { location.hash = '#/login'; return; } app.innerHTML = planPage(); window.scrollTo(0, 0); return; }
    if (role === 'tutorial') { app.innerHTML = tutorial(); window.scrollTo(0, 0); return; }
    if (!session || session.role !== role || !NAV[role]) { location.hash = '#/landing'; return; }
    var valid = NAV[role].map(function (n) { return n[0]; }); if (valid.indexOf(tab) < 0) tab = valid[0];
    var map = { 'member/home': memberHome, 'member/classes': memberClasses, 'member/bookings': memberBookings, 'member/activity': memberActivity, 'member/inbox': memberInbox, 'member/profile': memberProfile, 'staff/roster': staffRoster, 'staff/members': staffMembers, 'manager/overview': mgrOverview, 'manager/revenue': mgrRevenue, 'manager/staff': mgrStaff, 'manager/addclass': mgrAddClass, 'manager/churn': mgrChurn, 'manager/dash': mgrDash, 'manager/flow': mgrFlow };
    var y = window.scrollY; app.innerHTML = shell(role, tab, map[role + '/' + tab]()); window.scrollTo(0, y);
  }

  function outreachModal(mid) {
    var m = OF.member(mid), r = OF.risk(m);
    var msg = 'Hi ' + first(m.name) + ', we noticed you have not been in for a while. Your membership works at all three locations, so you can book a class that fits your schedule. Reply here if we can help.';
    ui.modal = '<div class="overlay"><div class="modal"><h3>Send win-back message</h3><p class="muted small">To ' + esc(m.name) + ' · last visit ' + dAgo(r.since) + ' · ' + lvlChip(r) + '</p>' +
      '<div class="seg" style="margin-bottom:10px"><button class="on" data-act="chan" data-v="SMS">SMS</button><button data-act="chan" data-v="email">Email</button></div>' +
      '<textarea id="msgbody">' + esc(msg) + '</textarea><div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn sec" data-act="close">Cancel</button><button class="btn" data-act="send-outreach" data-m="' + m.id + '" data-ch="SMS" id="sendbtn">Send SMS</button></div></div></div>';
    render();
  }

  function leaveModal() {
    var rs = ['Too expensive', 'Moving away', 'Not using it enough', 'Class times do not suit me', 'Other'];
    ui.modal = '<div class="overlay"><div class="modal"><h3>Cancel your membership?</h3><p class="muted small">Your upcoming bookings will be released. Tell us why so we can improve. You can ask the front desk to reactivate later.</p>' +
      rs.map(function (r) { return '<div class="reason ' + (ui.lr === r ? 'sel' : '') + '" data-act="leave-pick" data-v="' + r + '"><span class="radio"></span>' + r + '</div>'; }).join('') +
      '<div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sec" data-act="close">Keep my membership</button><button class="btn danger" data-act="leave-confirm">Cancel membership</button></div></div></div>';
    render();
  }
  function memberModal(from) {
    var home = from === 'staff' && session ? session.loc : 'LOC01';
    var opts = OF.LOC_KEYS.map(function (l) { return '<option value="' + l + '"' + (l === home ? ' selected' : '') + '>' + OF.LOCS[l].name + '</option>'; }).join('');
    ui.modal = '<div class="overlay"><div class="modal"><h3>' + (from === 'staff' ? 'Add new member' : 'Create your account') + '</h3>' +
      '<p class="muted small">' + (from === 'staff' ? 'Sign someone up at the front desk. Their membership works at all three locations.' : 'Join once and book at all three locations. No password needed in this prototype.') + '</p>' +
      '<label class="lbl" for="nm-name">Full name</label><input type="text" id="nm-name" placeholder="Jordan Smith" autocomplete="off">' +
      '<label class="lbl" for="nm-contact">Email or phone</label><input type="text" id="nm-contact" placeholder="name@email.com or 314 555 0123" autocomplete="off">' +
      '<label class="lbl" for="nm-home">Home location</label><select id="nm-home">' + opts + '</select>' +
      '<div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn sec" data-act="close">Cancel</button><button class="btn" data-act="save-member" data-from="' + from + '">' + (from === 'staff' ? 'Add member' : 'Create account') + '</button></div></div></div>';
    render();
  }

  function doLogin(u, btn) {
    var q = String(u || '').trim(), lr = OF.api.login(q);
    if (!lr.ok && q) { var ql = q.toLowerCase(); var hit = DB().members.filter(function (x) { return !x.left && (x.name.toLowerCase() === ql || x.name.toLowerCase().indexOf(ql) === 0 || String(x.contact || '').replace(/\D/g, '') === ql.replace(/\D/g, '') && ql.replace(/\D/g, '').length > 6); })[0]; if (hit) lr = OF.api.login(hit.id); }
    if (!lr.ok) { var er = document.getElementById('autherr'); if (er) { er.textContent = lr.message; er.classList.remove('on'); void er.offsetWidth; er.classList.add('on'); } else toast(lr.message, 'err'); return; }
    if (btn && btn.classList) btn.classList.add('loading');
    var w = document.createElement('div'); w.className = 'welcome'; w.innerHTML = '<div><h1>Let\'s go,<br><em>' + esc(first(lr.member.name)) + '</em></h1><p>Loading your gym</p><div class="bar2"><i></i></div></div>'; document.body.appendChild(w);
    setTimeout(function () { setSession({ role: 'member', memberId: lr.member.id }); ui.lu = ''; go('member/home'); w.remove(); toast(lr.message); }, 1150);
  }
  // ---------- actions ----------
  function after(r) { ui.modal = null; if (r) toast(r.message, r.ok ? '' : (r.code === 'FULL' || r.code === 'PLAN_LIMIT' ? 'warn' : 'err')); render(); }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (!el) return;
    var a = el.getAttribute('data-act'), v = el.getAttribute('data-v'), A = OF.api;
    switch (a) {
      case 'go-login': ui.auth = 'login'; go('login'); break;
      case 'go-signup': ui.auth = 'signup'; go('login'); break;
      case 'back-landing': go(location.hash === '#/plan' ? 'login' : 'landing'); break;
      case 'auth-tab': ui.auth = v; render(); break;
      case 'do-login': doLogin(ui.lu || (document.getElementById('lu') || {}).value, el); break;
      case 'quick-login': doLogin(el.getAttribute('data-v'), el); break;
      case 'eye': var pi = document.getElementById('lp'); if (pi) { pi.type = pi.type === 'password' ? 'text' : 'password'; el.textContent = pi.type === 'password' ? 'Show' : 'Hide'; } break;
      case 'su-next': var sv = A.validateMember((ui.su.first + ' ' + ui.su.last).trim(), ui.su.email, ui.su.home, ui.su.phone || '');
        if (!ui.su.first.trim() || !ui.su.last.trim()) { toast('Enter your first and last name.', 'err'); break; }
        if (!ui.su.phone.trim()) { toast('Enter your phone number.', 'err'); break; }
        if (!sv.ok) { toast(sv.message, sv.code === 'DUPLICATE' ? 'warn' : 'err'); break; }
        go('plan'); break;
      case 'plan-pick': ui.plan = v; render(); break;
      case 'pay-method': ui.pay.method = v; render(); break;
      case 'pay-complete':
        var pm = ui.pay, num = pm.num.replace(/\D/g, '');
        if (pm.method === 'card') {
          if (num.length < 13 || num.length > 19) { toast('Enter a valid card number (13 to 19 digits).', 'err'); break; }
          if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(pm.exp.trim())) { toast('Enter the expiration date as MM / YY.', 'err'); break; }
          if (!/^\d{3,4}$/.test(pm.cvv.trim())) { toast('Enter the 3 or 4 digit CVV.', 'err'); break; }
          if (!/^\d{5}$/.test(pm.zip.trim())) { toast('Enter a 5 digit billing ZIP.', 'err'); break; }
        }
        var pr = A.addMember((ui.su.first + ' ' + ui.su.last).trim(), ui.su.email, ui.su.home, 'Member App', { phone: ui.su.phone, plan: ui.plan, paid: true, card: pm.method === 'card' ? num.slice(-4) : '' });
        if (!pr.ok) { toast(pr.message, 'err'); break; }
        setSession({ role: 'member', memberId: pr.member.id }); ui.su = { first: '', last: '', email: '', phone: '', home: '' }; ui.pay = { method: 'card', num: '', exp: '', cvv: '', zip: '' }; ui.auth = 'login'; go('member/home'); toast(pr.message); break;
      case 'plan-open': ui.mp = ''; planModal(); break;
      case 'mp-pick': ui.mp = v; planModal(); break;
      case 'plan-confirm': var cr = A.setPlan(session.memberId, ui.mp || OF.member(session.memberId).plan); if (!cr.ok) { toast(cr.message, 'warn'); break; } ui.modal = null; after(cr); break;
      case 'hTab': ui.hTab = v; render(); break;
      case 'cdetail': classModal(el.getAttribute('data-c')); break;
      case 'ics': var ic_ = OF.cls(el.getAttribute('data-c')); download(ic_.type.toLowerCase() + '-' + ic_.date + '.ics', icsFor(ic_), 'text/calendar'); toast('Calendar file downloaded. Open it to add the class.'); break;
      case 'inbox-read': after(A.markRead(session.memberId)); break;
      case 'inbox-clear': after(A.clearInbox(session.memberId)); break;
      case 'mview': memberView(el.getAttribute('data-m')); break;
      case 'reactivate': ui.modal = null; after(A.reactivate(el.getAttribute('data-m'), 'Staff App')); break;
      case 'mLoc': ui.mLoc = v; render(); break;
      case 'mDay': ui.mDay = +v; render(); break;
      case 'addclass': var ar = A.addClass(ui.nc.loc, +ui.nc.day, ui.nc.slot, ui.nc.type, ui.nc.instr || null, 'Manager Dashboard'); toast(ar.message, ar.ok ? '' : (ar.code === 'DUPLICATE' ? 'warn' : 'err')); render(); break;
      case 'cancelclass': var cc = OF.cls(el.getAttribute('data-c')), nb = OF.classBookings(cc.id, ['booked', 'waitlist']).length;
        ui.modal = '<div class="overlay"><div class="modal"><h3>Cancel this class?</h3><p class="small">' + cc.type + ' at ' + OF.LOCS[cc.loc].name + ', ' + tm(cc) + '. ' + nb + ' member' + (nb === 1 ? '' : 's') + ' booked or on the waitlist will be notified and their seats released.</p><div class="row" style="justify-content:flex-end"><button class="btn sec" data-act="close">Keep class</button><button class="btn danger" data-act="cancelclass-yes" data-c="' + cc.id + '">Cancel class</button></div></div></div>'; render(); break;
      case 'cancelclass-yes': after(A.cancelClass(el.getAttribute('data-c'), 'Manager Dashboard')); break;
      case 'export-bookings': download('onefit-bookings.csv', csv([['Booking_ID', 'Member_ID', 'Member', 'Class_Date', 'Time', 'Location', 'Class', 'Status', 'Cross_Location']].concat(DB().bookings.map(function (b) { var c = OF.cls(b.classId), m = OF.member(b.memberId); return [b.id, b.memberId, m ? m.name : '', c ? c.date : '', c ? tm(c) : '', c ? OF.LOCS[c.loc].name : '', c ? c.type : '', b.status, b.cross ? 'Yes' : 'No']; }))), 'text/csv'); toast('Bookings exported.'); break;
      case 'export-members': download('onefit-members.csv', csv([['Member_ID', 'Name', 'Email', 'Phone', 'Home', 'Plan', 'Visits_30d', 'Last_Visit', 'Churn_Risk', 'Status']].concat(DB().members.map(function (m) { var r = OF.risk(m); return [m.id, m.name, m.contact || '', m.phone || '', OF.LOCS[m.home].name, m.plan, m.v30, m.lastVisit, r.level, m.left ? 'Cancelled' : 'Active']; }))), 'text/csv'); toast('Members exported.'); break;
      case 'leave-open': ui.lr = ''; leaveModal(); break;
      case 'leave-pick': ui.lr = v; leaveModal(); break;
      case 'leave-confirm': if (!ui.lr) { toast('Choose a reason so we can improve.', 'warn'); break; } var lr_ = A.leave(session.memberId, ui.lr); ui.modal = null; session = null; try { sessionStorage.removeItem('of_session'); } catch (x) { } tour.on = false; wr('of_tour', tour); go('landing'); toast(lr_.message); break;
      case 'login-staff': setSession({ role: 'staff', loc: OF.LOC_KEYS[0] }); go('staff/roster'); break;
      case 'login-manager': setSession({ role: 'manager' }); go('manager/overview'); break;
      case 'logout': session = null; try { sessionStorage.removeItem('of_session'); } catch (x) { } tour.on = false; wr('of_tour', tour); go('landing'); break;
      case 'loc': ui.loc = v; render(); break;
      case 'hloc': applyLoc(v); break;
      case 'day': ui.day = +v; render(); break;
      case 'sday': ui.sday = +v; render(); break;
      case 'rLevel': ui.rLevel = v; render(); break;
      case 'rLoc': ui.rLoc = v; render(); break;
      case 'book': after(A.book(session.memberId, el.getAttribute('data-c'))); break;
      case 'waitlist': after(A.waitlist(session.memberId, el.getAttribute('data-c'))); break;
      case 'cancel': after(A.cancel(el.getAttribute('data-b'))); break;
      case 'checkin': after(A.checkIn(el.getAttribute('data-b'))); break;
      case 'noshow': after(A.noShow(el.getAttribute('data-b'))); break;
      case 'walkin': var sel = document.getElementById('walk-' + el.getAttribute('data-c')); after(A.walkIn(sel.value, el.getAttribute('data-c'))); break;
      case 'rate': after(A.rate(el.getAttribute('data-b'), +v)); break;
      case 'remind': after(A.setReminder(session.memberId, !OF.member(session.memberId).remind)); break;
      case 'rush': after(A.rush(25)); break;
      case 'reset': after(A.reset()); break;
      case 'addmember-open': memberModal('staff'); break;
      case 'save-member': var from = el.getAttribute('data-from'), nr = A.addMember(document.getElementById('nm-name').value, document.getElementById('nm-contact').value, document.getElementById('nm-home').value, from === 'staff' ? 'Staff App' : 'Member App');
        if (!nr.ok) { toast(nr.message, nr.code === 'DUPLICATE' ? 'warn' : 'err'); break; }
        ui.modal = null; if (from === 'staff') { after(nr); } else { setSession({ role: 'member', memberId: nr.member.id }); go('member/home'); toast(nr.message); } break;
      case 'sFilter': ui.sFilter = v; render(); break;
      case 'outreach': outreachModal(el.getAttribute('data-m')); break;
      case 'chan': Array.prototype.forEach.call(el.parentNode.children, function (b) { b.classList.remove('on'); }); el.classList.add('on'); var sb = document.getElementById('sendbtn'); sb.setAttribute('data-ch', v); sb.textContent = 'Send ' + v; break;
      case 'send-outreach': var r = A.outreach(el.getAttribute('data-m'), el.getAttribute('data-ch'), session && session.role === 'manager' ? 'Manager Dashboard' : 'Staff App', (document.getElementById('msgbody') || {}).value); ui.modal = null; after(r); break;
      case 'code': var b = DB().bookings.filter(function (x) { return x.id === el.getAttribute('data-b'); })[0], c = OF.cls(b.classId);
        ui.modal = '<div class="overlay"><div class="modal" style="text-align:center"><h3>Check-in code</h3><p class="muted small">' + c.type + ' · ' + tm(c) + ' · ' + OF.LOCS[c.loc].name + '</p><div class="code">' + codeSvg(b.id) + '<b style="letter-spacing:3px;font-size:20px;color:#0B2E6B">' + b.id + '</b><span class="muted small">Demo code. Staff check you in from the roster.</span></div><button class="btn" data-act="close">Done</button></div></div>'; render(); break;
      case 'type': ui.type = v; render(); break;
      case 'bTab': ui.bTab = v; render(); break;
      case 'stype': ui.sType = (ui.sType === v ? 'ALL' : v); render(); break;
      case 'sview': ui.sview = v; render(); break;
      case 'sclass': ui.stab = 'att'; ui.sqm = ''; staffClassModal(el.getAttribute('data-c')); break;
      case 'stab': ui.stab = v; staffClassModal(mcid(el)); break;
      case 'ci2': staffAfter(A.checkIn(el.getAttribute('data-b')), mcid(el)); break;
      case 'remind-one': staffAfter(A.remind([el.getAttribute('data-b')], 'Staff App'), mcid(el)); break;
      case 'remind-sel': var ck = [].slice.call(document.querySelectorAll('.modal .ck:checked')).map(function (x) { return x.getAttribute('data-b'); }); staffAfter(A.remind(ck, 'Staff App'), mcid(el)); break;
      case 'remind-ns': var cidn = mcid(el), idn = OF.classBookings(cidn, OF.CONF).filter(function (b) { return b.status === 'noshow' || b.status === 'booked'; }).map(function (b) { return b.id; }); staffAfter(A.remind(idn, 'Staff App'), cidn); break;
      case 'remind-all': var cida = mcid(el); staffAfter(A.remind(OF.classBookings(cida, OF.CONF).map(function (b) { return b.id; }), 'Staff App'), cida); break;
      case 'complete': var cidc = mcid(el); staffAfter(A.completeAttendance(cidc), cidc); break;
      case 'walkin2': var cidw = mcid(el), swm = document.getElementById('walkm'); if (!swm || !swm.value) { toast('No members left to add.', 'warn'); break; } staffAfter(A.walkIn(swm.value, cidw), cidw); break;
      case 'stLoc': ui.stLoc = v; render(); break;
      case 'stF': ui.stF = v; render(); break;
      case 'coach': after(A.coach(el.getAttribute('data-s'))); break;
      case 'cLoc': ui.cLoc = v; render(); break;
      case 'cLevel': ui.cLevel = v; render(); break;
      case 'nc-type': ui.nc.type = v; render(); toast(v + ' selected. Choose a location, day and time, then press Add class.'); break;
      case 'nt-sug': var sg = SUG.filter(function (x) { return x[0] === v; })[0]; if (sg) ui.nt = { name: sg[0], cap: sg[1], color: sg[2], icon: sg[3], img: sg[4], desc: sg[5] }; render(); break;
      case 'nt-col': ui.nt.color = v; render(); break;
      case 'nt-icon': ui.nt.icon = v; render(); break;
      case 'nt-img': if (v !== '__up') ui.nt.img = v; render(); break;
      case 'nt-save': var ntr = A.addClassType(ui.nt.name, ui.nt.cap, ui.nt.color, ui.nt.icon, ui.nt.img, ui.nt.desc, 'Manager Dashboard'); toast(ntr.message, ntr.ok ? '' : (ntr.code === 'DUPLICATE' ? 'warn' : 'err')); if (ntr.ok) { ui.nc.type = String(ui.nt.name).replace(/\s+/g, ' ').trim(); ui.nt = { name: '', cap: 30, color: '#F97316', icon: 'Zumba', img: 'cls_spin.jpg', desc: '' }; } render(); break;
      case 'close': ui.modal = null; render(); break;
      case 'feed-toggle': ui.feed = !ui.feed; render(); break;
      case 'tour-start': var role = session && session.role; if (role) { tour = { on: true, i: 0 }; wr('of_tour', tour); go(TOUR[role][0][0]); } break;
      case 'tour-next': var rl = session.role, last = TOUR[rl].length - 1; if (tour.i >= last) { tour.on = false; } else { tour.i++; } wr('of_tour', tour); if (tour.on) go(TOUR[rl][tour.i][0]); else render(); break;
      case 'tour-prev': tour.i = Math.max(0, tour.i - 1); wr('of_tour', tour); go(TOUR[session.role][tour.i][0]); break;
      case 'tour-end': tour.on = false; wr('of_tour', tour); render(); break;
    }
  });
  function applyLoc(v) {
    if (session && session.role === 'staff') { session.loc = v; setSession(session); ui.stType = 'ALL'; }
    else if (session && session.role === 'manager') { ui.mLoc = v; if (v !== 'ALL') { ui.cLoc = v; ui.stLoc = v; } }
    render();
  }
  function mcid(el) { var m = el.closest('.modal'); return m ? m.getAttribute('data-cid') : null; }
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t.getAttribute) return;
    if (t.getAttribute('data-act') === 'hloc') { applyLoc(t.value); return; }
    if (t.getAttribute('data-act') === 'dayp') { ui.day = +t.value; render(); return; }
    if (t.getAttribute('data-act') === 'selns') { document.querySelectorAll('.modal .ck[data-ns="1"]').forEach(function (x) { x.checked = t.checked; }); return; }
    if (t.getAttribute('data-cost')) { after(OF.api.setCosts(t.getAttribute('data-cost'), t.value)); return; }
    if (t.getAttribute('data-nt-file')) {
      var f = t.files && t.files[0]; if (!f) return; if (!/^image\//.test(f.type)) { toast('Choose an image file.', 'err'); return; }
      var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () { var s = Math.min(1, 640 / im.width), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); try { ui.nt.img = cv.toDataURL('image/jpeg', 0.82); } catch (x) { toast('Could not read that image.', 'err'); return; } render(); toast('Photo added to the preview.'); }; im.onerror = function () { toast('Could not read that image.', 'err'); }; im.src = fr.result; };
      fr.readAsDataURL(f); return;
    }
    var hl = t.closest('[data-act="homeloc"]'); if (hl) { after(OF.api.updateProfile(session.memberId, hl.value)); }
  });
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t.getAttribute) return;
    if (t.getAttribute('data-su')) ui.su[t.getAttribute('data-su')] = t.value;
    if (t.getAttribute('data-pay')) ui.pay[t.getAttribute('data-pay')] = t.value;
    if (t.getAttribute('data-lu')) ui.lu = t.value;
    if (t.getAttribute('data-sq')) { ui.sq = t.value; var pos = t.selectionStart; render(); var n = document.getElementById('sq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } } }
    if (t.getAttribute('data-cq')) { ui.cq = t.value; var cp = t.selectionStart; render(); var cn = document.getElementById('cq'); if (cn) { cn.focus(); try { cn.setSelectionRange(cp, cp); } catch (x) { } } }
    if (t.getAttribute('data-nc')) { var nk = t.getAttribute('data-nc'); ui.nc[nk] = nk === 'day' ? +t.value : t.value; if (nk === 'day' || nk === 'loc') render(); }
    if (t.getAttribute('data-nt')) { var tk = t.getAttribute('data-nt'); ui.nt[tk] = t.value; if (tk === 'name') { var pn = document.getElementById('ntpn'); if (pn) pn.textContent = t.value || 'Class name'; } }
    if (t.getAttribute('data-sqm')) { ui.sqm = t.value; var qq = t.value.toLowerCase(); document.querySelectorAll('.modal tr[data-q]').forEach(function (tr) { tr.style.display = tr.getAttribute('data-q').indexOf(qq) > -1 ? '' : 'none'; }); }
    if (t.getAttribute('data-su') === 'home') { /* select */ }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && (e.target.id === 'lu' || e.target.id === 'lp')) { var b = document.querySelector('[data-act="do-login"]'); if (b) b.click(); } });
  function enhance() {
    var same = enhance.lh === location.hash + '|' + (ui.auth || ''); enhance.lh = location.hash + '|' + (ui.auth || '');
    var items = document.querySelectorAll('.card,.cls,.rec,.kpi,.plan,.memrow,.pagehead,.sech,.ins>div,.crow,.bcard,.sc,.ts,.rk'), i;
    for (i = 0; i < items.length; i++) { if (!items[i].classList.contains('rv')) { items[i].classList.add('rv'); if (same) items[i].classList.add('in'); items[i].style.setProperty('--i', Math.min(i % 8, 7)); } }
    var all = document.querySelectorAll('.rv'), io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .08 }) : null;
    all.forEach(function (n) { if (io) io.observe(n); else n.classList.add('in'); });
    setTimeout(function () { all.forEach(function (n) { n.classList.add('in'); }); }, 1600);
    if (same) { document.querySelectorAll('.rv').forEach(function (n) { n.classList.add('in'); }); return; }
    document.querySelectorAll('[data-count]').forEach(function (n) { countTo(n, +n.getAttribute('data-count')); });
    document.querySelectorAll('.kpi .v,.ov .v').forEach(function (n) { var t = n.textContent.trim(), m = /^(\d+(?:\.\d+)?)(.*)$/.exec(t); if (m && !n.dataset.done) { n.dataset.done = 1; countTo(n, +m[1], m[2]); } });
    document.querySelectorAll('.tilt').forEach(function (n) {
      n.onmousemove = function (e) { var r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; n.style.transform = 'rotateY(' + (x * 9) + 'deg) rotateX(' + (-y * 9) + 'deg) translateZ(8px)'; };
      n.onmouseleave = function () { n.style.transform = ''; };
    });
  }
  function countTo(n, to, suf) {
    var dec = String(to).indexOf('.') > -1 ? 1 : 0, t0 = performance.now(), dur = 1100; suf = suf || '';
    (function step(t) { var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); n.textContent = (to * e).toFixed(dec) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
  }
  var _render = render; render = function () { _render(); try { enhance(); } catch (x) { } };
  window.addEventListener('hashchange', render);
  window.addEventListener('storage', function (e) { if (e.key === 'onefit_connect_db_v1') { OF.reload(); render(); } });
  render();
})();
