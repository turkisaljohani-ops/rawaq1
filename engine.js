/* ═══════════════════════════════════════════════
   رواق v3 — Core Game Engine
═══════════════════════════════════════════════ */

window.Game = (() => {

  /* ── CONSTANTS ── */
  const TMAX = 20;
  const CIRC = 2 * Math.PI * 26; // r=26 for bigger circle

  /* ── MESSAGES ── */
  const MSG = {
    correct: [
      "🔥 ممتاز! أنت في القمة!",
      "💡 عقل متقد! هكذا يُلعب!",
      "⚡ سريع وصحيح! لا يوقفك أحد!",
      "🏆 إجابة المحترفين! أحسنت!",
      "🎯 في الصميم! عين حديد!",
      "🌟 نجم اللعبة! إجابة رائعة!",
      "😎 بارد كالثلج وصحيح كالعلم!",
      "🚀 تحليق عالٍ! استمر هكذا!",
      "💪 القوي يعرف إجابته! برافو!",
      "🎉 مبهر كالعادة! ياه!",
      "🤩 كنت متأكداً من البداية!",
      "👑 جواب الملوك!",
      "🧠 هذا الذكاء لا يُشترى!",
      "⭐ إجابة تستحق التصفيق!",
    ],
    wrong: [
      "😅 لا بأس! الأخطاء تعلّم!",
      "💭 قريب... المرة القادمة ستكون صحيحة!",
      "🧠 دوّن هذه المعلومة في ذاكرتك!",
      "📚 تعلّمنا شيئاً جديداً اليوم!",
      "🎭 الحياة مدرسة وهذا سؤالها!",
      "🌱 كل خطأ بذرة معرفة جديدة!",
      "🤔 كان يستحق التفكير أكثر!",
      "💫 المرة القادمة ستتذكرها حتماً!",
      "🎯 تقريباً! لكن الدقة هي كل شيء!",
      "😤 حافظ على تركيزك ستنتصر!",
      "🌟 الأبطال يتعلمون من أخطائهم!",
    ],
    timeout: [
      "⏰ اللحظة الأخيرة لم تكن كافية!",
      "🕐 الوقت لا ينتظر أحداً!",
      "⚡ المرة القادمة كن أسرع!",
      "🏃 السرعة والصحة معاً يا بطل!",
    ],
    streak: {
      3: "🔥 ثلاث متتالية! أنت على النار!",
      5: "⚡ خمس متتالية! هل أنت إنسان؟!",
      7: "👑 سبع متتالية! ملك اللعبة!",
      10: "🌌 عشر متتالية! أسطورة رواق!",
    },
  };

  /* ── HELPERS ── */
  const rnd = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuf = arr => {
    const b = [...arr];
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const genPin = () => {
    const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let r = '';
    for (let i = 0; i < 4; i++) r += c[Math.floor(Math.random() * c.length)];
    return r;
  };
  const genId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  /* ── AVATAR COLORS ── */
  const AV_COLORS = ['#ff4d6d','#3d8ef8','#f7c948','#2dd4a4','#a855f7','#ff8c00','#06b6d4','#ec4899'];
  const avColor = name => AV_COLORS[name.charCodeAt(0) % AV_COLORS.length];
  const avClass = name => 'av-' + (name.charCodeAt(0) % 8);

  /* ── SCORE CALC ── */
  const calcScore = (timeLeft, difficulty) => {
    const base = difficulty === 'hard' ? 200 : difficulty === 'medium' ? 150 : 100;
    const speed = Math.round((timeLeft / TMAX) * base * 5);
    return base + speed;
  };

  /* ── TIMER ── */
  let _timerInterval = null;
  const startTimer = (onTick, onEnd) => {
    clearInterval(_timerInterval);
    let t = TMAX;
    onTick(t);
    _timerInterval = setInterval(() => {
      t--;
      onTick(t);
      if (t <= 0) { clearInterval(_timerInterval); onEnd(); }
    }, 1000);
  };
  const stopTimer = () => clearInterval(_timerInterval);

  const updateTimerUI = (t, svgId, numId) => {
    const pct = t / TMAX;
    const off = CIRC * (1 - pct);
    const col = pct > .5 ? '#f7c948' : pct > .25 ? '#ff8c00' : '#ff4d6d';
    const prog = document.getElementById(svgId);
    const num = document.getElementById(numId);
    if (prog) { prog.style.strokeDashoffset = off; prog.style.stroke = col; }
    if (num) { num.textContent = t; num.style.color = col; }
    // Urgent ticking
    if (t <= 5 && t > 0) Sound.tickUrgent();
    else if (t <= 10 && t > 5) Sound.tick();
  };

  /* ── COUNTDOWN ── */
  const countdown = (cb) => {
    const elN = document.getElementById('cdNum');
    const elL = document.getElementById('cdLbl');
    let n = 3;
    const step = () => {
      if (n === 0) {
        elN.className = 'cd-go'; elN.textContent = 'انطلق!';
        elL.textContent = ''; Sound.go();
        setTimeout(cb, 700);
        return;
      }
      elN.className = 'cd-num'; elN.textContent = n;
      elN.style.animation = 'none'; void elN.offsetWidth;
      elN.style.animation = 'cdPop .85s cubic-bezier(.34,1.56,.64,1)';
      elL.textContent = 'استعد...'; Sound.countdown();
      n--;
      setTimeout(step, 950);
    };
    step();
  };

  /* ── CONFETTI ── */
  const confetti = (n = 32) => {
    const box = document.getElementById('confettiBox');
    if (!box) return;
    box.innerHTML = '';
    const shapes = ['■','●','▲','◆','★'];
    for (let i = 0; i < n; i++) {
      const p = document.createElement('div');
      p.className = 'conf-p';
      const s = 8 + Math.random() * 10;
      p.style.cssText = `left:${Math.random()*100}%;color:${AV_COLORS[Math.floor(Math.random()*AV_COLORS.length)]};font-size:${s}px;animation-duration:${1.8+Math.random()*2.2}s;animation-delay:${Math.random()*.6}s`;
      p.textContent = shapes[Math.floor(Math.random() * shapes.length)];
      box.appendChild(p);
      p.addEventListener('animationend', () => p.remove());
    }
  };

  /* ── TOAST ── */
  const showToast = (msg, dur = 2400) => {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), dur);
  };

  /* ── SCREEN ── */
  const show = (id) => {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
    window.scrollTo(0, 0);
  };

  /* ── BUILD ANSWER BUTTONS ── */
  const buildAnswers = (question, containerId, onSelect) => {
    const grid = document.getElementById(containerId);
    if (!grid) return;
    grid.innerHTML = '';
    const classes = ['ans-red','ans-blue','ans-gold','ans-green'];
    const shapes = ['▲','◆','●','■'];
    question.a.forEach((ans, i) => {
      const btn = document.createElement('button');
      btn.className = `ans-btn ${classes[i]}`;
      btn.dataset.i = i;
      btn.innerHTML = `<div class="ans-icon">${shapes[i]}</div><span>${ans}</span>`;
      btn.onclick = () => onSelect(i, btn);
      grid.appendChild(btn);
    });
  };

  /* ── REVEAL ANSWERS ── */
  const revealAnswers = (containerId, correctIdx, selectedIdx = -1) => {
    document.querySelectorAll(`#${containerId} .ans-btn`).forEach(b => {
      b.disabled = true;
      const i = parseInt(b.dataset.i);
      if (i === correctIdx) b.classList.add('reveal');
      else b.classList.add('wrong');
    });
    if (selectedIdx !== -1) {
      const sel = document.querySelector(`#${containerId} .ans-btn[data-i="${selectedIdx}"]`);
      if (sel && selectedIdx === correctIdx) { sel.classList.remove('wrong'); sel.classList.add('correct'); }
    }
  };

  /* ── LEADERBOARD RENDER ── */
  const renderLeaderboard = (players, myId, containerId) => {
    const sorted = [...players].sort((a, b) => b.score - a.score);
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    const medals = ['🥇','🥈','🥉'];
    sorted.forEach((p, i) => {
      const row = document.createElement('div');
      row.className = 'rank-row' + (p.id === myId ? ' you' : '');
      const delta = p.delta > 0 ? `<span class="rank-delta">+${p.delta.toLocaleString('ar')}</span>` :
                    p.delta < 0 ? `<span class="rank-delta neg">${p.delta.toLocaleString('ar')}</span>` : '';
      row.innerHTML = `
        <div class="rank-num">${medals[i] || i+1}</div>
        <div class="rank-av ${avClass(p.name)}">${p.name[0]}</div>
        <div class="rank-name">${p.name}${p.id === myId ? ' 👈' : ''}</div>
        ${delta}
        <div class="rank-score">${(p.score||0).toLocaleString('ar')}</div>
      `;
      container.appendChild(row);
    });
  };

  /* ── PODIUM ── */
  const renderPodium = (players, containerId) => {
    const sorted = [...players].sort((a, b) => b.score - a.score);
    const container = document.getElementById(containerId);
    if (!container) return;
    const top3 = [sorted[1], sorted[0], sorted[2]];
    const clss  = ['pod-2', 'pod-1', 'pod-3'];
    const medals = ['🥈', '🥇', '🥉'];
    container.innerHTML = '';
    top3.filter(Boolean).forEach((p, i) => {
      const d = document.createElement('div');
      d.className = `pod-item ${clss[i]}`;
      d.innerHTML = `
        <div class="pod-av ${avClass(p.name)}">${p.name[0]}</div>
        <div class="pod-name">${p.name}</div>
        <div class="pod-block">
          <div class="pod-medal">${medals[i]}</div>
          <div class="pod-pts">${(p.score||0).toLocaleString('ar')}</div>
        </div>
      `;
      container.appendChild(d);
    });
  };

  /* ── FAKE AI PLAYERS for solo ── */
  const fakeAI = (score) => {
    const names = ['نواف','سارة','ريم','محمد','لمى','فيصل','هند','عمر','رنا','بدر'];
    return shuf(names).slice(0, 4).map(name => ({
      id: genId(), name,
      score: Math.max(50, Math.round(score * (0.45 + Math.random() * 0.95))),
      delta: 0,
    }));
  };

  /* ── WEBSOCKET ── */
  let _ws = null, _wsReady = false;
  const WS_URLS = [
    'wss://socketsbay.com/wss/v2/1/demo/',
    'wss://ws.postman-echo.com/raw',
    'wss://echo.websocket.events/',
  ];

  const wsConnect = (room, onMsg, onOpen, onClose) => {
    wsClose();
    let idx = 0;
    const tryNext = () => {
      if (idx >= WS_URLS.length) { onClose('all_failed'); return; }
      const url = WS_URLS[idx++];
      const sock = new WebSocket(url);
      let timer = setTimeout(() => { sock.close(); tryNext(); }, 7000);
      sock.onopen = () => {
        clearTimeout(timer);
        _ws = sock; _wsReady = true;
        onOpen(sock);
        // Keepalive
        const ping = setInterval(() => {
          if (_ws === sock && sock.readyState === 1) wsSend(room, '_ping', {});
          else clearInterval(ping);
        }, 20000);
      };
      sock.onmessage = e => {
        try {
          const d = JSON.parse(e.data);
          if (d.room === room) onMsg(d);
        } catch(ex) {}
      };
      sock.onclose = () => { _wsReady = false; onClose('closed'); };
      sock.onerror = () => { clearTimeout(timer); sock.close(); if (!_wsReady) tryNext(); };
    };
    tryNext();
  };

  const wsSend = (room, type, data, from) => {
    if (!_ws || _ws.readyState !== 1) return;
    try { _ws.send(JSON.stringify({ room, from, type, ...data })); } catch(e) {}
  };

  const wsClose = () => {
    _wsReady = false;
    if (_ws) { try { _ws.close(); } catch(e) {} _ws = null; }
  };

  /* ── DIFF LABEL ── */
  const diffLabel = d => d === 'easy' ? '<span class="diff-easy">سهل</span>' :
                         d === 'medium' ? '<span class="diff-medium">متوسط</span>' :
                         '<span class="diff-hard">صعب</span>';

  return {
    TMAX, CIRC,
    MSG, rnd, shuf, genPin, genId,
    avColor, avClass,
    calcScore,
    startTimer, stopTimer, updateTimerUI,
    countdown,
    confetti, showToast,
    show,
    buildAnswers, revealAnswers,
    renderLeaderboard, renderPodium,
    fakeAI,
    wsConnect, wsSend, wsClose,
    diffLabel,
  };
})();
