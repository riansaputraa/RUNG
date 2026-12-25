// Due dates are local calendar days. Practising a known card twice in a day
// should never skip its next scheduled review.
const recall = (() => {
  const gaps = [1, 3, 7, 14, 30];
  function dateKey(offset = 0) {
    const now = new Date();
    now.setDate(now.getDate() + offset);
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map(n => String(n).padStart(2, '0')).join('-');
  }
  function status(record, today = dateKey()) {
    if (!record) return 'new';
    if (!record.level) return 'again';
    return record.due <= today ? 'due' : 'known';
  }
  function rate(previous, remembered) {
    if (!remembered) return { level: 0, due: dateKey() };
    if (status(previous) === 'known') return previous;
    const level = Math.min((previous?.level || 0) + 1, gaps.length);
    return { level, due: dateKey(gaps[level - 1]) };
  }
  function queue(keys, records, filter = 'all') {
    const today = dateKey();
    const groups = { again: [], due: [], new: [], known: [] };
    for (const key of keys) groups[status(records[key], today)].push(key);
    groups.due.sort((a, b) => records[a].due.localeCompare(records[b].due));
    if (filter === 'due') return groups.again.concat(groups.due);
    if (filter === 'fresh') return groups.new;
    return groups.again.concat(groups.due, groups.new, groups.known);
  }
  return { dateKey, status, rate, queue };
})();
