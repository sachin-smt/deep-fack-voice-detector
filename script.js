gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);


const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let W, H;

function resizeCanvas() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function getThemeColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--neon').trim() || '#00D9FF';
}

for(let i=0; i<80; i++) {
  particles.push({
    x: Math.random()*window.innerWidth,
    y: Math.random()*window.innerHeight,
    vx: (Math.random()-0.5)*0.4,
    vy: (Math.random()-0.5)*0.4,
    r: Math.random()*2+0.5,
    alpha: Math.random()*0.6+0.1
  });
}

function drawParticles() {
  ctx.clearRect(0,0,W,H);
  const color = getThemeColor();
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if(p.x<0||p.x>W) p.vx*=-1;
    if(p.y<0||p.y>H) p.vy*=-1;
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle = color.replace(')', `,${p.alpha})`).replace('rgb','rgba').replace('#','rgba(').replace(/#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})/i, (_,r,g,b)=>`rgba(${parseInt(r,16)},${parseInt(g,16)},${parseInt(b,16)},${p.alpha})`);
    ctx.fill();
  });
  // Connect nearby
  for(let i=0;i<particles.length;i++) {
    for(let j=i+1;j<particles.length;j++) {
      const dx=particles[i].x-particles[j].x, dy=particles[i].y-particles[j].y;
      const d=Math.sqrt(dx*dx+dy*dy);
      if(d<100) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(0,217,255,${0.08*(1-d/100)})`;
        ctx.lineWidth=0.5;
        ctx.moveTo(particles[i].x,particles[i].y);
        ctx.lineTo(particles[j].x,particles[j].y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(drawParticles);
}
drawParticles();

// ===== THEME =====
let currentTheme = localStorage.getItem('theme') || 'dark';
const themeBtn = document.getElementById('theme-btn');
function applyTheme(theme) {
  if(theme === 'blue') {
    document.body.classList.add('theme-blue');
    themeBtn.textContent = '🌊';
  } else {
    document.body.classList.remove('theme-blue');
    themeBtn.textContent = '🌙';
  }
}
applyTheme(currentTheme);

function toggleTheme() {
  gsap.to('body', { opacity:0.8, duration:0.3, onComplete:() => {
    currentTheme = currentTheme === 'dark' ? 'blue' : 'dark';
    localStorage.setItem('theme', currentTheme);
    applyTheme(currentTheme);
    gsap.to('body', { opacity:1, duration:0.5 });
    gsap.fromTo(themeBtn, { rotate:0 }, { rotate:360, duration:0.6, ease:'back.out' });
  }});
}

// Float theme btn
gsap.to('#theme-btn', { y:-5, repeat:-1, yoyo:true, duration:2, ease:'sine.inOut' });

// ===== NAVBAR =====
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.style.background = window.scrollY > 50 ? 'rgba(5,8,22,0.95)' : 'rgba(5,8,22,0.7)';
});

function scrollToTop() {
  gsap.to(window, { scrollTo:0, duration:1, ease:'power2.inOut' });
}
function toggleMenu() { document.getElementById('mobileMenu').classList.toggle('open'); }
function closeMenu() { document.getElementById('mobileMenu').classList.remove('open'); }

// ===== HERO ANIMATION =====
gsap.fromTo('.hero-badge', { opacity:0, y:20 }, { opacity:1, y:0, duration:0.8, delay:0.3 });
gsap.fromTo('h1', { opacity:0, y:30 }, { opacity:1, y:0, duration:0.9, delay:0.5 });
gsap.fromTo('.hero-sub', { opacity:0, y:20 }, { opacity:1, y:0, duration:0.8, delay:0.7 });
gsap.fromTo('.upload-section', { opacity:0, y:30 }, { opacity:1, y:0, duration:0.8, delay:0.9 });
gsap.fromTo('.analyze-wrap', { opacity:0, y:20 }, { opacity:1, y:0, duration:0.7, delay:1.1 });

// ===== POPUP SYSTEM =====
function openPopup(overlayId, popupId) {
  const overlay = document.getElementById(overlayId);
  const popup = document.getElementById(popupId);
  overlay.classList.add('show');
  gsap.fromTo(popup, { opacity:0, scale:0.85, y:30 }, { opacity:1, scale:1, y:0, duration:0.5, ease:'back.out(1.5)' });
}
function closePopup(overlayId, popupId) {
  const overlay = document.getElementById(overlayId);
  const popup = document.getElementById(popupId);
  gsap.to(popup, { opacity:0, scale:0.9, y:20, duration:0.3, ease:'power2.in', onComplete:() => overlay.classList.remove('show') });
}
document.querySelectorAll('.overlay').forEach(ov => {
  ov.addEventListener('click', (e) => { if(e.target===ov) closePopup(ov.id, ov.querySelector('.popup').id); });
});

function openAbout() { openPopup('aboutOverlay','aboutPopup'); initTeamScroll(); }
function openHelp() { openPopup('helpOverlay','helpPopup'); initHelpScroll(); }
function openLogin() { openPopup('loginOverlay','loginPopup'); }

// ===== HORIZONTAL SCROLL SYSTEM =====
function makeScrollSystem(trackId, wrapId, dotsId, cardClass) {
  let idx = 0;
  const track = document.getElementById(trackId);
  const cards = track.querySelectorAll('.'+cardClass);
  const total = cards.length;
  const dotsEl = document.getElementById(dotsId);

  // Build dots
  dotsEl.innerHTML = '';
  for(let i=0;i<total;i++) {
    const d = document.createElement('div');
    d.className = 'h-dot' + (i===0?' active':'');
    d.onclick = () => go(i);
    dotsEl.appendChild(d);
  }

  function go(i) {
    idx = Math.max(0, Math.min(i, total-1));
    const cardW = cards[0].offsetWidth + 24; // gap
    gsap.to(track, { x: -idx*cardW, duration:0.5, ease:'power2.out' });
    dotsEl.querySelectorAll('.h-dot').forEach((d,j) => d.classList.toggle('active', j===idx));
  }

  function scroll(dir) { go(idx+dir); }

  return { go, scroll };
}

let teamSys, helpSys;
function initTeamScroll() {
  setTimeout(() => { teamSys = makeScrollSystem('teamTrack','teamScrollWrap','teamDots','team-card'); }, 100);
}
function initHelpScroll() {
  setTimeout(() => { helpSys = makeScrollSystem('helpTrack','helpScrollWrap','helpDots','step-card'); }, 100);
}
function teamScroll(dir) { if(teamSys) teamSys.scroll(dir); }
function helpScroll(dir) { if(helpSys) helpSys.scroll(dir); }

// ===== FILE UPLOAD =====
let uploadedFile = null;
function triggerFileInput() { document.getElementById('file-input').click(); }
function handleFile(input) {
  const file = input.files[0];
  if(!file) return;
  uploadedFile = file;
  document.getElementById('fileName').textContent = file.name;
  const prev = document.getElementById('filePreview');
  prev.classList.add('show');
  gsap.fromTo(prev, { opacity:0, y:10 }, { opacity:1, y:0, duration:0.4 });
  gsap.to('#uploadBox', { borderColor:'var(--neon)', boxShadow:'0 0 30px var(--glow)', duration:0.4 });
}
function removeFile() {
  uploadedFile = null;
  document.getElementById('file-input').value = '';
  const prev = document.getElementById('filePreview');
  gsap.to(prev, { opacity:0, y:-10, duration:0.3, onComplete:() => prev.classList.remove('show') });
  gsap.to('#uploadBox', { borderColor:'var(--card-border)', boxShadow:'none', duration:0.4 });
}
function handleDragOver(e) { e.preventDefault(); document.getElementById('uploadBox').classList.add('drag-over'); }
function handleDragLeave() { document.getElementById('uploadBox').classList.remove('drag-over'); }
function handleDrop(e) {
  e.preventDefault(); handleDragLeave();
  const f = e.dataTransfer.files[0];
  if(f) { const dt = new DataTransfer(); dt.items.add(f); document.getElementById('file-input').files = dt.files; handleFile(document.getElementById('file-input')); }
}

// ===== ANALYSIS =====
const loadingMsgs = [
  'Scanning voice frequencies...','Analyzing AI speech patterns...','Detecting synthetic voice artifacts...','Running neural voice analysis...','Performing spectrogram comparison...','Verifying voice biometrics...'
];
let msgIdx = 0, msgInterval;

function startAnalysis() {
  const btn = document.getElementById('analyze-btn');
  btn.disabled = true;

  // Show loading
  const ls = document.getElementById('loadingSection');
  ls.classList.add('show');
  gsap.fromTo(ls, { opacity:0, y:20 }, { opacity:1, y:0, duration:0.4 });

  // Animate steps sequentially
  const steps = ['step1','step2','step3','step4'];
  steps.forEach((s,i) => {
    setTimeout(() => { document.getElementById(s).classList.add('active'); }, (i+1)*700);
  });

  // Rotate messages
  msgIdx = 0;
  document.getElementById('loadingMsg').textContent = loadingMsgs[0];
  msgInterval = setInterval(() => {
    msgIdx = (msgIdx+1) % loadingMsgs.length;
    document.getElementById('loadingMsg').textContent = loadingMsgs[msgIdx];
  }, 1200);

  gsap.fromTo(btn, { scale:1 }, { scale:0.95, duration:0.1, yoyo:true, repeat:1 });

  // After delay, show results
  setTimeout(() => {
    clearInterval(msgInterval);
    steps.forEach(s => document.getElementById(s).classList.remove('active'));
    gsap.to(ls, { opacity:0, y:-20, duration:0.4, onComplete:() => {
      ls.classList.remove('show');
      btn.disabled = false;
      showResult();
    }});
  }, 5000);
}

function showResult() {
  // Generate random result (weighted toward fake for demo)
  const fakePct = Math.floor(Math.random()*70)+20; // 20-89
  const realPct = 100 - fakePct;
  const confidence = Math.floor(Math.random()*15)+83; // 83-97
  const isFake = fakePct >= 60;

  const rs = document.getElementById('result-section');
  rs.classList.add('show');
  gsap.fromTo(rs, { opacity:0, y:40 }, { opacity:1, y:0, duration:0.7, ease:'power2.out' });

  const card = document.getElementById('resultCard');
  card.classList.remove('fake-warning','real-success');
  setTimeout(() => card.classList.add(isFake ? 'fake-warning' : 'real-success'), 100);

  const status = document.getElementById('resultStatus');
  if(isFake) {
    status.className = 'result-status status-fake glitch-text';
    status.setAttribute('data-text', '🚨 WARNING: SYNTHETIC VOICE DETECTED');
    status.textContent = '🚨 WARNING: SYNTHETIC VOICE DETECTED';
    setTimeout(() => { card.classList.add('shake'); setTimeout(() => card.classList.remove('shake'), 700); }, 400);
  } else {
    status.className = 'result-status status-real';
    status.textContent = '✅ AUTHENTIC HUMAN VOICE DETECTED';
  }

  // Animate counters
  animateCounter('fakeVal', fakePct, '%');
  animateCounter('realVal', realPct, '%');
  animateCounter('confVal', confidence, '%');

  const riskEl = document.getElementById('riskVal');
  if(fakePct >= 80) { riskEl.textContent='🔴 CRITICAL'; riskEl.style.color='var(--red)'; }
  else if(fakePct >= 60) { riskEl.textContent='🟠 HIGH'; riskEl.style.color='#FF8C00'; }
  else if(fakePct >= 40) { riskEl.textContent='🟡 MEDIUM'; riskEl.style.color='#FFD700'; }
  else { riskEl.textContent='🟢 LOW'; riskEl.style.color='var(--success)'; }

  // Progress bars
  setTimeout(() => {
    document.getElementById('progFake').style.width = fakePct+'%';
    document.getElementById('progReal').style.width = realPct+'%';
    document.getElementById('progFakePct').textContent = fakePct+'%';
    document.getElementById('progRealPct').textContent = realPct+'%';
  }, 300);

  // Timeline
  const tls = ['tl1','tl2','tl3','tl4','tl5'];
  tls.forEach((t,i) => {
    setTimeout(() => document.getElementById(t).classList.add('done'), (i+1)*400);
  });

  // Build waveform
  buildWaveform();

  gsap.to(window, { scrollTo:'#result-section', duration:0.8, ease:'power2.out', offsetY:100 });
}

function animateCounter(id, target, suffix) {
  const el = document.getElementById(id);
  let cur = 0;
  const inc = target/40;
  const iv = setInterval(() => {
    cur = Math.min(cur+inc, target);
    el.textContent = Math.round(cur) + suffix;
    if(cur >= target) clearInterval(iv);
  }, 30);
}

// ===== WAVEFORM =====
function buildWaveform() {
  const wf = document.getElementById('waveform');
  wf.innerHTML = '';
  const bars = 40;
  for(let i=0;i<bars;i++) {
    const bar = document.createElement('div');
    bar.className = 'wave-bar';
    const delay = (Math.random()*1).toFixed(2);
    const dur = (Math.random()*0.5+0.7).toFixed(2);
    bar.style.animationDelay = delay+'s';
    bar.style.animationDuration = dur+'s';
    wf.appendChild(bar);
  }
}

// ===== INITIAL ANIMATION =====
gsap.fromTo('#navbar', { y:-80, opacity:0 }, { y:0, opacity:1, duration:0.7, ease:'power2.out' });
gsap.fromTo('#theme-btn', { scale:0, opacity:0 }, { scale:1, opacity:1, duration:0.5, delay:0.8, ease:'back.out(1.5)' });
