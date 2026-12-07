/* theme.js: Okeat Lens's own look and motion ("food magazine").
   - draws an animated scene in the top section of the page
   - gathers the small language and dark-mode buttons into one quiet settings menu,
     so the top bar stays calm and never shifts (the buttons keep working exactly as before)
   Nothing here changes data. Animations stop for reduced motion or "stop animations". */
(() => {
  'use strict';
  const CFG = {"hero": "section.hero", "prepend": true, "head": "header.top .top-actions", "calm": "header.top", "move": [{"sel": "#langBtn", "he": "English", "en": "עברית"}, {"sel": "#themeBtn", "he": "מצב כהה", "en": "Dark mode"}], "float": ["🥑", "🍋", "🥕", "🫐"]};
  const SCENE = `<svg viewBox="0 0 380 200" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="190" cy="186" rx="120" ry="9" fill="var(--sk-shadow)"/>
  <ellipse cx="190" cy="128" rx="96" ry="50" fill="var(--sk-paper)" stroke="var(--sk-line)" stroke-width="3"/>
  <ellipse cx="190" cy="122" rx="74" ry="34" fill="var(--ln-lime)"/>
  <g class="ln-food"><circle cx="160" cy="116" r="14" fill="var(--ln-tang)"/><circle cx="194" cy="108" r="12" fill="var(--ln-berry)"/><circle cx="222" cy="122" r="13" fill="var(--ln-avo)"/><circle cx="184" cy="132" r="10" fill="var(--ln-sun)"/><path d="M150 132c10-6 22-6 30 0" stroke="var(--ln-lime-d)" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  <g class="ln-view" fill="none" stroke="var(--sk-accent)" stroke-width="4" stroke-linecap="round">
    <path d="M86 66v-18h22"/><path d="M294 66v-18h-22"/><path d="M86 168v18h22"/><path d="M294 168v18h-22"/>
  </g>
  <rect class="ln-scan" x="90" y="50" width="200" height="4" rx="2" fill="var(--sk-accent)" opacity=".75"/>
  <g class="ln-tag"><rect x="238" y="22" width="122" height="34" rx="17" fill="var(--sk-paper)" stroke="var(--ln-lime-d)" stroke-width="2"/><text x="299" y="45" text-anchor="middle" font-size="15" font-weight="700" fill="var(--sk-ink)" data-en="🥗 Salad · 210 kcal">🥗 סלט · 210 קל׳</text></g>
  <g class="ln-bars" transform="translate(20 70)">
    <rect width="52" height="78" rx="12" fill="var(--sk-paper)" stroke="var(--sk-line)" stroke-width="2"/>
    <rect class="lb l1" x="10" y="14" width="32" height="8" rx="4" fill="var(--ln-berry)"/><rect class="lb l2" x="10" y="30" width="32" height="8" rx="4" fill="var(--ln-sun)"/><rect class="lb l3" x="10" y="46" width="32" height="8" rx="4" fill="var(--ln-avo)"/><rect class="lb l4" x="10" y="62" width="32" height="8" rx="4" fill="var(--ln-tang)"/>
  </g>
  <g class="ln-flash"><circle cx="190" cy="118" r="110" fill="#fff"/></g>
</svg>`;
  const EN = () => (document.documentElement.lang || '').startsWith('en');
  const $ = (s, r = document) => r.querySelector(s);

  function sceneLang(root = document) { root.querySelectorAll('.sk-scene [data-en], .sk-scene[data-x] [data-en]').forEach(x => { x.textContent = EN() ? x.dataset.en : x.dataset.he; }); }
  new MutationObserver(() => sceneLang()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  function scene() {
    const host = $(CFG.hero);
    if (!host || host.querySelector('.sk-scene')) return;
    const s = document.createElement('div');
    s.className = 'sk-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    s.querySelectorAll('[data-en]').forEach(x => { x.dataset.he = x.textContent; });
    sceneLang(s);
    const anchor = CFG.after && host.querySelector(CFG.after);
    anchor ? anchor.after(s) : CFG.prepend ? host.prepend(s) : host.appendChild(s);
    host.classList.add('sk-hero');
  }

  function bgfx() {
    if (!CFG.float || document.querySelector('.sk-bgfx')) return;
    const f = document.createElement('div');
    f.className = 'sk-bgfx'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = CFG.float.map(x => `<i>${x}</i>`).join('');
    document.body.prepend(f);
  }

  function run() { if (CFG.calm) document.querySelectorAll(CFG.calm).forEach(e => e.classList.add('sk-calm')); scene(); bgfx(); }
  function start() {
    run();
    let q = false;
    new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(() => { q = false; scene(); }); } })
      .observe(document.body, { childList: true, subtree: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();

/* the menu: always in the middle of the top bar, and it never moves */
(function () {
  const ITEMS = [{"id": "drop", "ic": "📸", "he": "צילום מנה", "en": "Snap a dish"}, {"id": "goal", "ic": "🎯", "he": "היעד היומי", "en": "Daily goal"}, {"id": "faq", "ic": "❓", "he": "שאלות נפוצות", "en": "FAQ"}], HOST = 'header.top';
  const EN = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');
  let nav;
  function label() {
    if (!nav) return;
    nav.setAttribute('aria-label', EN() ? 'Main navigation' : 'ניווט ראשי');
    nav.querySelectorAll('a').forEach((a, k) => { a.querySelector('b').textContent = EN() ? ITEMS[k].en : ITEMS[k].he; });
  }
  function spy() {
    if (!nav) return;
    let cur = '';
    for (const i of ITEMS) { const el = document.getElementById(i.id); if (el && el.offsetParent !== null && el.getBoundingClientRect().top < innerHeight * 0.45) cur = i.id; }
    nav.querySelectorAll('a').forEach(a => { const on = a.dataset.id === cur; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
  }
  function build() {
    const host = document.querySelector(HOST);
    if (!host || host.querySelector('.sk-nav')) return;
    host.classList.add('sk-has-nav');
    nav = document.createElement('div');
    nav.className = 'sk-nav'; nav.setAttribute('role', 'navigation');
    nav.innerHTML = ITEMS.map(i => `<a href="#${i.id}" data-id="${i.id}"><span aria-hidden="true">${i.ic}</span><b></b></a>`).join('');
    const brand = host.querySelector('.brand');
    brand ? brand.after(nav) : host.prepend(nav);
    nav.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a) return;
      const el = document.getElementById(a.dataset.id); if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      try { window.history.replaceState(null, '', '#' + a.dataset.id); } catch (err) { }
    });
    label(); spy();
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', build) : build();
})();
