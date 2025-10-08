// ===== Theme toggle =====
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  const apply = (m) => { document.documentElement.setAttribute('data-theme', m); themeToggle.textContent = m==='dark'?'🌙':'☀️'; localStorage.setItem('theme', m); };
  apply(localStorage.getItem('theme') || 'dark');
  themeToggle.addEventListener('click', ()=> apply(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark'));
}

// ===== Mouse glow for buttons =====
document.addEventListener('mousemove', e => {
  document.querySelectorAll('.glow').forEach(el => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', ((e.clientX - r.left)/r.width*100)+'%');
  });
});

// Tilt effect
document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--rx', (((e.clientY-r.top)/r.height-.5)*-8)+'deg');
    card.style.setProperty('--ry', (((e.clientX-r.left)/r.width-.5)*8)+'deg');
  });
  card.addEventListener('mouseleave', ()=>{card.style.setProperty('--rx','0deg'); card.style.setProperty('--ry','0deg');});
});

// ===== Mobile nav
document.querySelector('.menu-btn')?.addEventListener('click', () => {
  document.querySelector('#nav').classList.toggle('open');
});

// ===== Build radio scales =====
['q1','q2','q3','q4','q5','q6','q7','q8','q9'].forEach(name => {
  const sc = document.querySelector(`.scale[data-name="${name}"]`);
  if(!sc) return;
  const labs = ['STS','TS','SS','S'];
  const left = Object.assign(document.createElement('div'), {className:'labels', innerHTML:'<span>Sangat Tidak Sesuai</span>'});
  const opts = Object.assign(document.createElement('div'), {className:'opts'});
  labs.forEach((lab,i)=>{
    const lbl = document.createElement('label'); lbl.className='opt';
    lbl.innerHTML = `${lab} <input type="radio" name="${name}" value="${i+1}" aria-label="${lab}">`;
    opts.appendChild(lbl);
  });
  const right = Object.assign(document.createElement('div'), {className:'labels', innerHTML:'<span>Sangat Sesuai</span>'});
  sc.append(left, opts, right);
});

// ===== Score + share + PDF (single source of truth) =====
const nfID = new Intl.NumberFormat('id-ID', {minimumFractionDigits:2, maximumFractionDigits:2});
const toPct = (score) => nfID.format((score/36)*100) + '%';

const btn = document.getElementById('calc');
const shareBtn = document.getElementById('share');
const pdfBtn = document.getElementById('downloadPdf');
const result = document.getElementById('result');
const scoreEl = document.getElementById('score');
const scorePctEl = document.getElementById('scorePct');
const levelEl = document.getElementById('level');
const descEl = document.getElementById('desc');
const previewEl = document.getElementById('preview-score');

const sheet = document.getElementById('shareSheet');
const sharePercentEl = document.getElementById('sharePercent');
document.getElementById('closeShare')?.addEventListener('click', ()=> sheet.setAttribute('aria-hidden','true'));

function calcScore(){
  let total=0;
  for(let i=1;i<=9;i++){
    const picked = document.querySelector(`input[name="q${i}"]:checked`);
    if(!picked) return null;
    total += Number(picked.value);
  } return total;
}
function renderScore(s){
  scoreEl.textContent = String(s);
  scorePctEl.textContent = toPct(s);
  previewEl.textContent = String(s);
  const threshold = 22;
  if(s>threshold){ levelEl.textContent='High FOMO'; levelEl.className='tag high'; descEl.textContent='Kecenderungan FOMO tinggi. Hindari keputusan impulsif; gunakan rencana entry/exit, batasi paparan berita berlebihan, dan tetapkan ukuran posisi yang jelas.'; }
  else { levelEl.textContent='Low FOMO'; levelEl.className='tag low'; descEl.textContent='Kecenderungan FOMO rendah. Pertahankan disiplin riset dan risk management—tetap evaluasi strategi secara berkala.'; }
  result.style.display='block';
}
btn?.addEventListener('click', ()=>{ const s=calcScore(); if(s==null){alert('Masih ada pertanyaan yang belum dijawab.');return;} renderScore(s); result.scrollIntoView({behavior:'smooth'}); });

shareBtn?.addEventListener('click', async ()=>{
  let s = Number(scoreEl.textContent||0);
  if(!s){ const c=calcScore(); if(c==null){alert('Isi dulu semua pertanyaan.');return;} s=c; renderScore(s); }
  sharePercentEl.textContent = '+' + toPct(s);
  sheet.setAttribute('aria-hidden','false');
  // Use native share if user clicks the main button on the sheet
  document.getElementById('nativeShare')?.addEventListener('click', async () => {
    const text = `Skor FOMO saya: ${s}/36 (${toPct(s)}) — ${levelEl.textContent}. Cek levelmu di Cryptosiders!`;
    try{ if(navigator.share){ await navigator.share({ text }); } else { await navigator.clipboard.writeText(text); alert('Tersalin ke clipboard!'); } } catch(e){ console.log(e); }
  }, { once:true });
});

pdfBtn?.addEventListener('click', async ()=>{
  let s = Number(scoreEl.textContent||0);
  if(!s){ const c=calcScore(); if(c==null){alert('Isi dulu semua pertanyaan.');return;} s=c; renderScore(s); }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({unit:'pt', format:'a4'});
  const w = doc.internal.pageSize.getWidth(), pad=36;
  doc.setFont('helvetica','bold'); doc.setFontSize(20); doc.text('Hasil Tes FOMO — Cryptosiders', pad, 64);
  doc.setFont('helvetica','normal'); doc.setFontSize(14);
  doc.text(`Skor: ${s}/36`, pad, 100);
  doc.text(`Persentase: ${toPct(s)}`, pad, 120);
  doc.text(`Tingkat: ${levelEl.textContent}`, pad, 140);
  doc.text('Deskripsi:', pad, 170);
  doc.setFontSize(12); doc.text(doc.splitTextToSize(descEl.textContent, w-pad*2), pad, 190);
  doc.setFontSize(10); doc.setTextColor(120); doc.text('© 2025 Cryptosiders — rsh.cryptosiders@gmail.com', pad, 800);
  doc.save('Hasil_FOMO_Cryptosiders.pdf');
});

// ===== Scroll reveal =====
const io = new IntersectionObserver(entries => entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target);} }), {threshold:.1});
document.querySelectorAll('.reveal').forEach(el=> io.observe(el));

/* ===== Background particles (responsive) ===== */
const bg = document.getElementById('bg'); const bgCtx = bg.getContext('2d');
let parts=[];
function setBgSize(){
  const ratio = window.devicePixelRatio || 1;
  bg.width = Math.floor(window.innerWidth * ratio);
  bg.height = Math.floor(window.innerHeight * ratio);
  bgCtx.setTransform(ratio,0,0,ratio,0,0);
  makeParts();
}
function makeParts(){
  const n = Math.max(50, Math.min(120, Math.floor(window.innerWidth/12)));
  parts = Array.from({length:n}, ()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*2+.6,dx:(Math.random()-.5)*.6,dy:(Math.random()-.5)*.6,hue:200+Math.random()*140}));
}
function bgLoop(){
  bgCtx.clearRect(0,0,innerWidth,innerHeight);
  parts.forEach(p=>{
    p.x+=p.dx; p.y+=p.dy;
    if(p.x<0||p.x>innerWidth)p.dx*=-1; if(p.y<0||p.y>innerHeight)p.dy*=-1;
    const g = bgCtx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*6);
    g.addColorStop(0, `hsla(${p.hue},100%,70%,.35)`); g.addColorStop(1, 'transparent');
    bgCtx.fillStyle=g; bgCtx.beginPath(); bgCtx.arc(p.x,p.y,p.r*6,0,Math.PI*2); bgCtx.fill();
  });
  requestAnimationFrame(bgLoop);
}
window.addEventListener('resize', setBgSize); setBgSize(); bgLoop();

/* ===== Hero dummy price chart (responsive 16:9) ===== */
(function(){
  const c = document.getElementById('priceChart'); if(!c) return;
  const ctx = c.getContext('2d');
  function size(){
    const ratio = window.devicePixelRatio || 1;
    const w = c.parentElement.clientWidth;
    const h = Math.max(260, Math.round(w * 9/16));
    c.style.width = w+'px'; c.style.height = h+'px';
    c.width = Math.floor(w * ratio); c.height = Math.floor(h * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  size(); addEventListener('resize', size);
  let t=0;
  function draw(){
    const W = c.clientWidth, H = c.clientHeight;
    ctx.clearRect(0,0,W,H);
    const grd = ctx.createLinearGradient(0,0,0,H);
    grd.addColorStop(0,'rgba(122,92,255,0.25)'); grd.addColorStop(1,'rgba(102,209,255,0.05)');
    ctx.fillStyle=grd; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(255,255,255,.12)'; ctx.lineWidth=1; ctx.beginPath();
    for(let i=0;i<6;i++){ const y=(H/6)*i; ctx.moveTo(0,y); ctx.lineTo(W,y);} ctx.stroke();
    ctx.beginPath();
    for(let x=0;x<W;x++){ const y=H*0.6+Math.sin((x+t)/35)*20+Math.cos((x+t)/85)*12-(x/W)*40; x===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }
    ctx.strokeStyle='#66d1ff'; ctx.lineWidth=2; ctx.stroke();
    const endY=H*0.6+Math.sin((W+t)/35)*20+Math.cos((W+t)/85)*12-40;
    ctx.beginPath(); ctx.arc(W-12,endY,4,0,Math.PI*2); ctx.fillStyle='#7a5cff'; ctx.fill();
    t+=1.2; requestAnimationFrame(draw);
  }
  draw();
})();