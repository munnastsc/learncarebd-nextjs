// LearnCare Academy — Standalone IPA 44 Sounds & British Phonetics Interactive Audio Engine
(function () {
  const player = new Audio();
  let audioEnabled = true;
  let audioCtx = null;
  const blobCache = new Map();
  const inflight = new Map();

  function preloadBlob(src) {
    if (blobCache.has(src)) return Promise.resolve(blobCache.get(src));
    if (inflight.has(src)) return inflight.get(src);
    const p = fetch(src)
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        inflight.delete(src);
        if (!b) return null;
        const u = URL.createObjectURL(b);
        blobCache.set(src, u);
        return u;
      })
      .catch(() => {
        inflight.delete(src);
        return null;
      });
    inflight.set(src, p);
    return p;
  }

  function playChime(ok) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.type = ok ? 'sine' : 'triangle';
      const now = audioCtx.currentTime;
      o.frequency.setValueAtTime(ok ? 587.33 : 230, now);
      o.frequency.setValueAtTime(ok ? 880 : 175, now + 0.09);
      g.gain.setValueAtTime(0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      o.start(now); o.stop(now + 0.28);
    } catch (e) {}
  }

  function clearHi() {
    document.querySelectorAll('.speaking-now').forEach(el => el.classList.remove('speaking-now'));
  }

  function playSrc(src, el) {
    if (!audioEnabled) return;
    clearHi();
    if (el) el.classList.add('speaking-now');
    const cached = blobCache.get(src);
    const start = (resolved) => {
      player.pause();
      player.currentTime = 0;
      player.src = resolved;
      player.onended = () => clearHi();
      player.onerror = () => clearHi();
      player.play().catch(() => clearHi());
    };
    if (cached) {
      start(cached);
    } else {
      preloadBlob(src).then((u) => start(u || src));
    }
  }

  function speakSentence(text, el) {
    if (!audioEnabled || !text) return;
    clearHi();
    if (el) el.classList.add('speaking-now');
    const clean = text.trim();
    if (/^[a-zA-Z]+$/.test(clean)) {
      playSrc(`assets/words/${encodeURIComponent(clean.toLowerCase())}.mp3`, el);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'en-GB';
      u.rate = 0.88;
      const voices = window.speechSynthesis.getVoices() || [];
      const uk = voices.find(v => /en-GB/i.test(v.lang)) || voices.find(v => /en/i.test(v.lang));
      if (uk) u.voice = uk;
      u.onend = () => clearHi();
      window.speechSynthesis.speak(u);
    } catch (e) { clearHi(); }
  }

  window.LearnCareIPA = {
    playPhoneme(slug, el) { playSrc(`assets/ipa_sounds/${encodeURIComponent(slug)}.mp3`, el); },
    playWord(word, el) {
      const slug = (word || '').toLowerCase().replace(/[^a-z]/g, '');
      if (slug) playSrc(`assets/words/${encodeURIComponent(slug)}.mp3`, el);
    },
    speak(text, el) { speakSentence(text, el); },
    chime: playChime
  };

  document.addEventListener('click', function (e) {
    // 1. Reveal button (Decoder Lab)
    const rev = e.target.closest('.reveal-btn');
    if (rev) {
      e.stopPropagation();
      const target = rev.parentElement.querySelector('[data-reveal]');
      if (target) {
        const shown = rev.dataset.shown === '1';
        target.textContent = shown ? '_______' : target.getAttribute('data-reveal');
        rev.dataset.shown = shown ? '0' : '1';
        rev.textContent = shown ? '👁️ Show' : '🙈 Hide';
        if (!shown) {
          const w = target.getAttribute('data-word');
          if (w) window.LearnCareIPA.playWord(w, target);
        }
      }
      return;
    }
    // 2. Quiz buttons
    const qBtn = e.target.closest('[data-quiz-correct]');
    if (qBtn) {
      e.stopPropagation();
      const ok = qBtn.getAttribute('data-quiz-correct') === '1';
      qBtn.classList.remove('q-right', 'q-wrong');
      qBtn.classList.add(ok ? 'q-right' : 'q-wrong');
      playChime(ok);
      const sp = qBtn.getAttribute('data-speak');
      if (sp) speakSentence(sp, qBtn);
      return;
    }
    // 3. Pure IPA phoneme click
    const ph = e.target.closest('[data-ipa-sound]');
    if (ph) {
      e.stopPropagation();
      window.LearnCareIPA.playPhoneme(ph.getAttribute('data-ipa-sound'), ph);
      return;
    }
    // 4. Single word or sentence click
    const sp = e.target.closest('[data-speak]');
    if (sp) {
      e.stopPropagation();
      speakSentence(sp.getAttribute('data-speak'), sp);
    }
  });

  window.addEventListener('DOMContentLoaded', function () {
    const sel = document.getElementById('pageJumpSelect');
    const pages = Array.from(document.querySelectorAll('.page'));
    pages.forEach((pg, idx) => {
      if (!pg.id) pg.id = `page-${idx + 1}`;
    });
    if (sel) {
      sel.innerHTML = pages.map((pg, idx) =>
        `<option value="${idx}">Page ${idx + 1}: ${(pg.getAttribute('data-page-title') || '').slice(0, 34)}</option>`
      ).join('');
      sel.addEventListener('change', () => {
        const target = pages[parseInt(sel.value, 10)];
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    const m = window.location.hash.match(/^#page-(\d+)$/i) || window.location.search.match(/[?&]page=(\d+)/i);
    if (m && pages.length) {
      const idx = Math.max(0, Math.min(pages.length - 1, parseInt(m[1], 10) - 1));
      if (sel) sel.value = String(idx);
      setTimeout(() => pages[idx].scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    }
    const tog = document.getElementById('toggleAudioBtn');
    if (tog) {
      tog.addEventListener('click', () => {
        audioEnabled = !audioEnabled;
        tog.textContent = audioEnabled ? '🔊 Audio: ON' : '🔇 Audio: OFF';
      });
    }
  });
})();
