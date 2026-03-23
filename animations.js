/* ============================================
   AI CONTENT GENERATOR — animations.js
   Cyberpunk visual effects & interactions
   ============================================ */

/* ---- GRID PARALLAX ---- */
(function () {
  const grid = document.querySelector('.grid-bg');
  if (!grid) return;
  window.addEventListener('mousemove', e => {
    const mx = (e.clientX / window.innerWidth  - 0.5) * 16;
    const my = (e.clientY / window.innerHeight - 0.5) * 16;
    grid.style.transform = `translate(${mx}px, ${my}px)`;
  });
})();

/* ---- ORB MOUSE PARALLAX ---- */
(function () {
  const orbs = document.querySelectorAll('.orb');
  window.addEventListener('mousemove', e => {
    const mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    const my = (e.clientY / window.innerHeight - 0.5) * 2;
    orbs.forEach((orb, i) => {
      const d = (i + 1) * 18;
      orb.style.transform = `translate(${mx * d}px, ${my * d}px)`;
    });
  });
})();

/* ---- GLITCH TEXT EFFECT (random) ---- */
(function () {
  const GLITCH_CHARS = '!<>-_\\/[]{}—=+*^?#@|~%$&';
  const target = document.querySelector('.title-line.accent');
  if (!target) return;

  const original = 'BRILLIANT';
  let glitching = false;

  function glitch() {
    if (glitching) return;
    glitching = true;
    let iterations = 0;
    const interval = setInterval(() => {
      target.textContent = original
        .split('')
        .map((char, i) => {
          if (i < iterations) return original[i];
          return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        })
        .join('');
      if (iterations >= original.length) {
        clearInterval(interval);
        target.textContent = original;
        glitching = false;
      }
      iterations += 1 / 2;
    }, 40);
  }

  target.addEventListener('mouseenter', glitch);

  // Random auto-glitch
  setInterval(() => {
    if (Math.random() > 0.7) glitch();
  }, 5000);
})();

/* ---- SCROLL PROGRESS BAR ---- */
(function () {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed; top: 0; left: 0; height: 2px; z-index: 999;
    background: linear-gradient(90deg, #00f5ff, #ff00ff);
    box-shadow: 0 0 8px #00f5ff;
    width: 0%; transition: width 0.1s linear; pointer-events: none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrolled = document.documentElement.scrollTop;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (scrolled / total) * 100 : 0) + '%';
  });
})();

/* ---- CLICK SPARKS ---- */
(function () {
  document.addEventListener('click', e => {
    const COLORS = ['#00f5ff', '#ff00ff', '#00ff88', '#ffe600'];
    for (let i = 0; i < 8; i++) {
      const dot = document.createElement('div');
      const angle = (360 / 8) * i;
      const dist  = 20 + Math.random() * 30;
      const size  = 2 + Math.random() * 3;
      dot.style.cssText = `
        position: fixed;
        left: ${e.clientX}px; top: ${e.clientY}px;
        width: ${size}px; height: ${size}px;
        border-radius: 50%;
        background: ${COLORS[Math.floor(Math.random() * COLORS.length)]};
        pointer-events: none; z-index: 9999;
        transform: translate(-50%,-50%);
        box-shadow: 0 0 6px currentColor;
        transition: all 0.5s cubic-bezier(0.23,1,0.32,1);
        opacity: 1;
      `;
      document.body.appendChild(dot);
      requestAnimationFrame(() => {
        const rad = (angle * Math.PI) / 180;
        dot.style.transform = `translate(${Math.cos(rad) * dist - size/2}px, ${Math.sin(rad) * dist - size/2}px) scale(0)`;
        dot.style.opacity = '0';
      });
      setTimeout(() => dot.remove(), 550);
    }
  });
})();

/* ---- PANEL FIELD HIGHLIGHT ---- */
(function () {
  document.querySelectorAll('.field-group').forEach(group => {
    group.addEventListener('mouseenter', () => {
      group.style.borderLeft = '2px solid rgba(0,245,255,0.25)';
      group.style.paddingLeft = 'calc(1.2rem - 2px)';
    });
    group.addEventListener('mouseleave', () => {
      group.style.borderLeft = '';
      group.style.paddingLeft = '';
    });
  });
})();

/* ---- GENERATE BUTTON RIPPLE ---- */
(function () {
  const btn = document.getElementById('generateBtn');
  if (!btn) return;
  btn.addEventListener('click', function(e) {
    if (btn.disabled) return;
    const ripple = document.createElement('div');
    const rect   = btn.getBoundingClientRect();
    ripple.style.cssText = `
      position: absolute;
      left: ${e.clientX - rect.left}px;
      top:  ${e.clientY - rect.top}px;
      width: 0; height: 0;
      border-radius: 50%;
      background: rgba(0,245,255,0.25);
      transform: translate(-50%,-50%);
      transition: all 0.5s ease;
      pointer-events: none; z-index: 2;
    `;
    btn.appendChild(ripple);
    requestAnimationFrame(() => {
      ripple.style.width  = '300px';
      ripple.style.height = '300px';
      ripple.style.opacity = '0';
    });
    setTimeout(() => ripple.remove(), 550);
  });
})();

/* ---- TYPEWRITER EFFECT on empty state ---- */
(function () {
  const el = document.querySelector('.empty-msg .em');
  if (!el) return;
  const text = el.textContent;
  el.textContent = '';
  let i = 0;

  function type() {
    if (i < text.length) {
      el.textContent += text[i++];
      setTimeout(type, 60 + Math.random() * 40);
    }
  }

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { type(); obs.disconnect(); }
  }, { threshold: 0.5 });
  obs.observe(el);
})();

/* ---- HEADER GLITCH on load ---- */
(function () {
  const logo = document.querySelector('.logo-text');
  if (!logo) return;
  const original = logo.textContent;
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let iter = 0;

  setTimeout(() => {
    const interval = setInterval(() => {
      logo.textContent = original
        .split('')
        .map((c, i) => {
          if (c === ':' || c === '/') return c;
          if (i < iter) return original[i];
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');
      if (iter >= original.length) {
        clearInterval(interval);
        logo.textContent = original;
      }
      iter += 0.5;
    }, 30);
  }, 800);
})();

/* ---- RANDOM SCANLINE FLICKER ---- */
(function () {
  const scanlines = document.querySelector('.scanlines');
  if (!scanlines) return;
  setInterval(() => {
    if (Math.random() > 0.95) {
      scanlines.style.opacity = Math.random() > 0.5 ? '0.8' : '0.2';
      setTimeout(() => { scanlines.style.opacity = '0.5'; }, 80);
    }
  }, 200);
})();
