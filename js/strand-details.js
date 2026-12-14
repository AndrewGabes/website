'use strict';
const { $, $$, icon, href, poster, heart, compareButton, read, toggleCompare } = UI;

function roadmap(strands) {
  const container = $('#strand-details');
  const id = new URLSearchParams(location.search).get('strand');
  const index = strands.findIndex(s => s.id === id);
  if (index < 0) {
    container.innerHTML = `<div class="empty">${icon('compass')}<h1>Strand not found</h1>
      <p>Choose a card from the wheel to start a new route.</p>
      <a class="primary" href="index.html">Explore strands ${icon('go')}</a></div>`;
    return;
  }
  const strand = strands[index], next = strands[(index+1)%strands.length];
  document.title = strand.code + ' roadmap · RhoadMap';
  container.style.setProperty('--tone',strand.color);
  container.innerHTML = `
    <a class="back" href="index.html?focus=${id}">${icon('back')}Back to the wheel</a>
    <section class="profile">
      <div class="portrait">${poster(strand)}${heart(strand)}</div>
      <div class="bio">
        <span class="eyebrow">${icon(strand.icon)} Strand roadmap</span>
        <h1>${strand.code}</h1>
        <h2>${strand.name}</h2>
        <p>${strand.description}</p>
        <div class="traits">${strand.traits.map(t=>`<span>${t}</span>`).join('')}</div>
        <div class="actions" id="add"></div>
      </div>
    </section>
    <div class="path">
      <section class="stop">
        <h2>Senior high school</h2>
        <p>A few subjects you might explore over two years.</p>
        <div class="switches actions" role="group" aria-label="School year">
          <button class="secondary" data-year="11">Grade 11</button>
          <button class="secondary" data-year="12">Grade 12</button>
        </div>
        <div id="terms" aria-live="polite"></div>
      </section>
      <section class="stop">
        <h2>Try a project</h2>
        <p class="skill-list">${strand.skills.join(' · ')}</p>
        <p>${strand.project}</p>
      </section>
      <section class="stop">
        <h2>College to career</h2>
        <p>Pick a course to see where it could lead.</p>
        <div class="switches actions" role="group" aria-label="College courses">
          ${strand.paths.map((p,i)=>`<button class="secondary" data-course="${i}">${p.course}</button>`).join('')}
        </div>
        <div id="career" aria-live="polite"></div>
      </section>
    </div>
    <div class="more">
      <p>Illustrative paths for a personal project. Actual programs and requirements vary.</p>
      <a href="${href(next)}">Next up · ${next.code} ${icon('go')}</a>
    </div>`;

  function compareActions() {
    const picked = read('compare');
    $('#add').innerHTML = compareButton(strand) + (picked.length ?
      `<a class="compare-now" href="index.html#compare">View comparison (${picked.length}) ${icon('go')}</a>` : '');
    $('#add button').onclick = () => {
      toggleCompare(strand.id);
      $('#add button').focus({preventScroll:true});
    };
  }
  function showYear(year) {
    const terms = strand.subjects['grade'+year];
    $$('[data-year]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.year===year));
    $('#terms').innerHTML = [terms.firstSemester,terms.secondSemester].map((courses,i)=>`
      <div class="term"><h3>${i ? 'Second':'First'} semester</h3>
        <ul>${courses.map(subject=>`<li>${subject}</li>`).join('')}</ul>
      </div>`).join('');
  }
  function showCourse(i) {
    $$('[data-course]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.course===i));
    const path = strand.paths[i];
    $('#career').innerHTML = `${icon('flag')}<div><h3>${path.career}</h3><p>${path.example}</p></div>`;
  }
  $$('[data-year]').forEach(b=>b.onclick=()=>showYear(b.dataset.year));
  $$('[data-course]').forEach(b=>b.onclick=()=>showCourse(b.dataset.course));
  window.addEventListener('listchange',compareActions);
  window.addEventListener('pageshow',compareActions);
  compareActions();
  showYear('11');
  showCourse('0');
}
UI.catalog().then(roadmap).catch(UI.error);
