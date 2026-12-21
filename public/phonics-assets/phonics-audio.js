// LearnCare Academy — Bulletproof Interactive Phonics & Animated Sound-by-Sound Blending Engine
// Uses a SINGLE gesture-unlocked HTMLAudioElement + pre-generated real UK MP3s for phonemes AND words!
(function () {
  let audioEnabled = true;
  let blendMode = true; // true = /b/ -> /i/ -> /t/ -> "bit!", false = word only
  let speechRate = 0.88;
  let preferredLang = 'en-GB';
  let sequenceId = 0;
  let voices = [];

  // Single persistent Audio element unlocked on first user click (never blocked by Chrome/Edge autoplay policy!)
  const sharedPlayer = new Audio();
  sharedPlayer.preload = 'auto';

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    voices = window.speechSynthesis.getVoices() || [];
  }
  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    const exact = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(lang.toLowerCase()));
    const preferred = exact.find(v => /natural|google|libby|sonia|aria|jenny|zira|hazel/i.test(v.name));
    return preferred || exact[0] || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en')) || null;
  }

  function clearAllHighlights() {
    document.querySelectorAll('.speaking-now, .active-seg, .blending-whole').forEach(node => {
      node.classList.remove('speaking-now', 'active-seg', 'blending-whole');
    });
  }

  function stopAllAudio() {
    sequenceId++;
    try {
      sharedPlayer.pause();
      sharedPlayer.currentTime = 0;
      sharedPlayer.onended = null;
      sharedPlayer.onerror = null;
    } catch (e) {}
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    clearAllHighlights();
  }

  function playUrl(url, mySeq) {
    return new Promise((resolve) => {
      if (mySeq !== sequenceId) return resolve(false);
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        sharedPlayer.onended = null;
        sharedPlayer.onerror = null;
        resolve(ok);
      };
      sharedPlayer.onended = () => done(true);
      sharedPlayer.onerror = () => done(false);
      sharedPlayer.src = url;
      sharedPlayer.playbackRate = 1.0;
      const p = sharedPlayer.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => done(false));
      }
      setTimeout(() => done(true), 3000);
    });
  }

  function waitMs(ms, mySeq) {
    return new Promise(resolve => setTimeout(() => resolve(mySeq === sequenceId), ms));
  }

  // Safe TTS fallback with Chrome post-cancel delay fix (only used for full multi-word sentences or missing MP3)
  function speakTtsFallback(text, langOverride, mySeq) {
    return new Promise((resolve) => {
      if (!audioEnabled || !text || !('speechSynthesis' in window) || mySeq !== sequenceId) {
        return resolve();
      }
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
      setTimeout(() => {
        if (mySeq !== sequenceId) return resolve();
        try {
          const lang = langOverride || preferredLang;
          const u = new SpeechSynthesisUtterance(text);
          u.lang = lang;
          u.rate = speechRate;
          u.pitch = 1.02;
          const v = pickVoice(lang);
          if (v) u.voice = v;
          let finished = false;
          const fin = () => { if (!finished) { finished = true; resolve(); } };
          u.onend = fin;
          u.onerror = fin;
          window.speechSynthesis.speak(u);
          setTimeout(fin, Math.max(2500, text.length * 110));
        } catch (err) {
          resolve();
        }
      }, 55);
    });
  }

  function cleanWordSlug(word) {
    return (word || '').toLowerCase().trim().replace(/[^a-z]/g, '');
  }

  async function playWordAudio(word, mySeq) {
    if (mySeq !== sequenceId || !word) return;
    const slug = cleanWordSlug(word);
    if (slug) {
      const ok = await playUrl(`/phonics-assets/words/${encodeURIComponent(slug)}.mp3?v=1`, mySeq);
      if (ok || mySeq !== sequenceId) return;
    }
    await speakTtsFallback(word, preferredLang, mySeq);
  }

  // Live Sound-by-Sound Blending: /b/ -> /i/ -> /t/ -> "bit!"
  async function playBlendingWord(el, phonemeList, wholeWord) {
    if (!audioEnabled) return;
    stopAllAudio();
    const mySeq = ++sequenceId;
    el.classList.add('speaking-now');

    if (!blendMode || !phonemeList.length) {
      el.classList.add('blending-whole');
      await playWordAudio(wholeWord, mySeq);
      if (mySeq === sequenceId) clearAllHighlights();
      return;
    }

    const segNodes = el.querySelectorAll('.seg-unit');
    for (let i = 0; i < phonemeList.length; i++) {
      if (mySeq !== sequenceId) return;
      const key = phonemeList[i].trim();
      segNodes.forEach(n => n.classList.remove('active-seg'));
      if (segNodes[i]) segNodes[i].classList.add('active-seg');
      await playUrl(`/phonics-assets/sounds/${encodeURIComponent(key)}.mp3?v=4`, mySeq);
      if (mySeq !== sequenceId) return;
      await waitMs(110, mySeq);
    }

    if (mySeq !== sequenceId) return;
    segNodes.forEach(n => n.classList.remove('active-seg'));
    el.classList.add('blending-whole');
    await waitMs(140, mySeq);
    if (wholeWord) {
      await playWordAudio(wholeWord, mySeq);
    }
    if (mySeq === sequenceId) clearAllHighlights();
  }

  // Consonant Blend Progression: /d/ -> /r/ -> /dr/ (real fused blend!) -> "drum!"
  async function playConsonantBlendUnit(el, blendKey, parts, wholeWord) {
    if (!audioEnabled) return;
    stopAllAudio();
    const mySeq = ++sequenceId;
    el.classList.add('speaking-now');

    if (blendMode && parts.length) {
      for (let i = 0; i < parts.length; i++) {
        if (mySeq !== sequenceId) return;
        await playUrl(`/phonics-assets/sounds/${encodeURIComponent(parts[i])}.mp3?v=4`, mySeq);
        if (mySeq !== sequenceId) return;
        await waitMs(115, mySeq);
      }
      if (mySeq !== sequenceId) return;
      await waitMs(70, mySeq);
    }

    if (mySeq !== sequenceId) return;
    el.classList.add('blending-whole');
    await playUrl(`/phonics-assets/blends/${encodeURIComponent(blendKey)}.mp3?v=1`, mySeq);
    if (mySeq !== sequenceId) return;

    if (wholeWord) {
      await waitMs(200, mySeq);
      if (mySeq !== sequenceId) return;
      await playWordAudio(wholeWord, mySeq);
    }
    if (mySeq === sequenceId) clearAllHighlights();
  }

  async function playPhonemeThenWord(phonemeKey, followUpWord, el) {
    if (!audioEnabled) return;
    stopAllAudio();
    const mySeq = ++sequenceId;
    if (el) el.classList.add('speaking-now');

    const played = await playUrl(`/phonics-assets/sounds/${encodeURIComponent(phonemeKey)}.mp3?v=4`, mySeq);
    if (mySeq !== sequenceId) return;
    if (followUpWord) {
      if (played) await waitMs(190, mySeq);
      if (mySeq !== sequenceId) return;
      await playWordAudio(followUpWord, mySeq);
    }
    if (mySeq === sequenceId) clearAllHighlights();
  }

  // Subtle Web Audio chime for interactive quiz feedback (works 100% offline!)
  let audioCtx = null;
  function playChime(isRight) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      o.type = isRight ? 'sine' : 'triangle';
      const now = audioCtx.currentTime;
      if (isRight) {
        o.frequency.setValueAtTime(587.33, now);
        o.frequency.setValueAtTime(880.0, now + 0.09);
      } else {
        o.frequency.setValueAtTime(240, now);
        o.frequency.setValueAtTime(190, now + 0.1);
      }
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      o.start(now); o.stop(now + 0.3);
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    // -2. Inline Elkonin Box "Check Spelling" Reveal Toggle
    const revBtn = e.target.closest('.reveal-btn');
    if (revBtn) {
      e.stopPropagation();
      const card = revBtn.closest('.panel-card');
      if (!card) return;
      const boxes = card.querySelectorAll('.elk-box[data-reveal]');
      const isShown = revBtn.dataset.shown === '1';
      boxes.forEach(bx => {
        if (isShown) {
          bx.textContent = '';
          bx.classList.remove('filled');
        } else {
          bx.textContent = bx.getAttribute('data-reveal') || '';
          bx.classList.add('filled');
        }
      });
      revBtn.dataset.shown = isShown ? '0' : '1';
      revBtn.textContent = isShown ? '👁️ Check Spelling' : '🙈 Hide';
      if (!isShown) {
        const w = card.getAttribute('data-word');
        if (w) { const mySeq = ++sequenceId; playWordAudio(w, mySeq); }
      }
      return;
    }

    // -1. Inline Workbook Interactive Circle / Pill Quiz Buttons
    const qBtn = e.target.closest('[data-quiz-correct]');
    if (qBtn) {
      e.stopPropagation();
      const ok = qBtn.getAttribute('data-quiz-correct') === '1';
      qBtn.classList.remove('q-right', 'q-wrong');
      qBtn.classList.add(ok ? 'q-right' : 'q-wrong');
      playChime(ok);
      if (ok && window.LearnCareProgress) {
        window.LearnCareProgress.addStar('workbook');
      }
      const sp = qBtn.getAttribute('data-speak');
      if (sp) {
        const mySeq = ++sequenceId;
        playWordAudio(sp, mySeq);
      }
      return;
    }

    // 0. Consonant Blend Unit (/d/ -> /r/ -> /dr/ -> "drum")
    const unitTarget = e.target.closest('[data-blend-unit]');
    if (unitTarget) {
      e.stopPropagation();
      const bKey = (unitTarget.getAttribute('data-blend-unit') || '').trim();
      const rawParts = unitTarget.getAttribute('data-blend-parts') || '';
      const parts = rawParts.split(',').map(s => s.trim()).filter(Boolean);
      const word = unitTarget.getAttribute('data-word') || '';
      playConsonantBlendUnit(unitTarget, bKey, parts, word);
      return;
    }

    // 1. Live Sound-by-Sound Blending (words!)
    const blendTarget = e.target.closest('[data-blend]');
    if (blendTarget) {
      e.stopPropagation();
      const raw = blendTarget.getAttribute('data-blend') || '';
      const keys = raw.split(',').map(s => s.trim()).filter(Boolean);
      const word = blendTarget.getAttribute('data-word') || blendTarget.getAttribute('data-speak') || '';
      playBlendingWord(blendTarget, keys, word);
      return;
    }

    // 2. Pure Phoneme Sound Card / Tile
    const phTarget = e.target.closest('[data-phoneme]');
    if (phTarget) {
      e.stopPropagation();
      const phKey = phTarget.getAttribute('data-phoneme');
      const followWord = phTarget.getAttribute('data-follow-word') || '';
      playPhonemeThenWord(phKey, followWord, phTarget);
      return;
    }

    // 3. Spoken Word or Sentence (checks word MP3 first for single words, else clean TTS)
    const target = e.target.closest('[data-speak]');
    if (!target) return;
    stopAllAudio();
    const mySeq = ++sequenceId;
    target.classList.add('speaking-now');
    const text = (target.getAttribute('data-speak') || '').trim();
    const isSingleWord = /^[a-zA-Z]+$/.test(text);
    const done = () => { if (mySeq === sequenceId) clearAllHighlights(); };
    if (isSingleWord) {
      playWordAudio(text, mySeq).then(done);
    } else {
      speakTtsFallback(text, target.getAttribute('data-lang') || preferredLang, mySeq).then(done);
    }
  });

  function initToolbar() {
    const pageSelect = document.getElementById('pageJumpSelect');
    if (pageSelect) {
      const pages = document.querySelectorAll('.page');
      pageSelect.innerHTML = '';
      pages.forEach((pg, idx) => {
        const label = pg.getAttribute('data-page-title') || `Page ${idx + 1}`;
        const opt = document.createElement('option');
        opt.value = idx;
        opt.textContent = `P.${idx + 1} — ${label}`;
        pageSelect.appendChild(opt);
      });
      pageSelect.addEventListener('change', function () {
        const idx = parseInt(this.value, 10);
        if (pages[idx]) pages[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    const accentSelect = document.getElementById('accentSelect');
    if (accentSelect) {
      accentSelect.addEventListener('change', function () {
        preferredLang = this.value;
        const mySeq = ++sequenceId;
        speakTtsFallback('Ready to blend and read!', preferredLang, mySeq);
      });
    }

    const blendBtn = document.getElementById('toggleBlendBtn');
    if (blendBtn) {
      blendBtn.addEventListener('click', function () {
        blendMode = !blendMode;
        this.textContent = blendMode ? '✨ Blend: /b/-/i/-/t/ → bit' : '📖 Blend: Word Only';
        this.classList.toggle('active', !blendMode);
      });
    }

    const audioBtn = document.getElementById('toggleAudioBtn');
    if (audioBtn) {
      audioBtn.addEventListener('click', function () {
        audioEnabled = !audioEnabled;
        if (!audioEnabled) stopAllAudio();
        this.textContent = audioEnabled ? '🔊 Audio: ON' : '🔇 Audio: OFF';
        this.classList.toggle('active', !audioEnabled);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initToolbar);
})();
