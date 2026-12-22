/* Masala Lane — concept site by Ember Codes */
(function () {
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  d.documentElement.classList.remove('no-js');
  var inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };

  // Menu
  var mb = $('.menu-btn'), nav = $('#nav');
  if (mb) mb.addEventListener('click', function () { var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });

  // Reveal
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // Open now (Siliguri time). Closed Mondays; lunch 12:00–15:30, dinner 19:00–23:00.
  var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  var day = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
  var shifts = [[720, 930], [1140, 1380]], open = day !== 1 && shifts.some(function (s) { return mins >= s[0] && mins < s[1]; });
  var nextTxt = function () {
    if (day !== 1) { for (var i = 0; i < shifts.length; i++) if (mins < shifts[i][0]) return 'Opens at ' + (shifts[i][0] === 720 ? '12 noon' : '7 pm') + ' today'; }
    return day === 0 ? 'Opens Tuesday at 12 noon' : 'Opens tomorrow at 12 noon';
  };
  var closeTxt = function () { var s = shifts.filter(function (s) { return mins < s[1]; })[0]; return 'Open now · until ' + (s[1] === 930 ? '3:30 pm' : '11 pm'); };
  $$('.open-pill').forEach(function (p) { p.classList.toggle('is-open', open); p.querySelector('span').textContent = open ? 'Open now' : 'Closed now'; });
  $$('[data-status]').forEach(function (s) { s.textContent = open ? closeTxt() : nextTxt(); });
  $$('.hours tr[data-day]').forEach(function (tr) { if (tr.dataset.day.split(',').indexOf(String(day)) > -1) tr.classList.add('now'); });
  $$('.special[data-day]').forEach(function (s) { if (+s.dataset.day === day) s.classList.add('today'); });

  // Spice meter
  var heat = $('#heat');
  if (heat) {
    var picks = JSON.parse($('#heat-data').textContent);
    var showHeat = function () {
      var v = +heat.value, p = picks[v];
      $$('.chillis svg').forEach(function (c, i) { c.classList.toggle('off', i > v); });
      $('#heat-name').textContent = p.name; $('#heat-line').textContent = p.line;
      $('#heat-list').innerHTML = p.dishes.map(function (x) { return '<li>' + x[0] + ' <span>' + x[1] + '</span></li>'; }).join('');
      heat.setAttribute('aria-valuetext', p.name);
    };
    heat.addEventListener('input', showHeat); showHeat();
  }

  // Menu page: filters, tabs, takeaway order
  var items = $$('.item');
  if (items.length) {
    var veg = $('#veg-only'), q = $('#menu-q'), noMatch = $('.no-match');
    var filter = function () {
      var t = (q.value || '').trim().toLowerCase(), n = 0;
      items.forEach(function (it) {
        var ok = (!veg.checked || it.dataset.veg === '1') && (!t || it.dataset.search.indexOf(t) > -1);
        it.hidden = !ok; if (ok) n++;
      });
      $$('.cat').forEach(function (c) { c.hidden = !$$('.item:not([hidden])', c).length; });
      noMatch.hidden = n > 0;
    };
    veg.addEventListener('change', filter); q.addEventListener('input', filter);
    var tabs = $$('.tabs a'), cats = $$('.cat');
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          tabs.forEach(function (a) { var on = a.getAttribute('href') === '#' + e.target.id; a.classList.toggle('on', on); if (on) a.scrollIntoView({ block: 'nearest', inline: 'center' }); });
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      cats.forEach(function (c) { tio.observe(c); });
    }

    var KEY = 'ml-order-v1', cart = {};
    try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    var byId = {}; items.forEach(function (it) { byId[it.id] = { name: it.dataset.name, price: +it.dataset.price }; });
    var render = function () {
      var ids = Object.keys(cart).filter(function (k) { return byId[k] && cart[k] > 0; }), sub = 0, count = 0;
      $('#cart-list').innerHTML = ids.map(function (k) {
        var it = byId[k]; sub += it.price * cart[k]; count += cart[k];
        return '<li><b>' + it.name + '</b><span>' + inr(it.price * cart[k]) + '</span><span class="q"><button type="button" data-dec="' + k + '" aria-label="One less ' + it.name + '">−</button>' + cart[k] + '<button type="button" data-inc="' + k + '" aria-label="One more ' + it.name + '">+</button></span></li>';
      }).join('');
      var pack = count ? 30 : 0, gst = (sub + pack) * 0.05;
      $('#cart-empty').hidden = count > 0; $('#cart-count').textContent = count;
      $('#c-sub').textContent = inr(sub); $('#c-pack').textContent = inr(pack); $('#c-gst').textContent = inr(gst); $('#c-tot').textContent = inr(sub + pack + gst);
      $('#cart-go').disabled = !count;
      var fab = $('.cart-fab'); if (fab) { fab.hidden = !count; $('#fab-txt').textContent = count + (count === 1 ? ' item' : ' items') + ' · ' + inr(sub + pack + gst); }
      try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
    };
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-add],[data-inc],[data-dec]'); if (!b) return;
      var k = b.dataset.add || b.dataset.inc || b.dataset.dec;
      cart[k] = Math.max(0, (cart[k] || 0) + (b.dataset.dec ? -1 : 1));
      if (b.dataset.add) { var it = d.getElementById(k); it.classList.remove('added'); void it.offsetWidth; it.classList.add('added'); $('#cart-live').textContent = byId[k].name + ' added'; }
      render();
    });
    $('#cart-go').addEventListener('click', function () {
      var lines = Object.keys(cart).filter(function (k) { return cart[k] > 0; }).map(function (k) { return cart[k] + ' × ' + byId[k].name; });
      var o = $('#order-out'); o.hidden = false;
      o.textContent = 'Your order for pickup:\n' + lines.join('\n') + '\nTotal ' + $('#c-tot').textContent + '\n\nThis is a concept website, so the order was not sent anywhere.';
    });
    $('#cart-clear').addEventListener('click', function () { cart = {}; render(); $('#order-out').hidden = true; });
    filter(); render();
  }

  // Reserve
  var rf = $('#reserve');
  if (rf) {
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var SLOTS = { Lunch: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30'], Dinner: ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'] };
    var iso = function (dt) { return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2); };
    var html = '';
    for (var i = 0; i < 14; i++) {
      var dt = new Date(now); dt.setDate(now.getDate() + i);
      html += '<label><input type="radio" name="date" value="' + iso(dt) + '"' + (dt.getDay() === 1 ? ' disabled' : '') + '><span>' + (i === 0 ? 'Today' : DAY[dt.getDay()]) + '<b>' + dt.getDate() + '</b>' + MON[dt.getMonth()] + '</span></label>';
    }
    $('#dates').innerHTML = html;
    var first = $('#dates input:not(:disabled)'); first.checked = true;
    var hash = function (s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
    var drawSlots = function () {
      var date = rf.elements.date.value, isToday = date === iso(now), out = '';
      Object.keys(SLOTS).forEach(function (meal) {
        out += '<p class="slot-h">' + meal + '</p>';
        SLOTS[meal].forEach(function (t) {
          var m = +t.slice(0, 2) * 60 + +t.slice(3), full = hash(date + t) % 5 === 0 || (isToday && m <= mins + 30);
          var label = (+t.slice(0, 2) > 12 ? +t.slice(0, 2) - 12 : +t.slice(0, 2)) + ':' + t.slice(3) + (+t.slice(0, 2) >= 12 ? ' pm' : ' am');
          out += '<label><input type="radio" name="time" value="' + t + '" data-label="' + label + '"' + (full ? ' disabled' : '') + '><span>' + label + (full ? '<span class="sr-only"> (full)</span>' : '') + '</span></label>';
        });
      });
      $('#slots').innerHTML = out;
      var f = $('#slots input:not(:disabled)'); if (f) f.checked = true;
      ticket();
    };
    var people = 2;
    var ticket = function () {
      var date = rf.elements.date.value, dt = new Date(date + 'T12:00:00'), t = $('#slots input:checked');
      $('#t-date').textContent = DAY[dt.getDay()] + ', ' + dt.getDate() + ' ' + MON[dt.getMonth()];
      $('#t-time').textContent = t ? t.dataset.label : 'No tables left';
      $('#t-people').textContent = people + (people === 1 ? ' guest' : ' guests');
      $('#t-seat').textContent = (rf.elements.seat.value || '').replace(/^\w/, function (c) { return c.toUpperCase(); });
      $('#t-name').textContent = rf.elements.name.value || '—';
    };
    $('#ppl-out').value = '2 guests';
    $$('[data-ppl]').forEach(function (b) {
      b.addEventListener('click', function () {
        people = Math.max(1, Math.min(12, people + +b.dataset.ppl));
        $('#ppl-out').value = people + (people === 1 ? ' guest' : ' guests'); $('#ppl').value = people;
        $('#big-group').hidden = people < 12; ticket();
      });
    });
    rf.addEventListener('change', function (e) { if (e.target.name === 'date') drawSlots(); else ticket(); });
    rf.addEventListener('input', ticket);
    rf.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!$('#slots input:checked')) return;
      var tk = $('.ticket'); tk.classList.add('done');
      $('#t-ref').textContent = 'ML-' + (1000 + hash(rf.elements.date.value + rf.elements.name.value + people) % 9000);
      $('#t-head').textContent = 'You’re booked!';
      $('#t-note').textContent = 'This is a concept website, so no table was actually booked.';
      tk.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    drawSlots();
  }

  // Catering calculator
  var cf = $('#catering');
  if (cf) {
    var calc = function () {
      var p = cf.elements.pack.value, card = $('.pack input:checked').closest('.pack'), rate = +card.dataset.rate, g = +cf.elements.guests.value;
      $$('.pack').forEach(function (x) { x.classList.toggle('on', x === card); });
      var extras = $$('.addons input:checked').reduce(function (s, i) { return s + +i.dataset.rate; }, 0);
      var food = rate * g, add = extras * g, gst = (food + add) * 0.05;
      $('#g-out').value = g; $('#b-pack').textContent = card.dataset.name + ' · ' + inr(rate) + ' × ' + g;
      $('#b-food').textContent = inr(food); $('#b-add').textContent = add ? inr(add) : '—'; $('#b-gst').textContent = inr(gst);
      $('#b-tot').textContent = inr(food + add + gst); $('#b-per').textContent = 'About ' + inr((food + add + gst) / g) + ' a guest, all in. A 30% advance confirms the date.';
      cf.elements.guests.setAttribute('aria-valuetext', g + ' guests');
      void p;
    };
    cf.addEventListener('input', calc); cf.addEventListener('change', calc); calc();
  }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
