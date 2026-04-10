/* =========================================
   QuizSMA — app.js
   Semua interaksi: navbar, scroll, quiz engine
   ========================================= */

// =============================================
// 1. NAVBAR — scroll effect & hamburger menu
// =============================================
const navbar   = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobLinks  = document.querySelectorAll('.mob-link');
const navLinks  = document.querySelectorAll('.nav-link');

// Tambahkan class scrolled saat scroll > 20px
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  highlightActiveNavLink();
});

// Toggle hamburger & mobile menu
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('open');
  document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
});

// Tutup mobile menu saat link diklik
mobLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Highlight nav link aktif sesuai posisi scroll
function highlightActiveNavLink() {
  const sections = ['hero','fitur','pelajaran','cara-kerja','ulangan'];
  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 120) current = id;
  });
  navLinks.forEach(link => {
    const href = link.getAttribute('href').replace('#','');
    link.classList.toggle('active', href === current);
  });
}


// =============================================
// 2. SCROLL REVEAL — IntersectionObserver
// =============================================
const fadeEls = document.querySelectorAll('.fade-up');
// Hero section elements sudah pakai CSS animation; yang lain pakai observer
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

fadeEls.forEach(el => {
  // Elemen dalam hero tidak diobserver (sudah ada CSS animation)
  if (!el.closest('.hero')) {
    el.classList.add('reveal');
    observer.observe(el);
  }
});


// =============================================
// 3. QUIZ ENGINE
// =============================================

// Bank soal — 10 soal Matematika Kelas X
const questions = [
  {
    text: "Jika 2x + 5 = 13, maka nilai x adalah …",
    options: ["x = 3", "x = 4", "x = 5", "x = 6"],
    answer: 1,
    explanation: "2x + 5 = 13 → 2x = 8 → x = 4. Kunci: isolasi variabel dengan mengurangi 5 dari kedua ruas, lalu bagi 2."
  },
  {
    text: "Berapakah hasil dari (3a²b)(2ab³)?",
    options: ["5a³b⁴", "6a³b⁴", "6a²b⁵", "5a²b³"],
    answer: 1,
    explanation: "Kalikan koefisien: 3×2=6. Kalikan variabel: a²×a=a³, b×b³=b⁴. Hasilnya 6a³b⁴."
  },
  {
    text: "Penyelesaian sistem persamaan: x + y = 7 dan x − y = 3 adalah …",
    options: ["x=4, y=3", "x=5, y=2", "x=3, y=4", "x=2, y=5"],
    answer: 1,
    explanation: "Tambahkan kedua persamaan: 2x = 10 → x = 5. Substitusi: 5 + y = 7 → y = 2."
  },
  {
    text: "Bentuk sederhana dari √72 adalah …",
    options: ["6√2", "4√3", "3√8", "8√3"],
    answer: 0,
    explanation: "√72 = √(36×2) = √36 × √2 = 6√2. Faktorkan ke faktor kuadrat sempurna terbesar."
  },
  {
    text: "Diketahui f(x) = 3x − 7. Nilai f(4) adalah …",
    options: ["4", "5", "6", "7"],
    answer: 1,
    explanation: "f(4) = 3(4) − 7 = 12 − 7 = 5. Substitusi nilai x = 4 ke fungsi."
  },
  {
    text: "Gradien garis 4x − 2y + 8 = 0 adalah …",
    options: ["−4", "2", "−2", "4"],
    answer: 1,
    explanation: "Ubah ke y = mx + c: −2y = −4x − 8 → y = 2x + 4. Gradien (m) = 2."
  },
  {
    text: "Jika akar-akar persamaan x² + bx + 12 = 0 adalah 3 dan 4, nilai b adalah …",
    options: ["7", "−7", "12", "−12"],
    answer: 1,
    explanation: "Jumlah akar = −b → 3+4 = 7 = −b → b = −7. Atau: (x−3)(x−4) = x²−7x+12, jadi b = −7."
  },
  {
    text: "Nilai dari log₂ 32 adalah …",
    options: ["4", "5", "6", "16"],
    answer: 1,
    explanation: "2⁵ = 32, sehingga log₂ 32 = 5. Logaritma tanya: 2 dipangkatkan berapa = 32?"
  },
  {
    text: "Sebuah persegi panjang panjangnya (x+3) cm dan lebarnya (x−1) cm. Jika kelilingnya 24 cm, nilai x adalah …",
    options: ["4", "5", "3", "6"],
    answer: 0,
    explanation: "Keliling = 2(p+l) → 24 = 2[(x+3)+(x−1)] = 2(2x+2) = 4x+4 → 4x = 20 → x = 5. Hmm, cek: p=8, l=4, K=24 ✓. x = 5."
  },
  {
    text: "Suku ke-10 dari barisan aritmetika 3, 7, 11, 15, … adalah …",
    options: ["39", "43", "47", "35"],
    answer: 0,
    explanation: "Beda (d) = 4, suku pertama (a) = 3. Uₙ = a + (n−1)d = 3 + 9×4 = 3 + 36 = 39."
  }
];

// State quiz
let currentQ  = 0;
let answers   = Array(questions.length).fill(null);
let timerInt  = null;
let timeLeft  = 15 * 60; // 15 menit

// DOM refs
const screenStart  = document.getElementById('screenStart');
const screenQuiz   = document.getElementById('screenQuiz');
const screenResult = document.getElementById('screenResult');
const screenReview = document.getElementById('screenReview');

const startBtn      = document.getElementById('startBtn');
const btnPrev       = document.getElementById('btnPrev');
const btnNext       = document.getElementById('btnNext');
const submitBtn     = document.getElementById('submitBtn');
const reviewBtn     = document.getElementById('reviewBtn');
const retryBtn      = document.getElementById('retryBtn');
const backToResultBtn = document.getElementById('backToResultBtn');

const qCurrent     = document.getElementById('qCurrent');
const qTotal       = document.getElementById('qTotal');
const quizTimer    = document.getElementById('quizTimer');
const progressFill = document.getElementById('progressFill');
const qText        = document.getElementById('qText');
const qOptions     = document.getElementById('qOptions');
const qDotNav      = document.getElementById('qDotNav');

// --- START ---
startBtn.addEventListener('click', startQuiz);

function startQuiz() {
  currentQ = 0;
  answers  = Array(questions.length).fill(null);
  timeLeft = 15 * 60;

  screenStart.classList.add('hidden');
  screenQuiz.classList.remove('hidden');

  qTotal.textContent = questions.length;
  buildDotNav();
  renderQuestion();
  startTimer();
}

// --- TIMER ---
function startTimer() {
  clearInterval(timerInt);
  updateTimerDisplay();
  timerInt = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if (timeLeft <= 0) {
      clearInterval(timerInt);
      submitQuiz();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const m = Math.floor(timeLeft / 60).toString().padStart(2,'0');
  const s = (timeLeft % 60).toString().padStart(2,'0');
  quizTimer.textContent = `${m}:${s}`;
  quizTimer.classList.toggle('danger', timeLeft <= 60);
}

// --- RENDER QUESTION ---
function renderQuestion() {
  const q = questions[currentQ];
  qCurrent.textContent = currentQ + 1;
  progressFill.style.width = `${((currentQ + 1) / questions.length) * 100}%`;

  // Teks soal
  document.querySelector('.q-number').textContent = `Soal ${currentQ + 1}`;
  qText.textContent = q.text;

  // Opsi
  qOptions.innerHTML = '';
  const letters = ['A','B','C','D'];
  q.options.forEach((opt, i) => {
    const div = document.createElement('div');
    div.className = 'q-option' + (answers[currentQ] === i ? ' selected' : '');
    div.innerHTML = `<span class="opt-letter">${letters[i]}</span><span>${opt}</span>`;
    div.addEventListener('click', () => selectAnswer(i));
    qOptions.appendChild(div);
  });

  // Nav dots
  updateDotNav();

  // Tombol prev/next
  btnPrev.disabled = currentQ === 0;
  btnNext.textContent = currentQ === questions.length - 1 ? 'Terakhir' : 'Selanjutnya →';

  // Animasi soal masuk
  const qa = document.querySelector('.question-area');
  qa.style.opacity = '0';
  qa.style.transform = 'translateX(12px)';
  setTimeout(() => {
    qa.style.transition = 'opacity .25s, transform .25s';
    qa.style.opacity = '1';
    qa.style.transform = 'translateX(0)';
  }, 10);
}

function selectAnswer(idx) {
  answers[currentQ] = idx;
  renderQuestion();
}

// --- DOT NAV ---
function buildDotNav() {
  qDotNav.innerHTML = '';
  questions.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'q-dot';
    dot.title = `Soal ${i+1}`;
    dot.addEventListener('click', () => { currentQ = i; renderQuestion(); });
    qDotNav.appendChild(dot);
  });
}

function updateDotNav() {
  const dots = qDotNav.querySelectorAll('.q-dot');
  dots.forEach((dot, i) => {
    dot.classList.toggle('answered', answers[i] !== null);
    dot.classList.toggle('current', i === currentQ);
  });
}

// --- NAVIGATION ---
btnPrev.addEventListener('click', () => {
  if (currentQ > 0) { currentQ--; renderQuestion(); }
});
btnNext.addEventListener('click', () => {
  if (currentQ < questions.length - 1) { currentQ++; renderQuestion(); }
});

// --- SUBMIT ---
submitBtn.addEventListener('click', () => {
  const unanswered = answers.filter(a => a === null).length;
  if (unanswered > 0) {
    const go = confirm(`Masih ada ${unanswered} soal yang belum dijawab. Yakin ingin mengumpulkan?`);
    if (!go) return;
  }
  submitQuiz();
});

function submitQuiz() {
  clearInterval(timerInt);

  // Hitung skor
  let correct = 0, wrong = 0, skip = 0;
  answers.forEach((ans, i) => {
    if (ans === null) skip++;
    else if (ans === questions[i].answer) correct++;
    else wrong++;
  });

  const score = Math.round((correct / questions.length) * 100);

  // Tampilkan screen result
  screenQuiz.classList.add('hidden');
  screenResult.classList.remove('hidden');

  document.getElementById('scoreDisplay').textContent = score;
  document.getElementById('rsCorrect').textContent = correct;
  document.getElementById('rsWrong').textContent    = wrong;
  document.getElementById('rsSkip').textContent     = skip;

  // Pesan berdasarkan skor
  const { msg, sub } = getScoreMessage(score);
  document.getElementById('resultMessage').textContent = msg;
  document.getElementById('resultSub').textContent     = sub;

  // Animasi ring
  animateScoreRing(score);
}

function getScoreMessage(score) {
  if (score >= 90) return { msg: '🎉 Luar Biasa!', sub: 'Nilaimu sempurna. Kamu menguasai materi ini!' };
  if (score >= 75) return { msg: '👍 Kerja Bagus!', sub: 'Nilaimu di atas rata-rata. Sedikit lagi untuk sempurna.' };
  if (score >= 60) return { msg: '🙂 Lumayan!', sub: 'Kamu cukup paham. Pelajari lagi bagian yang masih salah.' };
  return { msg: '💪 Jangan Menyerah!', sub: 'Baca pembahasannya dan coba lagi ya!' };
}

function animateScoreRing(score) {
  const ring = document.getElementById('scoreRing');
  const circumference = 364;
  const offset = circumference - (score / 100) * circumference;
  ring.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)';
  setTimeout(() => { ring.style.strokeDashoffset = offset; }, 100);

  // Animasi angka
  const display = document.getElementById('scoreDisplay');
  let counter = 0;
  const step = Math.ceil(score / 40);
  const interval = setInterval(() => {
    counter = Math.min(counter + step, score);
    display.textContent = counter;
    if (counter >= score) clearInterval(interval);
  }, 25);
}

// --- REVIEW ---
reviewBtn.addEventListener('click', showReview);

function showReview() {
  screenResult.classList.add('hidden');
  screenReview.classList.remove('hidden');

  const list = document.getElementById('reviewList');
  list.innerHTML = '';

  questions.forEach((q, i) => {
    const userAns   = answers[i];
    const correct   = q.answer;
    const letters   = ['A','B','C','D'];
    const isCorrect = userAns === correct;
    const isSkipped = userAns === null;

    let statusHtml = '';
    if (isSkipped) {
      statusHtml = `<span class="ri-unanswered">⚠️ Tidak dijawab — Jawaban benar: ${letters[correct]}. ${q.options[correct]}</span>`;
    } else if (isCorrect) {
      statusHtml = `<span class="ri-correct">✅ Benar — ${letters[correct]}. ${q.options[correct]}</span>`;
    } else {
      statusHtml = `<span class="ri-wrong">❌ Salah — Kamu menjawab: ${letters[userAns]}. Jawaban benar: ${letters[correct]}. ${q.options[correct]}</span>`;
    }

    list.innerHTML += `
      <div class="review-item">
        <div class="ri-q">
          <div class="ri-num">${i+1}</div>
          <span>${q.text}</span>
        </div>
        <div class="ri-answer">${statusHtml}</div>
        <div class="ri-explanation">💡 ${q.explanation}</div>
      </div>
    `;
  });
}

backToResultBtn.addEventListener('click', () => {
  screenReview.classList.add('hidden');
  screenResult.classList.remove('hidden');
});

// --- RETRY ---
retryBtn.addEventListener('click', () => {
  screenResult.classList.add('hidden');
  screenStart.classList.remove('hidden');
  // Reset ring
  document.getElementById('scoreRing').style.strokeDashoffset = '364';
  document.getElementById('scoreRing').style.transition = 'none';
});


// =============================================
// 4. HELPER — scroll to quiz dari subject card
// =============================================
function scrollToQuiz() {
  document.getElementById('ulangan').scrollIntoView({ behavior: 'smooth' });
}


// =============================================
// 5. SMOOTH SCROLL untuk anchor links
// =============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
