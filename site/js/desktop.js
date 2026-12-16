/* Portfolio v2: the desktop.
   State lives in the hash: '' (desktop), #work or #lab (the Finder window, showing that list), #contact,
   and #work/<slug> or #lab/<slug> (a case as a note, over the Finder list it was opened from).
   Links set the hash; one hashchange handler animates from the previous state to the next. */
(() => {
  // The five selected cases. Each opens its existing case page inside a note.
  const CASES = [
    { slug: 'fairec', title: 'Fairec Design System', what: 'One system for a hiring platform’s site and product', meta: 'Design system' },
    { slug: 'design-debt-ledger', title: 'Design Debt Ledger', what: 'Design debt, ranked and priced for roadmap planning', meta: 'Web app' },
    { slug: 'second-look', title: 'Second Look', what: 'Supervising an AI agent that decides B2B returns', meta: 'Web app' },
    { slug: 'steady', title: 'Steady', what: 'A training plan that bends around your week', meta: 'iOS app' },
    { slug: 'pulse', title: 'Pulse', what: 'Proving what a design system is worth', meta: 'SaaS dashboard' },
  ];
  // Design lab: every case from madsbuciek.com, newest first. Each opens as a note too, from #lab/<slug>.
  const LAB = [
    { slug: 'fairec', title: 'Fairec Design System', what: 'One system for a hiring platform’s site and product', meta: 'Design system' },
    { slug: 'design-debt-ledger', title: 'Design Debt Ledger', what: 'Design debt, ranked and priced for roadmap planning', meta: 'Web app' },
    { slug: 'second-look', title: 'Second Look', what: 'Supervising an AI agent that decides B2B returns', meta: 'Web app' },
    { slug: 'steady', title: 'Steady', what: 'A training plan that bends around your week', meta: 'iOS app' },
    { slug: 'pulse', title: 'Pulse', what: 'Proving what a design system is worth', meta: 'SaaS dashboard' },
    { slug: 'ally', title: 'Ally', what: 'A thermostat app, rebuilt around rooms', meta: 'iOS and iPadOS' },
    { slug: 'better-vq', title: 'Better VQ', what: 'Booking a time for airport check-in and security', meta: 'iOS app' },
    { slug: 'renovai', title: 'RenovAI', what: 'An AI renovation assistant that shows its reasoning', meta: 'Web app' },
    { slug: '30-days', title: '30 days', what: 'A random photo, sixty minutes, one landing page a day', meta: 'Landing pages' },
  ];
  // Where a note was opened from decides its sidebar list and where closing it returns to.
  const LISTS = { work: CASES, lab: LAB };

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const small = () => innerWidth <= 760;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EASE = 'cubic-bezier(.22, 1, .36, 1)';
  const TITLES = { work: 'Selected work', lab: 'Design lab' };

  const desktop = $('[data-desktop]');
  const frame = $('[data-note-frame]');
  // Notes last: when a note opens over the Finder, it is opened (and focused) after it.
  const wins = { finder: $('[data-win="finder"]'), contact: $('[data-win="contact"]'), notes: $('[data-win="notes"]') };

  /* ---------- Clock ---------- */
  const clock = $('[data-clock]');
  const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const tick = () => { const d = new Date(); clock.textContent = fmt.format(d).replace(',', ''); clock.dateTime = d.toISOString(); };
  tick(); setInterval(tick, 15000);

  /* ---------- Finder: Selected work or Design lab, as a grid of cases ---------- */
  const finderMain = $('[data-finder]');
  let finderOn = null;
  const showFinder = section => {
    if (section === finderOn) return;
    const swap = finderOn !== null && !wins.finder.hidden;
    finderOn = section;
    $('#finder-title').textContent = TITLES[section];
    $$('[data-side]').forEach(a => a.dataset.side === section ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    finderMain.innerHTML = `<ul class="finder-grid" aria-label="${TITLES[section]}">${LISTS[section].map(c =>
      `<li><a href="#${section}/${c.slug}"><img class="finder-thumb" src="img/work/${c.slug}.jpg" alt="" width="1200" height="900"><strong>${c.title}</strong><span>${c.what}</span></a></li>`).join('')}</ul>`;
    finderMain.scrollTop = 0;
    if (swap && !reduced) finderMain.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 280, easing: EASE });
  };

  /* ---------- Orbit: the apps circle the portrait; scroll or swipe spins them ---------- */
  const portrait = $('[data-portrait]');
  const apps = $$('[data-app]');
  let angle = -2.2, vel = 0, hovering = 0, away = false;
  let geo = null;
  const measure = () => {
    const r = portrait.getBoundingClientRect();
    const rx = Math.min(innerWidth * (small() ? .4 : .41), r.width * .62);
    // head: half the head's width in the portrait (about 19% of the image), plus a third of an icon,
    // so an app only stops responding once it has actually gone behind the head.
    const icon = $('.app-icon', apps[0]).offsetWidth;
    geo = { cx: r.left + r.width / 2, cy: r.top + r.height * (small() ? .3 : .34), rx, ry: rx * .36, head: r.width * .19 + icon / 3 };
  };
  measure(); addEventListener('resize', measure);

  const place = () => {
    apps.forEach((el, i) => {
      const a = angle + i * (Math.PI * 2 / apps.length);
      const depth = Math.sin(a); // 1 = in front of the portrait, -1 = behind it
      const s = .74 + .26 * (depth + 1) / 2;
      const dx = Math.cos(a) * geo.rx;
      el.style.transform = `translate(${geo.cx + dx}px, ${geo.cy + depth * geo.ry}px) scale(${s})`;
      const back = depth < -.12;
      const hidden = back && Math.abs(dx) < geo.head; // behind the head itself, not just on the far side
      // An app spun behind the head while hovered lets go of the hover (its tooltip closes, the drift resumes).
      if (hidden && !el.classList.contains('is-hidden') && el.matches(':has(.app-btn:hover)')) $('.app-btn', el).dispatchEvent(new PointerEvent('pointerleave'));
      el.classList.toggle('is-back', back);
      el.classList.toggle('is-hidden', hidden);
    });
  };
  const loop = () => {
    if (!away) {
      if (!reduced && !hovering) angle += .0016;
      angle += vel; vel *= reduced ? 0 : .93;
      place();
    }
    requestAnimationFrame(loop);
  };
  place(); requestAnimationFrame(loop);

  const spin = d => {
    vel = Math.max(-.12, Math.min(.12, vel + d));
    if (reduced) angle += d * 4;
  };
  addEventListener('wheel', e => {
    if (away) return;
    e.preventDefault();
    spin((Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode ? .02 : .0009));
  }, { passive: false });
  let ty = null;
  desktop.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  desktop.addEventListener('touchmove', e => {
    if (away || ty == null) return;
    const y = e.touches[0].clientY; spin((ty - y) * .0025); ty = y;
  }, { passive: true });

  /* ---------- Tooltips: typed, misspelled, corrected ---------- */
  const TYPOS = { 'Selected work': 'Selected wrok', 'Design lab': 'Design lba', 'Contact me': 'Contact em' };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  apps.forEach(app => {
    const btn = $('.app-btn', app), tip = $('.tip', app), text = $('[data-tip]', app);
    const label = text.textContent;
    let run = 0;
    const type = async () => {
      const id = ++run;
      tip.classList.add('is-on');
      if (reduced) { text.textContent = label; return; }
      const typo = TYPOS[label] || label;
      let keep = 0; while (keep < label.length && label[keep] === typo[keep]) keep++;
      text.textContent = '';
      const step = async (fn, ms) => { if (id !== run) throw 0; fn(); await wait(ms); if (id !== run) throw 0; };
      try {
        await wait(120);
        for (const ch of typo) await step(() => { text.textContent += ch; }, 55 + Math.random() * 55);
        await wait(420);
        for (let i = typo.length; i > keep; i--) await step(() => { text.textContent = text.textContent.slice(0, -1); }, 60);
        await wait(140);
        for (const ch of label.slice(keep)) await step(() => { text.textContent += ch; }, 60 + Math.random() * 50);
      } catch { /* interrupted by leaving */ }
    };
    const stop = () => { run++; tip.classList.remove('is-on'); };
    if (fine) {
      btn.addEventListener('pointerenter', () => { hovering++; type(); });
      btn.addEventListener('pointerleave', () => { hovering = Math.max(0, hovering - 1); stop(); });
      btn.addEventListener('focus', type);
      btn.addEventListener('blur', stop);
    }
  });

  /* ---------- Opening and closing ---------- */
  // The element a state was opened from, so windows grow out of it and shrink back into it.
  let origin = null;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a) origin = a.querySelector('.finder-thumb, .app-icon') || a;
  }, true);

  const fromRect = (el, src) => {
    const r = el.getBoundingClientRect();
    if (!src || !src.isConnected) return null;
    const o = src.getBoundingClientRect();
    if (!o.width) return null;
    return `translate(${o.left + o.width / 2 - (r.left + r.width / 2)}px, ${o.top + o.height / 2 - (r.top + r.height / 2)}px) scale(${Math.max(.06, o.width / r.width)})`;
  };

  const openWin = (win, src) => {
    win.hidden = false;
    win.style.marginLeft = win.style.marginTop = '';
    const from = fromRect(win, src) || 'scale(.94)';
    win.getAnimations().forEach(a => a.cancel());
    win.animate([{ transform: from, opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: reduced ? 1 : 560, easing: EASE });
    win.tabIndex = -1;
    (win.querySelector('[aria-current="page"][data-note], textarea, .btn') || win).focus({ preventScroll: true });
  };
  const closeWin = (win, dest) => {
    if (win.hidden) return;
    const to = fromRect(win, dest) || 'scale(.94)';
    const anim = win.animate([{ transform: 'none', opacity: 1 }, { transform: to, opacity: 0 }],
      { duration: reduced ? 1 : 420, easing: EASE, fill: 'forwards' });
    anim.onfinish = () => { win.hidden = true; anim.cancel(); };
  };

  /* ---------- Notes: the case page inside ---------- */
  let noteKey = null, listFrom = null;
  const showNote = (slug, from) => {
    if (`${from}/${slug}` === noteKey) return;
    noteKey = `${from}/${slug}`;
    if (from !== listFrom) {
      listFrom = from;
      $('[data-notes-list]').innerHTML = LISTS[from].map(c =>
        `<a href="#${from}/${c.slug}" data-note="${c.slug}"><strong>${c.title}</strong><span>${c.meta}. ${c.what}</span></a>`).join('');
      $('[data-win="notes"] .light--close').setAttribute('href', `#${from}`);
    }
    const c = LISTS[from].find(x => x.slug === slug);
    $('#notes-title').textContent = c.title;
    $$('[data-note]').forEach(a => a.dataset.note === slug ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    frame.classList.add('is-loading');
    frame.title = `${c.title} case study`;
    frame.src = `${slug}.html`;
  };
  frame.addEventListener('load', () => {
    frame.classList.remove('is-loading');
    let doc; try { doc = frame.contentDocument; } catch { return; }
    if (!doc) return;
    const here = doc.location.pathname.split('/').pop().replace(/\.html$/, '');
    doc.addEventListener('keydown', e => { if (e.key === 'Escape') location.hash = state.from || 'work'; });
    // Keep the world closed: links home close the note, links to a case switch notes (in the list it
    // was opened from, else the lab's), anything off-site opens in a new tab.
    doc.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented) return;
      const url = new URL(a.href, doc.baseURI);
      if (url.origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; return; }
      const page = url.pathname.split('/').pop().replace(/\.html$/, '');
      if (page === here && url.hash) return;
      if (page === '' || page === 'index') { e.preventDefault(); location.hash = ''; return; }
      const from = LISTS[state.from]?.some(c => c.slug === page) ? state.from : LAB.some(c => c.slug === page) ? 'lab' : null;
      if (from) { e.preventDefault(); location.hash = `${from}/${page}`; }
    });
  });

  /* ---------- Mail ---------- */
  const mail = $('[data-mail]');
  mail.addEventListener('submit', e => {
    e.preventDefault();
    const q = new URLSearchParams({ subject: mail.subject.value, body: mail.body.value }).toString().replace(/\+/g, '%20');
    location.href = `mailto:hello@madsbuciek.com?${q}`;
  });
  const copy = $('[data-copy]');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('hello@madsbuciek.com'); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'hello@madsbuciek.com'; }
    setTimeout(() => { copy.textContent = 'Copy address'; }, 2200);
  });

  /* ---------- Dragging windows by their title bar ---------- */
  $$('[data-drag]').forEach(bar => {
    const win = bar.closest('.win');
    bar.addEventListener('pointerdown', e => {
      if (small() || e.target.closest('.lights')) return;
      const x0 = e.clientX - (parseFloat(win.style.marginLeft) || 0), y0 = e.clientY - (parseFloat(win.style.marginTop) || 0);
      bar.setPointerCapture(e.pointerId);
      const move = ev => {
        win.style.marginLeft = `${ev.clientX - x0}px`;
        win.style.marginTop = `${Math.max(-(win.offsetTop - win.offsetHeight / 2 - 30), ev.clientY - y0)}px`;
      };
      const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
    });
  });

  /* ---------- State ---------- */
  const parse = () => {
    const [view, slug] = location.hash.replace(/^#/, '').split('/');
    if (LISTS[view]?.some(c => c.slug === slug)) return { view: 'note', slug, from: view };
    if (['work', 'lab', 'contact'].includes(view)) return { view };
    return { view: '' };
  };
  // The orbiting app a view belongs to: windows shrink back into it when they close.
  const appFor = v => $(`[data-app="${v}"] .app-icon`);
  let state = { view: '' };

  const apply = (next, first = false) => {
    const prev = state; state = next;
    away = next.view !== '';
    desktop.classList.toggle('is-away', away);
    if (!away) { hovering = 0; $$('.tip').forEach(t => t.classList.remove('is-on')); }

    // The section a state belongs to: a note belongs to where it was opened from.
    const sectionOf = s => s.view === 'note' ? s.from : s.view;
    const section = sectionOf(next), prevSection = sectionOf(prev);
    const winOf = s => s === 'work' || s === 'lab' ? 'finder' : s === 'note' ? 'notes' : s;

    // Windows. The Finder stays open behind a note opened from it, and switches list in place.
    const want = new Set([winOf(next.view), winOf(section)]);
    if (want.has('finder')) showFinder(section);
    for (const [k, win] of Object.entries(wins)) {
      if (want.has(k) && win.hidden) {
        if (k === 'notes') showNote(next.slug, next.from);
        openWin(win, first ? null : origin);
      } else if (!want.has(k)) {
        const back = k === 'notes' ? $(`[data-finder] a[href="#${prev.from}/${prev.slug}"] .finder-thumb`)
          : appFor(k === 'finder' ? prevSection : k);
        closeWin(win, back);
      }
    }
    wins.finder.inert = next.view === 'note';
    if (next.view === 'note') showNote(next.slug, next.from);
    if (next.view === 'note' && prev.view === 'note' && prev.slug !== next.slug) frame.focus();

    // Menu state.
    $$('.menubar-item').forEach(a => a.getAttribute('href') === `#${section}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (!away && !first) { measure(); (origin && origin.closest?.('.app-btn, .menubar a') || document.body).focus?.({ preventScroll: true }); }
    document.title = next.view === 'note' ? `${LISTS[next.from].find(c => c.slug === next.slug).title}, Mads Buciek`
      : next.view === 'work' ? 'Selected work, Mads Buciek'
      : next.view === 'lab' ? 'Design lab, Mads Buciek'
      : next.view === 'contact' ? 'Contact, Mads Buciek'
      : 'Mads Buciek, senior product designer';
  };

  addEventListener('hashchange', () => apply(parse()));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !away) return;
    location.hash = state.view === 'note' ? state.from : '';
  });
  apply(parse(), true);
})();
