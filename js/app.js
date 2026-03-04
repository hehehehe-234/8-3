/* ============================================================
   🌹 VIP NÂNG CẤP — app.js
   Custom cursor · Particles · Entry · Wish · Confetti · Music
============================================================ */

/* ============================================================
   CUSTOM CURSOR + TRAIL
============================================================ */
const dot  = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mx = -100, my = -100, rx = -100, ry = -100;
let lastTrail = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  // Cursor trail
  const now = Date.now();
  if (now - lastTrail > 60) {
    lastTrail = now;
    const trail = document.createElement('div');
    trail.className = 'cursor-trail';
    const size = 4 + Math.random() * 4;
    trail.style.cssText = `left:${mx}px;top:${my}px;width:${size}px;height:${size}px;background:${Math.random()>.5?'var(--gold)':'var(--rose2)'};`;
    document.body.appendChild(trail);
    setTimeout(() => trail.remove(), 700);
  }
});

(function cursorLoop() {
  dot.style.left  = mx + 'px';
  dot.style.top   = my + 'px';
  rx += (mx - rx) * .14;
  ry += (my - ry) * .14;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(cursorLoop);
})();

function attachCursorHover() {
  document.querySelectorAll('button, a, input, .msg-card').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}
attachCursorHover();

/* ============================================================
   PARTICLE / PETAL CANVAS
============================================================ */
(function () {
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');

  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);

  const stars = Array.from({ length: 140 }, () => ({
    x: Math.random() * 1920,
    y: Math.random() * 1080,
    r: Math.random() * 1.3 + .2,
    a: Math.random(),
    speed: Math.random() * .004 + .001,
    phase: Math.random() * Math.PI * 2,
  }));

  const petalColors = ['#c0394b','#e05a70','#d4a854','#e8c97a','#f0a8b8','#ff6b8a'];

  // Heart shape petal
  class Petal {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x     = Math.random() * canvas.width;
      this.y     = init ? Math.random() * canvas.height * 1.2 - canvas.height * .2 : -30;
      this.size  = 4 + Math.random() * 10;
      this.vy    = .4 + Math.random() * 1.1;
      this.vx    = (Math.random() - .5) * .8;
      this.rot   = Math.random() * 360;
      this.rotV  = (Math.random() - .5) * 2.2;
      this.alpha = .15 + Math.random() * .4;
      this.color = petalColors[Math.floor(Math.random() * petalColors.length)];
      this.wave  = Math.random() * Math.PI * 2;
      this.isHeart = Math.random() > .65;
    }
    update() {
      this.y    += this.vy;
      this.x    += this.vx + Math.sin(this.wave) * .45;
      this.rot  += this.rotV;
      this.wave += .022;
      if (this.y > canvas.height + 40) this.reset();
    }
    drawHeart(ctx) {
      const s = this.size * .55;
      ctx.beginPath();
      ctx.moveTo(0, -s * .3);
      ctx.bezierCurveTo(s, -s * 1.2, s * 1.6, s * .4, 0, s);
      ctx.bezierCurveTo(-s * 1.6, s * .4, -s, -s * 1.2, 0, -s * .3);
      ctx.closePath();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot * Math.PI / 180);
      ctx.fillStyle = this.color;
      if (this.isHeart) { this.drawHeart(ctx); ctx.fill(); }
      else {
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size * .4, this.size, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  const petals = Array.from({ length: 40 }, () => new Petal());
  let frame = 0;

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const t = Date.now() * .001;
    stars.forEach(s => {
      const pulse = Math.sin(t * s.speed * 60 + s.phase) * .5 + .5;
      ctx.beginPath();
      ctx.arc(s.x % canvas.width, s.y % canvas.height, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240,220,200,${s.a * pulse * .5})`;
      ctx.fill();
    });

    const cx = canvas.width / 2, cy = canvas.height / 2;
    const rg = ctx.createRadialGradient(cx, cy*.3, 0, cx, cy, Math.max(canvas.width, canvas.height) * .7);
    rg.addColorStop(0,   'rgba(192,57,75,.05)');
    rg.addColorStop(.5,  'rgba(212,168,84,.025)');
    rg.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    frame++;
    if (frame % 24 === 0 && petals.length < 60) petals.push(new Petal());
    petals.forEach(p => { p.update(); p.draw(); });

    requestAnimationFrame(loop);
  }
  loop();
})();

/* ============================================================
   FLOATING HEARTS (DOM)
============================================================ */
(function spawnHearts() {
  const container = document.getElementById('floating-hearts');
  if (!container) return;
  const emojis = ['🌹','🌸','💕','✨','💗','🌺','💖'];
  function spawn() {
    const h = document.createElement('div');
    h.className = 'float-heart';
    h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    const dur = 9 + Math.random() * 8;
    h.style.cssText = `left:${Math.random()*100}%;font-size:${.7 + Math.random()*1.1}rem;animation-duration:${dur}s;animation-delay:${Math.random()*5}s;`;
    container.appendChild(h);
    setTimeout(() => h.remove(), (dur + 5) * 1000);
  }
  for (let i = 0; i < 12; i++) setTimeout(spawn, i * 400);
  setInterval(spawn, 3500);
})();

/* ============================================================
   COUNTDOWN TO 8/3
============================================================ */
(function initCountdown() {
  const target = new Date('2026-03-08T00:00:00');
  const wrap   = document.getElementById('countdown-boxes');
  if (!wrap) return;

  function update() {
    const now  = new Date();
    const diff = target - now;

    if (diff <= 0) {
      wrap.parentElement.innerHTML = '<div class="countdown-done">🌹 Hôm nay là 8/3! Chúc mừng các bạn! 🌹</div>';
      return;
    }

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000)  / 60000);
    const s = Math.floor((diff % 60000)    / 1000);

    const units = [{v:d,l:'ngày'},{v:h,l:'giờ'},{v:m,l:'phút'},{v:s,l:'giây'}];
    units.forEach((u, i) => {
      let box = wrap.children[i];
      if (!box) {
        box = document.createElement('div');
        box.className = 'cd-box';
        box.innerHTML = `<span class="cd-num">00</span><span class="cd-unit">${u.l}</span>`;
        wrap.appendChild(box);
      }
      const numEl = box.querySelector('.cd-num');
      const val   = String(u.v).padStart(2,'0');
      if (numEl.textContent !== val) {
        numEl.textContent = val;
        numEl.classList.remove('flip');
        void numEl.offsetWidth;
        numEl.classList.add('flip');
      }
    });
  }
  update();
  setInterval(update, 1000);
})();

/* ============================================================
   TYPEWRITER
============================================================ */
(function initTypewriter() {
  const el = document.getElementById('typewriter-text');
  if (!el) return;
  const lines = [
    'Những lời chúc chân thành nhất',
    'từ các bạn nam — Lớp 10A4',
    '🌹 Chúc mừng ngày 8/3! 🌹',
    'Luôn tỏa sáng như những vì sao ✨',
    'Hạnh phúc và yêu thương mãi mãi 💕',
  ];
  let lineIdx = 0, charIdx = 0, deleting = false;

  function tick() {
    const current = lines[lineIdx];
    if (!deleting) {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tick, 2200);
        return;
      }
      setTimeout(tick, 55);
    } else {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        lineIdx  = (lineIdx + 1) % lines.length;
        setTimeout(tick, 350);
        return;
      }
      setTimeout(tick, 28);
    }
  }
  setTimeout(tick, 800);
})();

/* ============================================================
   CONFETTI
============================================================ */
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx    = confettiCanvas ? confettiCanvas.getContext('2d') : null;
let confettiPieces   = [];
let confettiRunning  = false;

function resizeConfetti() {
  if (!confettiCanvas) return;
  confettiCanvas.width  = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeConfetti();
window.addEventListener('resize', resizeConfetti);

function launchConfetti() {
  if (!confettiCtx) return;
  confettiPieces = Array.from({ length: 100 }, () => ({
    x:  Math.random() * confettiCanvas.width,
    y: -20 - Math.random() * 80,
    vx: (Math.random() - .5) * 5,
    vy: 2 + Math.random() * 4,
    rot: Math.random() * 360, rotV: (Math.random() - .5) * 8,
    color: ['#d4a854','#e8c97a','#c0394b','#e05a70','#f0a8b8','#ffffff'][Math.floor(Math.random()*6)],
    w: 7 + Math.random() * 9, h: 4 + Math.random() * 5,
    alpha: 1, wave: Math.random() * Math.PI * 2,
  }));
  if (!confettiRunning) confettiLoop();
}

function confettiLoop() {
  confettiRunning = true;
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces = confettiPieces.filter(p => p.alpha > 0.02);

  confettiPieces.forEach(p => {
    p.y  += p.vy;
    p.x  += p.vx + Math.sin(p.wave) * .6;
    p.rot+= p.rotV;
    p.wave += .04;
    if (p.y > confettiCanvas.height * .75) p.alpha -= .018;

    confettiCtx.save();
    confettiCtx.globalAlpha = p.alpha;
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rot * Math.PI / 180);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
    confettiCtx.restore();
  });

  if (confettiPieces.length) requestAnimationFrame(confettiLoop);
  else { confettiRunning = false; confettiCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height); }
}

/* ============================================================
   MUSIC
============================================================ */
let musicPlaying = false;
const audio = document.getElementById('bg-music');

function toggleMusic() {
  const btn  = document.getElementById('music-btn');
  const icon = document.getElementById('music-icon');
  if (!audio) return;

  if (musicPlaying) {
    audio.pause();
    icon.textContent = '🎵';
    btn.classList.remove('playing');
    musicPlaying = false;
  } else {
    audio.volume = 0.22;
    audio.play().catch(() => {});
    icon.textContent = '🎶';
    btn.classList.add('playing');
    musicPlaying = true;
  }
}

/* ============================================================
   PAGE NAVIGATION
============================================================ */
function goPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

/* ============================================================
   ENTRY PAGE
============================================================ */
let currentUserName = '';

document.getElementById('name-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') handleEnter();
});

async function handleEnter() {
  const raw = document.getElementById('name-input').value.trim();
  const err = document.getElementById('entry-err');
  const btn = document.getElementById('btn-enter');

  if (!raw) { err.textContent = 'Vui lòng nhập tên của bạn 🌸'; return; }
  err.textContent = '';
  currentUserName = raw;

  // Loading state
  btn.classList.add('loading');
  btn.disabled = true;

  // Confetti!
  launchConfetti();

  const nameEl = document.getElementById('wish-display-name');
  nameEl.style.animation = 'none';
  nameEl.textContent = currentUserName;
  setTimeout(() => { nameEl.style.animation = ''; }, 10);

  goPage('page-wish');
  await loadWishes();

  btn.classList.remove('loading');
  btn.disabled = false;

  try { await sb.from('visits').insert({ name: currentUserName }); } catch (_) {}
}

/* ============================================================
   WISH PAGE
============================================================ */
async function loadWishes() {
  const grid = document.getElementById('messages-grid');
  grid.innerHTML = Array(4).fill(0).map(() =>
    `<div class="msg-skeleton"></div>`
  ).join('');

  try {
    const { data, error } = await sb
      .from('wishes').select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: true });
    if (error) throw error;
    renderWishes(data || []);
  } catch (e) {
    grid.innerHTML = `<div class="no-messages">⚠️ Không thể tải lời chúc. Kiểm tra cấu hình Supabase trong js/config.js</div>`;
  }
}

function renderWishes(data) {
  const grid = document.getElementById('messages-grid');
  if (!data.length) {
    grid.innerHTML = `<div class="no-messages">🌸 Chưa có lời chúc nào. Các bạn nam đang chuẩn bị…</div>`;
    return;
  }
  grid.innerHTML = data.map((w, i) => `
    <div class="msg-card" style="animation-delay:${i * 90}ms" data-id="${w.id}">
      <div class="msg-card-glow"></div>
      <span class="card-num">${String(i + 1).padStart(2, '0')}</span>
      <span class="card-quote">"</span>
      <div class="card-text">${escHtml(w.content)}</div>
      <div class="card-footer">
        <div class="card-avatar">${w.author.charAt(0).toUpperCase()}</div>
        <div class="card-author">${escHtml(w.author)}</div>
        <div class="card-time">${fmtDate(w.created_at)}</div>
      </div>
      <div class="card-reaction" onclick="likeCard(this)">🤍 Thích</div>
    </div>
  `).join('');

  // 3D Tilt + glow effect
  document.querySelectorAll('.msg-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r    = card.getBoundingClientRect();
      const px   = (e.clientX - r.left) / r.width;
      const py   = (e.clientY - r.top)  / r.height;
      const tx   = (px - .5) * 12;
      const ty   = (py - .5) * -12;
      card.style.transform = `perspective(900px) rotateX(${ty}deg) rotateY(${tx}deg) translateZ(8px)`;

      const glow = card.querySelector('.msg-card-glow');
      if (glow) { glow.style.setProperty('--gx', `${px * 100}%`); glow.style.setProperty('--gy', `${py * 100}%`); }
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  attachCursorHover();
}

function likeCard(el) {
  if (el.classList.contains('liked')) {
    el.classList.remove('liked');
    el.textContent = '🤍 Thích';
  } else {
    el.classList.add('liked');
    el.textContent = '❤️ Đã thích';
    // Mini burst
    const rect = el.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const s = document.createElement('div');
      s.style.cssText = `position:fixed;left:${rect.left + rect.width/2}px;top:${rect.top}px;font-size:.9rem;pointer-events:none;z-index:9999;animation:heartFloat 1.2s ease forwards;`;
      s.textContent = ['❤️','🌹','✨'][i % 3];
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1400);
    }
  }
}

/* ============================================================
   HELPERS
============================================================ */
function escHtml(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('vi-VN', {
    day:'2-digit', month:'2-digit', year:'numeric',
    hour:'2-digit', minute:'2-digit'
  });
}
let _toastT;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(_toastT);
  _toastT = setTimeout(() => t.classList.remove('show'), 3000);
}
