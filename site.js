(() => {
  const root = document.documentElement;
  const choices = ['neutral', 'crew'];
  const asked = new URLSearchParams(location.search).get('words');
  let words = choices.includes(asked) ? asked : null;
  if (words) root.dataset.words = words;
  const pageLink = /^([\w-]+\.html)(#.*)?$/;
  function carryWords() {
    for (const a of document.querySelectorAll('a[href]')) {
      a.dataset.href ??= a.getAttribute('href');
      const m = pageLink.exec(a.dataset.href);
      if (m) a.setAttribute('href', words ? `${m[1]}?words=${words}${m[2] ?? ''}` : a.dataset.href);
    }
  }
  function setWords(value) {
    words = choices.includes(value) ? value : null;
    if (words) root.dataset.words = words;
    else delete root.dataset.words;
    carryWords();
    const url = new URL(location.href);
    if (words) url.searchParams.set('words', words);
    else url.searchParams.delete('words');
    try {
      history.replaceState(history.state, '', url.href);
    } catch {
    }
  }
  function wordsSwitch() {
    const form = document.querySelector('.wording-words');
    if (!form) return;
    const want = form.querySelector(`input[value="${words ?? 'rpg'}"]`);
    if (want) want.checked = true;
    for (const note of form.querySelectorAll('.words-carry')) note.hidden = false;
    form.addEventListener('change', (e) => {
      if (e.target.name === 'words') setWords(e.target.value);
    });
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !calm.matches) root.classList.add('motion');
  function arrivals() {
    if (!root.classList.contains('motion')) return;
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('in');
          seen.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    for (const el of document.querySelectorAll('.reveal, main > .spread > .page')) seen.observe(el);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('loaded')));
  }
  function gallery() {
    const strip = document.querySelector('.gallery');
    if (!strip) return;
    const picks = [...document.querySelectorAll('.gallery-picks a')];
    const slides = picks.map((a) => document.getElementById(a.dataset.href.slice(1)));
    const mark = () => {
      const showing = Math.round(strip.scrollLeft / strip.clientWidth);
      picks.forEach((a, i) => (i === showing ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    };
    picks.forEach((a, i) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        strip.scrollTo({ left: slides[i].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' });
      }),
    );
    strip.addEventListener('scroll', mark, { passive: true });
    mark();
  }
  document.addEventListener('DOMContentLoaded', () => {
    carryWords();
    wordsSwitch();
    arrivals();
    gallery();
  });
})();
