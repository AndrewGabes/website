'use strict';
const { $, $$, icon, href, poster, heart } = UI;
const box = $('#quiz');

function setupQuiz([strands, {questions}]) {
  let index = 0;
  const answers = questions.map(() => []);
  const n = questions.length;
  const pad = i => String(i).padStart(2,'0');

  function focusTitle() {
    window.scrollTo(0,0);
    $('h1',box).focus({preventScroll:true});
  }
  function showQuestion(focus = true) {
    const q = questions[index];
    const multiple = q.type === 'checkbox';
    const chosen = answers[index];
    box.innerHTML = `
      <form class="question">
        <div class="meter">
          <span>Question ${pad(index+1)} <span>/ ${pad(n)}</span></span>
          <div class="steps" aria-hidden="true">${questions.map((_,i)=>`<i class="${i<=index?'done':''}"></i>`).join('')}</div>
        </div>
        <h1 tabindex="-1" id="question">${q.question}</h1>
        <p id="instructions">${multiple?'Choose up to three answers.':'Choose one answer.'}</p>
        <div class="options" role="group" aria-labelledby="question" aria-describedby="instructions">
          ${q.choices.map((choice,i)=>{
            const strand = strands.find(s=>s.id === choice.strands[0]);
            return `<label class="option" style="--tone:${strand.color}">
              <input type="${q.type}" name="pick" value="${i}" ${chosen.includes(i)?'checked':''}>
              ${poster(strand)}
              <span>${choice.text}</span>
              <span class="indicator">${icon('check')}</span>
            </label>`;
          }).join('')}
        </div>
        <div class="quiz-actions">
          ${index?`<button class="back" type="button" id="previous">${icon('back')}Back</button>`:
            `<a class="back" href="index.html">${icon('back')}Exit quiz</a>`}
          <span class="chosen" role="status"></span>
          <button type="submit" class="primary" id="continue">${index===n-1?'See matches':'Next'} ${icon('go')}</button>
        </div>
      </form>`;
    function update() {
      const selected = $$('.option input:checked').map(el=>Number(el.value));
      answers[index] = selected;
      $('#continue').disabled = selected.length===0;
      if (multiple) {
        $$('.option input').forEach(el=>el.disabled=!el.checked && selected.length>=3);
        $('.chosen').textContent = selected.length === 3 ? '3 selected · Uncheck one to swap' : `${selected.length} / 3 selected`;
      }
    }
    update();
    $('form',box).onchange = update;
    if (index) $('#previous').onclick = () => {index--; showQuestion();};
    $('form',box).onsubmit = e => {
      e.preventDefault();
      if (!answers[index].length) return;
      if (index === n-1) showResults();
      else { index++; showQuestion(); }
    };
    if (focus) focusTitle();
  }
  function showResults() {
    const ranking = rankStrands(strands, questions, answers);
    const best = ranking.slice(0,3);
    box.innerHTML = `<div class="results">
      <h1 tabindex="-1">Your top <span class="gradient">matches</span></h1>
      <p>For fun, here’s how your points split across seven strands.</p>
      <div class="matches">
      ${best.map(({strand:s, share, reasons, related, points}, i) => {
        const names = (reasons.length ? reasons : related).slice(0,2).map(r=>`“${r}”`).join(' and ');
        const rank = best.findIndex(r=>r.points===points)+1;
        const tie = ranking.filter(r=>r.points===points).length>1;
        const pct = Math.round(share * 10)/10;
        return `<article class="tile" style="--tone:${s.color}">
          <a href="${href(s)}" class="cover">${poster(s)}<strong>${s.code}</strong></a>
          ${heart(s)}
          <div class="tile-info">
            <h2>${s.name}</h2>
            <div class="score"><span>${tie?'Tied · ':''}#${rank} match</span><b>${pct}%</b></div>
            <div class="track"><div style="width:${share}%"></div></div>
            <p>${reasons.length?'You picked':'Also connected to'} ${names}. Try ${s.skills[0].toLowerCase()}.</p>
            <a class="secondary" href="${href(s)}">Explore ${s.code} ${icon('go')}</a>
          </div>
        </article>`;
      }).join('')}
      </div>
      <p class="method">Each question is worth one point, split evenly across your picks. Each pick gives 75% to its main strand and 25% to a related one. Ties favor direct matches, then alphabetical order.</p>
      <div class="actions">
        <button class="secondary" id="restart">Retake quiz</button>
        <button class="primary" id="compare-results">${icon('compare')}Compare these three</button>
      </div>
    </div>`;
    $('#restart').onclick = () => {
      index=0;
      answers.forEach((_,i)=>answers[i]=[]);
      showQuestion();
    };
    $('#compare-results').onclick = () => {
      const ids = best.map(row=>row.strand.id);
      location.href = `index.html?compare=${ids.join(',')}#compare`;
    };
    focusTitle();
    UI.celebrate();
  }
  showQuestion(false);
}
Promise.all([UI.catalog(), UI.load('quiz')]).then(setupQuiz).catch(UI.error);
