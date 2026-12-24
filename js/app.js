(() => {
  'use strict';

  const A = window.ALBUM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // hash semplice: il pin non compare in chiaro nel codice
  function hash(s) {
    s = 'me&te:' + s;
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }

  /* ═════════════ Particelle ═════════════ */
  const sky = $('#sky');
  const fx = $('#fx');
  const SKY = ['🌸', '❄️', '💗', '🌸', '❄️', '✨'];

  function spawnFlake() {
    if (document.hidden) return;
    const f = el('div', 'flake');
    f.textContent = SKY[(Math.random() * SKY.length) | 0];
    f.style.left = rand(0, 100) + 'vw';
    const dur = rand(10, 20);
    f.style.animationDuration = dur + 's';
    f.style.animationDelay = rand(0, dur * 0.5) + 's';
    f.style.fontSize = rand(0.8, 1.6) + 'rem';
    sky.appendChild(f);
    f.addEventListener('animationend', () => f.remove());
  }
  if (!reduced) {
    // sul telefono meno particelle, per tenere fluido lo scorrimento
    const small = matchMedia('(hover: none), (max-width: 699px)').matches;
    for (let i = 0; i < (small ? 6 : 14); i++) spawnFlake();
    setInterval(spawnFlake, small ? 2600 : 900);
  }

  const HEARTS = ['💗', '💖', '💕', '❤️', '✨'];
  function burstHearts(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      const h = el('div', 'tap-heart');
      h.textContent = HEARTS[(Math.random() * HEARTS.length) | 0];
      h.style.left = x + 'px';
      h.style.top = y + 'px';
      const a = rand(0, Math.PI * 2), d = rand(30, 80);
      h.style.setProperty('--dx', Math.cos(a) * d + 'px');
      h.style.setProperty('--dy', Math.sin(a) * d - 30 + 'px');
      h.style.setProperty('--r', rand(-40, 40) + 'deg');
      h.style.fontSize = rand(0.9, 1.5) + 'rem';
      fx.appendChild(h);
      h.addEventListener('animationend', () => h.remove());
    }
  }

  const CONFETTI = ['#FFD700', '#FF69B4', '#FFB7C5', '#87CEFA', '#E8D5F5', '#e879a8', '#fff'];
  function confetti(x = innerWidth / 2, y = innerHeight / 2, n = 90) {
    for (let i = 0; i < n; i++) {
      const c = el('div', 'confetti-piece');
      const size = rand(7, 15);
      c.style.cssText = [
        `left:${x}px`, `top:${y}px`,
        `background:${CONFETTI[(Math.random() * CONFETTI.length) | 0]}`,
        `width:${size}px`, `height:${size}px`,
        `border-radius:${Math.random() > 0.5 ? '50%' : '2px'}`,
        `--tx:${(Math.random() - 0.5) * innerWidth * 1.4}px`,
        `--ty:${(Math.random() - 0.5) * innerHeight * 1.4}px`,
        `--rot:${Math.round(rand(-360, 360))}deg`,
        `animation-delay:${rand(0, 0.25)}s`,
      ].join(';');
      fx.appendChild(c);
      c.addEventListener('animationend', () => c.remove());
    }
  }

  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) { /* niente */ } };

  // cuoricini dove tocchi (solo tocco vero, non quando si scorre)
  let tapX = 0, tapY = 0;
  document.addEventListener('pointerdown', (e) => { tapX = e.clientX; tapY = e.clientY; }, { passive: true });
  document.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - tapX, e.clientY - tapY) > 10) return;
    if (document.body.classList.contains('locked')) return;
    if (e.target.closest('button, input, .polaroid, .lightbox, .stamp, .envelope')) return;
    burstHearts(e.clientX, e.clientY, 5);
  });

  /* ═════════════ Lucchetto ═════════════ */
  const lock = $('#lock');
  const intro = $('#intro');
  const pinInput = $('#pin');
  const pinMsg = $('#pin-msg');
  const lockGif = $('#lock-gif');
  const WRONG = ['nope 🙈 riprova', 'mmm no… sicura? 🤔', 'acqua! 💦', 'ma come, non te lo ricordi? 😭', 'quasi… (forse) 😅'];
  let wrongCount = 0, gifTimer;

  $('#pin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = pinInput.value.trim();
    if (hash(v) === A.pinHash) {
      pinMsg.style.color = 'var(--text-secondary)';
      pinMsg.textContent = 'eccoti 💗';
      lockGif.src = 'gif/abbraccio.gif';
      pinInput.blur();
      buzz(40);
      confetti();
      try { sessionStorage.setItem('mete-ok', '1'); } catch (_) { /* niente */ }
      setTimeout(() => {
        lock.classList.add('leaving');
        setTimeout(() => { lock.classList.add('hidden'); intro.classList.remove('hidden'); }, 600);
      }, 900);
    } else {
      pinInput.classList.remove('field-error');
      void pinInput.offsetWidth;
      pinInput.classList.add('field-error');
      pinMsg.style.color = '';
      pinMsg.textContent = WRONG[wrongCount++ % WRONG.length];
      pinInput.value = '';
      buzz([60, 40, 60]);
      lockGif.src = 'gif/piange.gif';
      clearTimeout(gifTimer);
      gifTimer = setTimeout(() => { lockGif.src = 'gif/pin.gif'; }, 2600);
    }
  });
  pinInput.addEventListener('animationend', () => pinInput.classList.remove('field-error'));

  /* ═════════════ Busta ═════════════ */
  const envelope = $('#envelope');
  envelope.addEventListener('click', () => {
    if (envelope.classList.contains('open')) return;
    envelope.classList.add('open');
    $('#intro-tap').classList.add('hidden');
    buzz(30);
    const r = envelope.getBoundingClientRect();
    setTimeout(() => burstHearts(r.left + r.width / 2, r.top, 10), 500);
    setTimeout(() => $('#start-btn').classList.remove('hidden'), 1300);
  });
  $('#start-btn').addEventListener('click', () => {
    intro.classList.add('leaving');
    setTimeout(() => { intro.classList.add('hidden'); showAlbum(); }, 550);
  });

  /* ═════════════ Album ═════════════ */
  const album = $('#album');
  let built = false;

  function showAlbum() {
    document.body.classList.remove('locked');
    album.classList.remove('hidden');
    album.scrollTop = 0;
    if (!built) { built = true; build(); }
    album.focus({ preventScroll: true });
  }

  function photoCount() {
    return A.chapters.reduce((n, c) => n + c.photos.filter((x) => x.src).length, 0) + A.surprise.length;
  }

  function build() {
    $$('.her-name').forEach((n) => { n.textContent = A.her; });
    buildCover();
    buildChapters();
    buildGift();
    buildPassport();
    buildLetter();
    setupObservers();
    setupRoad();
    onScroll();
  }

  /* ── copertina ── */
  function buildCover() {
    const pics = ['15bcab74.jpg', '1d556440.jpg', 'IMG_2376.jpg'];
    const caps = ['noi', 'io & te', 'per sempre'];
    const pose = [[-62, 6, -12], [0, -14, 2], [62, 10, 13]];
    const wrap = $('#cover-polaroids');
    pics.forEach((p, i) => {
      const pol = makePolaroid({ src: p, cap: caps[i] }, { eager: true });
      pol.style.transform = `translate(calc(-50% + ${pose[i][0]}px), calc(-50% + ${pose[i][1]}px)) rotate(${pose[i][2]}deg)`;
      pol.style.animationDelay = i * 0.15 + 's';
      pol.style.zIndex = i === 1 ? 3 : 1;
      wrap.appendChild(pol);
    });

    const stats = [
      [photoCount(), 'foto'],
      [A.chapters.length, 'capitoli'],
      [A.chapters.filter((c) => c.stamp).length, 'viaggi'],
      ['∞', 'baci'],
    ];
    const box = $('#stats');
    stats.forEach(([n, label]) => {
      const s = el('div', 'stat', `<b data-n="${n}">${typeof n === 'number' ? 0 : n}</b><span>${label}</span>`);
      box.appendChild(s);
    });
    setTimeout(() => {
      $$('.stat b', box).forEach((b) => {
        const target = Number(b.dataset.n);
        if (!target) return;
        const t0 = performance.now();
        const step = (t) => {
          const p = Math.min(1, (t - t0) / 1400);
          b.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, 500);
  }

  /* ── polaroid ── */
  function makePolaroid(item, opts = {}) {
    const pol = el('div', 'polaroid');
    const ph = el('div', 'ph');
    if (item.video) {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.preload = 'none';
      v.poster = 'video/' + item.poster;
      v.dataset.src = 'video/' + item.video;
      v.className = 'auto-video';
      ph.appendChild(v);
      ph.appendChild(el('span', 'vid-badge', '▶ VIDEO'));
    } else {
      const img = document.createElement('img');
      img.alt = item.cap || '';
      img.decoding = 'async';
      img.draggable = false;
      if (!opts.eager) img.loading = 'lazy';
      if (opts.defer) img.dataset.src = 'img/' + item.src;
      else img.src = 'img/' + item.src;
      ph.appendChild(img);
      if (item.live) {
        const b = el('button', 'live-btn', '◉ LIVE');
        b.type = 'button';
        b.addEventListener('click', (e) => { e.stopPropagation(); playLive(ph, item.live); });
        ph.appendChild(b);
      }
    }
    pol.appendChild(ph);
    pol.appendChild(el('div', 'cap', esc(item.cap || '')));
    return pol;
  }

  function playLive(ph, file) {
    let v = $('.live-video', ph);
    if (!v) {
      v = document.createElement('video');
      v.className = 'live-video';
      v.muted = true; v.playsInline = true; v.setAttribute('playsinline', '');
      v.src = 'video/' + file;
      v.addEventListener('ended', () => ph.classList.remove('playing'));
      ph.insertBefore(v, ph.querySelector('.live-btn'));
    }
    v.currentTime = 0;
    ph.classList.add('playing');
    v.play().catch(() => ph.classList.remove('playing'));
    buzz(20);
  }

  /* ── capitoli ── */
  const INTERLUDES = {
    'natale-23': ['e poi abbiamo cominciato a girare il mondo… 🌍', 'ciao.gif'],
    'verona': ['un anno pieno di cose importanti ✨', 'panchina.gif'],
    'natale-25': ['e il 2026? ancora più bello 💫', 'neve.gif'],
    'ottobre-26': ['ma non è finita qui… 🎁', 'bacio.gif'],
  };

  function buildChapters() {
    const root = $('#chapters');
    let firstStack = true;
    A.chapters.forEach((ch, i) => {
      const sec = el('section', 'chapter ' + (i % 2 ? 'right' : 'left'));
      sec.id = 'ch-' + ch.id;
      sec.dataset.label = `${ch.emoji} ${ch.title}`;
      sec.appendChild(el('div', 'stop', `${ch.emoji}<span class="stop-num">${i + 1}</span>`));

      const card = el('div', 'card ch-card reveal');
      if (ch.gif) {
        const st = el('div', 'sticker animate-float');
        st.innerHTML = `<img src="gif/${ch.gif}" alt="" loading="lazy" />`;
        card.appendChild(st);
      }
      const inner = el('div', 'card-inner');
      const meta = el('div', 'ch-meta');
      if (ch.date) meta.appendChild(el('span', 'chip', '🗓️ ' + esc(ch.date)));
      if (ch.place) meta.appendChild(el('span', 'chip', '📍 ' + esc(ch.place)));
      inner.appendChild(meta);
      inner.appendChild(el('h2', 'ch-title', esc(ch.title)));
      inner.appendChild(el('p', 'ch-text', esc(ch.text)));

      if (ch.photos.length <= 2) inner.appendChild(makeDuo(ch.photos));
      else { inner.appendChild(makeStack(ch.photos, firstStack)); firstStack = false; }

      card.appendChild(inner);
      sec.appendChild(card);
      root.appendChild(sec);

      if (INTERLUDES[ch.id]) {
        const [txt, gif] = INTERLUDES[ch.id];
        root.appendChild(el('div', 'interlude reveal', `<img src="gif/${gif}" alt="" loading="lazy" /><p>${esc(txt)}</p>`));
      }
    });
  }

  function makeDuo(items) {
    const duo = el('div', 'duo' + (items.length === 1 ? ' single' : ''));
    items.forEach((it, i) => {
      const p = makePolaroid(it);
      p.addEventListener('click', (e) => { if (!e.target.closest('.live-btn')) openLightbox(items, i); });
      duo.appendChild(p);
    });
    return duo;
  }

  function makeStack(items, showHint) {
    const wrap = el('div', 'stack-wrap');
    const stack = el('div', 'stack');
    const n = items.length;
    const cards = items.map((it) => makePolaroid(it, { defer: true }));
    const rots = items.map(() => rand(-9, 9));
    const order = items.map((_, i) => i);
    cards.forEach((c) => stack.appendChild(c));

    const ctrl = el('div', 'stack-ctrl');
    const prevB = el('button', '', '‹'); prevB.type = 'button'; prevB.setAttribute('aria-label', 'Foto precedente');
    const count = el('span', 'stack-count');
    const nextB = el('button', '', '›'); nextB.type = 'button'; nextB.setAttribute('aria-label', 'Foto successiva');
    ctrl.append(prevB, count, nextB);
    wrap.append(stack, ctrl);
    if (showHint) wrap.appendChild(el('p', 'stack-hint', 'trascina la foto di lato 👉'));

    function load(card) {
      const img = $('img[data-src]', card);
      if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
    }

    function layout() {
      order.forEach((ci, pos) => {
        const c = cards[ci];
        c.style.zIndex = n - pos;
        if (pos === 0) {
          c.style.transform = 'none';
        } else {
          const k = Math.min(pos, 3);
          c.style.transform = `translate(${(ci % 2 ? 1 : -1) * k * 3}px, ${k * 7}px) rotate(${rots[ci]}deg) scale(${1 - k * 0.035})`;
        }
        c.style.opacity = pos > 3 ? 0 : 1;
        c.style.visibility = pos > 3 ? 'hidden' : 'visible';
        if (pos < 3) load(c);
      });
      count.textContent = `${order[0] + 1} / ${n}`;
      pauseVideos(stack);
      const v = $('.auto-video', cards[order[0]]);
      if (v) startVideo(v);
    }

    let busy = false;
    function next(dir = 1) {
      if (busy) return;
      busy = true;
      const top = cards[order[0]];
      top.style.transform = `translate(${dir * 125}%, -4%) rotate(${dir * 22}deg)`;
      setTimeout(() => {
        order.push(order.shift());
        layout();
        busy = false;
      }, 260);
    }
    function prev() {
      if (busy) return;
      order.unshift(order.pop());
      const c = cards[order[0]];
      load(c);
      c.style.transition = 'none';
      c.style.transform = 'translate(-125%, -4%) rotate(-22deg)';
      c.style.zIndex = n + 1;
      void c.offsetWidth;
      c.style.transition = '';
      layout();
    }
    prevB.addEventListener('click', prev);
    nextB.addEventListener('click', () => next(1));

    // trascinamento
    let sx = 0, sy = 0, dx = 0, dragging = false, active = null, pid = null;
    stack.addEventListener('pointerdown', (e) => {
      if (busy || e.target.closest('.live-btn')) return;
      const top = cards[order[0]];
      if (!top.contains(e.target)) return;
      active = top; pid = e.pointerId; sx = e.clientX; sy = e.clientY; dx = 0; dragging = false;
    });
    stack.addEventListener('pointermove', (e) => {
      if (!active || e.pointerId !== pid) return;
      const mx = e.clientX - sx, my = e.clientY - sy;
      if (!dragging) {
        if (Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my)) {
          dragging = true;
          active.classList.add('dragging');
          try { stack.setPointerCapture(pid); } catch (_) { /* niente */ }
        } else if (Math.abs(my) > 10) { active = null; return; }
      }
      if (dragging) {
        dx = mx;
        active.style.transform = `translate(${dx}px, ${my * 0.15}px) rotate(${dx / 14}deg)`;
      }
    });
    const end = (e) => {
      if (!active || (e && e.pointerId !== pid)) return;
      const c = active; active = null;
      c.classList.remove('dragging');
      if (dragging) {
        if (Math.abs(dx) > 70) next(dx > 0 ? 1 : -1);
        else layout();
      } else if (e && e.type === 'pointerup') {
        openLightbox(items, order[0]);
      }
      dragging = false;
    };
    stack.addEventListener('pointerup', end);
    stack.addEventListener('pointercancel', (e) => { if (active) { active.classList.remove('dragging'); active = null; dragging = false; layout(); } });

    layout();
    return wrap;
  }

  /* ── video automatici ── */
  let videoIO;
  function startVideo(v) {
    if (v.dataset.src) { v.src = v.dataset.src; v.removeAttribute('data-src'); }
    v.dataset.want = '1';
    if (videoIO) videoIO.observe(v);
  }
  function pauseVideos(root) {
    $$('.auto-video', root).forEach((v) => { v.dataset.want = ''; v.pause(); });
  }

  /* ── regalo ── */
  function buildGift() {
    const gift = $('#gift');
    const table = $('#table');
    const countEl = $('#gift-count');
    const items = A.surprise;
    const out = [];
    let z = 10;

    const upd = () => {
      const left = items.length - out.length;
      countEl.textContent = left
        ? (out.length ? `ne restano ${left} 🎁` : `${left} ricordi dentro al pacco`)
        : 'le hai trovate tutte! 💗';
    };
    upd();

    function geom() {
      const W = table.clientWidth;
      const cols = W < 600 ? 2 : 3;
      const cw = Math.min(W < 700 ? 150 : 190, (W - 24) / cols - 10);
      const ch = cw * 1.25 + 8 + 34;
      return { W, cols, cw, ch, step: ch * 0.7 };
    }

    gift.addEventListener('click', () => {
      if (out.length >= items.length) return;
      const idx = out.length;
      const it = items[idx];
      const g = geom();
      const col = idx % g.cols, row = Math.floor(idx / g.cols);
      const slot = (g.W - 24) / g.cols;
      const x = 12 + col * slot + (slot - g.cw) / 2 + rand(-12, 12);
      const y = 10 + row * g.step + rand(-8, 8);
      const rows = Math.floor((items.length - 1) / g.cols) + 1;
      table.style.height = Math.max(table.clientHeight, Math.min(rows, row + 1) * g.step + g.ch * 0.35 + 30) + 'px';

      const p = makePolaroid(it);
      p.style.width = g.cw + 'px';
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.zIndex = ++z;
      p.style.rotate = rand(-12, 12) + 'deg';
      const tr = table.getBoundingClientRect();
      const gr0 = gift.getBoundingClientRect();
      p.style.setProperty('--fx', gr0.left + gr0.width / 2 - (tr.left + x + g.cw / 2) + 'px');
      p.style.setProperty('--fy', gr0.top - (tr.top + y + g.ch / 2) + 'px');
      table.appendChild(p);
      out.push(it);
      p.addEventListener('click', () => { p.style.zIndex = ++z; openLightbox(out, out.indexOf(it)); });

      gift.classList.remove('pop'); void gift.offsetWidth; gift.classList.add('pop');
      const gr = gift.getBoundingClientRect();
      burstHearts(gr.left + gr.width / 2, gr.top, 4);
      buzz(15);
      upd();
      if (out.length === items.length) {
        gift.classList.add('empty');
        setTimeout(() => confetti(innerWidth / 2, gr.top), 300);
      }
    });
  }

  /* ── passaporto ── */
  function buildPassport() {
    const pp = $('#passport');
    const COLORS = ['#be185d', '#7c3aed', '#0e7490', '#b45309', '#15803d', '#1d4ed8', '#db2777', '#9333ea'];
    let k = 0;
    A.chapters.forEach((ch) => {
      if (!ch.stamp) return;
      const s = el('button', 'stamp', `<span class="flag">${ch.stamp.flag}</span>${esc(ch.stamp.city)}${ch.date ? `<small>${esc(ch.date)}</small>` : ''}`);
      s.type = 'button';
      s.style.setProperty('--stamp', COLORS[k % COLORS.length]);
      s.style.setProperty('--rot', rand(-14, 14) + 'deg');
      s.style.setProperty('--d', k * 0.18 + 's');
      s.addEventListener('click', () => $('#ch-' + ch.id).scrollIntoView({ behavior: 'smooth', block: 'start' }));
      pp.appendChild(s);
      k++;
    });
  }

  /* ── lettera + cuore ── */
  function buildLetter() {
    const L = A.letter;
    const box = $('#letter');
    box.appendChild(el('h2', '', esc(L.title)));
    L.paragraphs.forEach((p) => box.appendChild(el('p', '', esc(p))));
    box.appendChild(el('p', 'sign', esc(L.sign)));

    const btn = $('#hold-heart');
    const ring = $('.hold-ring circle', btn);
    const emoji = $('.hold-emoji', btn);
    const hint = $('#hold-hint');
    const C = 289, DURATION = 1800;
    let p = 0, holding = false, last = 0, raf = 0, done = false, lastBuzz = 0;

    const render = () => {
      ring.style.strokeDashoffset = C * (1 - p);
      emoji.style.transform = `scale(${1 + p * 0.7})`;
    };
    const tick = (t) => {
      const dt = t - last; last = t;
      p = holding ? Math.min(1, p + dt / DURATION) : Math.max(0, p - dt / 500);
      render();
      if (holding && p - lastBuzz >= 0.25) { lastBuzz = p; buzz(15); }
      if (p >= 1 && !done) return finish();
      if (holding || p > 0) raf = requestAnimationFrame(tick);
    };
    const start = (e) => {
      if (done) return;
      e.preventDefault();
      holding = true; lastBuzz = p;
      btn.classList.remove('beat');
      hint.textContent = 'non mollare… 💓';
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (done || !holding) return;
      holding = false;
      hint.textContent = 'tieni premuto il cuore';
      btn.classList.add('beat');
    };
    function finish() {
      done = true;
      buzz([80, 60, 160]);
      const r = btn.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2, 140);
      for (let i = 0; i < 6; i++) setTimeout(() => burstHearts(rand(0, innerWidth), rand(innerHeight * 0.2, innerHeight * 0.8), 8), i * 160);
      $('.hold-wrap').classList.add('hidden');
      $('#final-reveal').classList.remove('hidden');
    }
    btn.classList.add('beat');
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointerleave', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());

    $('#restart').addEventListener('click', () => album.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ═════════════ Lightbox ═════════════ */
  const lb = $('#lightbox');
  const lbStage = $('#lb-stage');
  let lbItems = [], lbIdx = 0;

  function openLightbox(items, i) {
    lbItems = items; lbIdx = i;
    renderLb();
    lb.classList.remove('hidden');
  }
  function closeLb() {
    lb.classList.add('hidden');
    lbStage.innerHTML = '';
  }
  function renderLb() {
    const it = lbItems[lbIdx];
    lbStage.innerHTML = '';
    if (it.video) {
      const v = document.createElement('video');
      v.src = 'video/' + it.video; v.poster = 'video/' + it.poster;
      v.controls = true; v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
      v.setAttribute('playsinline', '');
      lbStage.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = 'img/' + it.src; img.alt = it.cap || '';
      lbStage.appendChild(img);
    }
    $('#lb-cap').textContent = it.cap || '';
    $('#lb-count').textContent = lbItems.length > 1 ? `${lbIdx + 1} / ${lbItems.length}` : '';
    $('#lb-prev').style.visibility = $('#lb-next').style.visibility = lbItems.length > 1 ? '' : 'hidden';
  }
  const lbGo = (d) => { lbIdx = (lbIdx + d + lbItems.length) % lbItems.length; renderLb(); };
  $('#lb-close').addEventListener('click', closeLb);
  $('#lb-prev').addEventListener('click', () => lbGo(-1));
  $('#lb-next').addEventListener('click', () => lbGo(1));
  let lbSx = null, lbSwiped = false;
  lb.addEventListener('click', (e) => {
    if (lbSwiped) { lbSwiped = false; return; }
    if (e.target === lb || e.target === lbStage) closeLb();
  });
  lbStage.addEventListener('pointerdown', (e) => { lbSx = e.clientX; lbSwiped = false; });
  lbStage.addEventListener('pointerup', (e) => {
    if (lbSx == null) return;
    const d = e.clientX - lbSx; lbSx = null;
    if (Math.abs(d) > 50 && lbItems.length > 1) { lbSwiped = true; lbGo(d < 0 ? 1 : -1); }
  });
  document.addEventListener('keydown', (e) => {
    if (lb.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') lbGo(-1);
    if (e.key === 'ArrowRight') lbGo(1);
  });

  /* ═════════════ Scroll, percorso, osservatori ═════════════ */
  function setupObservers() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const t = en.target;
        t.classList.add('in');
        io.unobserve(t);
        if (t.classList.contains('chapter')) {
          const stop = $('.stop', t);
          setTimeout(() => {
            const r = stop.getBoundingClientRect();
            if (r.top > 0 && r.bottom < innerHeight) burstHearts(r.left + r.width / 2, r.top + r.height / 2, 4);
          }, 350);
        }
      });
    }, { threshold: 0.12 });
    $$('.chapter, .interlude, #gift-section, #passport-section, .finale .card').forEach((n) => io.observe(n));

    // poco prima che una sezione arrivi: carica le foto e fa partire le animazioni
    const nearIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        en.target.classList.toggle('near', en.isIntersecting);
        if (en.isIntersecting) $$('img[loading="lazy"]', en.target).forEach((im) => { im.loading = 'eager'; });
      });
    }, { root: album, rootMargin: '100% 0px' });
    $$('.chapter, .interlude, #finale').forEach((n) => nearIO.observe(n));

    videoIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const v = en.target;
        if (en.isIntersecting && v.dataset.want) v.play().catch(() => {});
        else v.pause();
      });
    }, { threshold: 0.5 });
    $$('.auto-video').forEach((v) => {
      if (v.closest('.duo')) startVideo(v);
      else if (v.dataset.want) videoIO.observe(v);
    });
  }

  const road = $('#road');
  const roadBg = $('#road-bg');
  const roadFg = $('#road-fg');
  const roadClip = $('#road-clip');
  const roadTop = $('#road-top');
  const traveler = $('#traveler');
  const journey = $('#journey');
  let roadH = 0, samples = [];

  function drawRoad() {
    const W = journey.clientWidth, H = journey.scrollHeight;
    if (!W || !H) return;
    measure();
    roadH = H;
    const jTop = journey.getBoundingClientRect().top;
    const pts = [{ x: W / 2, y: 0 }];
    $$('.stop', journey).forEach((s) => {
      const r = s.getBoundingClientRect();
      pts.push({ x: r.left + r.width / 2, y: r.top - jTop + r.height / 2 });
    });
    pts.push({ x: W / 2, y: H });
    let d = `M${pts[0].x},${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dy = (b.y - a.y) * 0.5;
      d += ` C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}`;
    }
    [road, roadTop].forEach((s) => s.setAttribute('viewBox', `0 0 ${W} ${H}`));
    roadBg.setAttribute('d', d);
    roadFg.setAttribute('d', d);
    const roadLen = roadFg.getTotalLength();
    samples = [];
    const N = 600;
    for (let i = 0; i <= N; i++) {
      const l = (roadLen * i) / N;
      const pt = roadFg.getPointAtLength(l);
      samples.push({ x: pt.x, y: pt.y });
    }
    onScroll();
  }

  function setupRoad() {
    drawRoad();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawRoad);
    let t;
    const later = () => { clearTimeout(t); t = setTimeout(drawRoad, 150); };
    addEventListener('resize', later);
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(later);
      ['#chapters', '#gift-section', '#finale'].forEach((s) => ro.observe($(s)));
    }
  }

  const topbar = $('#topbar');
  const fill = $('#topbar-fill');
  const chLabel = $('#topbar-chapter');
  let ticking = false;

  // misure fatte una volta sola, così durante lo scorrimento non si ricalcola il layout
  let marks = [], maxScroll = 0, viewH = 0, journeyTop = 0;
  let curLabel = '', curShow = null, curTravel = null;
  function measure() {
    const base = album.scrollTop - album.getBoundingClientRect().top;
    const top = (n) => n.getBoundingClientRect().top + base;
    viewH = album.clientHeight;
    maxScroll = album.scrollHeight - viewH;
    journeyTop = top(journey);
    marks = $$('.chapter').map((c) => [top(c), c.dataset.label]);
    marks.push(
      [top($('#gift-section')), '🎁 momenti sparsi'],
      [top($('#passport-section')), '🛂 i nostri timbri'],
      [top($('#finale')), '💌 per te'],
    );
  }

  function onScroll() {
    ticking = false;
    if (album.classList.contains('hidden')) return;
    const y = album.scrollTop, vh = viewH;
    const show = y > vh * 0.6;
    if (show !== curShow) { curShow = show; topbar.classList.toggle('show', show); }
    fill.style.transform = `scaleX(${maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0})`;

    // capitolo corrente
    let label = 'si parte';
    for (const [t, l] of marks) { if (t - y < vh * 0.5) label = l; else break; }
    if (label !== curLabel) { curLabel = label; chLabel.textContent = label; }

    // percorso: il cuore segue il centro dello schermo
    if (samples.length) {
      const target = y + vh * 0.55 - journeyTop;
      let lo = 0, hi = samples.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (samples[mid].y < target) lo = mid + 1; else hi = mid; }
      const b = samples[lo], a = samples[Math.max(0, lo - 1)];
      const f = b.y > a.y ? Math.min(1, Math.max(0, (target - a.y) / (b.y - a.y))) : 1;
      const px = a.x + (b.x - a.x) * f, py = a.y + (b.y - a.y) * f;
      const hide = roadH - (target <= 0 ? 0 : py);
      roadClip.style.transform = `translate3d(0, ${-hide}px, 0)`;
      roadTop.style.transform = `translate3d(0, ${hide}px, 0)`;
      traveler.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%)`;
      const travel = target > 0 && target < roadH;
      if (travel !== curTravel) { curTravel = travel; traveler.style.opacity = travel ? 1 : 0; }
    }
  }
  album.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  // schermate che non scorrono: il trascinamento non deve arrivare al browser
  [lock, intro, lb, topbar].forEach((n) => n.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1 || !e.cancelable || e.target.closest('video')) return;
    if (n.scrollHeight <= n.clientHeight + 1) e.preventDefault();
  }, { passive: false }));

  /* ═════════════ Avvio ═════════════ */
  let already = false;
  try { already = sessionStorage.getItem('mete-ok') === '1'; } catch (_) { /* niente */ }
  if (already) {
    lock.classList.add('hidden');
    showAlbum();
  } else {
    setTimeout(() => pinInput.focus({ preventScroll: true }), 500);
  }
})();
