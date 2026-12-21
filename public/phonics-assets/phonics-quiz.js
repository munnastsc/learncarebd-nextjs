// LearnCare Academy — Interactive Listening, Segmenting & Short/Long Ear Trainer + Offline Progress Tracker
(function () {
  const STORE_KEY = 'learncare_phonics_progress_v1';
  const quizAudio = new Audio();
  let audioCtx = null;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { stars: 0, solved: 0, streak: 0, bestStreak: 0 };
  }
  function saveProgress(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  let prog = loadProgress();

  function renderProgressBar() {
    const sEl = document.getElementById('progStars');
    const cEl = document.getElementById('progSolved');
    const kEl = document.getElementById('progStreak');
    if (sEl) sEl.textContent = prog.stars;
    if (cEl) cEl.textContent = prog.solved;
    if (kEl) kEl.textContent = prog.streak;
  }

  window.LearnCareProgress = {
    addStar(source, amount = 1) {
      prog.stars += amount;
      prog.solved += 1;
      prog.streak += 1;
      if (prog.streak > prog.bestStreak) prog.bestStreak = prog.streak;
      saveProgress(prog);
      renderProgressBar();
    },
    miss() {
      prog.streak = 0;
      saveProgress(prog);
      renderProgressBar();
    },
    reset() {
      prog = { stars: 0, solved: 0, streak: 0, bestStreak: 0 };
      saveProgress(prog);
      renderProgressBar();
    }
  };

  function chime(ok) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.type = ok ? 'sine' : 'triangle';
      const now = audioCtx.currentTime;
      if (ok) {
        o.frequency.setValueAtTime(587.33, now);
        o.frequency.setValueAtTime(880, now + 0.09);
      } else {
        o.frequency.setValueAtTime(220, now);
        o.frequency.setValueAtTime(175, now + 0.1);
      }
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      o.start(now); o.stop(now + 0.3);
    } catch (e) {}
  }

  function playWord(word) {
    if (!word) return;
    const slug = word.toLowerCase().replace(/[^a-z]/g, '');
    quizAudio.pause();
    quizAudio.currentTime = 0;
    quizAudio.src = `/phonics-assets/words/${encodeURIComponent(slug)}.mp3?v=1`;
    quizAudio.play().catch(() => {});
  }

  function playSoundKey(key) {
    if (!key) return;
    quizAudio.pause();
    quizAudio.currentTime = 0;
    quizAudio.src = `/phonics-assets/sounds/${encodeURIComponent(key)}.mp3?v=4`;
    quizAudio.play().catch(() => {});
  }

  // ==================== GAME 1: LISTEN & CIRCLE QUIZ ====================
  const LISTEN_BANK = {
    begin: [
      { w:"drum", bn:"ঢোল", show:"___ rum", opts:["b","d","t"], ans:"d" },
      { w:"bat", bn:"ব্যাট", show:"___ at", opts:["b","d","p"], ans:"b" },
      { w:"pin", bn:"পিন", show:"___ in", opts:["b","p","t"], ans:"p" },
      { w:"fish", bn:"মাছ", show:"___ ish", opts:["f","v","p"], ans:"f" },
      { w:"van", bn:"ভ্যান", show:"___ an", opts:["f","v","w"], ans:"v" },
      { w:"zip", bn:"জিপার", show:"___ ip", opts:["s","z","j"], ans:"z" },
      { w:"lion", bn:"সিংহ", show:"___ ion", opts:["l","r","n"], ans:"l" },
      { w:"rat", bn:"ইঁদুর", show:"___ at", opts:["l","r","w"], ans:"r" },
      { w:"girl", bn:"মেয়ে", show:"___ irl", opts:["c","g","j"], ans:"g" },
      { w:"jam", bn:"জ্যাম", show:"___ am", opts:["g","j","y"], ans:"j" },
    ],
    middle: [
      { w:"pen", bn:"কলম", show:"p ___ n", opts:["a","e","i"], ans:"e" },
      { w:"pan", bn:"প্যান", show:"p ___ n", opts:["a","e","u"], ans:"a" },
      { w:"pin", bn:"পিন", show:"p ___ n", opts:["e","i","o"], ans:"i" },
      { w:"cat", bn:"বিড়াল", show:"c ___ t", opts:["a","o","u"], ans:"a" },
      { w:"cut", bn:"কাটা", show:"c ___ t", opts:["a","o","u"], ans:"u" },
      { w:"hot", bn:"গরম", show:"h ___ t", opts:["a","o","u"], ans:"o" },
      { w:"bug", bn:"পোকা", show:"b ___ g", opts:["a","i","u"], ans:"u" },
      { w:"dog", bn:"কুকুর", show:"d ___ g", opts:["i","o","u"], ans:"o" },
      { w:"bed", bn:"বিছানা", show:"b ___ d", opts:["a","e","i"], ans:"e" },
      { w:"cup", bn:"কাপ", show:"c ___ p", opts:["a","o","u"], ans:"u" },
    ],
    clusters: [
      { w:"drum", bn:"ঢোল", show:"___ um", opts:["dr","tr","br"], ans:"dr" },
      { w:"truck", bn:"ট্রাক", show:"___ uck", opts:["dr","tr","cr"], ans:"tr" },
      { w:"black", bn:"কালো", show:"___ ack", opts:["bl","br","pl"], ans:"bl" },
      { w:"brick", bn:"ইট", show:"___ ick", opts:["bl","br","pr"], ans:"br" },
      { w:"frog", bn:"ব্যাঙ", show:"___ og", opts:["fl","fr","gr"], ans:"fr" },
      { w:"flag", bn:"পতাকা", show:"___ ag", opts:["fl","fr","cl"], ans:"fl" },
      { w:"star", bn:"তারা", show:"___ ar", opts:["st","sp","sk"], ans:"st" },
      { w:"swim", bn:"সাঁতার", show:"___ im", opts:["sm","sn","sw"], ans:"sw" },
      { w:"strong", bn:"শক্তিশালী", show:"___ ong", opts:["scr","str","spr"], ans:"str" },
      { w:"splash", bn:"ছিটানো", show:"___ ash", opts:["spl","spr","scr"], ans:"spl" },
      { w:"hand", bn:"হাত", show:"ha ___", opts:["nd","nt","mp"], ans:"nd" },
      { w:"lamp", bn:"বাতি", show:"la ___", opts:["nd","mp","nk"], ans:"mp" },
    ],
    digraphs: [
      { w:"ship", bn:"জাহাজ", show:"___ ip", opts:["sh","ch","th"], ans:"sh" },
      { w:"chair", bn:"চেয়ার", show:"___ air", opts:["sh","ch","wh"], ans:"ch" },
      { w:"think", bn:"ভাবা", show:"___ ink", opts:["th","sh","f"], ans:"th" },
      { w:"rain", bn:"বৃষ্টি", show:"r ___ n", opts:["ai","oa","ee"], ans:"ai" },
      { w:"boat", bn:"নৌকা", show:"b ___ t", opts:["ai","oa","oo"], ans:"oa" },
      { w:"moon", bn:"চাঁদ", show:"m ___ n", opts:["ee","oa","oo"], ans:"oo" },
      { w:"coin", bn:"মুদ্রা", show:"c ___ n", opts:["oi","ou","ar"], ans:"oi" },
      { w:"cloud", bn:"মেঘ", show:"cl ___ d", opts:["oi","ou","aw"], ans:"ou" },
      { w:"picture", bn:"ছবি", show:"pic ___", opts:["tion","ture","sure"], ans:"ture" },
      { w:"station", bn:"স্টেশন", show:"sta ___", opts:["tion","ture","ful"], ans:"tion" },
    ],
    alternatives: [
      { w:"mummy", bn:"মা", show:"mumm ___", opts:["y","ee","ea"], ans:"y" },
      { w:"sunny", bn:"রোদেলা", show:"sunn ___", opts:["y","ee","ea"], ans:"y" },
      { w:"cycle", bn:"সাইকেল", show:"___ cle", opts:["cy","ci","ce"], ans:"cy" },
      { w:"bouncy", bn:"লাফানো", show:"boun ___", opts:["cy","ci","ce"], ans:"cy" },
      { w:"dolphin", bn:"ডলফিন", show:"dol ___ in", opts:["ph","f","ff"], ans:"ph" },
      { w:"nephew", bn:"ভাইপো", show:"ne ___ ew", opts:["ph","f","ff"], ans:"ph" },
      { w:"snort", bn:"ফোঁস শব্দ", show:"sn ___ t", opts:["or","aw","al"], ans:"or" },
      { w:"bird", bn:"পাখি", show:"b ___ d", opts:["ir","er","ur"], ans:"ir" },
      { w:"ride", bn:"চড়া", show:"r i d e", opts:["i_e","igh","ie"], ans:"i_e" },
      { w:"bone", bn:"হাড়", show:"b o n e", opts:["o_e","oa","ow"], ans:"o_e" },
      { w:"mule", bn:"খচ্চর", show:"m u l e", opts:["u_e","ew","ue"], ans:"u_e" },
      { w:"about", bn:"সম্পর্কে", show:"ab ___ t", opts:["ou","ow","au"], ans:"ou" },
    ],
    vocabGrammar: [
      { w:"teacher", bn:"শিক্ষক (শব্দটি চেনো)", show:"___ (শিক্ষক)", opts:["doctor","teacher","farmer"], ans:"teacher" },
      { w:"kitchen", bn:"রান্নাঘর (শব্দটি চেনো)", show:"___ (রান্নাঘর)", opts:["kitchen","bedroom","garden"], ans:"kitchen" },
      { w:"weak", bn:"Opposite of STRONG (শক্তিশালীর বিপরীত)", show:"strong ↔ ___", opts:["tall","weak","fast"], ans:"weak" },
      { w:"bicycle", bn:"সাইকেল (শব্দটি চেনো)", show:"___ (সাইকেল)", opts:["train","bicycle","boat"], ans:"bicycle" },
      { w:"elephant", bn:"A / An Rule: vowel sound দিয়ে শুরু!", show:"___ elephant", opts:["a","an","the"], ans:"an", full:"an elephant" },
      { w:"umbrella", bn:"A / An Rule: 'u' vowel sound!", show:"___ umbrella", opts:["a","an","is"], ans:"an", full:"an umbrella" },
      { w:"book", bn:"Have / Has: He, She, It এর সাথে কী বসে?", show:"She ___ a book.", opts:["have","has","are"], ans:"has", full:"She has a book." },
      { w:"happy", bn:"Am / Is / Are: They এর সাথে কী বসে?", show:"They ___ happy.", opts:["am","is","are"], ans:"are", full:"They are happy." },
      { w:"children", bn:"Plural Rule: child-এর বহুবচন কী?", show:"one child → two ___", opts:["childs","children","childes"], ans:"children", full:"two children" },
      { w:"table", bn:"Preposition: বিড়ালটি টেবিলের নিচে আছে", show:"The cat is ___ the table.", opts:["under","into","between"], ans:"under", full:"under the table" },
      { w:"school", bn:"Simple Past: গতকাল (Yesterday) স্কুলে গিয়েছিলাম", show:"Yesterday I ___ to school.", opts:["go","goes","went"], ans:"went", full:"Yesterday I went to school." },
      { w:"name", bn:"Wh-Question: তোমার নাম কী?", show:"___ is your name?", opts:["What","Where","When"], ans:"What", full:"What is your name?" },
    ]
  };

  let listenCat = 'begin';
  let listenIdx = 0;

  function renderListenQuiz() {
    const host = document.getElementById('quizListenStage');
    if (!host) return;
    const list = LISTEN_BANK[listenCat];
    const item = list[listenIdx % list.length];
    host.innerHTML = `
      <div class="qz-card">
        <div class="qz-top-row">
          <span class="qz-counter">Question ${(listenIdx % list.length) + 1} / ${list.length}</span>
          <button type="button" class="qz-play-btn" id="qzPlayNow">🔊 Hear Word Again / শব্দ শোনো</button>
        </div>
        <div class="qz-prompt">
          <div class="qz-blank">${item.show}</div>
          <div class="qz-bn bn">অর্থ: <strong>${item.bn}</strong></div>
        </div>
        <div class="qz-opts">
          ${item.opts.map(o => `<button type="button" class="qz-opt-btn" data-ans="${o}">${o}</button>`).join('')}
        </div>
        <div class="qz-feedback bn" id="qzListenFb">🔊 বাটনে ক্লিক করে শব্দ শোনো এবং সঠিক ধ্বনিটি বেছে নাও!</div>
      </div>`;
    document.getElementById('qzPlayNow').onclick = () => playWord(item.w);
    host.querySelectorAll('.qz-opt-btn').forEach(btn => {
      btn.onclick = () => {
        const picked = btn.getAttribute('data-ans');
        const fb = document.getElementById('qzListenFb');
        if (picked === item.ans) {
          btn.classList.add('qz-ok');
          chime(true);
          window.LearnCareProgress.addStar('listen', 1);
          fb.innerHTML = `✅ চমৎকার! সঠিক উত্তর: <strong>${item.full || item.w}</strong> (${item.bn}) ⭐ +1 Star!`;
          fb.style.color = '#15803D';
          setTimeout(() => { listenIdx++; renderListenQuiz(); playWord(LISTEN_BANK[listenCat][listenIdx % LISTEN_BANK[listenCat].length].w); }, 1150);
        } else {
          btn.classList.add('qz-bad');
          chime(false);
          window.LearnCareProgress.miss();
          fb.innerHTML = `❌ আরেকবার শোনো ও চেষ্টা করো! (🔊 বাটনে চাপো)`;
          fb.style.color = '#B91C1C';
        }
      };
    });
  }

  // ==================== GAME 2: TAP-TO-SEGMENT ELKONIN BUILDER ====================
  const SEGMENT_BANK = [
    { w:"cat", bn:"বিড়াল", segs:["c","a","t"], keys:["k","a","t"], decoys:["o","p","b"] },
    { w:"pen", bn:"কলম", segs:["p","e","n"], keys:["p","e","n"], decoys:["a","i","m"] },
    { w:"sun", bn:"সূর্য", segs:["s","u","n"], keys:["s","u","n"], decoys:["a","o","m"] },
    { w:"ship", bn:"জাহাজ", segs:["sh","i","p"], keys:["sh","i","p"], decoys:["ch","e","b"] },
    { w:"duck", bn:"হাঁস", segs:["d","u","ck"], keys:["d","u","k"], decoys:["b","o","sh"] },
    { w:"rain", bn:"বৃষ্টি", segs:["r","ai","n"], keys:["r","ai","n"], decoys:["l","oa","m"] },
    { w:"boat", bn:"নৌকা", segs:["b","oa","t"], keys:["b","oa","t"], decoys:["d","ai","p"] },
    { w:"drum", bn:"ঢোল", segs:["d","r","u","m"], keys:["d","r","u","m"], decoys:["t","l","o"] },
    { w:"frog", bn:"ব্যাঙ", segs:["f","r","o","g"], keys:["f","r","o","g"], decoys:["l","u","k"] },
    { w:"black", bn:"কালো", segs:["b","l","a","ck"], keys:["b","l","a","k"], decoys:["r","e","sh"] },
    { w:"star", bn:"তারা", segs:["s","t","ar"], keys:["s","t","ar"], decoys:["p","or","d"] },
    { w:"hand", bn:"হাত", segs:["h","a","n","d"], keys:["h","a","n","d"], decoys:["m","t","e"] },
    { w:"strong", bn:"শক্তিশালী", segs:["s","t","r","o","ng"], keys:["s","t","r","o","ng"], decoys:["p","l","nk"] },
  ];

  let segIdx = 0;
  let segFilled = [];
  let segShuffled = [];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function tileToKey(t) {
    const m = { c:"k", ck:"k", sh:"sh", ch:"ch", th:"th_soft", ng:"ng", nk:"ng", ai:"ai", oa:"oa", ee:"ee", ar:"ar", or:"or" };
    return m[t] || t;
  }

  function initSegQuestion() {
    const item = SEGMENT_BANK[segIdx % SEGMENT_BANK.length];
    segFilled = [];
    const pool = [...item.segs, ...item.decoys];
    segShuffled = shuffle(pool).map((txt, idx) => ({ id: idx, txt, used: false }));
    renderSegQuiz();
  }

  function renderSegQuiz() {
    const host = document.getElementById('quizSegmentStage');
    if (!host) return;
    const item = SEGMENT_BANK[segIdx % SEGMENT_BANK.length];
    const boxesHtml = item.segs.map((s, bi) => {
      const f = segFilled[bi];
      const wide = s.length > 1 ? ' wide' : '';
      return `<button type="button" class="elk-box qz-elk${wide}${f ? ' filled' : ''}" data-slot="${bi}" title="Tap to remove">${f ? f.txt : ''}</button>`;
    }).join('');
    const tilesHtml = segShuffled.map(t => `
      <button type="button" class="qz-tile${t.used ? ' used' : ''}" data-tid="${t.id}" ${t.used ? 'disabled' : ''}>${t.txt}</button>
    `).join('');

    host.innerHTML = `
      <div class="qz-card">
        <div class="qz-top-row">
          <span class="qz-counter">Word ${(segIdx % SEGMENT_BANK.length) + 1} / ${SEGMENT_BANK.length} • ${item.segs.length} Sounds</span>
          <div style="display:flex; gap:8px;">
            <button type="button" class="qz-play-btn" id="segPlayWord">🔊 Hear Word / শব্দ শোনো</button>
            <button type="button" class="qz-play-btn" style="background:#FFF1D6; color:#9A4A00; border-color:#F5BC62;" id="segClearBtn">↺ Clear</button>
          </div>
        </div>
        <div class="qz-bn bn" style="font-size:1.1rem; margin:6px 0 12px;">অর্থ: <strong>${item.bn}</strong> — ধ্বনি ভেঙে নিচের অক্ষর ট্যাপ করে বক্স পূরণ করো!</div>
        <div class="elkonin-row" style="justify-content:center; gap:9px; margin-bottom:16px;">${boxesHtml}</div>
        <div class="qz-tile-tray">${tilesHtml}</div>
        <div class="qz-feedback bn" id="qzSegFb">টাইলসে ক্লিক করলেই ধ্বনি শোনাবে ও বক্সে বসবে!</div>
      </div>`;

    document.getElementById('segPlayWord').onclick = () => playWord(item.w);
    document.getElementById('segClearBtn').onclick = () => {
      segFilled = [];
      segShuffled.forEach(t => t.used = false);
      renderSegQuiz();
    };
    host.querySelectorAll('.qz-elk').forEach(bx => {
      bx.onclick = () => {
        const slot = parseInt(bx.getAttribute('data-slot'), 10);
        if (segFilled[slot]) {
          segFilled[slot].used = false;
          segFilled.splice(slot, 1);
          renderSegQuiz();
        }
      };
    });
    host.querySelectorAll('.qz-tile').forEach(btn => {
      btn.onclick = () => {
        if (segFilled.length >= item.segs.length) return;
        const tid = parseInt(btn.getAttribute('data-tid'), 10);
        const tileObj = segShuffled.find(x => x.id === tid);
        if (!tileObj || tileObj.used) return;
        tileObj.used = true;
        segFilled.push(tileObj);
        playSoundKey(tileToKey(tileObj.txt));
        renderSegQuiz();

        if (segFilled.length === item.segs.length) {
          const built = segFilled.map(x => x.txt).join('');
          const fb = document.getElementById('qzSegFb');
          if (built === item.w) {
            chime(true);
            window.LearnCareProgress.addStar('segment', 2);
            fb.innerHTML = `🎉 দারুণ! একদম সঠিক বানান: <strong>${item.w}</strong> (${item.bn}) ⭐⭐ +2 Stars!`;
            fb.style.color = '#15803D';
            setTimeout(() => playWord(item.w), 260);
            setTimeout(() => { segIdx++; initSegQuestion(); playWord(SEGMENT_BANK[segIdx % SEGMENT_BANK.length].w); }, 1550);
          } else {
            chime(false);
            window.LearnCareProgress.miss();
            fb.innerHTML = `❌ বানানটি হলো "${built}" — আরেকবার শুনে বক্সে ট্যাপ করে ঠিক করো!`;
            fb.style.color = '#B91C1C';
          }
        }
      };
    });
  }

  // ==================== GAME 3: SHORT vs LONG VOWEL EAR TRAINER ====================
  const SVL_BANK = [
    { w:"cap", pair:"cap / cape", bn:"টুপি", type:"short" },
    { w:"cape", pair:"cap / cape", bn:"কেপ", type:"long" },
    { w:"kit", pair:"kit / kite", bn:"বাক্স", type:"short" },
    { w:"kite", pair:"kit / kite", bn:"ঘুড়ি", type:"long" },
    { w:"hop", pair:"hop / hope", bn:"লাফ", type:"short" },
    { w:"hope", pair:"hop / hope", bn:"আশা", type:"long" },
    { w:"tub", pair:"tub / tube", bn:"টব", type:"short" },
    { w:"tube", pair:"tub / tube", bn:"নল", type:"long" },
    { w:"pin", pair:"pin / pine", bn:"পিন", type:"short" },
    { w:"pine", pair:"pin / pine", bn:"পাইন গাছ", type:"long" },
    { w:"cut", pair:"cut / cute", bn:"কাটা", type:"short" },
    { w:"cute", pair:"cut / cute", bn:"মিষ্টি", type:"long" },
    { w:"tap", pair:"tap / tape", bn:"কল", type:"short" },
    { w:"tape", pair:"tap / tape", bn:"টেপ", type:"long" },
  ];
  let svlIdx = 0;

  function renderSvlQuiz() {
    const host = document.getElementById('quizSvlStage');
    if (!host) return;
    const item = SVL_BANK[svlIdx % SVL_BANK.length];
    const [shortW, longW] = item.pair.split(' / ');
    host.innerHTML = `
      <div class="qz-card">
        <div class="qz-top-row">
          <span class="qz-counter">Ear Trainer ${(svlIdx % SVL_BANK.length) + 1} / ${SVL_BANK.length}</span>
          <button type="button" class="qz-play-btn" id="svlPlayNow">🔊 Hear Word / শব্দ শোনো</button>
        </div>
        <div class="qz-bn bn" style="font-size:1.1rem; margin:8px 0 14px;">অর্থ: <strong>${item.bn}</strong> — এটি কি <strong>Short Vowel</strong> নাকি <strong>Long Vowel (Magic E)</strong>?</div>
        <div class="qz-opts" style="gap:16px;">
          <button type="button" class="qz-opt-btn qz-svl-btn" data-pick="short" style="border-color:#E04848; color:#B91C1C; background:#FFF5F5;">
            <span style="font-size:1.5rem;">${shortW}</span>
            <small class="bn" style="display:block; font-size:0.85rem;">Short Vowel (ছোট ধ্বনি)</small>
          </button>
          <button type="button" class="qz-opt-btn qz-svl-btn" data-pick="long" style="border-color:#12877A; color:#0F5E55; background:#EDFBF5;">
            <span style="font-size:1.5rem;">${longW}</span>
            <small class="bn" style="display:block; font-size:0.85rem;">Long Vowel + Magic E (লম্বা)</small>
          </button>
        </div>
        <div class="qz-feedback bn" id="qzSvlFb">🔊 শব্দটি শুনে সঠিক বক্সে ক্লিক করো!</div>
      </div>`;
    document.getElementById('svlPlayNow').onclick = () => playWord(item.w);
    host.querySelectorAll('.qz-svl-btn').forEach(btn => {
      btn.onclick = () => {
        const pick = btn.getAttribute('data-pick');
        const fb = document.getElementById('qzSvlFb');
        if (pick === item.type) {
          btn.classList.add('qz-ok');
          chime(true);
          window.LearnCareProgress.addStar('svl', 1);
          fb.innerHTML = `✅ একদম সঠিক! <strong>${item.w}</strong> (${item.type === 'long' ? 'Long Vowel + Magic E' : 'Short Vowel'}) ⭐ +1 Star!`;
          fb.style.color = '#15803D';
          setTimeout(() => { svlIdx++; renderSvlQuiz(); playWord(SVL_BANK[svlIdx % SVL_BANK.length].w); }, 1200);
        } else {
          btn.classList.add('qz-bad');
          chime(false);
          window.LearnCareProgress.miss();
          fb.innerHTML = `❌ আরেকবার মন দিয়ে শোনো — ভাওয়েল কি নিজের লম্বা নাম বলছে?`;
          fb.style.color = '#B91C1C';
        }
      };
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderProgressBar();

    // Game mode tab switching
    document.querySelectorAll('.qz-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.qz-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.qz-pane').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        const id = tab.getAttribute('data-target');
        const pane = document.getElementById(id);
        if (pane) pane.classList.add('active');
      });
    });

    // Listen category pills
    document.querySelectorAll('.qz-cat-pill').forEach(p => {
      p.addEventListener('click', () => {
        document.querySelectorAll('.qz-cat-pill').forEach(x => x.classList.remove('active'));
        p.classList.add('active');
        listenCat = p.getAttribute('data-cat');
        listenIdx = 0;
        renderListenQuiz();
        playWord(LISTEN_BANK[listenCat][0].w);
      });
    });

    const resetBtn = document.getElementById('resetProgBtn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        window.LearnCareProgress.reset();
      };
    }

    renderListenQuiz();
    initSegQuestion();
    renderSvlQuiz();

    // ==================== INTERACTIVE ALTERNATIVE SPELLINGS EXPLORER ====================
    const ALT_DATA = {
      longA: { label:"Long A (/eɪ/)", bn:"লং A — একই 'এই' ধ্বনির ৩টি বানান", spells: {
        ai: [["aid",["ai","d"],"ai,d","সাহায্য"],["aim",["ai","m"],"ai,m","লক্ষ্য"],["saint",["s","ai","n","t"],"s,ai,n,t","সাধু"],["rain",["r","ai","n"],"r,ai,n","বৃষ্টি"],["train",["t","r","ai","n"],"t,r,ai,n","ট্রেন"],["snail",["s","n","ai","l"],"s,n,ai,l","শামুক"]],
        ay: [["play",["p","l","ay"],"p,l,ai","খেলা"],["day",["d","ay"],"d,ai","দিন"],["stay",["s","t","ay"],"s,t,ai","থাকা"],["tray",["t","r","ay"],"t,r,ai","ট্রে"],["pray",["p","r","ay"],"p,r,ai","প্রার্থনা"],["clay",["c","l","ay"],"k,l,ai","কাদা"]],
        a_e: [["cake",["c","a","k","e"],"k,ai,k","কেক"],["cape",["c","a","p","e"],"k,ai,p","কেপ"],["tape",["t","a","p","e"],"t,ai,p","টেপ"],["lake",["l","a","k","e"],"l,ai,k","হ্রদ"],["make",["m","a","k","e"],"m,ai,k","তৈরি"],["gate",["g","a","t","e"],"g,ai,t","গেট"]],
      }},
      longE: { label:"Long E (/iː/)", bn:"লং E — একই 'ঈ' ধ্বনির ৪টি বানান", spells: {
        y: [["mummy",["m","u","mm","y"],"m,u,m,ee","মা"],["sunny",["s","u","nn","y"],"s,u,n,ee","রোদেলা"],["floppy",["f","l","o","pp","y"],"f,l,o,p,ee","নরম/ঝোলানো"],["happy",["h","a","pp","y"],"h,a,p,ee","খুশি"],["baby",["b","a","b","y"],"b,ai,b,ee","শিশু"],["puppy",["p","u","pp","y"],"p,u,p,ee","কুকুরছানা"]],
        ea: [["leaf",["l","ea","f"],"l,ee,f","পাতা"],["eat",["ea","t"],"ee,t","খাওয়া"],["sea",["s","ea"],"s,ee","সাগর"],["read",["r","ea","d"],"r,ee,d","পড়া"],["clean",["c","l","ea","n"],"k,l,ee,n","পরিষ্কার"],["tea",["t","ea"],"t,ee","চা"]],
        e_e: [["these",["th","e","s","e"],"th_hard,ee,z","এগুলো"],["theme",["th","e","m","e"],"th_soft,ee,m","বিষয়"],["eve",["e","v","e"],"ee,v","সন্ধ্যা"],["Pete",["P","e","t","e"],"p,ee,t","পিট"]],
        ee: [["tree",["t","r","ee"],"t,r,ee","গাছ"],["feet",["f","ee","t"],"f,ee,t","পা"],["seed",["s","ee","d"],"s,ee,d","বীজ"],["sheep",["sh","ee","p"],"sh,ee,p","ভেড়া"],["green",["g","r","ee","n"],"g,r,ee,n","সবুজ"],["bee",["b","ee"],"b,ee","মৌমাছি"]],
      }},
      longI: { label:"Long I (/aɪ/)", bn:"লং I — একই 'আই' ধ্বনির ৩টি বানান", spells: {
        i_e: [["ride",["r","i","d","e"],"r,ie,d","চড়া"],["hide",["h","i","d","e"],"h,ie,d","লুকানো"],["nine",["n","i","n","e"],"n,ie,n","নয়"],["kite",["k","i","t","e"],"k,ie,t","ঘুড়ি"],["bike",["b","i","k","e"],"b,ie,k","সাইকেল"],["smile",["s","m","i","l","e"],"s,m,ie,l","হাসি"]],
        igh: [["light",["l","igh","t"],"l,ie,t","আলো"],["night",["n","igh","t"],"n,ie,t","রাত"],["high",["h","igh"],"h,ie","উঁচু"],["right",["r","igh","t"],"r,ie,t","সঠিক"],["bright",["b","r","igh","t"],"b,r,ie,t","উজ্জ্বল"]],
        ie: [["pie",["p","ie"],"p,ie","পাই"],["tie",["t","ie"],"t,ie","টাই"],["lie",["l","ie"],"l,ie","শুয়ে থাকা"],["cried",["c","r","ie","d"],"k,r,ie,d","কেঁদেছিল"]],
      }},
      longO: { label:"Long O (/əʊ/)", bn:"লং O — একই 'ওউ' ধ্বনির ৩টি বানান", spells: {
        o_e: [["bone",["b","o","n","e"],"b,oa,n","হাড়"],["home",["h","o","m","e"],"h,oa,m","বাড়ি"],["rope",["r","o","p","e"],"r,oa,p","দড়ি"],["hope",["h","o","p","e"],"h,oa,p","আশা"],["note",["n","o","t","e"],"n,oa,t","নোট"],["nose",["n","o","s","e"],"n,oa,z","নাক"]],
        oa: [["boat",["b","oa","t"],"b,oa,t","নৌকা"],["coat",["c","oa","t"],"k,oa,t","কোট"],["goat",["g","oa","t"],"g,oa,t","ছাগল"],["road",["r","oa","d"],"r,oa,d","রাস্তা"],["soap",["s","oa","p"],"s,oa,p","সাবান"]],
        ow: [["snow",["s","n","ow"],"s,n,oa","তুষার"],["grow",["g","r","ow"],"g,r,oa","বেড়ে ওঠা"],["slow",["s","l","ow"],"s,l,oa","ধীর"],["bowl",["b","ow","l"],"b,oa,l","বাটি"],["yellow",["y","e","ll","ow"],"y,e,l,oa","হলুদ"]],
      }},
      longU: { label:"Long U (/juː/ /uː/)", bn:"লং U — একই 'ইউ/ঊ' ধ্বনির ৩টি বানান", spells: {
        u_e: [["mule",["m","u","l","e"],"m,ue,l","খচ্চর"],["cube",["c","u","b","e"],"k,ue,b","ঘনক"],["tune",["t","u","n","e"],"t,ue,n","সুর"],["tube",["t","u","b","e"],"t,ue,b","নল"],["flute",["f","l","u","t","e"],"f,l,ue,t","বাঁশি"],["cute",["c","u","t","e"],"k,ue,t","মিষ্টি"]],
        ew: [["new",["n","ew"],"n,ue","নতুন"],["chew",["ch","ew"],"ch,ue","চিবানো"],["few",["f","ew"],"f,ue","কয়েকটি"],["grew",["g","r","ew"],"g,r,ue","বড় হলো"]],
        ue: [["blue",["b","l","ue"],"b,l,ue","নীল"],["glue",["g","l","ue"],"g,l,ue","আঠা"],["clue",["c","l","ue"],"k,l,ue","সূত্র"],["true",["t","r","ue"],"t,r,ue","সত্য"]],
      }},
      orSnd: { label:"/or/ (অর/অ)", bn:"একই /or/ ধ্বনির ৪টি বিকল্প বানান", spells: {
        or: [["or",["or"],"or","অথবা"],["snort",["s","n","or","t"],"s,n,or,t","ফোঁস শব্দ"],["horn",["h","or","n"],"h,or,n","শিং/হর্ন"],["corn",["c","or","n"],"k,or,n","ভুট্টা"],["fork",["f","or","k"],"f,or,k","কাঁটাচামচ"],["storm",["s","t","or","m"],"s,t,or,m","ঝড়"]],
        al: [["walk",["w","al","k"],"w,or,k","হাঁটা"],["talk",["t","al","k"],"t,or,k","কথা বলা"],["chalk",["ch","al","k"],"ch,or,k","চক"],["ball",["b","al","l"],"b,or,l","বল"],["tall",["t","al","l"],"t,or,l","লম্বা"]],
        aw: [["saw",["s","aw"],"s,or","করাত"],["draw",["d","r","aw"],"d,r,or","আঁকা"],["paw",["p","aw"],"p,or","থাবা"],["claw",["c","l","aw"],"k,l,or","নখর"],["straw",["s","t","r","aw"],"s,t,r,or","খড়"]],
        au: [["sauce",["s","au","ce"],"s,or,s","সস"],["autumn",["au","t","u","m","n"],"or,t,u,m","শরৎ"],["launch",["l","au","n","ch"],"l,or,n,ch","চালু করা"],["pause",["p","au","se"],"p,or,z","থামা"]],
      }},
      erSnd: { label:"/er/ (আর্)", bn:"একই /er/ ধ্বনির ৩টি বিকল্প বানান", spells: {
        ir: [["bird",["b","ir","d"],"b,er,d","পাখি"],["girl",["g","ir","l"],"g,er,l","মেয়ে"],["dirt",["d","ir","t"],"d,er,t","ময়লা"],["shirt",["sh","ir","t"],"sh,er,t","শার্ট"],["first",["f","ir","s","t"],"f,er,s,t","প্রথম"]],
        er: [["fern",["f","er","n"],"f,er,n","ফার্ন"],["herb",["h","er","b"],"h,er,b","ভেষজ"],["herd",["h","er","d"],"h,er,d","পাল"],["term",["t","er","m"],"t,er,m","মেয়াদ"]],
        ur: [["turn",["t","ur","n"],"t,er,n","ঘোরা"],["burn",["b","ur","n"],"b,er,n","পোড়া"],["nurse",["n","ur","se"],"n,er,s","নার্স"],["purple",["p","ur","p","le"],"p,er,p,l","বেগুনি"]],
      }},
      ouSnd: { label:"/ou/ (আউ)", bn:"একই 'আউ' ধ্বনির ২টি বিকল্প বানান", spells: {
        ou: [["about",["a","b","ou","t"],"a,b,ou,t","সম্পর্কে"],["around",["a","r","ou","n","d"],"a,r,ou,n,d","চারদিকে"],["found",["f","ou","n","d"],"f,ou,n,d","পেয়েছিল"],["cloud",["c","l","ou","d"],"k,l,ou,d","মেঘ"],["house",["h","ou","se"],"h,ou,s","বাড়ি"],["mouse",["m","ou","se"],"m,ou,s","ইঁদুর"]],
        ow: [["cow",["c","ow"],"k,ou","গরু"],["owl",["ow","l"],"ou,l","পেঁচা"],["town",["t","ow","n"],"t,ou,n","শহর"],["crown",["c","r","ow","n"],"k,r,ou,n","মুকুট"],["brown",["b","r","ow","n"],"b,r,ou,n","বাদামী"]],
      }},
      softC: { label:"Soft C (/s/)", bn:"নরম C ('স') — cy, ci, ce", spells: {
        cy: [["cycle",["c","y","c","le"],"s,ie,k,l","সাইকেল"],["bouncy",["b","ou","n","c","y"],"b,ou,n,s,ee","লাফানো"],["fancy",["f","a","n","c","y"],"f,a,n,s,ee","চমৎকার"]],
        ci: [["city",["c","i","t","y"],"s,i,t,ee","শহর"],["circle",["c","ir","c","le"],"s,er,k,l","বৃত্ত"],["pencil",["p","e","n","c","i","l"],"p,e,n,s,i,l","পেন্সিল"]],
        ce: [["ice",["i","ce"],"ie,s","বরফ"],["rice",["r","i","ce"],"r,ie,s","চাল/ভাত"],["cent",["c","e","n","t"],"s,e,n,t","সেন্ট"],["face",["f","a","ce"],"f,ai,s","মুখ"]],
      }},
      fSnd: { label:"/f/ (ph / f)", bn:"একই 'ফ' ধ্বনির ৩টি বানান", spells: {
        ph: [["dolphin",["d","o","l","ph","i","n"],"d,o,l,f,i,n","ডলফিন"],["phone",["ph","o","n","e"],"f,oa,n","ফোন"],["nephew",["n","e","ph","ew"],"n,e,f,ue","ভাইপো"],["photo",["ph","o","t","o"],"f,oa,t,oa","ছবি"],["elephant",["e","l","e","ph","a","n","t"],"e,l,e,f,a,n,t","হাতি"]],
        f: [["fish",["f","i","sh"],"f,i,sh","মাছ"],["frog",["f","r","o","g"],"f,r,o,g","ব্যাঙ"],["flag",["f","l","a","g"],"f,l,a,g","পতাকা"],["fan",["f","a","n"],"f,a,n","পাখা"]],
        ff: [["cliff",["c","l","i","ff"],"k,l,i,f","খাড়া পাহাড়"],["puff",["p","u","ff"],"p,u,f","ফুঁ"],["off",["o","ff"],"o,f","বন্ধ"]],
      }}
    };

    const altFamRow = document.getElementById('altFamRow');
    const altSpellRow = document.getElementById('altSpellRow');
    const altCardsGrid = document.getElementById('altCardsGrid');
    const altSubNote = document.getElementById('altSubNote');
    if (altFamRow && altSpellRow && altCardsGrid) {
      let curFam = 'longE';
      let curSpell = 'y';
      function renderAltExplorer() {
        const fam = ALT_DATA[curFam];
        const spellKeys = Object.keys(fam.spells);
        if (!fam.spells[curSpell]) curSpell = spellKeys[0];
        altFamRow.innerHTML = Object.entries(ALT_DATA).map(([k, v]) =>
          `<button type="button" class="qz-cat-pill${k === curFam ? ' active' : ''}" data-afam="${k}">${v.label}</button>`
        ).join('');
        altSpellRow.innerHTML = spellKeys.map(sk =>
          `<button type="button" class="alt-spell-tile${sk === curSpell ? ' active' : ''}" data-aspell="${sk}">${sk}</button>`
        ).join('');
        if (altSubNote) altSubNote.textContent = fam.bn;
        const isSplit = /_e$/.test(curSpell);
        altCardsGrid.innerHTML = fam.spells[curSpell].map(([w, segs, keys, bn]) => {
          let segHtml = '';
          if (isSplit && segs.length >= 3 && segs[segs.length - 1] === 'e') {
            const pref = segs.slice(0, -3).map(s => `<span class="seg-unit"><span class="seg-txt">${s}</span>${s.length > 1 ? '<span class="sb-bar"></span>' : '<span class="sb-dot"></span>'}</span>`).join('');
            const [vCh, mCh, eCh] = segs.slice(-3);
            segHtml = pref + `<span class="split-wrap"><span class="seg-unit"><span class="seg-txt split-v">${vCh}</span></span><span class="seg-unit"><span class="seg-txt">${mCh}</span>${mCh.length > 1 ? '<span class="sb-bar"></span>' : '<span class="sb-dot"></span>'}</span><span class="seg-unit"><span class="seg-txt split-v">${eCh}</span></span><span class="split-arc"></span></span>`;
          } else {
            segHtml = segs.map(s => {
              const bar = s.length > 1 ? '<span class="sb-bar"></span>' : '<span class="sb-dot"></span>';
              return `<span class="seg-unit"><span class="seg-txt">${s}</span>${bar}</span>`;
            }).join('');
          }
          return `
            <div class="alt-big-card" data-blend="${keys}" data-word="${w}" style="border-color:#B698EB; background:#FCFAFF; cursor:pointer;">
              <div class="blend-word" style="color:#4C1D95;">${w}</div>
              <div class="blend-segments" style="gap:6px; margin-top:4px;">${segHtml}</div>
              <div class="blend-bn bn">${bn}</div>
            </div>`;
        }).join('');
        altFamRow.querySelectorAll('[data-afam]').forEach(b => {
          b.onclick = () => { curFam = b.getAttribute('data-afam'); curSpell = ''; renderAltExplorer(); };
        });
        altSpellRow.querySelectorAll('[data-aspell]').forEach(b => {
          b.onclick = () => { curSpell = b.getAttribute('data-aspell'); renderAltExplorer(); };
        });
      }
      renderAltExplorer();
    }
  });
})();
