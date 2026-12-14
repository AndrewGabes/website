'use strict';

const UI = (() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.body.dataset.page === 'home';
  const shapes = {
    compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16.7 7.3-3 6.4-6.4 3 3-6.4Z"/>',
    compare: '<path d="M3 7h17l-4-4m5 14H4l4 4M3 4v6m18 4v6"/>',
    heart: '<path d="M20.6 5.5a5.5 5.5 0 0 0-7.9 0l-.7.8-.7-.8a5.5 5.5 0 0 0-7.9 7.7L12 21l8.6-7.8a5.5 5.5 0 0 0 0-7.7Z"/>',
    spark: '<path d="M10 3c.7 6.8 2.3 8.3 8 9-5.7.7-7.3 2.2-8 9-.7-6.8-2.3-8.3-8-9 5.7-.7 7.3-2.2 8-9ZM19 2v6m-3-3h6m-2 12v4m-2-2h4"/>',
    left: '<path d="m14.5 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    go: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    back: '<path d="M20 12H4m6 6-6-6 6-6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    play: '<path d="M7 4v16l13-8Z" fill="currentColor"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="3.5"/>',
    dice: '<g transform="rotate(-14 12 12)"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path stroke-width="2.8" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/></g>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="m6 6 12 12m0-12L6 18"/>',
    search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    plus: '<path d="M4 12h16M12 4v16"/>',
    atom: '<ellipse cx="12" cy="12" rx="4.5" ry="11" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="4.5" ry="11" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    code: '<path d="m6 7-5 5 5 5m12-10 5 5-5 5m-4-14-4 18"/>',
    chart: '<path d="M4 19v-5m7 5v-8m7 8V9M3 10l6-5 4 2 7-5M15 2h5v5"/>',
    anchor: '<circle cx="12" cy="5" r="3"/><path d="M12 8v14m-5-11h10M2 14q1 6 10 8 9-2 10-8l-4 2M2 14l4 2"/>',
    chef: '<path d="M5 16v-2a5 5 0 1 1 2-10 6 6 0 0 1 10 0 5 5 0 1 1 2 10v7H5v-5h14"/>',
    book: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
    flag: '<path d="M5 22V4c6-5 9 5 16 0v10c-7 5-10-5-16 0"/>'
  };
  function icon(key) {
    return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes[key] || shapes.spark}</svg>`;
  }
  const root = home ? '' : 'index.html';
  $('.header').innerHTML = `<div class="topbar">
    <a class="brand" href="index.html"><img src="images/compass.svg" width="40" height="40" alt="">RhoadMap</a>
    <nav id="nav" aria-label="Main">
      <a data-tab="explore" href="index.html">${icon('compass')}Explore</a>
      <a data-tab="compare" href="${root}#compare">${icon('compare')}Compare</a>
      <a data-tab="favorites" href="${root}#favorites">${icon('heart')}Favorites<span class="count" hidden></span></a>
    </nav>
    <a class="primary quiz-link" href="quiz.html">${icon('spark')}Take the quiz</a>
    <button class="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav">${icon('menu')}</button>
  </div>`;
  $('footer').innerHTML = `<span>RhoadMap · An unofficial project for fun</span><a href="${root}#faq">FAQ</a>`;
  $$('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  function menu(open) {
    $('.menu').setAttribute('aria-expanded', open);
    $('.menu').innerHTML = icon(open ? 'close' : 'menu');
    $('#nav').classList.toggle('open', open);
  }
  document.addEventListener('click', e => {
    const expanded = $('#nav').classList.contains('open');
    if (e.target.closest('.menu')) menu(!expanded);
    else if (expanded) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
      menu(false);
      $('.menu').focus();
    }
  });
  function selectTab(tab) {
    for (const el of $$('[data-tab]')) {
      if (el.dataset.tab === tab) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    }
  }
  if (document.body.dataset.page === 'strand-details') selectTab('explore');

  // A sparse, deterministic field keeps the stars steady between pages.
  let seed = 42;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  $('.sky').innerHTML = Array.from({length: 165}, (_, i) =>
    `<i style="left:${random()*100}%;top:${random()*100}%;--size:${i%15 === 0 ? 6 : 1+random()*1.6}px;--alpha:${.17 + random()*.65};animation-delay:-${random()*6}s" class="${i%15 === 0 ? 'glint' : ''}"></i>`
  ).join('');
  function celebrate() {
    if (motion.matches) return;
    for (let i = 0; i < 34; i++) {
      const bit = document.createElement('i');
      bit.className = 'confetti';
      bit.style.cssText = `left:${Math.random()*100}%;background:hsl(${Math.random()*360} 95% 76%);animation-delay:${Math.random()*.65}s`;
      bit.onanimationend = () => bit.remove();
      document.body.append(bit);
    }
  }
  let messageTimeout;
  function notify(text) {
    const toast = $('.toast');
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(messageTimeout);
    messageTimeout = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  async function load(file) {
    const included = document.getElementById('data-' + file);
    if (included) return JSON.parse(included.textContent);
    const response = await fetch(`data/${file}.json`);
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    return response.json();
  }
  function error(reason) {
    console.error(reason);
    $('main').innerHTML = `<section class="container empty"><h1>Couldn’t load the map</h1>
      <p>${location.protocol==='file:' ? 'Use the standalone edition or serve this folder over HTTP.' : 'Check your connection and try again.'}</p>
      <button class="primary">Try again</button></section>`;
    $('main button').onclick = () => location.reload();
  }

  let strands = [];
  const memory = new Map();
  const key = name => 'rhoadmap.' + name;
  function read(name) {
    if (memory.has(name)) return memory.get(name);
    try {
      const ids = JSON.parse(localStorage.getItem(key(name)));
      if (Array.isArray(ids)) return [...new Set(ids)].filter(id => strands.some(s => s.id === id));
    } catch { /* Storage may be disabled. */ }
    return [];
  }
  function save(name, ids) {
    try {
      localStorage.setItem(key(name), JSON.stringify(ids));
    } catch {
      memory.set(name, ids);
      notify('Storage unavailable. Kept for this page only.');
    }
    refresh();
    window.dispatchEvent(new CustomEvent('listchange', {detail:name}));
  }
  function heart(s) {
    return `<button class="heart round" data-fav="${s.id}" aria-label="Favorite ${s.code}" aria-pressed="${read('favorites').includes(s.id)}">${icon('heart')}</button>`;
  }
  function refresh() {
    const fav = read('favorites');
    $('.count').textContent = fav.length;
    $('.count').hidden = !fav.length;
    for (const item of $$('[data-fav]')) item.setAttribute('aria-pressed', fav.includes(item.dataset.fav));
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-fav]');
    if (!btn) return;
    const id = btn.dataset.fav;
    const fav = read('favorites');
    if (fav.length === strands.length-1 && !fav.includes(id)) {
      celebrate();
      notify('Full deck! You collected all seven strands.');
    }
    save('favorites', fav.includes(id) ? fav.filter(x => x !== id) : [...fav, id]);
  });
  window.addEventListener('storage', e => {
    refresh();
    if (e.key?.startsWith('rhoadmap.') || e.key === null) window.dispatchEvent(new Event('listchange'));
  });
  window.addEventListener('pageshow', refresh);
  async function catalog() {
    strands = (await load('strands')).strands;
    if (!strands?.length) throw new Error('Empty catalog');
    refresh();
    return strands;
  }
  const href = s => `strand-details.html?strand=${encodeURIComponent(s.id)}`;
  const poster = s => `<img src="${s.backgroundImage}" alt="" draggable="false" width="1024" height="1536">`;
  function compareButton(s) {
    const checked = read('compare').includes(s.id);
    return `<button class="secondary" data-compare="${s.id}" aria-pressed="${checked}">${icon(checked?'check':'plus')}${checked?'In comparison':'Compare'}</button>`;
  }
  function toggleCompare(id) {
    const list = read('compare');
    if (list.includes(id)) save('compare', list.filter(x => x !== id));
    else if (list.length < 3) save('compare', [...list,id]);
    else notify('Compare up to three. Remove one to make room.');
  }
  return { $, $$, icon, href, poster, heart, read, save, compareButton, toggleCompare, selectTab, catalog, load, error, notify, celebrate, motion };
})();
