const nav = document.querySelector('.nav-wrap');
const toast = document.getElementById('toast');
const ca = document.getElementById('copyCa')?.dataset.ca || 'PASTE_CONTRACT_ADDRESS_HERE';
const copyButtons = [document.getElementById('copyCa'), document.getElementById('copyCaBottom')].filter(Boolean);

window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 20), { passive: true });

document.getElementById('year').textContent = new Date().getFullYear();

function showToast(message = 'CONTRACT COPIED') {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 1800);
}

copyButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    if (ca.includes('PASTE_')) {
      showToast('ADD YOUR CONTRACT FIRST');
      return;
    }
    try {
      await navigator.clipboard.writeText(ca);
      showToast();
    } catch {
      showToast('COPY FAILED');
    }
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.14 });

document.querySelectorAll('.reveal').forEach((el, index) => {
  el.style.transitionDelay = `${Math.min(index % 3, 2) * 90}ms`;
  revealObserver.observe(el);
});

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count || 0);
    const start = performance.now();
    const duration = 900;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      el.textContent = value;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    statObserver.unobserve(el);
  });
}, { threshold: .6 });

document.querySelectorAll('.stat-number').forEach(el => statObserver.observe(el));

// Animated background market line
const canvas = document.getElementById('marketCanvas');
const ctx = canvas.getContext('2d');
let dpr = Math.min(window.devicePixelRatio || 1, 2);
let points = [];
let t = 0;

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.max(18, Math.floor(innerWidth / 65));
  points = Array.from({ length: count }, (_, i) => ({
    x: (i / (count - 1)) * innerWidth,
    seed: Math.random() * Math.PI * 2,
    amp: 20 + Math.random() * 45
  }));
}

function drawMarket() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  const baseline = innerHeight * .68;
  const trend = innerHeight * .28;

  ctx.beginPath();
  points.forEach((point, i) => {
    const y = baseline - (i / Math.max(points.length - 1, 1)) * trend + Math.sin(t + point.seed + i * .42) * point.amp;
    if (i === 0) ctx.moveTo(point.x, y);
    else ctx.lineTo(point.x, y);
  });
  ctx.strokeStyle = 'rgba(147, 255, 56, .24)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // faint horizontal grid
  ctx.strokeStyle = 'rgba(255,255,255,.035)';
  ctx.lineWidth = 1;
  for (let y = 90; y < innerHeight; y += 90) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(innerWidth, y);
    ctx.stroke();
  }

  t += .006;
  requestAnimationFrame(drawMarket);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
requestAnimationFrame(drawMarket);

// Small interactive tilt on the mascot
const visual = document.querySelector('.hero-visual');
const mascot = document.querySelector('.mascot');
if (visual && mascot && matchMedia('(pointer:fine)').matches) {
  visual.addEventListener('mousemove', (e) => {
    const r = visual.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    mascot.style.transform = `translate3d(${x * 10}px, ${y * 10}px, 0) rotateX(${-y * 5}deg) rotateY(${x * 7}deg)`;
  });
  visual.addEventListener('mouseleave', () => mascot.style.transform = '');
}
