(() => {
  'use strict';
  const arabic = document.documentElement.lang === 'ar';
  const filters = document.querySelector('.pf-filters');
  if (filters) {
    const buttons = [...filters.querySelectorAll('[data-filter]')];
    const cards = [...document.querySelectorAll('#projects [data-group]')];
    function choose(type) {
      if (!buttons.some(b => b.dataset.filter === type)) type = 'all';
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === type)));
      cards.forEach(c => { c.hidden = type !== 'all' && c.dataset.group !== type; });
    }
    const restore = () => choose(location.hash.slice(1));
    buttons.forEach(b => b.addEventListener('click', () => {
      choose(b.dataset.filter);
      const url = new URL(location.href);
      url.hash = b.dataset.filter === 'all' ? '' : b.dataset.filter;
      history.replaceState(null, '', url);
    }));
    addEventListener('hashchange', restore);
    restore();
    filters.hidden = false;
  }
  const copy = document.querySelector('[data-copy]');
  if (copy) {
    const field = document.querySelector('.pf-url');
    const feedback = document.querySelector('.pf-feedback');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(field.value);
        field.hidden = true;
        feedback.textContent = arabic ? 'نُسخ رابط العمل.' : 'Project link copied.';
      } catch {
        field.hidden = false;
        field.focus();
        field.select();
        feedback.textContent = arabic ? 'انسخ الرابط المحدّد أدناه.' : 'Copy the selected link below.';
      }
    });
    copy.hidden = false;
  }
})();
