(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  window.oikosStore = store;

  // Toast
  var toast = $('#toast'), toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg || 'This page is coming in the next version of Oikos';
    toast.classList.remove('translate-y-32'); toast.classList.add('translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('translate-y-0'); toast.classList.add('translate-y-32'); }, 2600);
  }
  window.showToast = showToast;
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-soon]');
    if (el) { e.preventDefault(); showToast(el.getAttribute('data-soon') || 'This part comes in the next version of Oikos'); }
  });

  // Apps menu and mobile menu
  function dropdown(btnId, menuId) {
    var b = document.getElementById(btnId), m = document.getElementById(menuId);
    if (!b || !m) return;
    b.addEventListener('click', function (e) { e.stopPropagation(); var open = m.hasAttribute('hidden'); m.toggleAttribute('hidden', !open); b.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', function (e) { if (!m.contains(e.target)) { m.setAttribute('hidden', ''); b.setAttribute('aria-expanded', 'false'); } });
  }
  dropdown('apps-toggle', 'apps-menu');
  dropdown('menu-toggle', 'mobile-menu');

  // Tabs (vertical tab list, deep links with #name)
  var tabBtns = $$('.tab-btn');
  function activateTab(name, scroll) {
    var panel = document.getElementById('panel-' + name);
    if (!panel) return false;
    tabBtns.forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === name)); });
    $$('.tab-panel').forEach(function (p) { p.toggleAttribute('hidden', p !== panel); });
    if (scroll) panel.scrollIntoView({ block: 'start' });
    return true;
  }
  if (tabBtns.length) {
    tabBtns.forEach(function (b) { b.addEventListener('click', function () { var n = b.getAttribute('data-tab'); activateTab(n); try { history.replaceState(null, '', '#' + n); } catch (e) {} }); });
    $$('[data-jump-tab]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); activateTab(b.getAttribute('data-jump-tab'), true); }); });
    var h = location.hash.replace('#', '');
    if (!h || !activateTab(h, false)) activateTab(tabBtns[0].getAttribute('data-tab'));
    window.addEventListener('hashchange', function () { activateTab(location.hash.replace('#', ''), false); });
  }

  // Filter chips: data-filter-group on the chip row, data-for = id of the list, items carry data-tags
  $$('[data-filter-group]').forEach(function (row) {
    var list = document.getElementById(row.getAttribute('data-for'));
    $$('.chip', row).forEach(function (chip) {
      chip.addEventListener('click', function () {
        $$('.chip', row).forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        var f = chip.getAttribute('data-filter');
        $$('[data-tags]', list).forEach(function (it) { it.hidden = !(f === 'all' || (' ' + it.getAttribute('data-tags') + ' ').indexOf(' ' + f + ' ') > -1); });
      });
    });
  });

  // Search boxes: data-search = id of the container, items carry data-search-item
  $$('[data-search]').forEach(function (inp) {
    var box = document.getElementById(inp.getAttribute('data-search'));
    var empty = document.getElementById(inp.getAttribute('data-search') + '-empty');
    inp.addEventListener('input', function () {
      var q = inp.value.trim().toLowerCase(), shown = 0;
      $$('[data-search-item]', box).forEach(function (it) { var hit = !q || it.textContent.toLowerCase().indexOf(q) > -1; it.hidden = !hit; if (hit) shown++; });
      if (empty) empty.hidden = shown > 0;
    });
  });

  // Dialogs
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); var d = document.getElementById(b.getAttribute('data-open')); if (d && d.showModal) { d._trigger = b; d.showModal(); } }); });
  $$('[data-close]').forEach(function (b) { b.addEventListener('click', function () { b.closest('dialog').close(); }); });

  // Simple forms that confirm with a toast and reset
  $$('form[data-toast]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.hasAttribute('data-append')) appendFromForm(f);
      var d = f.closest('dialog'); if (d) d.close();
      showToast(f.getAttribute('data-toast')); f.reset();
    });
  });
  function appendFromForm(f) {
    var list = document.getElementById(f.getAttribute('data-append'));
    var tpl = f.getAttribute('data-template');
    if (!list || !tpl) return;
    var html = tpl.replace(/\{(\w+)\}/g, function (_, k) { var el = f.elements[k]; var v = el ? el.value : ''; return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); });
    var wrap = document.createElement('div'); wrap.innerHTML = html.trim();
    list.insertBefore(wrap.firstChild, list.firstChild);
  }

  // Seen buttons
  $$('[data-seen]').forEach(function (b) { b.addEventListener('click', function () { b.textContent = 'Seen ✓'; b.disabled = true; b.classList.add('opacity-60'); }); });

  // Away switch
  var away = $('#away-switch');
  if (away) {
    var setAway = function (on) {
      away.setAttribute('aria-checked', String(on));
      $('#away-state-label').textContent = on ? 'On' : 'Off';
      $('#away-knob').classList.toggle('translate-x-4', on); $('#away-knob').classList.toggle('translate-x-0.5', !on);
      $('#away-track').classList.toggle('bg-light-secondary', on); $('#away-track').classList.toggle('bg-light-surface-container', !on);
      $('#away-dot').classList.toggle('bg-light-error', on); $('#away-dot').classList.toggle('bg-light-tertiary', !on);
    };
    setAway(store.get('oikos-away', false));
    away.addEventListener('click', function () { var on = away.getAttribute('aria-checked') !== 'true'; setAway(on); store.set('oikos-away', on); showToast(on ? 'Away is on. HR and your director are told, and task reminders pause.' : 'Welcome back. Away is off.'); });
  }

  // Claiming open tasks
  $$('[data-claim]').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = b.closest('[data-task]');
      var claimed = store.get('oikos-claimed', []);
      claimed.push({ title: card.getAttribute('data-task'), dept: card.getAttribute('data-dept'), due: card.getAttribute('data-due'), time: card.getAttribute('data-time') });
      store.set('oikos-claimed', claimed);
      card.remove();
      var left = $$('#open-tasks [data-task]').length;
      var c = $('#open-count'); if (c) c.textContent = left;
      showToast('Added to your tasks in My Oikos');
    });
  });
  var claimedBox = $('#claimed-tasks');
  if (claimedBox) {
    var claimed = store.get('oikos-claimed', []);
    if (claimed.length) {
      $('#claimed-wrap').hidden = false;
      claimed.forEach(function (t) {
        var d = document.createElement('div');
        d.className = 'flex items-center justify-between gap-md p-lg bg-light-surface border border-light-outline-variant border-l-[5px] border-l-light-tertiary';
        var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
        d.innerHTML = '<div><p class="font-body text-body-md font-medium text-light-primary">' + esc(t.title) + '</p><p class="font-body text-caption text-light-on-surface-variant">' + esc(t.dept) + ' · Due ' + esc(t.due) + ' · About ' + esc(t.time) + '</p></div><span class="rounded-tag bg-light-tertiary-container text-light-on-tertiary-container px-md py-xs font-label text-label-sm uppercase shrink-0">Claimed</span>';
        claimedBox.appendChild(d);
      });
    }
  }

  // Task responses (48-hour buttons)
  $$('[data-respond]').forEach(function (b) {
    b.addEventListener('click', function () {
      var row = b.closest('[data-reply-row]');
      var msg = { yes: 'Thanks. The task is accepted and moved to This week.', help: 'Your director is asked to help with this task.', late: 'Your director is told you can\'t make the deadline.' }[b.getAttribute('data-respond')];
      if (row) row.remove();
      var n = $$('[data-reply-row]').length;
      $$('[data-replies-count]').forEach(function (c) { c.textContent = n; });
      showToast(msg);
    });
  });

  // Finish form
  var finish = $('#finish-dialog');
  if (finish) {
    $$('[data-finish]').forEach(function (b) { b.addEventListener('click', function () { finish._task = b.closest('[data-task-box]'); $('#finish-title').textContent = b.getAttribute('data-finish'); finish.showModal(); }); });
    $('#finish-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var box = finish._task;
      if (box) {
        var s = $('[data-status]', box); if (s) { s.textContent = 'Waiting for review'; s.className = 'rounded-tag bg-light-secondary-container text-light-on-secondary-container px-md py-xs font-label text-label-sm uppercase shrink-0'; }
        var fb = $('[data-finish]', box); if (fb) { fb.disabled = true; fb.textContent = 'Sent for review'; fb.classList.add('opacity-60'); }
      }
      finish.close(); this.reset();
      showToast('Sent to your director for review');
    });
  }

  // Review list for directors
  $$('[data-approve]').forEach(function (b) { b.addEventListener('click', function () { b.closest('[data-review-row]').remove(); showToast('Approved. The task moves to Done.'); }); });
  $$('[data-sendback]').forEach(function (b) { b.addEventListener('click', function () { var r = b.closest('[data-review-row]'); $('[data-note]', r).hidden = false; $('textarea', r).focus(); }); });
  $$('[data-send-note]').forEach(function (b) { b.addEventListener('click', function () { b.closest('[data-review-row]').remove(); showToast('Sent back with your note'); }); });

  // New task form (Tasks page): adds a card to the open list
  var nt = $('#new-task-form');
  if (nt) {
    nt.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = nt.elements, esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
      var card = document.createElement('article');
      card.className = 'bg-light-surface border border-light-outline-variant border-t-[3px] border-t-light-secondary p-xl flex flex-col gap-sm';
      card.innerHTML = '<span class="self-start rounded-tag bg-light-primary/10 text-light-primary px-md py-xs font-label text-label-sm uppercase">' + esc(f.dept.value) + '</span><h3 class="font-title text-title-lg text-light-primary">' + esc(f.title.value) + '</h3><p class="font-body text-body-sm text-light-on-surface-variant">' + esc(f.desc.value) + '</p><p class="font-body text-caption text-light-on-surface-variant">Due ' + esc(f.due.value) + ' · About ' + esc(f.time.value) + ' · Ask ' + esc(f.ask.value) + '</p>';
      $('#open-tasks').insertBefore(card, $('#open-tasks').firstChild);
      $('#new-task').close(); nt.reset(); showToast('Task added to Open tasks');
    });
  }

  // Quiz options
  $$('[data-quiz]').forEach(function (q) {
    $$('.quiz-opt', q).forEach(function (o) {
      o.addEventListener('click', function () {
        if (q.getAttribute('data-done')) return;
        var right = o.hasAttribute('data-correct');
        o.setAttribute('data-state', right ? 'right' : 'wrong');
        if (!right) { var c = $('.quiz-opt[data-correct]', q); c.setAttribute('data-state', 'right'); }
        q.setAttribute('data-done', '1');
        $('.quiz-why', q).hidden = false;
        var phase = q.closest('[data-phase]');
        var open = $$('[data-quiz]', phase).filter(function (x) { return !x.getAttribute('data-done'); }).length;
        if (!open) { var btn = $('[data-complete]', phase); btn.disabled = false; btn.classList.remove('opacity-50'); }
      });
    });
  });

  // Onboarding phases unlock in order
  var phases = $$('[data-phase]');
  if (phases.length) {
    var done = store.get('oikos-onboarding', 0);
    var render = function () {
      phases.forEach(function (p, i) {
        p.classList.toggle('locked', i > done);
        $('[data-lock-note]', p).hidden = i <= done;
        if (i < done) { $('[data-complete]', p).textContent = 'Phase done ✓'; $('[data-complete]', p).disabled = true; }
      });
      $$('.step-dot').forEach(function (d, i) { d.setAttribute('data-state', i < done ? 'done' : (i === done ? 'current' : '')); });
      var pct = Math.round(done / phases.length * 100);
      $$('[data-onb-bar]').forEach(function (b) { b.style.width = pct + '%'; });
      $$('[data-onb-count]').forEach(function (c) { c.textContent = done + ' of ' + phases.length; });
      $('#onb-done').hidden = done < phases.length;
    };
    $$('[data-complete]').forEach(function (b, i) {
      b.addEventListener('click', function () {
        if (i !== done) return;
        done = i + 1; store.set('oikos-onboarding', done); render();
        if (phases[done]) { phases[done].scrollIntoView({ block: 'start' }); showToast('Phase ' + done + ' done. The next phase is open.'); }
        else showToast('Onboarding complete. Welcome to NSDE!');
      });
    });
    var reset = $('#onb-reset'); if (reset) reset.addEventListener('click', function () { done = 0; store.set('oikos-onboarding', 0); location.reload(); });
    render();
  }
  var onbMini = $$('[data-onb-mini]');
  if (onbMini.length) {
    var d2 = store.get('oikos-onboarding', 0);
    onbMini.forEach(function (el) { el.textContent = d2 + ' of 5'; });
    $$('[data-onb-mini-bar]').forEach(function (b) { b.style.width = Math.round(d2 / 5 * 100) + '%'; });
  }

  // Home calendar (December 2026)
  var grid = $('#cal-grid');
  if (grid) {
    var days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    var html = days.map(function (d) { return '<span class="font-label text-label-sm text-light-on-surface-variant pb-xs">' + d + '</span>'; }).join('');
    var first = 2, total = 31, today = 17, events = [1, 8, 10, 15, 17, 18, 22];
    for (var i = 0; i < first; i++) html += '<span class="aspect-square"></span>';
    for (var d = 1; d <= total; d++) {
      var cls = d === today ? 'aspect-square grid place-items-center bg-light-primary text-light-on-primary font-semibold relative tabular-nums' : 'aspect-square grid place-items-center bg-light-surface border border-light-outline-variant text-light-primary relative tabular-nums';
      html += '<span class="' + cls + '">' + d + (events.indexOf(d) > -1 ? '<span class="absolute bottom-1 w-1 h-1 rounded-full bg-light-secondary"></span>' : '') + '</span>';
    }
    grid.innerHTML = html;
  }

  // Policy confirm
  var conf = $('#policy-confirm');
  if (conf) {
    if (store.get('oikos-policy-ok', false)) { conf.textContent = 'Confirmed ✓'; conf.disabled = true; }
    conf.addEventListener('click', function () { store.set('oikos-policy-ok', true); conf.textContent = 'Confirmed ✓'; conf.disabled = true; showToast('Thanks. Your confirmation is saved.'); });
  }

  // Home search: send to Q&A search
  var hs = $('#home-search-form');
  if (hs) hs.addEventListener('submit', function (e) { e.preventDefault(); showToast('Search across all of Oikos comes in the real version'); });
})();
