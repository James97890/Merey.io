const $ = id => document.getElementById(id);
const slides = [...document.querySelectorAll('section:not(.mail)')];
const music = $('music');
const video = $('video');
let current = 0;
let opened = false;
music.volume = 0.5;

// обёртка, чтобы на маленьком экране ничего не обрезалось
slides.forEach(s => {
  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(...s.childNodes);
  s.appendChild(wrap);
  $('dots').appendChild(document.createElement('i'));
});
$('nav').style.display = 'none';

/* ---------- музыка и видео ---------- */
function playMusic() {
  if (video.paused && !document.hidden) music.play().catch(() => {});
}
// музыка включается от любого нажатия
document.addEventListener('click', playMusic);

video.addEventListener('play', () => { music.pause(); $('vinyl').classList.add('spin'); });
['pause', 'ended'].forEach(name => video.addEventListener(name, () => {
  $('vinyl').classList.remove('spin');
  if (opened) playMusic();
}));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { music.pause(); video.pause(); }
  else if (opened) playMusic();
});

/* ---------- экраны ---------- */
function show(n) {
  current = n;
  slides.forEach((s, i) => {
    s.classList.toggle('active', i === n);
    s.querySelectorAll('.reveal').forEach(el => el.classList.toggle('show', i === n));
    if (i === n) s.scrollTop = 0;
  });
  [...$('dots').children].forEach((d, i) => d.classList.toggle('on', i === n));
  $('back').disabled = n === 0;
  $('next').textContent = n === slides.length - 1 ? 'Қайтадан ↺' : 'Келесі →';

  // play() вызывается прямо из нажатия, иначе iPhone не даст включить звук
  if (slides[n].contains(video)) {
    music.pause();
    video.currentTime = 0;
    video.play().catch(() => playMusic());
  } else if (!video.paused) {
    video.pause();
  }
}

$('envelope').addEventListener('click', () => {
  if (opened) return;
  opened = true;
  $('envelope').classList.add('opening');
  setTimeout(() => {
    $('mail').classList.add('open');
    $('nav').style.display = '';
    show(0);
  }, 700);
});

$('next').onclick = () => show((current + 1) % slides.length);
$('back').onclick = () => show(Math.max(current - 1, 0));
document.addEventListener('keydown', e => {
  if (!opened) return;
  if (e.key === 'ArrowRight') $('next').click();
  if (e.key === 'ArrowLeft') $('back').click();
});

// падающие сердечки
setInterval(() => {
  if (!opened || document.hidden) return;
  const h = document.createElement('span');
  h.className = 'heart';
  h.textContent = '♥';
  h.style.left = Math.random() * 100 + 'vw';
  h.style.fontSize = 12 + Math.random() * 16 + 'px';
  document.body.appendChild(h);
  setTimeout(() => h.remove(), 7000);
}, 700);

/* ---------- фотографии: img/1 … img/13, bg1, bg2 ---------- */
const exts = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
function findPhoto(name, done, i = 0) {
  if (i === exts.length) return;
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = () => findPhoto(name, done, i + 1);
  img.src = 'img/' + name + '.' + exts[i];
}
document.querySelectorAll('.ph').forEach(box => {
  findPhoto(box.textContent.trim(), img => {
    img.className = 'ph';
    img.alt = '';
    box.replaceWith(img);
  });
});
document.querySelectorAll('.photo-bg').forEach((section, i) => {
  findPhoto('bg' + (i + 1), img => {
    section.style.background = `linear-gradient(#3a100866,#3a100866), url("${img.src}") center/cover`;
  });
});
