'use strict';

// Twelve units divide evenly across 1–3 selections. Each choice allocates
// three quarters to its primary interest and one quarter to a related one.
function rankStrands(strands, questions, answers) {
  const rows = new Map(strands.map(s => [s.id, {strand:s, points:0, direct:0, reasons:[], related:[]}]));
  questions.forEach((q,i) => {
    const selected = answers[i];
    const limit = q.type === 'radio' ? 1 : 3;
    if (!selected?.length || selected.length > limit || new Set(selected).size !== selected.length) {
      throw new Error('Invalid answer count for ' + q.id);
    }
    for (const j of selected) {
      const {text, strands:[main, other]} = q.choices[j];
      const first = rows.get(main), second = rows.get(other);
      first.points += 9 / selected.length;
      first.direct += 9 / selected.length;
      first.reasons.push(text);
      second.points += 3 / selected.length;
      second.related.push(text);
    }
  });
  return [...rows.values()].sort((a,b) => b.points-a.points || b.direct-a.direct || a.strand.code.localeCompare(b.strand.code))
    .map(row => ({...row, share:100*row.points/(12*questions.length)}));
}
if (typeof module !== 'undefined') module.exports = rankStrands;
