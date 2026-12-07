/* Scheduling is deliberately independent of rendering and exam grading. */
(() => {
  'use strict';
  const DAY = 86400000;
  const weights = {security:30, resilience:26, performance:24, cost:20};
  function record(previous, correct, assisted, now) {
    const old = previous || {};
    const spaced = !old.lastSuccessAt || now - old.lastSuccessAt >= DAY;
    const success = correct && !assisted;
    const streak = success ? Math.min(5, (old.streak || 0) + (spaced ? 1 : 0)) : 0;
    const interval = success ? [1,1,3,7,14,30][streak] * DAY : 10 * 60000;
    return {
      ...old, correct, assisted, attempts:(old.attempts || 0) + 1,
      successes:(old.successes || 0) + Number(success), streak,
      lastAt:now, lastSuccessAt:success && spaced ? now : old.lastSuccessAt,
      dueAt:success && !spaced && old.dueAt ? old.dueAt : now + interval
    };
  }
  function status(card, now = Date.now()) {
    if (!card) return 'new';
    if ((card.dueAt || card.lastAt || 0) <= now) return 'due';
    return card.streak >= 3 ? 'retained' : 'learning';
  }
  function select(pool, mastery, count, now = Date.now(), random = Math.random) {
    const domain = {};
    for (const q of pool) {
      const card = mastery[q.id];
      if (card) {
        domain[q.domain] ||= {seen:0, right:0};
        domain[q.domain].seen++;
        domain[q.domain].right += Number(card.correct && !card.assisted);
      }
    }
    const rank = q => {
      const card = mastery[q.id], d = domain[q.domain];
      const weakness = d ? 1 - d.right / d.seen : 0.5;
      return weakness * 3 + (weights[q.domain] || 20) / 30 +
        (card && !card.correct ? 2 : 0) + random() * 0.6;
    };
    const ranked = pool.map(q => ({q, score:rank(q)}));
    const sorted = list => list.sort((a,b) => b.score-a.score);
    const due = sorted(ranked.filter(({q}) => status(mastery[q.id],now)==='due'));
    const unseen = sorted(ranked.filter(({q}) => !mastery[q.id]));
    const rest = sorted(ranked.filter(({q}) => mastery[q.id] && status(mastery[q.id],now)!=='due'));
    const result = [], used = new Set(), target = Math.min(count,pool.length);
    const take = (items,n) => {for (const {q} of items) {if(n<=0)break;if(!used.has(q.id)){result.push(q);used.add(q.id);n--;}}};
    // Keep new material in the mix even when there is a large review backlog.
    take(due,Math.ceil(target*0.5));
    take(unseen,Math.ceil(target*0.3));
    take(due,target-result.length);
    take(rest,target-result.length);
    take(unseen,target-result.length);
    return result;
  }
  window.CloudSprintLearning = {DAY, record, status, select};
})();
