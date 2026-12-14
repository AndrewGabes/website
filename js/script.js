'use strict';
const { $, $$, icon, href, poster, heart, read, save, compareButton, toggleCompare, motion } = UI;

function setupWheel(strands) {
  const stage = $('#wheel');
  const deck = $('.deck');
  const artwork = CardArt.create(stage);
  const n = strands.length;
  const wrap = x => (x % n + n) % n;
  const offset = x => wrap(x + n/2) - n/2;
  const requested = new URLSearchParams(location.search).get('focus');
  let position = Math.max(0, strands.findIndex(s => s.id === (history.state?.strand || requested)));
  let target = position;
  let current = -1;
  let frame, drag, completed = false;
  const viewed = new Set();
  const playButton = $('#card-motion');
  const preferenceKey = 'rhoadmap.cardMotion';
  let preference;
  try { preference = localStorage.getItem(preferenceKey); } catch { /* Current page only. */ }
  let moving;
  function syncMotion() {
    const defaultOn = document.body.hasAttribute('data-animate-cards') || !motion.matches;
    moving = preference ? preference === 'on' : defaultOn;
    stage.classList.toggle('motion-on', moving);
    const label = moving ? 'Pause' : 'Play';
    playButton.setAttribute('aria-label', label + ' card motion');
    playButton.innerHTML = icon(moving ? 'pause' : 'play') + '<span>' + label + '<span class="long-label"> motion</span></span>';
    if (!moving) {
      resetTilt();
      artwork.stop();
    } else if (current >= 0 && cards[current].classList.contains('landed')) {
      artwork.show(strands[current],links[current]);
    }
  }
  playButton.onclick = () => {
    preference = moving ? 'off' : 'on';
    try { localStorage.setItem(preferenceKey, preference); } catch { /* Current page only. */ }
    syncMotion();
  };
  motion.addEventListener('change', syncMotion);
  syncMotion();
  deck.innerHTML = strands.map((s,i) => `
    <article class="card" data-index="${i}" style="--tone:${s.color}">
      <div class="face">
        <a href="${href(s)}" draggable="false" class="card-link">
          <span class="card-art">${poster(s)}</span>
          <span class="symbol">${icon(s.icon)}</span>
          <div class="caption">
            <h2>${s.code}</h2>
            <p>${s.name}</p>
            <span class="open-card">Explore strand ${icon('go')}</span>
          </div>
        </a>
        ${heart(s)}
      </div>
    </article>`).join('');
  const cards = $$('.card', deck);
  const links = $$('.card-link', deck);
  const hearts = $$('.heart', deck);
  $('#dots').innerHTML = strands.map((s,i) => `<button aria-label="Show ${s.code}" title="${s.code}" data-index="${i}"></button>`).join('');
  const dots = $$('#dots button');
  $('.controls').hidden = $('.wheel-links').hidden = false;

  // The wheel sets scale and depth. Only the final card gets the landing shake.
  function land(direction) {
    deck.style.setProperty('--swing', direction || 1);
    cards[current].classList.add('landed');
    if (moving) artwork.show(strands[current],links[current]);
  }
  function liftOff() {
    artwork.stop(true);
    cards[current].classList.remove('landed');
    resetTilt();
  }

  function select(i) {
    const active = strands[i];
    const focusOnCard = deck.contains(document.activeElement);
    current = i;
    stage.style.setProperty('--accent',active.color);
    cards.forEach((card,j) => {
      const front = i === j;
      card.classList.toggle('front', front);
      links[j].tabIndex = hearts[j].tabIndex = front ? 0 : -1;
      links[j].setAttribute('aria-label', (front ? 'Explore ' : 'Show ') + strands[j].code);
      dots[j].setAttribute('aria-pressed',front);
    });
    if (focusOnCard) stage.focus({preventScroll:true});
  }

  // Map a fractional circular index onto the front arc. The far side
  // crosses behind the deck at zero opacity, so wrapping is seamless.
  function paint() {
    const index = wrap(Math.round(position));
    if (current !== index) select(index);
    for (const [i,card] of cards.entries()) {
      const d = offset(i - position);
      const a = Math.abs(d);
      const t = Math.min(1, a);
      // Ease into the larger center pose continuously, including mid-drag.
      const focus = (1-t)**2 * (1+2*t);
      const depth = .80 + .31*focus - .13*Math.max(0, a-1);
      const x = Math.sign(d) * (.92*t + .687*Math.max(0,a-1));
      const style = card.style;
      style.transform = `translateX(${x*100}%) translateY(${a*1.3}%) perspective(1150px) rotateY(${d*13}deg) rotateZ(${d*4}deg) scale(${depth})`;
      style.zIndex = 100 - Math.round(a*25);
      const fade = 1 - .14 * Math.min(2,a);
      style.opacity = fade * Math.max(0,Math.min(1,(2.8-a)*1.35));
      style.setProperty('--shade', Math.min(.63, a*.185));
      card.inert = a > 2.5;
      card.setAttribute('aria-hidden', a > 2.5);
    }
  }
  function settled() {
    const s = strands[current];
    $('#announcement').textContent = `${s.code}, ${s.name}. ${current+1} of ${n}.`;
    history.replaceState({...history.state, strand:s.id}, '');
    viewed.add(s.id);
    if (viewed.size === n && !completed) {
      completed = true;
      UI.notify('Orbit complete! You found all seven strands.');
      UI.celebrate();
    }
  }
  function go(destination, spin = false) {
    cancelAnimationFrame(frame);
    liftOff();
    target = Math.round(destination);
    const start = position;
    const time = performance.now();
    let landed = false;
    const duration = spin ? 1550 : Math.min(680, 365 + 65*Math.abs(target-start));
    function animate(now) {
      const t = !moving ? 1 : Math.min(1, Math.max(0,(now-time)/duration));
      const easing = spin ? 1-(1-t)**3 : 1-(1-t)**3.5 * Math.cos(t*2.5);
      position = start + (target-start)*easing;
      paint();
      if (!landed && Math.abs(target-position) < .055) {
        land(Math.sign(target-start));
        landed = true;
      }
      if (t < 1) frame = requestAnimationFrame(animate);
      else settled();
    }
    frame = requestAnimationFrame(animate);
  }
  function step(direction) {
    go((Math.abs(target-position)>2 ? Math.round(position) : target) + direction);
  }
  const pick = i => go(position + offset(i-position));
  $('#prev').onclick = () => step(-1);
  $('#next').onclick = () => step(1);
  $('#random').onclick = () => go(Math.round(position) + n + 1 + Math.floor(Math.random()*(n-1)), true);
  dots.forEach((dot,i) => dot.onclick = () => pick(i));
  window.addEventListener('keydown', e => {
    if ($('#strand-container').hidden || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('details, input, textarea')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowLeft' ? -1 : 1);
    }
    if (e.key === 'Enter' && e.target === stage) links[current].click();
  });
  let swallowed = false;
  deck.addEventListener('click', e => {
    if (swallowed && e.detail) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const link = e.target.closest('.card-link');
    if (!link) return;
    const i = links.indexOf(link);
    if (i !== current || Math.abs(position-Math.round(position))>.08) {
      e.preventDefault();
      pick(i);
    }
  }, true);

  function resetTilt() {
    deck.style.removeProperty('--rx');
    deck.style.removeProperty('--ry');
    deck.style.removeProperty('--shine');
  }
  deck.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    swallowed = false;
    if (e.target.closest('button')) return;
    const unit = cards[current].offsetWidth*.87;
    drag = {id:e.pointerId, start:e.clientX, last:e.clientX, time:e.timeStamp, unit, speed:0};
  });
  window.addEventListener('pointermove', e => {
    if (!drag) {
      if (e.pointerType !== 'mouse' || !moving || $('#strand-container').hidden) return;
      if (!e.target.closest('.front .face')) return resetTilt();
      const rect = cards[current].getBoundingClientRect();
      const u = (e.clientX-rect.x)/rect.width, v = (e.clientY-rect.y)/rect.height;
      deck.style.setProperty('--rx', (0.5-v)*6 + 'deg');
      deck.style.setProperty('--ry', (u-.5)*7 + 'deg');
      deck.style.setProperty('--shine', u*100+'%');
      return;
    }
    if (drag.id !== e.pointerId) return;
    const dx = e.clientX-drag.start;
    if (!swallowed && Math.abs(dx)<7) return;
    if (!swallowed) {
      cancelAnimationFrame(frame);
      drag.origin = position;
      deck.setPointerCapture(e.pointerId);
      deck.classList.add('dragging');
      swallowed = true;
      liftOff();
    }
    const dt = Math.max(1,e.timeStamp-drag.time);
    drag.speed = .4*drag.speed + .6*(drag.last-e.clientX)/dt;
    drag.time = e.timeStamp;
    drag.last = e.clientX;
    position = drag.origin - dx/drag.unit;
    paint();
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (swallowed) {
      const speed = e.timeStamp-drag.time<95 && e.type==='pointerup' ? drag.speed : 0;
      let end = Math.round(position + Math.max(-1.6, Math.min(1.6, speed*140/drag.unit)));
      const delta = position - drag.origin;
      if (end === Math.round(drag.origin) && Math.abs(delta)>.23) end += Math.sign(delta);
      go(end);
    }
    deck.classList.remove('dragging');
    drag = null;
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  deck.addEventListener('pointerleave', resetTilt);
  paint();
  land(1);
  settled();
}

function setupCatalog(strands) {
  const panel = $('#catalog');
  const hero = $('#strand-container');
  const lookup = id => strands.find(s => s.id === id);
  const requested = new URLSearchParams(location.search).get('compare');
  if (requested && !history.state?.imported) {
    const ids = [...new Set(requested.split(','))].filter(lookup).slice(0,3);
    if (ids.length) save('compare',ids);
    history.replaceState({...history.state, imported:true}, '');
  }
  let view, query = '';
  function tile(s) {
    return `<article class="tile" style="--tone:${s.color}">
      <a class="cover" href="${href(s)}">${poster(s)}<strong>${s.code}</strong></a>
      ${heart(s)}
      <div class="tile-info"><h2>${s.name}</h2>
      <div class="actions">${compareButton(s)}<a class="round" href="${href(s)}" aria-label="Explore ${s.code}">${icon('go')}</a></div></div>
    </article>`;
  }
  function renderGrid() {
    const favorites = read('favorites');
    const list = strands.filter(s => (view !== 'favorites' || favorites.includes(s.id)) &&
      [s.name,s.code,s.id,...s.traits,...s.skills,...s.paths.flatMap(p=>[p.course,p.career])].join(' ').toLowerCase().includes(query.toLowerCase().trim()));
    $('#list').innerHTML = list.length ? list.map(tile).join('') : `<div class="empty">
      ${icon(view==='favorites'?'heart':'search')}
      <h2>${view==='favorites'?'No favorites yet':'No matching strands'}</h2>
      <p>${view==='favorites'?'Tap the heart on a card to keep it here.':'Try a strand name, skill or career.'}</p>
      ${view==='favorites'?'<a class="primary" href="#all">Browse all strands</a>':'<button class="secondary" id="clear">Clear search</button>'}
    </div>`;
    if ($('#clear')) $('#clear').onclick = () => { query = $('#search').value = ''; renderGrid(); $('#search').focus(); };
    const count = read('compare').length;
    $('.compare-link').hidden = count === 0;
    $('.compare-link span').textContent = `Compare (${count}/3)`;
  }
  function renderComparison() {
    const chosen = read('compare').map(lookup);
    $('#picker').innerHTML = strands.map(s => `<button data-compare="${s.id}" class="secondary" style="--tone:${s.color}" aria-pressed="${chosen.includes(s)}">
      ${icon(chosen.includes(s)?'check':'plus')}${s.code}</button>`).join('');
    const section = $('#comparison');
    section.style.setProperty('--cols', Math.max(1,chosen.length));
    section.innerHTML = chosen.length ? chosen.map(s => `<article style="--tone:${s.color}" class="column">
      <a class="cover" href="${href(s)}">${poster(s)}<strong>${s.code}</strong></a>
      <div class="column-body">
        <h2>${s.name}</h2>
        <h3>Good for</h3><p>${s.traits.join(' · ')}</p>
        <h3>Sample subjects</h3><p>${s.subjects.grade12.firstSemester.join(' · ')}</p>
        <h3>Try it out</h3><p>${s.project}</p>
        <h3>College → Career</h3>
        ${s.paths.map(p=>`<p>${p.course} → ${p.career}</p>`).join('')}
        <a class="secondary" href="${href(s)}">Explore ${s.code} ${icon('go')}</a>
      </div></article>`).join('') : `<div class="empty">${icon('compare')}<h2>Pick your first strand above</h2><p>Add another to see how their subjects and careers differ.</p></div>`;
    $('#compare-status').textContent = `${chosen.length} of 3 selected`;
    $('#clear-picks').hidden = !chosen.length;
  }
  function route() {
    const hash = location.hash.slice(1);
    view = ['all','favorites','compare'].includes(hash) ? hash : 'explore';
    hero.hidden = view !== 'explore';
    panel.hidden = !hero.hidden;
    UI.selectTab(view === 'all' ? 'explore' : view);
    const title = {all:'All strands', favorites:'Favorites', compare:'Compare strands', explore:'Explore strands'}[view];
    document.title = title + ' · RhoadMap';
    panel.innerHTML = '';
    query = '';
    if (hero.hidden) {
      panel.innerHTML = `<a class="back" href="#wheel">${icon('back')}Back to the wheel</a>
        <div class="section-head"><h1>${title}</h1>
        ${view==='compare'?'':`<a class="primary compare-link" href="#compare">${icon('compare')}<span></span></a>`}</div>`;
      if (view === 'compare') {
        panel.insertAdjacentHTML('beforeend', `<p>Choose up to three strands. Tap a selected strand to remove it.</p>
          <div id="picker" class="actions"></div><div class="selection"><span id="compare-status" role="status"></span>
          <button id="clear-picks">Clear all</button></div><div id="comparison"></div>`);
        $('#clear-picks').onclick = () => save('compare',[]);
        renderComparison();
      } else {
        panel.insertAdjacentHTML('beforeend', `${view==='all'?`<label class="search">${icon('search')}<input type="search" id="search" aria-label="Search strands" placeholder="Strand, skill or career"></label>`:''}<div id="list" class="grid"></div>`);
        if ($('#search')) $('#search').oninput = e => { query = e.target.value; renderGrid(); };
        renderGrid();
      }
    }
    if (hash === 'faq' || hash === 'guides-resources') $('#faq').scrollIntoView();
    else window.scrollTo(0,0);
  }
  function refreshView() {
    const {compare, fav} = document.activeElement?.dataset || {};
    if (view==='compare') renderComparison();
    if (view==='all' || view==='favorites') renderGrid();
    const focus = compare ? $(`[data-compare="${compare}"]`,panel) :
      fav ? $(`[data-fav="${fav}"]`,panel) || $('.heart, .empty a',panel) : null;
    focus?.focus({preventScroll:true});
  }
  panel.onclick = e => {
    const button = e.target.closest('[data-compare]');
    if (button) toggleCompare(button.dataset.compare);
  };
  window.addEventListener('hashchange', route);
  window.addEventListener('listchange', refreshView);
  window.addEventListener('pageshow', e => {if (e.persisted) refreshView();});
  route();
}

UI.catalog().then(strands => {
  setupWheel(strands);
  setupCatalog(strands);
}).catch(UI.error);
