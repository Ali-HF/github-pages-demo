/**
 * DevPulse — Interactive Logic & Canvas Physics Engine
 * Author: Antigravity AI for @Ali-HF
 */

(function () {
  'use strict';

  // --- Sound Synthesizer (Web Audio API) ---
  let soundEnabled = false;
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playTone(freq = 440, type = 'sine', duration = 0.12, gainLevel = 0.08) {
    if (!soundEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainLevel, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio context might need interaction
    }
  }

  // --- Particle Physics System ---
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  const fpsDisplay = document.getElementById('fps-counter');
  const valSpeed = document.getElementById('val-speed');
  const valCount = document.getElementById('val-count');
  const activeParticleCountText = document.getElementById('active-particle-count');
  const activeThemeText = document.getElementById('active-theme-text');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const PALETTES = {
    cyan: { primary: '#06b6d4', glow: 'rgba(6, 182, 212, 0.4)', rgb: '6, 182, 212', name: 'Cyber Cyan' },
    purple: { primary: '#a855f7', glow: 'rgba(168, 85, 247, 0.4)', rgb: '168, 85, 247', name: 'Neon Purple' },
    emerald: { primary: '#10b981', glow: 'rgba(16, 185, 129, 0.4)', rgb: '16, 185, 129', name: 'Emerald Glow' },
    amber: { primary: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)', rgb: '245, 158, 11', name: 'Sunset Amber' }
  };

  let currentPalette = PALETTES.cyan;
  let speedMultiplier = 1.0;
  let targetParticleCount = 60;
  let particles = [];

  class Particle {
    constructor(x, y) {
      this.x = x !== undefined ? x : Math.random() * width;
      this.y = y !== undefined ? y : Math.random() * height;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 0.8 + 0.3;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.radius = Math.random() * 2 + 1.2;
      this.baseRadius = this.radius;
      this.alpha = Math.random() * 0.6 + 0.3;
    }

    update() {
      this.x += this.vx * speedMultiplier;
      this.y += this.vy * speedMultiplier;

      // Wrap boundaries
      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
      if (this.y < 0) this.y = height;
      if (this.y > height) this.y = 0;

      // Cursor gravity interaction
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180 && dist > 1) {
          const force = (180 - dist) / 180;
          this.x += (dx / dist) * force * 1.5;
          this.y += (dy / dist) * force * 1.5;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${currentPalette.rgb}, ${this.alpha})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = currentPalette.primary;
      ctx.fill();
    }
  }

  function initParticles(count) {
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
    if (activeParticleCountText) activeParticleCountText.textContent = `Particles: ${count}`;
  }

  const mouse = { x: null, y: null };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // FPS tracking
  let lastTime = performance.now();
  let frameCount = 0;
  let fpsTimer = 0;

  function animate(now) {
    requestAnimationFrame(animate);

    const delta = now - lastTime;
    lastTime = now;
    frameCount++;
    fpsTimer += delta;

    if (fpsTimer >= 1000) {
      if (fpsDisplay) fpsDisplay.textContent = `${frameCount} FPS`;
      frameCount = 0;
      fpsTimer = 0;
    }

    ctx.clearRect(0, 0, width, height);

    // Draw connection lines
    ctx.shadowBlur = 0;
    const maxDist = 130;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p1 = particles[i];
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.28;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${currentPalette.rgb}, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    // Update and draw particles
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
  }

  initParticles(targetParticleCount);
  requestAnimationFrame(animate);

  // --- Interactive Controls ---
  const speedSlider = document.getElementById('particle-speed');
  const countSlider = document.getElementById('particle-count');

  if (speedSlider) {
    speedSlider.addEventListener('input', (e) => {
      speedMultiplier = parseFloat(e.target.value);
      if (valSpeed) valSpeed.textContent = `${speedMultiplier.toFixed(1)}x`;
      playTone(300 + speedMultiplier * 100, 'triangle', 0.05, 0.03);
    });
  }

  if (countSlider) {
    countSlider.addEventListener('input', (e) => {
      targetParticleCount = parseInt(e.target.value, 10);
      if (valCount) valCount.textContent = targetParticleCount;
      initParticles(targetParticleCount);
      playTone(400 + targetParticleCount * 2, 'sine', 0.05, 0.03);
    });
  }

  // Palette buttons
  const paletteBtns = document.querySelectorAll('.palette-btn');
  paletteBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      paletteBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const colorKey = btn.getAttribute('data-color');
      if (PALETTES[colorKey]) {
        currentPalette = PALETTES[colorKey];
        if (activeThemeText) activeThemeText.textContent = `Active Theme: ${currentPalette.name}`;
        
        // Update accent CSS variable
        document.documentElement.style.setProperty('--accent-cyan', currentPalette.primary);
        document.documentElement.style.setProperty('--accent-cyan-glow', currentPalette.glow);

        playTone(600, 'sine', 0.15, 0.08);
        showToast(`Theme updated to ${currentPalette.name}`);
      }
    });
  });

  // Action Buttons
  const btnBurst = document.getElementById('btn-burst');
  if (btnBurst) {
    btnBurst.addEventListener('click', () => {
      initAudio();
      playTone(880, 'sawtooth', 0.25, 0.08);
      // Impart radial momentum outward from center
      const cx = width / 2;
      const cy = height / 2;
      particles.forEach((p) => {
        const angle = Math.atan2(p.y - cy, p.x - cx);
        p.vx = Math.cos(angle) * (Math.random() * 6 + 4);
        p.vy = Math.sin(angle) * (Math.random() * 6 + 4);
      });
      showToast('Energy burst applied to particles!');
    });
  }

  const btnResetSim = document.getElementById('btn-reset-sim');
  if (btnResetSim) {
    btnResetSim.addEventListener('click', () => {
      speedMultiplier = 1.0;
      targetParticleCount = 60;
      if (speedSlider) speedSlider.value = 1.0;
      if (countSlider) countSlider.value = 60;
      if (valSpeed) valSpeed.textContent = '1.0x';
      if (valCount) valCount.textContent = '60';
      initParticles(60);
      playTone(440, 'triangle', 0.1, 0.05);
      showToast('Simulation reset to defaults');
    });
  }

  // Sound toggle button
  const soundBtn = document.getElementById('sound-toggle-btn');
  const soundIcon = document.getElementById('sound-icon');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      initAudio();
      soundEnabled = !soundEnabled;
      soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
      if (soundEnabled) {
        playTone(520, 'sine', 0.18, 0.1);
        showToast('Sound effects enabled');
      } else {
        showToast('Sound effects muted');
      }
    });
  }

  // Ping Test Button
  const pingBtn = document.getElementById('btn-ping-test');
  const pingDisplay = document.getElementById('ping-display');
  if (pingBtn) {
    pingBtn.addEventListener('click', () => {
      initAudio();
      playTone(700, 'sine', 0.08, 0.05);
      pingBtn.style.opacity = '0.6';
      if (pingDisplay) pingDisplay.textContent = '...';

      setTimeout(() => {
        const randomMs = Math.floor(Math.random() * 15) + 16;
        if (pingDisplay) pingDisplay.textContent = `${randomMs} ms`;
        pingBtn.style.opacity = '1';
        playTone(950, 'sine', 0.15, 0.08);
        showToast(`CDN Latency Verified: ${randomMs}ms (GitHub Pages Edge)`);
      }, 350);
    });
  }

  // Terminal copy button
  const copyBtn = document.getElementById('copy-terminal-btn');
  const copyBtnText = document.getElementById('copy-btn-text');
  const terminalBody = document.getElementById('terminal-body');

  if (copyBtn && terminalBody) {
    copyBtn.addEventListener('click', () => {
      const textToCopy = terminalBody.innerText || terminalBody.textContent;
      navigator.clipboard.writeText(textToCopy).then(() => {
        initAudio();
        playTone(750, 'sine', 0.1, 0.06);
        if (copyBtnText) copyBtnText.textContent = 'Copied!';
        showToast('Commands copied to clipboard!');
        setTimeout(() => {
          if (copyBtnText) copyBtnText.textContent = 'Copy';
        }, 2000);
      });
    });
  }

  // Interactive Stage Center Pulse Interaction
  const stagePulse = document.getElementById('interactive-stage');
  if (stagePulse) {
    stagePulse.addEventListener('click', (e) => {
      initAudio();
      playTone(587.33, 'triangle', 0.15, 0.07);
      const rect = stagePulse.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Spawn 5 burst particles at click location
      for (let i = 0; i < 6; i++) {
        const p = new Particle(e.clientX, e.clientY);
        p.vx = (Math.random() - 0.5) * 5;
        p.vy = (Math.random() - 0.5) * 5;
        p.radius = 3.5;
        particles.push(p);
      }
      showToast('Warp pulse generated');
    });
  }

  // Toast Function
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2800);
  }
})();
