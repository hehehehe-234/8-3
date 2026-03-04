/* ============================================================
   🌹 COUNTDOWN GATE — countdown-gate.js
   Màn hình đếm ngược VIP đến 00:00 ngày 8/3/2026
   Admin có thể mở web ngay hoặc đóng web bất kỳ lúc nào.
   Trạng thái lưu trong localStorage với key: site_gate_state
   {
     mode: 'countdown' | 'open' | 'closed',
     openAt: ISO string (chỉ dùng khi mode='countdown'),
     closedMsg: string (tuỳ chọn),
   }
============================================================ */

(function () {
  /* ── Thời điểm mặc định mở web ── */
  const DEFAULT_OPEN_AT = new Date('2026-03-08T00:00:00');
  const STORAGE_KEY     = 'site_gate_state';

  /* ── Đọc trạng thái ── */
  function getState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { mode: 'countdown' };
  }

  /* ── Ghi trạng thái (dùng bởi admin) ── */
  window._gateSetState = function (state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    applyGate();
  };

  /* ── Ẩn/hiện overlay ── */
  function showOverlay(show) {
    const el = document.getElementById('countdown-gate');
    if (!el) return;
    el.style.display = show ? 'flex' : 'none';
  }
  function showMainContent(show) {
    /* ẩn tất cả page content */
    ['page-entry', 'page-wish'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.visibility = show ? '' : 'hidden';
      el.style.pointerEvents = show ? '' : 'none';
    });
    const musicBtn = document.getElementById('music-btn');
    if (musicBtn) musicBtn.style.display = show ? '' : 'none';
  }

  /* ── Áp dụng trạng thái ── */
  function applyGate() {
    const st = getState();
    const gate = document.getElementById('countdown-gate');
    if (!gate) return;

    const openAt = st.openAt ? new Date(st.openAt) : DEFAULT_OPEN_AT;
    const now    = new Date();

    if (st.mode === 'open') {
      /* Admin mở ngay */
      showOverlay(false);
      showMainContent(true);
      return;
    }

    if (st.mode === 'closed') {
      /* Admin đóng cứng */
      showOverlay(true);
      showMainContent(false);
      setGateMode('closed', st.closedMsg || '');
      return;
    }

    /* mode = 'countdown' (hoặc mặc định) */
    if (now >= openAt) {
      showOverlay(false);
      showMainContent(true);
    } else {
      showOverlay(true);
      showMainContent(false);
      setGateMode('counting', null, openAt);
      startCountdown(openAt);
    }
  }

  /* ── Đổi UI bên trong overlay ── */
  function setGateMode(type, msg, openAt) {
    const cdWrap     = document.getElementById('gate-cd-wrap');
    const closedWrap = document.getElementById('gate-closed-wrap');
    if (!cdWrap || !closedWrap) return;
    if (type === 'counting') {
      cdWrap.style.display     = '';
      closedWrap.style.display = 'none';
    } else {
      cdWrap.style.display     = 'none';
      closedWrap.style.display = '';
      const msgEl = document.getElementById('gate-closed-msg');
      if (msgEl) msgEl.textContent = msg || 'Trang web hiện đang tạm đóng.';
    }
  }

  /* ── Countdown ticker ── */
  let _cdInterval = null;
  function startCountdown(target) {
    if (_cdInterval) clearInterval(_cdInterval);
    function tick() {
      const diff = target - new Date();
      if (diff <= 0) {
        clearInterval(_cdInterval);
        applyGate();
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000)  / 60000);
      const s = Math.floor((diff % 60000)    / 1000);
      const units = [
        { id: 'gcd-d', v: d,  label: 'Ngày'  },
        { id: 'gcd-h', v: h,  label: 'Giờ'   },
        { id: 'gcd-m', v: m,  label: 'Phút'  },
        { id: 'gcd-s', v: s,  label: 'Giây'  },
      ];
      units.forEach(u => {
        const el  = document.getElementById(u.id);
        if (!el) return;
        const val = String(u.v).padStart(2, '0');
        const numEl = el.querySelector('.gcd-num');
        if (numEl && numEl.textContent !== val) {
          numEl.textContent = val;
          numEl.classList.remove('gcd-flip');
          void numEl.offsetWidth;
          numEl.classList.add('gcd-flip');
        }
      });
    }
    tick();
    _cdInterval = setInterval(tick, 1000);
  }

  /* ── Init sau DOM ready ── */
  function init() {
    /* Inject overlay HTML nếu chưa có */
    if (!document.getElementById('countdown-gate')) {
      document.body.insertAdjacentHTML('beforeend', buildOverlayHTML());
    }
    /* Spawn floating elements */
    spawnGateParticles();
    applyGate();
  }

  /* ── Build overlay HTML ── */
  function buildOverlayHTML() {
    return `
<div id="countdown-gate" style="display:none;">
  <canvas id="gate-canvas"></canvas>

  <div class="gate-inner">

    <!-- TOP BADGE -->
    <div class="gate-badge">
      <span class="gate-badge-dot"></span>
      Ngày Quốc Tế Phụ Nữ · 8/3/2026
      <span class="gate-badge-dot"></span>
    </div>

    <!-- LOGO ORNAMENT -->
    <div class="gate-rose-wrap">
      <div class="gate-rose-ring gate-ring-1"></div>
      <div class="gate-rose-ring gate-ring-2"></div>
      <div class="gate-rose-ring gate-ring-3"></div>
      <div class="gate-rose-emoji">🌹</div>
    </div>

    <!-- HEADLINE -->
    <h1 class="gate-title">
      <span class="gate-title-line1">Chúc Mừng</span>
      <span class="gate-title-line2">8 Tháng 3</span>
    </h1>
    <p class="gate-subtitle">Lớp 10A4 · Những lời chúc đang chờ bạn ✨</p>

    <!-- COUNTDOWN MODE -->
    <div id="gate-cd-wrap">
      <div class="gate-cd-label">Trang web mở sau</div>
      <div class="gate-cd-boxes">
        <div class="gate-cd-box" id="gcd-d">
          <div class="gcd-num">00</div>
          <div class="gcd-unit">Ngày</div>
        </div>
        <div class="gate-cd-sep">:</div>
        <div class="gate-cd-box" id="gcd-h">
          <div class="gcd-num">00</div>
          <div class="gcd-unit">Giờ</div>
        </div>
        <div class="gate-cd-sep">:</div>
        <div class="gate-cd-box" id="gcd-m">
          <div class="gcd-num">00</div>
          <div class="gcd-unit">Phút</div>
        </div>
        <div class="gate-cd-sep">:</div>
        <div class="gate-cd-box" id="gcd-s">
          <div class="gcd-num">00</div>
          <div class="gcd-unit">Giây</div>
        </div>
      </div>
      <p class="gate-cd-note">🌸 Hãy quay lại vào lúc 00:00 ngày 8/3/2026</p>
    </div>

    <!-- CLOSED MODE -->
    <div id="gate-closed-wrap" style="display:none;">
      <div class="gate-closed-icon">🔒</div>
      <p id="gate-closed-msg" class="gate-closed-msg">Trang web hiện đang tạm đóng.</p>
    </div>

    <!-- DIVIDER -->
    <div class="gate-divider">
      <span></span><em>✦</em><span></span>
    </div>

    <p class="gate-footer-text">Các bạn nam Lớp 10A4 · 2026</p>
  </div>

  <!-- Floating hearts layer -->
  <div id="gate-hearts"></div>
</div>`;
  }

  /* ── Animated canvas for gate ── */
  function spawnGateParticles() {
    const canvas = document.getElementById('gate-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const petalColors = ['#c0394b','#e05a70','#d4a854','#e8c97a','#f0a8b8'];
    class P {
      constructor(init) {
        this.x    = Math.random() * innerWidth;
        this.y    = init ? Math.random() * innerHeight : -30;
        this.r    = 4 + Math.random() * 8;
        this.vy   = .5 + Math.random() * 1;
        this.vx   = (Math.random() - .5) * .6;
        this.rot  = Math.random() * 360;
        this.rotV = (Math.random() - .5) * 2;
        this.a    = .1 + Math.random() * .35;
        this.c    = petalColors[Math.floor(Math.random() * petalColors.length)];
        this.wave = Math.random() * Math.PI * 2;
        this.heart = Math.random() > .5;
      }
      update() {
        this.y += this.vy; this.x += this.vx + Math.sin(this.wave) * .4;
        this.rot += this.rotV; this.wave += .02;
        if (this.y > canvas.height + 30) { this.y = -30; this.x = Math.random() * canvas.width; }
      }
      draw() {
        ctx.save(); ctx.globalAlpha = this.a;
        ctx.translate(this.x, this.y); ctx.rotate(this.rot * Math.PI / 180);
        ctx.fillStyle = this.c;
        if (this.heart) {
          const s = this.r * .55;
          ctx.beginPath(); ctx.moveTo(0, -s*.3);
          ctx.bezierCurveTo(s, -s*1.2, s*1.6, s*.4, 0, s);
          ctx.bezierCurveTo(-s*1.6, s*.4, -s, -s*1.2, 0, -s*.3);
          ctx.closePath(); ctx.fill();
        } else {
          ctx.beginPath(); ctx.ellipse(0, 0, this.r*.4, this.r, 0, 0, Math.PI*2); ctx.fill();
        }
        ctx.restore();
      }
    }

    const stars = Array.from({length:120}, () => ({
      x: Math.random()*1920, y: Math.random()*1080,
      r: Math.random()*1.2+.2, a: Math.random(), ph: Math.random()*Math.PI*2, sp: Math.random()*.004+.001
    }));
    const petals = Array.from({length:45}, () => new P(true));

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const t = Date.now() * .001;
      /* subtle gradient bg */
      const rg = ctx.createRadialGradient(canvas.width/2, canvas.height*.4, 0, canvas.width/2, canvas.height/2, Math.max(canvas.width,canvas.height)*.75);
      rg.addColorStop(0, 'rgba(192,57,75,.07)');
      rg.addColorStop(.5, 'rgba(212,168,84,.03)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.fillRect(0,0,canvas.width,canvas.height);
      /* stars */
      stars.forEach(s => {
        const p = Math.sin(t*s.sp*60+s.ph)*.5+.5;
        ctx.beginPath(); ctx.arc(s.x%canvas.width, s.y%canvas.height, s.r, 0, Math.PI*2);
        ctx.fillStyle = `rgba(240,220,200,${s.a*p*.45})`; ctx.fill();
      });
      petals.forEach(p => { p.update(); p.draw(); });
      requestAnimationFrame(loop);
    }
    loop();

    /* Floating heart emojis */
    const heartCont = document.getElementById('gate-hearts');
    if (heartCont) {
      const emojis = ['🌹','🌸','💕','✨','💗','🌺','💖'];
      const spawnHeart = () => {
        const h = document.createElement('div');
        h.className = 'gate-float-heart';
        h.textContent = emojis[Math.floor(Math.random()*emojis.length)];
        const dur = 10 + Math.random()*8;
        h.style.cssText = `left:${Math.random()*100}%;font-size:${.8+Math.random()*1}rem;animation-duration:${dur}s;animation-delay:${Math.random()*4}s;`;
        heartCont.appendChild(h);
        setTimeout(() => h.remove(), (dur+5)*1000);
      };
      for (let i=0;i<14;i++) setTimeout(spawnHeart, i*350);
      setInterval(spawnHeart, 3000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
