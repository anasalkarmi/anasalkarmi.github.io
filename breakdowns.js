/* Project stills, with the film and all source notes available without scripting. */
(() => {
  'use strict';
  const ar = document.documentElement.lang === 'ar';
  const dir = ar ? -1 : 1;
  const nth = number => String(number).replace(/\d/g, n => ar ? '٠١٢٣٤٥٦٧٨٩'[Number(n)] : n);
  const padded = number => nth(String(number).padStart(2, '0'));
  const dialog = document.querySelector('.sb-dialog');
  const holder = dialog && dialog.querySelector('.sb-modal');
  const opener = ar ? 'تكبير الصورة' : 'Enlarge slide';
  const close = ar ? 'إغلاق' : 'Close';
  const albums = new Map();
  let active, target, origin, scrollYBefore;
  const picker = document.querySelector('.sb-picker');
  const language = document.querySelector('[data-other-language]');
  const setLanguageLink = () => {
    if (!language) return;
    const link = new URL(language.href);
    link.hash = location.hash;
    language.href = link.href;
  };
  setLanguageLink();
  window.addEventListener('hashchange', setLanguageLink);
  if (picker) {
    document.addEventListener('click', e => {
      if (!picker.contains(e.target) || e.target.closest('a')) picker.open = false;
    });
    picker.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        picker.open = false;
        picker.querySelector('summary').focus();
      }
    });
    picker.addEventListener('focusout', e => {
      if (e.relatedTarget && !picker.contains(e.relatedTarget)) picker.open = false;
    });
  }
  const openViewer = (album, start) => {
    if (!dialog || !dialog.showModal || dialog.open) return false;
    active = album;
    origin = start;
    scrollYBefore = window.scrollY;
    const panel = album.el.cloneNode(true);
    panel.removeAttribute('id');
    panel.classList.remove('sb-hero','sb-card','sb-inside');
    panel.classList.add('sb-full');
    holder.replaceChildren(panel);
    target = attach(panel, true, album.index);
    dialog.setAttribute('aria-label', album.el.getAttribute('aria-label'));
    dialog.showModal();
    document.documentElement.classList.add('sb-locked');
    dialog.scrollTop = 0;
    return true;
  };
  if (dialog) {
    dialog.querySelector('.sb-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('sb-locked');
      if (active && target) active.show(target.index, false);
      holder.replaceChildren();
      if (origin && origin.isConnected) origin.focus({preventScroll:true});
      if (Math.abs(window.scrollY - scrollYBefore)>1) window.scrollTo({top:scrollYBefore,behavior:'instant'});
      origin = target = active = null;
    });
    dialog.addEventListener('keydown', e => {
      if (target && !e.defaultPrevented) target.keyboard(e);
    });
  }
  function attach(el, modal = false, initial = 0) {
    const slides = JSON.parse(el.querySelector('.sb-data').textContent);
    const get = s => el.querySelector('.sb-' + s);
    const photo = get('photo'), img = photo.querySelector('img'), row = get('controls');
    const bars = [...el.querySelectorAll('.sb-bar')];
    const name = get('head').querySelector('h2').textContent;
    const label = modal ? close : opener;
    const count = slides.length;
    const album = { el, index:initial, show, keyboard };
    let swipe, ignoreUntil = 0, token = 0;
    function draw(i, animate) {
      const q = slides[i];
      photo.href = q.src;
      img.alt = q.alt;
      photo.title = label;
      photo.setAttribute('aria-label', label + ' · ' + name + ' · ' + q.alt);
      img.src = q.src;
      get('note').textContent = q.text;
      get('no').querySelector('b').textContent = padded(i+1);
      get('assist').textContent = nth(i+1) + (ar ? ' من ' : ' of ') + nth(count) + '. ';
      bars.forEach((bar, j) => bar.setAttribute('aria-pressed', String(i===j)));
      if (animate && img.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        img.animate([{opacity:.62},{opacity:1}], {duration:155, easing:'ease-out'});
      }
    }
    function show(i, animate = true) {
      const next = (i+count)%count;
      const update = ++token;
      album.index = next;
      if (!animate || img.getAttribute('src') === slides[next].src) {
        el.removeAttribute('aria-busy');
        draw(next,false);
        return;
      }
      const ahead = new Image();
      el.setAttribute('aria-busy','true');
      const paint = () => {
        if (token !== update) return;
        el.removeAttribute('aria-busy');
        draw(next,true);
      };
      ahead.onload = paint;
      ahead.onerror = () => {
        if (token !== update) return;
        el.removeAttribute('aria-busy');
        album.index = Math.max(0,slides.findIndex(q=>q.src===img.getAttribute('src')));
        get('assist').textContent = ar ? 'تعذّر تحميل الصورة. أعد المحاولة.' : 'Unable to load the slide. Try again.';
      };
      ahead.src = slides[next].src;
    }
    function go(change) { show(album.index+change); }
    function keyboard(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      if (e.key==='ArrowRight') go(dir);
      else if (e.key==='ArrowLeft') go(-dir);
      else if (e.key==='Home') show(0);
      else if (e.key==='End') show(count-1);
      else return;
      e.preventDefault();
      if (e.target.classList.contains('sb-bar')) bars[album.index].focus({preventScroll:true});
    }
    if (!modal) el.addEventListener('keydown',keyboard);
    get('prev').addEventListener('click',()=>go(-1));
    get('next').addEventListener('click',()=>go(1));
    bars.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
    if (modal) get('open').hidden = true;
    else get('open').addEventListener('click',e=>{
      if (!openViewer(album,e.currentTarget)) location.href = photo.href;
    });
    photo.addEventListener('dragstart',e=>e.preventDefault());
    photo.addEventListener('pointerdown',e=>{
      if (!e.isPrimary || e.button!==0) {swipe = null;return;}
      swipe = {x:e.clientX,y:e.clientY,id:e.pointerId};
      if (photo.setPointerCapture) photo.setPointerCapture(e.pointerId);
    });
    photo.addEventListener('pointercancel',()=>{swipe=null;});
    photo.addEventListener('pointerup',e=>{
      if (!swipe || e.pointerId!==swipe.id) return;
      const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
      swipe=null;
      if (Math.abs(dx)>36 && Math.abs(dx)>1.45*Math.abs(dy)) {
        ignoreUntil = performance.now()+400;
        go(dx<0?dir:-dir);
      }
    });
    photo.addEventListener('click',e=>{
      if (e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
      if (performance.now()<ignoreUntil && e.detail) { e.preventDefault(); return; }
      if (modal) {e.preventDefault();dialog.close();}
      else if (openViewer(album,photo)) e.preventDefault();
    });
    row.hidden=false;
    if (modal) {img.loading='eager';draw(initial,false);}
    return album;
  }
  document.querySelectorAll('.sb-album').forEach(el=>albums.set(el.id,attach(el)));
})();
