// The images come from the same shoot. Keep a linked photograph without JavaScript.
for (const figure of document.querySelectorAll('.location-picture')) {
  const controls = figure.querySelector('.location-switch');
  const images = [...figure.querySelectorAll('img')];
  const buttons = [...controls.querySelectorAll('button')];
  const choose = index => {
    images.forEach((image, i) => {image.hidden = i !== index});
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  };
  buttons.forEach((button,i) => button.addEventListener('click', () => choose(i)));
  controls.hidden = false;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        images[1].loading = 'eager';
        observer.disconnect();
      }
    }, {rootMargin: '200px'});
    observer.observe(figure);
  }
}

