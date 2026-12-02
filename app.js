(() => {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  Einstellungen & Vorlagen
   * ------------------------------------------------------------------ */

  const STORAGE_KEY = 'ringer-timer.settings.v2';
  const PRESETS_KEY = 'ringer-timer.presets.v1';
  const LOGO_KEY = 'ringer-timer.logo.v1';
  const APP_LOGO = './assets/app-logo.png';
  const DEFAULT_LOGO = './assets/logo.png';

  const PRESETS = {
    ringen: { prepare: 10, work: 180, rest: 60, rounds: 5 },
    bodenkampf: { prepare: 10, work: 30, rest: 30, rounds: 8 },
  };

  const DEFAULTS = { ...PRESETS.ringen, sound: true, voice: false, vibration: true, mode: 'ringen' };
  const LIMITS = {
    prepare: { min: 0, max: 120, step: 5 },
    work: { min: 5, max: 900, step: 5 },
    rest: { min: 0, max: 600, step: 5 },
    rounds: { min: 1, max: 50, step: 1 },
  };
  const PRESET_KEYS = ['prepare', 'work', 'rest', 'rounds'];

  const $ = (id) => document.getElementById(id);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function matchesValues(settings, preset) {
    return PRESET_KEYS.every((key) => settings[key] === preset[key]);
  }

  function loadCustomPresets() {
    try {
      const raw = localStorage.getItem(PRESETS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list
        .filter(
          (item) =>
            item &&
            typeof item.id === 'string' &&
            typeof item.name === 'string' &&
            PRESET_KEYS.every((key) => Number.isFinite(item[key]))
        )
        .map((item) => ({
          id: item.id,
          name: item.name.slice(0, 24),
          prepare: clamp(Math.round(item.prepare), LIMITS.prepare.min, LIMITS.prepare.max),
          work: clamp(Math.round(item.work), LIMITS.work.min, LIMITS.work.max),
          rest: clamp(Math.round(item.rest), LIMITS.rest.min, LIMITS.rest.max),
          rounds: clamp(Math.round(item.rounds), LIMITS.rounds.min, LIMITS.rounds.max),
        }));
    } catch {
      return [];
    }
  }

  let customPresets = loadCustomPresets();

  function saveCustomPresets() {
    try {
      localStorage.setItem(PRESETS_KEY, JSON.stringify(customPresets));
    } catch {
      /* ignorieren */
    }
  }

  function findPreset(mode) {
    if (PRESETS[mode]) return PRESETS[mode];
    return customPresets.find((item) => item.id === mode) || null;
  }

  function loadSettings() {
    const settings = { ...DEFAULTS };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return settings;
      const saved = JSON.parse(raw);
      for (const key of PRESET_KEYS) {
        if (Number.isFinite(saved[key])) {
          settings[key] = clamp(Math.round(saved[key]), LIMITS[key].min, LIMITS[key].max);
        }
      }
      if (typeof saved.sound === 'boolean') settings.sound = saved.sound;
      if (typeof saved.voice === 'boolean') settings.voice = saved.voice;
      if (typeof saved.vibration === 'boolean') settings.vibration = saved.vibration;
      if (typeof saved.mode === 'string') settings.mode = saved.mode;
    } catch {
      /* localStorage nicht verfügbar / kaputter Eintrag -> Standardwerte */
    }

    // Vorlagen-Modus muss noch existieren und zu den Werten passen
    if (settings.mode !== 'custom') {
      const preset = findPreset(settings.mode);
      if (!preset || !matchesValues(settings, preset)) settings.mode = 'custom';
    }
    return settings;
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch {
      /* ignorieren: Timer funktioniert auch ohne Speichern */
    }
  }

  /* ------------------------------------------------------------------ *
   *  Elemente
   * ------------------------------------------------------------------ */

  const setupView = $('setupView');
  const timerView = $('timerView');
  const presets = $('presets');
  const customPresetsEl = $('customPresets');
  const customLabel = $('customLabel');
  const savePresetBtn = $('savePresetBtn');
  const presetForm = $('presetForm');
  const presetName = $('presetName');
  const presetCancel = $('presetCancel');
  const outputs = {
    prepare: $('out-prepare'),
    work: $('out-work'),
    rest: $('out-rest'),
    rounds: $('out-rounds'),
  };

  const brandLogo = $('brandLogo');
  const timerLogo = $('timerLogo');
  const logoPick = $('logoPick');
  const logoClear = $('logoClear');
  const logoInput = $('logoInput');

  const helpBtn = $('helpBtn');
  const helpOverlay = $('helpOverlay');
  const helpClose = $('helpClose');
  const helpDemo = $('helpDemo');
  const helpRing = $('helpRing');
  const helpPhase = $('helpPhase');
  const helpTime = $('helpTime');

  const soundToggle = $('soundToggle');
  const voiceToggle = $('voiceToggle');
  const voiceRow = $('voiceRow');
  const vibrationToggle = $('vibrationToggle');
  const vibrationRow = $('vibrationRow');
  const shareRow = $('shareRow');
  const shareBtn = $('shareBtn');
  const startBtn = $('startBtn');
  const installBtn = $('installBtn');
  const iosHint = $('iosHint');

  const ring = $('ring');
  const phaseLabel = $('phaseLabel');
  const timeDisplay = $('timeDisplay');
  const roundLabel = $('roundLabel');
  const lastRoundBadge = $('lastRound');
  const pauseBtn = $('pauseBtn');
  const skipBtn = $('skipBtn');
  const stopBtn = $('stopBtn');

  const doneOverlay = $('doneOverlay');
  const doneSummary = $('doneSummary');
  const doneBack = $('doneBack');

  /* ------------------------------------------------------------------ *
   *  Zustand
   * ------------------------------------------------------------------ */

  const PHASE_LABELS = { prepare: 'Vorbereitung', work: 'Belastung', rest: 'Pause' };
  const canVibrate = typeof navigator.vibrate === 'function';
  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  let cfg = loadSettings();
  let run = null; // { phase, round, endAt, duration, paused, remaining }
  let ticker = null;
  let lastSecondBeep = null;
  let audioCtx = null;
  let wakeLock = null;
  let deferredInstall = null;
  let logoData = readStoredLogo();
  let helpTimer = null;
  const helpReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fmt = (totalSeconds) => {
    const s = Math.max(0, Math.ceil(totalSeconds));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  /* ------------------------------------------------------------------ *
   *  Vereinslogo
   * ------------------------------------------------------------------ */

  function readStoredLogo() {
    try {
      return localStorage.getItem(LOGO_KEY);
    } catch {
      return null;
    }
  }

  function applyLogo() {
    // Kopfzeile: festes App-Logo. Im Timer: Vereinslogo bzw. eigenes Logo.
    brandLogo.hidden = false;
    brandLogo.src = APP_LOGO;

    timerLogo.hidden = false;
    timerLogo.onerror = () => {
      timerLogo.hidden = true;
    };
    timerLogo.src = logoData || DEFAULT_LOGO;

    logoClear.hidden = !logoData;
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Bild konnte nicht gelesen werden'));
      };
      img.src = url;
    });
  }

  async function makeLogoDataUrl(file) {
    const { img, url } = await loadImage(file);
    const max = 640;
    const longest = Math.max(img.naturalWidth, img.naturalHeight) || 1;
    const scale = Math.min(1, max / longest);
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    URL.revokeObjectURL(url);

    const webp = canvas.toDataURL('image/webp', 0.9);
    return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/png');
  }

  logoPick.addEventListener('click', () => logoInput.click());

  logoInput.addEventListener('change', async () => {
    const file = logoInput.files && logoInput.files[0];
    logoInput.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Bitte eine Bilddatei auswählen.');
      return;
    }
    try {
      const data = await makeLogoDataUrl(file);
      localStorage.setItem(LOGO_KEY, data);
      logoData = data;
      applyLogo();
    } catch {
      alert('Logo konnte nicht gespeichert werden. Bitte ein kleineres Bild versuchen.');
    }
  });

  logoClear.addEventListener('click', () => {
    try {
      localStorage.removeItem(LOGO_KEY);
    } catch {
      /* ignorieren */
    }
    logoData = null;
    applyLogo();
  });

  /* ------------------------------------------------------------------ *
   *  Ton, Sprache & Vibration
   * ------------------------------------------------------------------ */

  function unlockAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) audioCtx = new AudioCtor();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }

  function tone(freq, duration, { volume = 0.25, delay = 0, type = 'triangle' } = {}) {
    if (!cfg.sound || !audioCtx) return;
    const start = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function buzz(pattern) {
    if (cfg.vibration && canVibrate) navigator.vibrate(pattern);
  }

  function germanVoice() {
    if (!canSpeak) return null;
    const voices = speechSynthesis.getVoices();
    return (
      voices.find((voice) => /^de(-|_)/i.test(voice.lang)) ||
      voices.find((voice) => /german|deutsch/i.test(voice.name)) ||
      null
    );
  }

  function speak(text, { rate = 1.05 } = {}) {
    if (!cfg.voice || !canSpeak || !text) return;
    try {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      const voice = germanVoice();
      if (voice) utterance.voice = voice;
      utterance.rate = rate;
      utterance.pitch = 1;
      utterance.volume = 1;
      speechSynthesis.speak(utterance);
    } catch {
      /* Sprachausgabe ist optional */
    }
  }

  function stopSpeech() {
    if (!canSpeak) return;
    try {
      speechSynthesis.cancel();
    } catch {
      /* ignorieren */
    }
  }

  function phaseCue(phase) {
    if (phase === 'work') {
      tone(784, 0.1, { volume: 0.3 });
      tone(1046, 0.16, { volume: 0.3, delay: 0.15 });
      buzz([90, 70, 120]);
      if (run.round === 1) speak('Los');
      else if (run.round === cfg.rounds) speak('Letzte Runde');
      else speak(`Runde ${run.round}`);
    } else if (phase === 'rest') {
      tone(466, 0.2, { volume: 0.24 });
      buzz([180]);
      speak('Pause');
    } else if (phase === 'prepare') {
      tone(587, 0.12, { volume: 0.2 });
      speak('Vorbereitung');
    }
  }

  function doneCue() {
    [0, 0.16, 0.32].forEach((delay) => tone(1046, 0.14, { volume: 0.28, delay }));
    buzz([140, 80, 140, 80, 320]);
    speak('Geschafft');
  }

  /* ------------------------------------------------------------------ *
   *  Bildschirm wach halten
   * ------------------------------------------------------------------ */

  async function keepScreenAwake() {
    if (!('wakeLock' in navigator) || wakeLock || !run) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
    } catch {
      wakeLock = null; // z. B. wenn die Seite nicht sichtbar ist
    }
  }

  async function releaseScreen() {
    if (!wakeLock) return;
    try {
      await wakeLock.release();
    } catch {
      /* ignorieren */
    }
    wakeLock = null;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    if (run && !run.paused) {
      keepScreenAwake();
      tick();
    }
  });

  /* ------------------------------------------------------------------ *
   *  Timer-Logik
   * ------------------------------------------------------------------ */

  function startWorkout() {
    stopSpeech();
    run = { phase: null, round: 1, endAt: 0, duration: 0, paused: false, remaining: 0 };
    setupView.hidden = true;
    timerView.hidden = false;
    doneOverlay.hidden = true;
    document.body.classList.add('running');
    startTicker();
    keepScreenAwake();
    startPhase(cfg.prepare > 0 ? 'prepare' : 'work');
  }

  function startPhase(phase, silent = false) {
    run.phase = phase;
    run.duration = cfg[phase] * 1000;
    run.endAt = Date.now() + run.duration;
    run.paused = false;
    lastSecondBeep = null;
    if (!silent) phaseCue(phase);
    render();
  }

  function advance(silent = false) {
    if (!run) return;

    if (run.phase === 'prepare') {
      startPhase('work', silent);
      return;
    }

    if (run.phase === 'work') {
      if (run.round >= cfg.rounds) {
        finishWorkout(silent);
      } else if (cfg.rest > 0) {
        startPhase('rest', silent);
      } else {
        run.round += 1;
        startPhase('work', silent);
      }
      return;
    }

    // Pause beendet
    run.round += 1;
    startPhase('work', silent);
  }

  function finishWorkout(silent = false) {
    run = null;
    stopTicker();
    releaseScreen();
    document.body.dataset.phase = 'done';
    timeDisplay.textContent = '00:00';
    ring.style.setProperty('--p', 100);
    if (!silent) doneCue();
    doneSummary.textContent = `${cfg.rounds} × ${fmt(cfg.work)} Belastung · ${fmt(cfg.rest)} Pause`;
    setupView.hidden = true;
    doneOverlay.hidden = false;
  }

  function resetToSetup() {
    run = null;
    stopTicker();
    stopSpeech();
    releaseScreen();
    doneOverlay.hidden = true;
    timerView.hidden = true;
    setupView.hidden = false;
    document.body.classList.remove('running');
    document.body.dataset.phase = 'idle';
    syncSetup();
  }

  function startTicker() {
    stopTicker();
    ticker = setInterval(tick, 100);
  }

  function stopTicker() {
    if (!ticker) return;
    clearInterval(ticker);
    ticker = null;
  }

  function tick() {
    if (!run || run.paused) return;

    // Nachgeholte Phasen (z. B. wenn das Gerät kurz im Hintergrund war)
    let guard = 0;
    while (run && !run.paused && Date.now() >= run.endAt && guard < 200) {
      advance(guard > 0);
      guard += 1;
    }
    if (!run) return;

    const remaining = run.endAt - Date.now();
    const seconds = Math.ceil(remaining / 1000);
    if (seconds <= 3 && seconds >= 1) {
      const key = `${run.phase}:${run.round}:${seconds}`;
      if (lastSecondBeep !== key) {
        lastSecondBeep = key;
        tone(seconds === 1 ? 1046 : 660, 0.08, { volume: 0.18 });
        buzz(20);
        // 3-2-1 vor dem Start einer Belastung ansagen
        if (run.phase === 'prepare' || run.phase === 'rest') speak(String(seconds), { rate: 1 });
      }
    }

    render();
  }

  function render() {
    if (!run) return;
    const remaining = Math.max(0, run.endAt - Date.now());
    timeDisplay.textContent = fmt(remaining / 1000);
    phaseLabel.textContent = PHASE_LABELS[run.phase];
    roundLabel.textContent = `Runde ${run.round} / ${cfg.rounds}`;
    lastRoundBadge.hidden = !(run.phase === 'work' && run.round === cfg.rounds);
    document.body.dataset.phase = run.phase;

    const progress = run.duration ? 1 - remaining / run.duration : 1;
    ring.style.setProperty('--p', (clamp(progress, 0, 1) * 100).toFixed(2));
    pauseBtn.textContent = run.paused ? 'Fortsetzen' : 'Pause';
  }

  function togglePause() {
    if (!run) return;
    if (run.paused) {
      run.endAt = Date.now() + run.remaining;
      run.paused = false;
      keepScreenAwake();
    } else {
      run.remaining = Math.max(0, run.endAt - Date.now());
      run.paused = true;
      stopSpeech();
    }
    render();
  }

  function skipPhase() {
    if (!run) return;
    run.paused = false;
    stopSpeech();
    advance();
  }

  /* ------------------------------------------------------------------ *
   *  Setup-Ansicht
   * ------------------------------------------------------------------ */

  function renderCustomPresets() {
    customPresetsEl.innerHTML = '';
    for (const preset of customPresets) {
      const chip = document.createElement('div');
      chip.className = 'chip' + (cfg.mode === preset.id ? ' active' : '');

      const load = document.createElement('button');
      load.type = 'button';
      load.className = 'preset';
      load.dataset.custom = preset.id;
      load.textContent = preset.name;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'chip-del';
      remove.dataset.remove = preset.id;
      remove.setAttribute('aria-label', `${preset.name} löschen`);
      remove.textContent = '×';

      chip.append(load, remove);
      customPresetsEl.append(chip);
    }
    customLabel.hidden = customPresets.length === 0;
  }

  function syncSetup() {
    for (const key of ['prepare', 'work', 'rest']) {
      outputs[key].value = fmt(cfg[key]);
    }
    outputs.rounds.value = String(cfg.rounds);

    presets.querySelectorAll('.preset').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === cfg.mode);
    });

    renderCustomPresets();

    soundToggle.checked = cfg.sound;
    voiceToggle.checked = cfg.voice;
    voiceRow.hidden = !canSpeak;
    vibrationToggle.checked = cfg.vibration;
    vibrationRow.hidden = !canVibrate;
  }

  function setSetting(key, value) {
    cfg[key] = value;
    cfg.mode = 'custom';
    saveSettings();
    syncSetup();
  }

  function formatValue(key, value) {
    return key === 'rounds' ? String(value) : fmt(value);
  }

  function parseTypedValue(key, raw) {
    const text = String(raw).trim();
    if (!text) return null;

    if (key === 'rounds') {
      return /^\d+$/.test(text) ? parseInt(text, 10) : null;
    }

    // "3:00" bzw. "3:5" -> Minuten und Sekunden
    if (text.includes(':')) {
      const parts = text.split(':');
      if (parts.length !== 2) return null;
      if (!/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) return null;
      return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    }

    if (!/^\d+$/.test(text)) return null;
    if (text.length <= 2) return parseInt(text, 10);

    // Ziffern wie eine Uhrzeit lesen: 300 -> 3:00, 500 -> 5:00.
    // Ist der Sekundenteil größer als 59, alles als Sekunden deuten (180 -> 3:00).
    const seconds = parseInt(text.slice(-2), 10);
    const minutes = parseInt(text.slice(0, -2), 10);
    return seconds > 59 ? parseInt(text, 10) : minutes * 60 + seconds;
  }

  function commitTypedValue(key, input) {
    const parsed = parseTypedValue(key, input.value);
    const limits = LIMITS[key];

    if (parsed === null) {
      input.value = formatValue(key, cfg[key]);
      return;
    }

    const next = clamp(parsed, limits.min, limits.max);
    if (next === cfg[key]) {
      input.value = formatValue(key, next);
      return;
    }
    setSetting(key, next);
  }

  function applyPreset(mode) {
    const preset = findPreset(mode);
    if (preset) {
      for (const key of PRESET_KEYS) cfg[key] = preset[key];
    }
    cfg.mode = preset ? mode : 'custom';
    saveSettings();
    syncSetup();
  }

  presets.addEventListener('click', (event) => {
    const btn = event.target.closest('.preset');
    if (!btn) return;
    applyPreset(btn.dataset.preset);
  });

  customPresetsEl.addEventListener('click', (event) => {
    const removeBtn = event.target.closest('[data-remove]');
    if (removeBtn) {
      const preset = customPresets.find((item) => item.id === removeBtn.dataset.remove);
      if (!preset) return;
      if (!confirm(`Vorlage „${preset.name}“ löschen?`)) return;
      customPresets = customPresets.filter((item) => item.id !== preset.id);
      saveCustomPresets();
      if (cfg.mode === preset.id) cfg.mode = 'custom';
      saveSettings();
      syncSetup();
      return;
    }

    const loadBtn = event.target.closest('.preset[data-custom]');
    if (loadBtn) applyPreset(loadBtn.dataset.custom);
  });

  function openPresetForm() {
    savePresetBtn.hidden = true;
    presetForm.hidden = false;
    presetName.value = '';
    presetName.focus();
  }

  function closePresetForm() {
    presetForm.hidden = true;
    savePresetBtn.hidden = false;
  }

  savePresetBtn.addEventListener('click', openPresetForm);
  presetCancel.addEventListener('click', closePresetForm);

  presetForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = presetName.value.trim().slice(0, 24);
    const name = value || `Vorlage ${customPresets.length + 1}`;
    const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    customPresets.push({
      id,
      name,
      prepare: cfg.prepare,
      work: cfg.work,
      rest: cfg.rest,
      rounds: cfg.rounds,
    });
    saveCustomPresets();
    cfg.mode = id;
    saveSettings();
    closePresetForm();
    syncSetup();
  });

  document.querySelectorAll('.step').forEach((btn) => {
    btn.addEventListener('click', () => {
      const field = btn.dataset.field;
      const limits = LIMITS[field];
      const next = cfg[field] + Number(btn.dataset.delta) * limits.step;
      setSetting(field, clamp(next, limits.min, limits.max));
    });
  });

  for (const [key, input] of Object.entries(outputs)) {
    input.addEventListener('focus', () => input.select());

    input.addEventListener('blur', () => commitTypedValue(key, input));

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commitTypedValue(key, input);
        input.blur();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        input.value = formatValue(key, cfg[key]);
        input.blur();
      }
    });
  }

  soundToggle.addEventListener('change', () => {
    cfg.sound = soundToggle.checked;
    saveSettings();
    if (cfg.sound) unlockAudio();
  });

  voiceToggle.addEventListener('change', () => {
    cfg.voice = voiceToggle.checked;
    saveSettings();
    if (cfg.voice) {
      unlockAudio();
      speak('Sprachansage aktiv');
    } else {
      stopSpeech();
    }
  });

  vibrationToggle.addEventListener('change', () => {
    cfg.vibration = vibrationToggle.checked;
    saveSettings();
  });

  startBtn.addEventListener('click', () => {
    unlockAudio(); // Audio braucht eine Nutzer-Geste
    startWorkout();
  });

  pauseBtn.addEventListener('click', togglePause);
  skipBtn.addEventListener('click', skipPhase);
  stopBtn.addEventListener('click', resetToSetup);
  doneBack.addEventListener('click', resetToSetup);

  /* ------------------------------------------------------------------ *
   *  App teilen
   * ------------------------------------------------------------------ */

  const shareableUrl = location.href.split('#')[0];
  const isShareable =
    location.protocol === 'https:' &&
    !/^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/i.test(location.hostname);

  shareRow.hidden = !isShareable;

  shareBtn.addEventListener('click', async () => {
    const text = `MattenTakt – der Ringer-Timer fürs Training: ${shareableUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'MattenTakt', text, url: shareableUrl });
        return;
      } catch (error) {
        if (error && error.name === 'AbortError') return;
      }
    }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });

  /* ------------------------------------------------------------------ *
   *  Hilfe mit Demo-Animation
   * ------------------------------------------------------------------ */

  const HELP_STEPS = [
    { phase: 'prepare', seconds: 10, real: 2200 },
    { phase: 'work', seconds: 30, real: 4200 },
    { phase: 'rest', seconds: 20, real: 3000 },
  ];

  function startHelpDemo() {
    stopHelpDemo();

    // Grundzustand (auch bei reduzierter Bewegung)
    helpDemo.dataset.phase = 'work';
    helpPhase.textContent = PHASE_LABELS.work;
    helpTime.textContent = '00:30';
    helpRing.style.setProperty('--p', 0);

    if (helpReducedMotion) return;

    let index = 0;
    let stepStart = Date.now();

    const renderStep = () => {
      const step = HELP_STEPS[index];
      const elapsed = Date.now() - stepStart;
      const ratio = Math.min(1, elapsed / step.real);

      helpDemo.dataset.phase = step.phase;
      helpPhase.textContent = PHASE_LABELS[step.phase];
      helpTime.textContent = fmt(step.seconds * (1 - ratio));
      helpRing.style.setProperty('--p', (ratio * 100).toFixed(2));

      if (elapsed >= step.real) {
        index = (index + 1) % HELP_STEPS.length;
        stepStart = Date.now();
      }
    };

    renderStep();
    helpTimer = setInterval(renderStep, 80);
  }

  function stopHelpDemo() {
    if (helpTimer === null) return;
    clearInterval(helpTimer);
    helpTimer = null;
  }

  function openHelp() {
    helpOverlay.hidden = false;
    startHelpDemo();
    helpClose.focus({ preventScroll: true });
  }

  function closeHelp() {
    if (helpOverlay.hidden) return;
    helpOverlay.hidden = true;
    stopHelpDemo();
  }

  helpBtn.addEventListener('click', openHelp);
  helpClose.addEventListener('click', closeHelp);

  helpOverlay.addEventListener('click', (event) => {
    if (event.target === helpOverlay) closeHelp();
  });

  /* ------------------------------------------------------------------ *
   *  Tastatur (praktisch am Desktop)
   * ------------------------------------------------------------------ */

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;

    // Hilfe hat Vorrang
    if (!helpOverlay.hidden) {
      if (event.code === 'Escape') {
        event.preventDefault();
        closeHelp();
      }
      return;
    }

    const running = Boolean(run);

    if (event.code === 'Space' && (running || !doneOverlay.hidden)) {
      event.preventDefault();
      if (running) togglePause();
      return;
    }
    if (event.code === 'Escape' && (running || !doneOverlay.hidden)) {
      event.preventDefault();
      resetToSetup();
      return;
    }
    if (event.code === 'ArrowRight' && running) {
      event.preventDefault();
      skipPhase();
    }
  });

  /* ------------------------------------------------------------------ *
   *  Installation (PWA) & Service Worker
   * ------------------------------------------------------------------ */

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstall = event;
    installBtn.hidden = false;
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    try {
      await deferredInstall.userChoice;
    } catch {
      /* ignorieren */
    }
    deferredInstall = null;
    installBtn.hidden = true;
  });

  window.addEventListener('appinstalled', () => {
    installBtn.hidden = true;
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
    });
  }

  /* ------------------------------------------------------------------ *
   *  Start
   * ------------------------------------------------------------------ */

  const isIOS =
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  iosHint.hidden = !(isIOS && !isStandalone);

  applyLogo();
  syncSetup();
})();
