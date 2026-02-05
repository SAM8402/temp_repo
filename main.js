// main.js

// ═══════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════
let currentPage = 0;
const totalPages = 8;
let isTransitioning = false;
let musicPlaying = false;
let audioCtx, gainNode;

// ═══════════════════════════════════════════
// LOADER
// ═══════════════════════════════════════════
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    triggerReveal(0);
  }, 1800);
});

// ═══════════════════════════════════════════
// PROGRESS DOTS
// ═══════════════════════════════════════════
(function initProgress() {
  const cont = document.getElementById('progress');
  for (let i = 0; i < totalPages; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToPage(i));
    cont.appendChild(dot);
  }
})();

function updateProgress(idx) {
  const dots = document.querySelectorAll('#progress .dot');
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  const dayNames = ['Rose Day', 'Propose Day', 'Chocolate Day', 'Teddy Day',
                     'Promise Day', 'Hug Day', 'Kiss Day', "Valentine's Day"];
  document.getElementById('progress-text').textContent =
    `Day ${idx + 1} of 8 — ${dayNames[idx]}`;
}

// ═══════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════
function goToPage(idx) {
  if (isTransitioning || idx === currentPage || idx < 0 || idx >= totalPages) return;
  isTransitioning = true;

  const pages = document.querySelectorAll('.page');
  // Hide current
  pages[currentPage].classList.remove('active');
  resetReveal(currentPage);

  // Show new
  currentPage = idx;
  pages[currentPage].classList.add('active');
  updateProgress(idx);

  setTimeout(() => {
    triggerReveal(idx);
    isTransitioning = false;
    // Scroll page to top
    pages[currentPage].scrollTop = 0;
  }, 100);

  // Valentine's Day confetti
  if (idx === 7) {
    setTimeout(() => launchConfetti(), 600);
  }
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    if (currentPage < totalPages - 1) goToPage(currentPage + 1);
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    if (currentPage > 0) goToPage(currentPage - 1);
  }
});

// Touch swipe
let touchStartX = 0, touchStartY = 0;
document.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
  touchStartY = e.changedTouches[0].screenY;
}, { passive: true });
document.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].screenX - touchStartX;
  const dy = e.changedTouches[0].screenY - touchStartY;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 60) {
    if (dx < 0 && currentPage < totalPages - 1) goToPage(currentPage + 1);
    else if (dx > 0 && currentPage > 0) goToPage(currentPage - 1);
  }
}, { passive: true });

// ═══════════════════════════════════════════
// REVEAL ANIMATIONS
// ═══════════════════════════════════════════
function triggerReveal(pageIdx) {
  const page = document.querySelectorAll('.page')[pageIdx];
  page.querySelectorAll('.reveal').forEach(el => el.classList.add('show'));
}
function resetReveal(pageIdx) {
  const page = document.querySelectorAll('.page')[pageIdx];
  page.querySelectorAll('.reveal').forEach(el => el.classList.remove('show'));
}

// ═══════════════════════════════════════════
// CANVAS HEART PARTICLES (from reference)
// ═══════════════════════════════════════════
const particlesCanvas = document.getElementById('particles-canvas');
const particlesCtx = particlesCanvas.getContext('2d');
let heartParticles = [];

function resizeParticlesCanvas() {
  particlesCanvas.width = window.innerWidth;
  particlesCanvas.height = window.innerHeight;
}
resizeParticlesCanvas();
window.addEventListener('resize', resizeParticlesCanvas);

class HeartParticle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * particlesCanvas.width;
    this.y = particlesCanvas.height + 20;
    this.size = Math.random() * 12 + 6;
    this.speedY = -(Math.random() * 0.8 + 0.2);
    this.speedX = (Math.random() - 0.5) * 0.5;
    this.opacity = Math.random() * 0.15 + 0.03;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.02;
    this.hue = Math.random() > 0.5 ? 340 + Math.random() * 20 : Math.random() * 20;
  }

  update() {
    this.y += this.speedY;
    this.x += this.speedX + Math.sin(this.y * 0.01) * 0.3;
    this.rotation += this.rotSpeed;
    if (this.y < -20) this.reset();
  }

  draw() {
    particlesCtx.save();
    particlesCtx.translate(this.x, this.y);
    particlesCtx.rotate(this.rotation);
    particlesCtx.globalAlpha = this.opacity;
    particlesCtx.fillStyle = `hsl(${this.hue}, 80%, 60%)`;

    const s = this.size;
    particlesCtx.beginPath();
    particlesCtx.moveTo(0, s * 0.3);
    particlesCtx.bezierCurveTo(-s * 0.5, -s * 0.3, -s, s * 0.1, 0, s);
    particlesCtx.bezierCurveTo(s, s * 0.1, s * 0.5, -s * 0.3, 0, s * 0.3);
    particlesCtx.fill();
    particlesCtx.restore();
  }
}

for (let i = 0; i < 25; i++) {
  const p = new HeartParticle();
  p.y = Math.random() * particlesCanvas.height;
  heartParticles.push(p);
}

function animateParticles() {
  particlesCtx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
  heartParticles.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ═══════════════════════════════════════════
// SPARKLES (Valentine's page)
// ═══════════════════════════════════════════
(function initSparkles() {
  const container = document.getElementById('sparkles');
  for (let i = 0; i < 30; i++) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.animationDelay = (Math.random() * 4) + 's';
    s.style.animationDuration = (1.5 + Math.random() * 2) + 's';
    const hue = Math.random() > 0.5 ? '45' : '0';
    s.style.background = `hsl(${hue}, 100%, ${70 + Math.random() * 20}%)`;
    s.style.boxShadow = `0 0 6px hsla(${hue}, 100%, 70%, 0.6)`;
    container.appendChild(s);
  }
})();

// ═══════════════════════════════════════════
// FALLING PETALS (Rose Day — from reference)
// ═══════════════════════════════════════════
(function createPetals() {
  const container = document.getElementById('petals-container');
  for (let i = 0; i < 15; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.style.left = Math.random() * 100 + '%';
    petal.style.animationDuration = (Math.random() * 6 + 6) + 's';
    petal.style.animationDelay = (Math.random() * 8) + 's';
    petal.style.width = (Math.random() * 10 + 8) + 'px';
    petal.style.height = (Math.random() * 10 + 8) + 'px';
    container.appendChild(petal);
  }
})();

// ═══════════════════════════════════════════
// PROPOSE DAY — YES BUTTON
// ═══════════════════════════════════════════
function handleYes(btn) {
  btn.classList.add('clicked');
  btn.innerHTML = '💖 You said Yes!';
  document.getElementById('propose-response').innerHTML =
    'You just made me the happiest person in the world.';
  // Hide the No button
  const noBtn = document.getElementById('btn-no');
  if (noBtn) noBtn.style.display = 'none';
  // Mini confetti
  launchConfetti(80);
}

// ═══════════════════════════════════════════
// PROPOSE DAY — DODGING NO BUTTON (from reference)
// ═══════════════════════════════════════════
let noClickCount = 0;

function dodgeButton(btn) {
  if (window.innerWidth < 500) return;
  const x = (Math.random() - 0.5) * 200;
  const y = (Math.random() - 0.5) * 100;
  btn.style.transform = `translate(${x}px, ${y}px)`;
  btn.style.transition = 'transform 0.3s ease';
}

function handleNo() {
  noClickCount++;
  const response = document.getElementById('propose-response');
  if (noClickCount >= 3) {
    response.innerHTML = '🥺 Are you sure? Maybe think about it once more...';
  } else {
    response.innerHTML = '😢 Try again... you know you want to say yes!';
  }
}

// ═══════════════════════════════════════════
// PROMISE DAY — SAVE PROMISE
// ═══════════════════════════════════════════
async function savePromise() {
  const textarea = document.getElementById('promiseText');
  const text = textarea.value.trim();
  const savedMessage = document.getElementById('promiseSaved');

  if (text) {
    try {
      const response = await fetch('/save-promise', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ promiseText: text }),
      });

      const data = await response.json();

      if (response.ok) {
        savedMessage.textContent = `✨ ${data.message} ✨`;
        savedMessage.style.color = '#e91e63';
      } else {
        throw new Error(data.message || 'Failed to save promise.');
      }
    } catch (error) {
      console.error('Error saving promise:', error);
      savedMessage.textContent = `🚨 Error: ${error.message}`;
      savedMessage.style.color = '#e57373';
    } finally {
      savedMessage.style.display = 'block';
      savedMessage.style.animation = 'none'; // Reset animation
      savedMessage.offsetHeight; // Trigger reflow
      savedMessage.style.animation = ''; // Re-apply animation if desired (CSS animation should handle this)
      setTimeout(() => { savedMessage.style.display = 'none'; }, 5000); // Hide after a few seconds
    }
  } else {
    savedMessage.textContent = 'Please write your promise first!';
    savedMessage.style.display = 'block';
    savedMessage.style.color = '#e57373';
    setTimeout(() => {
      savedMessage.style.display = 'none';
      savedMessage.style.color = '#e91e63'; // Reset color
      savedMessage.textContent = '✨ Your promise has been sealed with love! ✨'; // Reset text
    }, 2000);
  }
}

// ═══════════════════════════════════════════
// Load promise on page load
// ═══════════════════════════════════════════
window.addEventListener('DOMContentLoaded', async () => {
    // Initial page load reveal (from original code)
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
        triggerReveal(0);
    }, 1800);

    // Fetch saved promise from server
    try {
        const response = await fetch('/get-promise');
        const textarea = document.getElementById('promiseText');
        const savedMessage = document.getElementById('promiseSaved');

        if (response.ok) {
            const promiseText = await response.text();
            if (textarea) textarea.value = promiseText;
            if (savedMessage) {
                savedMessage.textContent = '✨ Your last promise was loaded from the server! ✨';
                savedMessage.style.color = '#e91e63';
                savedMessage.style.display = 'block';
                setTimeout(() => { savedMessage.style.display = 'none'; }, 3000);
            }
        } else if (response.status === 404) {
            console.log('No promise found on server.');
            if (textarea) textarea.value = '';
        } else {
            throw new Error('Failed to load promise from server.');
        }
    } catch (error) {
        console.error('Error loading promise:', error);
        const savedMessage = document.getElementById('promiseSaved');
        if (savedMessage) {
            savedMessage.textContent = `🚨 Error loading promise: ${error.message}`;
            savedMessage.style.color = '#e57373';
            savedMessage.style.display = 'block';
            setTimeout(() => { savedMessage.style.display = 'none'; }, 5000);
        }
    }
});

// ═══════════════════════════════════════════
// CONFETTI
// ═══════════════════════════════════════════
function launchConfetti(count = 150) {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  const colors = ['#e8456b', '#f0c8c8', '#ffd700', '#ff6b8a', '#ff9eb5', '#c8456b', '#ffb6c1'];

  for (let i = 0; i < count; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 200,
      w: 4 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 4,
      vy: 1.5 + Math.random() * 3,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 8,
      opacity: 1
    });
  }

  let frame;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    pieces.forEach(p => {
      if (p.opacity <= 0) return;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.rotation += p.rotSpeed;
      if (p.y > canvas.height - 50) p.opacity -= 0.02;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (alive) frame = requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  if (frame) cancelAnimationFrame(frame);
  draw();
}

// ═══════════════════════════════════════════
// MUSIC — Web Audio API soft ambient piano
// ═══════════════════════════════════════════
const musicBtn = document.getElementById('music-toggle');

function initAudio() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.12;
  gainNode.connect(audioCtx.destination);
}

function playNote(freq, startTime, duration) {
  const osc = audioCtx.createOscillator();
  const noteGain = audioCtx.createGain();

  osc.type = 'sine';
  osc.frequency.value = freq;

  noteGain.gain.setValueAtTime(0, startTime);
  noteGain.gain.linearRampToValueAtTime(0.3, startTime + 0.08);
  noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(noteGain);
  noteGain.connect(gainNode);

  osc.start(startTime);
  osc.stop(startTime + duration);
}

function playMelody() {
  if (!audioCtx || !musicPlaying) return;

  const now = audioCtx.currentTime;
  const melody = [
    [261.63, 0, 1.2],    // C4
    [329.63, 1.2, 1.0],  // E4
    [392.00, 2.2, 1.4],  // G4
    [440.00, 3.6, 1.0],  // A4
    [392.00, 4.6, 1.6],  // G4
    [349.23, 6.2, 1.0],  // F4
    [329.63, 7.2, 1.4],  // E4
    [293.66, 8.6, 1.8],  // D4
    [261.63, 10.4, 1.2], // C4
    [293.66, 11.6, 0.8], // D4
    [329.63, 12.4, 1.4], // E4
    [392.00, 13.8, 1.0], // G4
    [349.23, 14.8, 1.4], // F4
    [329.63, 16.2, 1.0], // E4
    [293.66, 17.2, 1.0], // D4
    [261.63, 18.2, 2.2], // C4
    [392.00, 20.4, 1.0], // G4
    [440.00, 21.4, 1.0], // A4
    [523.25, 22.4, 1.4], // C5
    [493.88, 23.8, 1.0], // B4
    [440.00, 24.8, 1.4], // A4
    [392.00, 26.2, 1.0], // G4
    [349.23, 27.2, 1.0], // F4
    [329.63, 28.2, 2.0], // E4
    [293.66, 30.2, 1.0], // D4
    [261.63, 31.2, 2.4], // C4
  ];

  const padNotes = [
    [130.81, 0, 10],
    [196.00, 0, 10],
    [164.81, 10, 10],
    [196.00, 10, 10],
    [174.61, 20, 8],
    [220.00, 20, 8],
    [130.81, 28, 6],
    [196.00, 28, 6],
  ];

  melody.forEach(([freq, time, dur]) => playNote(freq, now + time, dur));

  padNotes.forEach(([freq, time, dur]) => {
    const osc = audioCtx.createOscillator();
    const ng = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    ng.gain.setValueAtTime(0, now + time);
    ng.gain.linearRampToValueAtTime(0.06, now + time + 0.5);
    ng.gain.linearRampToValueAtTime(0.06, now + time + dur - 0.5);
    ng.gain.linearRampToValueAtTime(0, now + time + dur);
    osc.connect(ng);
    ng.connect(gainNode);
    osc.start(now + time);
    osc.stop(now + time + dur);
  });

  setTimeout(() => {
    if (musicPlaying) playMelody();
  }, 34000);
}

musicBtn.addEventListener('click', () => {
  if (!audioCtx) initAudio();

  musicPlaying = !musicPlaying;
  musicBtn.classList.toggle('playing', musicPlaying);

  if (musicPlaying) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    playMelody();
  }
});

// ═══════════════════════════════════════════
// RESIZE CONFETTI CANVAS
// ═══════════════════════════════════════════
window.addEventListener('resize', () => {
  const canvas = document.getElementById('confetti-canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

// ═══════════════════════════════════════════
// CATCH THE LOVE GAME (from reference)
// ═══════════════════════════════════════════
const LoveGame = (() => {
  const overlay = document.getElementById('loveGameOverlay');
  const gameCanvas = document.getElementById('gameCanvas');
  const gameCtx = gameCanvas.getContext('2d');
  const loveFill = document.getElementById('lgLoveFill');
  const startScreen = document.getElementById('lgStartScreen');
  const proposalScreen = document.getElementById('lgProposalScreen');
  const celebrationScreen = document.getElementById('lgCelebrationScreen');
  const startBtn = document.getElementById('lgStartBtn');
  const yesBtn = document.getElementById('lgYesBtn');
  const noBtn = document.getElementById('lgNoBtn');

  let gameState = 'START';
  let score = 0;
  const WIN_SCORE = 15;
  let player = null;
  let hearts = [];
  let gameParticles = [];
  let animId = null;

  function resizeGame() {
    gameCanvas.width = window.innerWidth;
    gameCanvas.height = window.innerHeight;
    if (player) player.y = gameCanvas.height - 100;
  }

  class Player {
    constructor() {
      this.w = 100;
      this.h = 80;
      this.x = gameCanvas.width / 2 - this.w / 2;
      this.y = gameCanvas.height - 100;
    }
    draw() {
      gameCtx.fillStyle = '#ff4d6d';
      gameCtx.beginPath();
      gameCtx.arc(this.x + this.w / 2, this.y, this.w / 2, 0, Math.PI, false);
      gameCtx.fill();
      gameCtx.beginPath();
      gameCtx.strokeStyle = '#c9184a';
      gameCtx.lineWidth = 5;
      gameCtx.arc(this.x + this.w / 2, this.y - 10, this.w / 2, Math.PI, 0, false);
      gameCtx.stroke();
    }
    update() {
      if (this.x < 0) this.x = 0;
      if (this.x + this.w > gameCanvas.width) this.x = gameCanvas.width - this.w;
    }
  }

  class GameHeart {
    constructor() {
      this.size = Math.random() * 20 + 20;
      this.x = Math.random() * (gameCanvas.width - this.size);
      this.y = -this.size;
      this.speed = Math.random() * 3 + 2;
      this.color = `hsl(${Math.random() * 20 + 340}, 100%, 60%)`;
    }
    draw() {
      gameCtx.fillStyle = this.color;
      gameCtx.beginPath();
      const t = this.size * 0.3;
      gameCtx.moveTo(this.x, this.y + t);
      gameCtx.bezierCurveTo(this.x, this.y, this.x - this.size / 2, this.y, this.x - this.size / 2, this.y + t);
      gameCtx.bezierCurveTo(this.x - this.size / 2, this.y + (this.size + t) / 2, this.x, this.y + (this.size + t) / 2, this.x, this.y + this.size);
      gameCtx.bezierCurveTo(this.x, this.y + (this.size + t) / 2, this.x + this.size / 2, this.y + (this.size + t) / 2, this.x + this.size / 2, this.y + t);
      gameCtx.bezierCurveTo(this.x + this.size / 2, this.y, this.x, this.y, this.x, this.y + t);
      gameCtx.fill();
    }
    update() {
      this.y += this.speed;
    }
  }

  class GameParticle {
    constructor(x, y) {
      this.x = x; this.y = y;
      this.size = Math.random() * 5 + 2;
      this.speedX = (Math.random() - 0.5) * 4;
      this.speedY = (Math.random() - 0.5) * 4;
      this.life = 100;
    }
    update() { this.x += this.speedX; this.y += this.speedY; this.life -= 2; }
    draw() {
      gameCtx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      gameCtx.globalAlpha = this.life / 100;
      gameCtx.beginPath();
      gameCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      gameCtx.fill();
      gameCtx.globalAlpha = 1;
    }
  }

  function handleGameInput(e) {
    if (!player || gameState !== 'PLAYING') return;
    const clientX = e.type === 'mousemove' ? e.clientX : e.touches[0].clientX;
    player.x = clientX - player.w / 2;
  }

  function spawnHeart() {
    if (Math.random() < 0.03) hearts.push(new GameHeart());
  }

  function updateGame() {
    gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
    if (gameState === 'PLAYING') {
      player.update();
      player.draw();
      spawnHeart();
      hearts.forEach((heart, index) => {
        heart.update();
        heart.draw();
        if (heart.y + heart.size > player.y && heart.x > player.x && heart.x < player.x + player.w) {
          hearts.splice(index, 1);
          score++;
          for (let i = 0; i < 5; i++) gameParticles.push(new GameParticle(heart.x, heart.y));
          loveFill.style.width = `${(score / WIN_SCORE) * 100}%`;
          if (score >= WIN_SCORE) {
            gameState = 'PROPOSAL';
            setTimeout(() => {
              proposalScreen.classList.add('lg-active');
            }, 500);
          }
        } else if (heart.y > gameCanvas.height) {
          hearts.splice(index, 1);
        }
      });
      gameParticles.forEach((p, idx) => {
        p.update(); p.draw();
        if (p.life <= 0) gameParticles.splice(idx, 1);
      });
    }
    animId = requestAnimationFrame(updateGame);
  }

  function startGame() {
    resizeGame();
    player = new Player();
    hearts = [];
    gameParticles = [];
    score = 0;
    loveFill.style.width = '0%';
    gameState = 'PLAYING';
    startScreen.classList.remove('lg-active');
    proposalScreen.classList.remove('lg-active');
    celebrationScreen.classList.remove('lg-active');
    updateGame();
  }

  function moveNo() {
    const x = Math.random() * (window.innerWidth - noBtn.offsetWidth);
    const y = Math.random() * (window.innerHeight - noBtn.offsetHeight);
    noBtn.style.position = 'fixed';
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
    noBtn.style.zIndex = '2100';
  }

  startBtn.addEventListener('click', startGame);

  yesBtn.addEventListener('click', () => {
    proposalScreen.classList.remove('lg-active');
    celebrationScreen.classList.add('lg-active');
    launchConfetti();
  });

  noBtn.addEventListener('mouseover', moveNo);
  noBtn.addEventListener('touchstart', moveNo);

  overlay.addEventListener('mousemove', handleGameInput);
  overlay.addEventListener('touchmove', handleGameInput, { passive: false });

  window.addEventListener('resize', () => {
    if (overlay.classList.contains('active')) resizeGame();
  });

  function open() {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    gameState = 'START';
    score = 0;
    loveFill.style.width = '0%';
    hearts = [];
    gameParticles = [];
    player = null;
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    startScreen.classList.add('lg-active');
    proposalScreen.classList.remove('lg-active');
    celebrationScreen.classList.remove('lg-active');
    noBtn.style.position = '';
    noBtn.style.left = '';
    noBtn.style.top = '';
    resizeGame();
  }

  function close() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    gameState = 'START';
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    noBtn.style.position = '';
    noBtn.style.left = '';
    noBtn.style.top = '';
  }

  return { open, close };
})();

function openLoveGame() { LoveGame.open(); }
function closeLoveGame() { LoveGame.close(); }