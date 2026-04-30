/* =====================================================
   Maison Lune — Script
   Lightweight, dependency-free, mobile-first.
   ===================================================== */

(() => {
  'use strict';

  /* ------------ Helpers ------------ */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const smoothScrollTo = (target) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 60;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  /* ------------ Year ------------ */
  $('#year').textContent = new Date().getFullYear();

  /* ------------ Navbar scroll state ------------ */
  const nav = $('#nav');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------ Drawer (hamburger from right) ------------ */
  const burger     = $('#burger');
  const drawer     = $('#drawer');
  const overlay    = $('#overlay');
  const drawerClose = $('#drawerClose');

  const openDrawer = () => {
    drawer.classList.add('is-open');
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    burger.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };

  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    overlay.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    setTimeout(() => { if (!drawer.classList.contains('is-open')) overlay.hidden = true; }, 350);
  };

  burger.addEventListener('click', () => {
    drawer.classList.contains('is-open') ? closeDrawer() : openDrawer();
  });
  drawerClose.addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);
  $$('#drawer a[data-link]').forEach((a) => a.addEventListener('click', closeDrawer));
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 960 && drawer.classList.contains('is-open')) closeDrawer();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeMenuPanel();
      closeChat();
    }
  });

  /* ------------ Smooth scroll for in-page links ------------ */
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-scroll]');
    if (trigger) {
      e.preventDefault();
      smoothScrollTo(trigger.dataset.scroll);
      return;
    }
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor) {
      const href = anchor.getAttribute('href');
      if (href && href.length > 1 && document.querySelector(href)) {
        e.preventDefault();
        smoothScrollTo(href);
      }
    }
  });

  /* ------------ Hero slider ------------ */
  const slides = $$('.hero__slide');
  const dotsWrap = $('#heroDots');
  let activeIdx = 0;
  let slideTimer = null;
  const SLIDE_MS = 3000;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'hero__dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i, true));
    dotsWrap.appendChild(dot);
  });

  const dots = $$('.hero__dot');

  const goTo = (i, fromUser = false) => {
    activeIdx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === activeIdx));
    dots.forEach((d, k)  => d.classList.toggle('is-active', k === activeIdx));
    if (fromUser) restartTimer();
  };

  const next = () => goTo(activeIdx + 1);
  const prev = () => goTo(activeIdx - 1);

  const startTimer   = () => { slideTimer = setInterval(next, SLIDE_MS); };
  const stopTimer    = () => { if (slideTimer) clearInterval(slideTimer); };
  const restartTimer = () => { stopTimer(); startTimer(); };

  $('#heroNext').addEventListener('click', () => { next(); restartTimer(); });
  $('#heroPrev').addEventListener('click', () => { prev(); restartTimer(); });

  // Pause when the tab/page is hidden
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stopTimer() : startTimer();
  });
  startTimer();

  // Touch swipe support
  let touchStartX = 0;
  const heroEl = $('.hero__slider');
  heroEl.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  heroEl.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); restartTimer(); }
  }, { passive: true });

  /* ------------ Bestsellers data + render ------------ */
  const bestItems = [
    { name: 'Lune Latte',         price: '₹220', img: 'https://images.unsplash.com/photo-1561882468-9110e03e0f78?auto=format&fit=crop&w=500&q=70' },
    { name: 'Pour-Over Single',   price: '₹260', img: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=500&q=70' },
    { name: 'Almond Croissant',   price: '₹180', img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=70' },
    { name: 'Avocado Toast',      price: '₹320', img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=70' },
    { name: 'Matcha Cloud',       price: '₹240', img: 'https://images.unsplash.com/photo-1536013455834-4cdadcd5ce6d?auto=format&fit=crop&w=500&q=70' },
    { name: 'Honey Cardamom Bun', price: '₹160', img: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=70' },
  ];

  const bestGrid = $('#bestGrid');
  bestItems.forEach((b) => {
    const card = document.createElement('article');
    card.className = 'best__card reveal';
    card.innerHTML = `
      <div class="best__img">
        <img src="${b.img}" alt="${b.name}" loading="lazy" />
      </div>
      <div class="best__body">
        <h3 class="best__name">${b.name}</h3>
        <span class="best__price">${b.price}</span>
      </div>`;
    bestGrid.appendChild(card);
  });

  /* ------------ Gallery data + render ------------ */
  const galleryImgs = [
    'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=500&q=70',
    'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=500&q=70',
    'https://images.unsplash.com/photo-1442975631115-c4f7b05b8a2c?auto=format&fit=crop&w=500&q=70',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=500&q=70',
    'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=500&q=70',
    'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=500&q=70',
    'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=500&q=70',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=500&q=70',
  ];
  const galleryGrid = $('#galleryGrid');
  galleryImgs.forEach((src, i) => {
    const fig = document.createElement('figure');
    fig.className = 'gallery__item reveal';
    fig.innerHTML = `<img src="${src}" alt="Cafe gallery image ${i + 1}" loading="lazy" />`;
    galleryGrid.appendChild(fig);
  });

  /* ------------ Reviews data + render ------------ */
  const reviews = [
    { name: 'Aisha R.', text: 'Best matcha I have had outside of Kyoto. Quiet, beautiful space.', stars: 5 },
    { name: 'David K.', text: 'My morning ritual. The pour-over is exceptional.', stars: 5 },
    { name: 'Maya L.',  text: 'Cardamom buns disappear by 10am — get there early.', stars: 5 },
    { name: 'Theo S.',  text: 'Calm, beautifully lit, perfect for slow mornings with a book.', stars: 4 },
    { name: 'Priya N.', text: 'Avocado toast is somehow always perfect. Staff is lovely.', stars: 5 },
    { name: 'Jonas H.', text: 'Feels like Europe. Honest coffee, honest prices.', stars: 5 },
    { name: 'Lina M.',  text: 'A small, quiet luxury. The almond croissant alone is worth it.', stars: 5 },
    { name: 'Ravi P.',  text: 'Love how compact and intentional everything feels here.', stars: 4 },
  ];
  const reviewsGrid = $('#reviewsGrid');
  reviews.forEach((r) => {
    const initials = r.name.split(' ').map((p) => p[0]).join('');
    const stars = '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars);
    const card = document.createElement('article');
    card.className = 'review reveal';
    card.innerHTML = `
      <div class="review__stars" aria-label="${r.stars} out of 5 stars">${stars}</div>
      <p class="review__text">${r.text}</p>
      <div class="review__author">
        <span class="review__avatar">${initials}</span>
        <span>${r.name}</span>
      </div>`;
    reviewsGrid.appendChild(card);
  });

  /* ------------ FAQ accordion ------------ */
  const faqs = [
    { q: 'What time do you open?', a: 'We open at 7:00am every day and close at 9:00pm.' },
    { q: 'Do you take reservations?', a: 'For groups of 5 or more, please email hello@maisonlune.cafe.' },
    { q: 'Is the cafe pet-friendly?', a: 'Well-behaved dogs are very welcome on our patio.' },
    { q: 'Do you offer dairy-free milk?', a: 'Yes — oat, almond, and house-made coconut, no extra charge.' },
    { q: 'Is there Wi-Fi?', a: 'Free, fast Wi-Fi is available. We ask laptops stay on the back tables.' },
    { q: 'Do you cater events?', a: 'We do private events and pastry catering. Reach out via the contact section.' },
  ];
  const faqList = $('#faqList');
  faqs.forEach((f) => {
    const item = document.createElement('div');
    item.className = 'faq__item reveal';
    item.innerHTML = `
      <button class="faq__q" aria-expanded="false">
        <span>${f.q}</span>
        <span class="faq__icon" aria-hidden="true">+</span>
      </button>
      <div class="faq__a"><div>${f.a}</div></div>`;
    faqList.appendChild(item);
  });

  faqList.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq__q');
    if (!btn) return;
    const item = btn.parentElement;
    const panel = item.querySelector('.faq__a');
    const isOpen = item.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', isOpen);
    if (isOpen) {
      panel.style.maxHeight = panel.scrollHeight + 'px';
    } else {
      panel.style.maxHeight = '0px';
    }
  });

  /* ------------ Full Menu Panel ------------ */
  const menuData = {
    drinks: [
      { name: 'Lune Latte',        desc: 'Espresso, brown sugar, steamed milk', price: '₹220' },
      { name: 'Pour-Over Single',  desc: 'Rotating single-origin, brewed to order', price: '₹260' },
      { name: 'Cortado',           desc: 'Double espresso with warm milk', price: '₹190' },
      { name: 'Matcha Cloud',      desc: 'Ceremonial matcha, oat milk foam', price: '₹240' },
      { name: 'Cold Brew',         desc: '18-hour slow-steeped, served black', price: '₹210' },
      { name: 'Hot Chocolate',     desc: 'Single-origin cocoa, sea salt', price: '₹230' },
      { name: 'Chamomile Tea',     desc: 'Whole-flower, French press', price: '₹150' },
    ],
    snacks: [
      { name: 'Avocado Toast',     desc: 'Sourdough, smashed avo, chili oil',  price: '₹320' },
      { name: 'Truffle Mushroom Toast', desc: 'Sautéed mushrooms, truffle, parmesan', price: '₹360' },
      { name: 'Halloumi Wrap',     desc: 'Grilled halloumi, greens, mint yogurt', price: '₹290' },
      { name: 'Garden Salad',      desc: 'Seasonal greens, citrus vinaigrette', price: '₹270' },
      { name: 'Veggie Burger',     desc: 'House patty, brioche, smoked aioli', price: '₹340' },
    ],
    desserts: [
      { name: 'Almond Croissant',  desc: 'Twice-baked, frangipane filled', price: '₹180' },
      { name: 'Honey Cardamom Bun', desc: 'Brioche, cardamom, raw honey',  price: '₹160' },
      { name: 'Pistachio Tart',    desc: 'Pistachio cream, dark chocolate', price: '₹220' },
      { name: 'Lemon Olive Oil Cake', desc: 'Olive oil sponge, lemon glaze', price: '₹190' },
      { name: 'Tiramisu Cup',      desc: 'Espresso, mascarpone, cocoa',      price: '₹210' },
    ],
  };

  const menuPanel = $('#menuPanel');
  const menuBody  = $('#menuBody');
  const menuClose = $('#menuClose');
  const menuTabs  = $$('.menu-tab');

  // Build category sections
  Object.entries(menuData).forEach(([key, items], idx) => {
    const cat = document.createElement('div');
    cat.className = 'menu-cat' + (idx === 0 ? ' is-active' : '');
    cat.dataset.cat = key;
    cat.innerHTML =
      `<p class="menu-cat__title">${key}</p>` +
      items.map((i) => `
        <div class="menu-row">
          <div>
            <h4 class="menu-row__name">${i.name}</h4>
            <p class="menu-row__desc">${i.desc}</p>
          </div>
          <span class="menu-row__price">${i.price}</span>
        </div>`).join('');
    menuBody.appendChild(cat);
  });

  const openMenuPanel = () => {
    menuPanel.classList.add('is-open');
    menuPanel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  };
  const closeMenuPanel = () => {
    menuPanel.classList.remove('is-open');
    menuPanel.setAttribute('aria-hidden', 'true');
    if (!chatbox.classList.contains('is-open') && !drawer.classList.contains('is-open')) {
      document.body.classList.remove('no-scroll');
    }
  };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open-menu]');
    if (t) {
      e.preventDefault();
      closeDrawer();
      openMenuPanel();
    }
  });
  menuClose.addEventListener('click', closeMenuPanel);

  menuTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      menuTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      const target = tab.dataset.tab;
      $$('.menu-cat', menuBody).forEach((c) => c.classList.toggle('is-active', c.dataset.cat === target));
      menuBody.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ------------ Chatbot ------------ */
  const chatToggle = $('#chatToggle');
  const chatbox    = $('#chatbox');
  const chatClose  = $('#chatClose');
  const chatForm   = $('#chatForm');
  const chatInput  = $('#chatInput');
  const chatMsgs   = $('#chatMsgs');

  const addMsg = (text, who) => {
    const div = document.createElement('div');
    div.className = `msg msg--${who}`;
    div.textContent = text;
    chatMsgs.appendChild(div);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
  };

  const botReply = (q) => {
    const lower = q.toLowerCase();
    const map = [
      { k: ['coffee', 'latte', 'espresso', 'pour'], a: 'Our coffees start at ₹190. The Lune Latte (₹220) is a regular favorite.' },
      { k: ['matcha'],          a: 'Matcha Cloud is ₹240, ceremonial grade with oat milk foam.' },
      { k: ['burger'],          a: 'Our house Veggie Burger is ₹340 — brioche bun, smoked aioli.' },
      { k: ['croissant', 'pastry', 'bun', 'dessert', 'tart'], a: 'Pastries are ₹160–₹220. The Almond Croissant (₹180) is iconic here.' },
      { k: ['avocado', 'toast'], a: 'Avocado Toast is ₹320 — sourdough, smashed avo, chili oil.' },
      { k: ['hour', 'open', 'time', 'close'], a: 'We are open every day, 7:00am — 9:00pm.' },
      { k: ['where', 'address', 'location'], a: 'You can find us at 14 Linden Lane, SoMa, San Francisco.' },
      { k: ['wifi', 'wi-fi'], a: 'Yes — free, fast Wi-Fi for all guests.' },
      { k: ['vegan', 'dairy', 'oat', 'almond', 'milk'], a: 'We offer oat, almond and house coconut milk, no extra charge.' },
      { k: ['reserve', 'reservation', 'booking'], a: 'For 5+ guests, please email hello@maisonlune.cafe to reserve.' },
      { k: ['hi', 'hello', 'hey'], a: 'Hi there! I can help with menu, prices, hours and location.' },
      { k: ['thank'], a: 'Anytime — see you at the cafe!' },
    ];
    const found = map.find((m) => m.k.some((kw) => lower.includes(kw)));
    return found ? found.a : 'I can answer questions about our menu, hours and location. Try asking about coffee, pastries or our address.';
  };

  const openChat = () => {
    chatbox.classList.add('is-open');
    chatbox.setAttribute('aria-hidden', 'false');
    if (!chatMsgs.children.length) {
      addMsg('Hi! I’m your Cafe Assistant. Ask me about the menu, prices or hours.', 'bot');
    }
    setTimeout(() => chatInput.focus(), 250);
  };
  const closeChat = () => {
    chatbox.classList.remove('is-open');
    chatbox.setAttribute('aria-hidden', 'true');
  };

  chatToggle.addEventListener('click', () => {
    chatbox.classList.contains('is-open') ? closeChat() : openChat();
  });
  chatClose.addEventListener('click', closeChat);

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    addMsg(text, 'user');
    chatInput.value = '';
    setTimeout(() => addMsg(botReply(text), 'bot'), 350);
  });

  /* ------------ Reveal-on-scroll (Intersection Observer) ------------ */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  $$('.reveal').forEach((el) => io.observe(el));
})();
