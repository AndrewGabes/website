const test = require('node:test');
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {join} = require('node:path');
const {strands} = require('../data/strands.json');
const {questions} = require('../data/quiz.json');
const rank = require('../js/scoring.js');

const ids = strands.map(s=>s.id).sort();
const answersFor = id => questions.map(q=>[q.choices.findIndex(c=>c.strands[0]===id)]);

test('Every roadmap has an image, four terms and three career paths', () => {
  assert.deepEqual(ids,['abm','gas','he','humss','ict','maritime','stem']);
  for (const s of strands) {
    assert.ok(existsSync(join(__dirname,'..',s.backgroundImage)));
    assert.ok(existsSync(join(__dirname,'..',s.sceneImage)));
    assert.ok(s.project && s.description && s.skills.length && s.traits.length);
    for (const year of ['grade11','grade12']) {
      for (const term of ['firstSemester','secondSemester']) assert.ok(s.subjects[year][term].length);
    }
    assert.equal(s.paths.length,3);
    assert.ok(s.paths.every(p=>p.course && p.career && p.example));
  }
});
test('Each question gives every strand equal opportunity in both roles',()=>{
  assert.equal(questions.length,10);
  assert.equal(new Set(questions.map(q=>q.id)).size,10);
  for (const q of questions) {
    assert.ok(['checkbox','radio'].includes(q.type));
    assert.ok(q.choices.every(c=>c.strands[0]!==c.strands[1]));
    for (const slot of [0,1]) assert.deepEqual(q.choices.map(c=>c.strands[slot]).sort(),ids);
  }
});
test('All seven strands can rank first, including HE and Maritime',()=>{
  for(const id of ids) {
    const result = rank(strands,questions,answersFor(id));
    assert.equal(result[0].strand.id,id);
    assert.equal(result[0].share,75);
    assert.ok(result[2].points > 0);
  }
});
test('Multi-select preserves question weight and retakes are deterministic',()=>{
  const picks = questions.map(q=>q.type==='radio'?[1]:[0,3,6]);
  const result = rank(strands,questions,picks);
  assert.equal(result.reduce((sum,row)=>sum+row.points,0),120);
  assert.deepEqual(rank(strands,questions,picks),result);
  const tie = rank(strands,[questions[0]],[[0,2]]);
  assert.equal(tie[0].share,tie[1].share);
  assert.equal(tie[0].strand.code,'ABM');
});
test('Reject skipped, repeated, excessive or multiple radio answers',()=>{
  for (const [index,selections] of [[0,[]],[0,[0,0]],[0,[0,1,2,3]],[2,[1,3]]]) {
    const answers = answersFor('stem');
    answers[index]=selections;
    assert.throws(()=>rank(strands,questions,answers),/Invalid answer count/);
  }
});
