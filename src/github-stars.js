const minute = 60_000;

export const formatStars = (count, exact = false) =>
  exact || count < 1000 ? count.toLocaleString('en-US') : `${(count / 1000).toFixed(1)}k`;

export function watchStars(source, update) {
  const url = 'https://api.github.com/repos' + new URL(source).pathname;
  const key = 'stars:' + source;
  let nextCheck = 0;
  let timer;
  let stopped = false;

  const valid = count => Number.isSafeInteger(count) && count >= 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (valid(saved)) update(saved);
  } catch { /* Storage may be disabled. */ }

  async function refresh() {
    clearTimeout(timer);
    if (stopped || document.hidden) return;
    if (Date.now() >= nextCheck) {
      nextCheck = Date.now() + minute;
      try {
        const response = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
        if (response.headers.get('x-ratelimit-remaining') === '0') {
          const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000;
          if (reset) nextCheck = Math.max(nextCheck, reset + 1000);
        }
        if (response.ok) {
          const { stargazers_count: count } = await response.json();
          if (!stopped && valid(count)) {
            update(count);
            localStorage.setItem(key, JSON.stringify(count));
          }
        }
      } catch { /* Keep the last known count when offline or rate limited. */ }
    }
    clearTimeout(timer);
    if (!stopped && !document.hidden) timer = setTimeout(refresh, nextCheck - Date.now());
  }

  document.addEventListener('visibilitychange', refresh);
  refresh();
  return () => {
    stopped = true;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', refresh);
  };
}
