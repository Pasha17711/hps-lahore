const menu = document.querySelector('#mobileMenu');
const toggle = document.querySelector('#menuBtn');
toggle.addEventListener('click', () => {
  menu.showModal();
  toggle.setAttribute('aria-expanded', 'true');
});
menu.addEventListener('click', event => {
  if (event.target.closest('a,button') || event.clientX < menu.getBoundingClientRect().left) menu.close();
});
menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
matchMedia('(min-width:1021px)').addEventListener('change', e => { if (e.matches) menu.close(); });

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Move the view through the arch a little, keeping the frame and controls steady.
function followPointer(gallery) {
  const pointer = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const scene = gallery.querySelector('.gallery-scene');
  function rest() {
    scene.style.removeProperty('scale');
    scene.style.removeProperty('translate');
  }
  gallery.addEventListener('pointermove', event => {
    if (!pointer.matches || event.pointerType !== 'mouse') return;
    const bounds = gallery.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    scene.style.scale = '1.05';
    scene.style.translate = `${-4 * x}% ${-4 * y}%`;
  });
  gallery.addEventListener('pointerleave', rest);
  pointer.addEventListener('change', rest);
}

// Use the same keyboard and swipe controls in both photo viewers.
function photoControls(viewer, move) {
  viewer.addEventListener('keydown', event => {
    if (event.target.matches('video')) return;
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
  let start;
  viewer.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  viewer.addEventListener('touchend', event => {
    if (!start) return;
    const dx = start.clientX - event.changedTouches[0].clientX;
    const dy = start.clientY - event.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy))) move(Math.sign(dx));
    start = null;
  });
}

const gallery = document.querySelector('.gallery');
if (gallery) {
  const photos = [...gallery.querySelectorAll('img[data-title]')];
  const [back, next] = gallery.querySelectorAll('.gallery-tools > button');
  const thumbs = [...gallery.querySelectorAll('.photo-index button')];
  thumbs.forEach((b,i)=>b.addEventListener('click',()=>slide(i-current)));
  let current = 0;
  function slide(direction) {
    current = (current + direction + photos.length) % photos.length;
    photos.forEach((photo, i) => {
      thumbs[i].setAttribute('aria-pressed',String(current === i));
      photo.classList.toggle('current', i === current);
      photo.setAttribute('aria-hidden', String(i !== current));
    });
    gallery.querySelector('#slideNo').textContent = String(current + 1).padStart(2, '0');
    gallery.querySelector('#slideTitle').textContent = photos[current].dataset.title;
  }
  back.addEventListener('click', () => slide(-1));
  next.addEventListener('click', () => slide(1));
  photoControls(gallery, slide);
  followPointer(gallery);

  setupAlbum();

  const cinema = document.querySelector('#cinema');
  const movie = cinema.querySelector('video');
  document.querySelector('.watch').addEventListener('click', () => {
    cinema.showModal();
    movie.play().catch(() => {}); // Native controls remain available.
  });
  cinema.addEventListener('click', e => {
    if (e.target === cinema || e.target.closest('button')) cinema.close();
  });
  cinema.addEventListener('close', () => movie.pause());

  const scenes = document.querySelector('#life-story');
  const play = scenes.querySelector('#playScenes');
  const clips = [...scenes.querySelectorAll('video')];

  function pauseClips() {
    clips.forEach(v => v.pause());
    play.textContent = 'Play campus videos';
    play.setAttribute('aria-pressed','false');
  }
  play.addEventListener('click', async () => {
    if (play.getAttribute('aria-pressed') === 'true') return pauseClips();
    play.textContent = 'Pause campus videos';
    play.setAttribute('aria-pressed','true');
    try {
      await Promise.all(clips.filter(v => v.offsetWidth).map(v => {
        if (!v.src) v.src = v.dataset.src;
        return v.play();
      }));
    } catch (error) {
      if (error.name === 'AbortError') return;
      pauseClips();
      play.textContent = 'Video unavailable. Try again';
    }
  });
  matchMedia('(max-width:760px)').addEventListener('change', pauseClips);
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pauseClips(); }).observe(scenes);

  // One opening per visit. Deep links go straight to the requested section.
  const curtains = document.querySelector('.curtains');
  function finish() {
    curtains.hidden = true;
    document.body.classList.remove('opening');
  }
  try {
    if (!reduced.matches && !location.hash && !sessionStorage.getItem('hps-courtyard-opening')) {
      sessionStorage.setItem('hps-courtyard-opening','seen');
      curtains.hidden = false;
      document.body.classList.add('opening');
      setTimeout(finish,1500);
      for (const event of ['pointerdown','keydown','wheel']) {
        window.addEventListener(event,finish,{once:true,passive:true});
      }
    }
  } catch { finish(); }

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      reveal.unobserve(entry.target);
    }
  }, {threshold:.15});
  document.querySelectorAll('.honours,#schoolFeed,.life-story-triptych,.results-strip').forEach(group => reveal.observe(group));

  const navLinks = [...document.querySelectorAll('#siteNav .links a')];
  let currentSection;
  function trackSections() {
    currentSection?.disconnect();
    const marker = Math.round(innerHeight * .3);
    currentSection = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const link = navLinks.find(item => item.hash === '#' + entry.target.id);
        if (entry.isIntersecting) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }, {rootMargin:`-${marker}px 0px -${innerHeight - marker - 1}px 0px`});
    navLinks.forEach(link => currentSection.observe(document.querySelector(link.hash)));
  }
  trackSections();
  window.addEventListener('resize', trackSections);

  const sport = document.querySelector('.story-reel video');
  const control = document.querySelector('#sportsPlay');
  const update = () => {
    control.classList.toggle('playing',!sport.paused);
    control.setAttribute('aria-label',sport.paused?'Play sports clip':'Pause sports clip');
  };
  sport.addEventListener('play',update);
  sport.addEventListener('pause',update);
  function playSport() {
    if (!sport.src) sport.src='videos/hps-life-right.mp4';
    sport.play().catch(update);
  }
  let manualPause = false;
  control.addEventListener('click',()=>{
    manualPause = !sport.paused;
    if (manualPause) sport.pause();
    else playSport();
  });
  new IntersectionObserver(([entry])=>{
    if (entry.intersectionRatio < .45) sport.pause();
    else if (!manualPause && !reduced.matches && !navigator.connection?.saveData) playSport();
  },{threshold:.45}).observe(sport);
  reduced.addEventListener('change',()=>{ if(reduced.matches) sport.pause(); });
  if (location.protocol.startsWith('http')) loadJournal().catch(()=>{}); // Keep the editorial links offline.
}

// The dated posts, three campus clips and six prints share one local viewer.
function setupAlbum() {
  const album = document.querySelector('#album');
  const photo = album.querySelector('img');
  const film = album.querySelector('video');
  const source = album.querySelector('.original-post');
  const browse = document.querySelector('#browseMedia');
  const items = [];
  let current = 0;

  function showItem(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    film.pause();
    film.hidden = !item.video;
    photo.hidden = Boolean(item.video);
    if (item.video) {
      film.poster = item.image;
      film.src = item.video;
      film.setAttribute('aria-label', item.title);
    } else {
      photo.src = item.image;
      photo.alt = item.alt;
    }
    source.hidden = !item.url;
    if (item.url) source.href = item.url;
    else source.removeAttribute('href');
    album.querySelector('.album-count').textContent = (current + 1) + ' / ' + items.length;
    album.querySelector('.t').textContent = item.title;
    album.querySelector('.d').textContent = item.description || '';
  }

  function openAt(index) {
    showItem(index);
    album.showModal();
  }

  function bindItem(trigger, index) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openAt(index);
    });
  }

  for (const link of document.querySelectorAll('#schoolFeed a, .archive .post-grid a')) {
    const image = link.querySelector('img');
    bindItem(link, items.length);
    items.push({
      image: image.src, alt: image.alt, url: link.href,
      title: link.querySelector('span').textContent,
      description: link.querySelector('time').textContent
    });
  }
  for (const result of document.querySelectorAll('.result')) {
    const index = items.findIndex(item => item.image === result.href);
    if (index !== -1) bindItem(result, index);
  }
  for (const clip of document.querySelectorAll('.life-story-panel video')) {
    items.push({
      image: clip.poster, video: clip.dataset.src,
      title: clip.nextElementSibling.textContent
    });
  }
  for (const print of document.querySelectorAll('.m-item')) {
    const image = print.querySelector('img');
    bindItem(print, items.length);
    items.push({
      image: image.src, alt: image.alt,
      title: print.querySelector('.t').textContent,
      description: print.querySelector('.d').textContent
    });
  }

  function turnPage(direction) {
    showItem(current + direction);
    if (reduced.matches) return;
    const media = film.hidden ? photo : film;
    media.animate([
      { transform: 'translateX(' + direction * 4 + '%)', opacity: .35 },
      { transform: 'none', opacity: 1 }
    ], { duration: 250, easing: getComputedStyle(album).getPropertyValue('--ease') });
  }

  browse.hidden = false;
  browse.addEventListener('click', () => openAt(0));
  const [previous, next] = album.querySelectorAll('.album-tools button');
  previous.addEventListener('click', () => turnPage(-1));
  next.addEventListener('click', () => turnPage(1));
  album.querySelector('.dismiss').addEventListener('click', () => album.close());
  album.addEventListener('click', event => {
    if (event.target === album) album.close();
  });
  album.addEventListener('close', () => film.pause());
  photoControls(album, turnPage);
}

async function loadJournal() {
  const response = await fetch('/api/instagram',{signal:AbortSignal.timeout(12000)});
  if(!response.ok) return;
  const {posts} = await response.json();
  const feed = document.querySelector('#recent .post-grid');
  if(!posts?.length || feed.contains(document.activeElement)) return;
  const links = await Promise.all(posts.map(async post=>{
    const link = document.createElement('a');
    link.href = post.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const image = document.createElement('img');
    image.alt = '';
    image.referrerPolicy = 'no-referrer';
    image.src = post.image;
    try { await image.decode(); } catch { return null; }
    const time = document.createElement('time');
    time.dateTime = post.date;
    time.textContent = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Karachi'}).format(new Date(post.date));
    const caption = document.createElement('span');
    caption.textContent = post.caption || (post.video?'Watch the reel':'View photos');
    link.append(image,time,caption);
    return link;
  }));
  const visible=links.filter(Boolean);
  if(!visible.length || feed.contains(document.activeElement)) return;
  feed.parentElement.hidden = false;
  feed.replaceChildren(...visible);
}

const form = document.querySelector('#admissionForm');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const value = id => form.querySelector('#' + id).value.trim();
    const message = ['Admission Inquiry, HPS', 'Student: ' + value('sname'), 'Grade: ' + value('grade'),
      'Parent/Guardian: ' + value('pname'), 'Phone: ' + value('phone'), 'Message: ' + (value('msg') || 'N/A')].join('\n');
    window.open('https://wa.me/923078887799?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
  });
}
