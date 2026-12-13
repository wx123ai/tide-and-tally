// A tiny seeded random source so screenshot scenes and tests are repeatable,
// while ordinary play seeds itself from the clock.

export function makeRandom(seed) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  return {
    next,
    range: (a, b) => a + next() * (b - a),
    int: (a, b) => Math.floor(a + next() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
  };
}

export function seedFromQuery() {
  const q = new URLSearchParams(location.search);
  const raw = q.get('seed');
  return raw === null ? (Date.now() % 2147483647) : (parseInt(raw, 10) || 1);
}
