(() => {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  Konstanten & Wörterbuch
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

  const DEFAULT_COLORS = { prepare: '#a16207', work: '#c1121f', rest: '#0a5fa8', done: '#5b21b6' };
  const COLOR_KEYS = ['prepare', 'work', 'rest', 'done'];
  const DEFAULTS = {
    ...PRESETS.ringen,
    sound: true,
    voice: false,
    vibration: true,
    mode: 'ringen',
    lang: 'de',
    voiceGender: 'auto',
    donate: true,
    colors: { ...DEFAULT_COLORS },
  };

  const LIMITS = {
    prepare: { min: 0, max: 120, step: 5 },
    work: { min: 5, max: 900, step: 5 },
    rest: { min: 0, max: 600, step: 5 },
    rounds: { min: 1, max: 50, step: 1 },
  };
  const PRESET_KEYS = ['prepare', 'work', 'rest', 'rounds'];
  const LOCALES = { de: 'de-DE', en: 'en-US', fr: 'fr-FR', ru: 'ru-RU', fa: 'fa-AF' };

  const I18N = {
    de: {
      tagline: 'Ringer-Timer', help: 'Hilfe', settings: 'Einstellungen', back: 'Zurück', start: 'Start',
      total: 'Gesamtzeit', template: 'Vorlage', presetRingen: 'Ringen', presetBodenkampf: 'Bodenkampf', presetCustom: 'Individuell',
      customPresets: 'Eigene', savePreset: '+ Aktuelle Werte als Vorlage', presetName: 'Name, z. B. Sparring', save: 'Speichern', cancel: 'Abbrechen',
      prepare: 'Vorbereitung', work: 'Belastung', rest: 'Pause', rounds: 'Runden',
      tip: 'Tipp: Auf eine Zahl tippen und direkt eintippen, z. B. 3:00 oder 300.',
      soundSection: 'Ton, Stimme & Sprache', sound: 'Signalton', voice: 'Sprachansage', voiceType: 'Stimme',
      voiceAuto: 'Automatisch', voiceFemale: 'Weiblich', voiceMale: 'Männlich', vibration: 'Vibration',
      colors: 'Farben', phasePrepare: 'Vorbereitung', phaseWork: 'Belastung', phaseRest: 'Pause', phaseDone: 'Ende', reset: 'Standard',
      language: 'Sprache', clubLogo: 'Vereinslogo', change: 'Ändern', appSection: 'App', install: 'Installieren',
      share: 'Teilen', shareApp: 'App weitergeben',
      donateTitle: 'Unterstützen',
      donateText: 'MattenTakt ist kostenlos und werbefrei. Wenn es dir hilft, freue ich mich über eine kleine Spende.',
      donateBtn: 'Mit PayPal spenden', donateShow: 'Spendenhinweis', notes: 'Hinweise', noteSound: 'Ton kommt erst nach dem ersten Tippen.',
      installAndroid: 'Installieren: im Chrome-Browser das Menü ⋮ oben rechts öffnen und „App installieren“ wählen. In WhatsApp & Co. geht das nicht.',
      installIos: 'Installieren: in Safari auf Teilen → „Zum Home-Bildschirm“ → „Hinzufügen“ tippen.',
      noteScreen: 'Der Bildschirm bleibt während des Trainings an.',
      iosHint: 'iPhone: In Safari auf Teilen → Zum Home-Bildschirm, damit der Timer wie eine App startet.',
      versionLabel: 'Version', version: 'MattenTakt 8',
      lastRound: 'Letzte Runde', round: 'Runde', pause: 'Pause', resume: 'Fortsetzen', skip: 'Überspringen', stop: 'Stopp', addRound: '+1 Runde',
      doneTitle: 'Einheit geschafft', deleteConfirm: 'Vorlage „{name}“ löschen?',
      alertImage: 'Bitte eine Bilddatei auswählen.', alertLogo: 'Logo konnte nicht gespeichert werden. Bitte ein kleineres Bild versuchen.',
      voiceOn: 'Sprachansage aktiv', extraRound: 'Zusätzliche Runde',
      spokenLast: 'Letzte Runde', spokenRound: 'Runde {n}', spokenGo: 'Los', spokenDone: 'Geschafft',
      helpTitle: 'So funktioniert MattenTakt', helpIntro: 'Vorlage wählen, Start tippen – die Farbe zeigt, was gerade dran ist:',
      helpControls: 'Unten jederzeit: Pause, Überspringen, +1 Runde, Stopp.', helpStart: "Los geht's",
    },
    en: {
      tagline: 'Wrestling timer', help: 'Help', settings: 'Settings', back: 'Back', start: 'Start',
      total: 'Total time', template: 'Preset', presetRingen: 'Wrestling', presetBodenkampf: 'Ground fighting', presetCustom: 'Custom',
      customPresets: 'Custom', savePreset: '+ Save current values as preset', presetName: 'Name, e.g. sparring', save: 'Save', cancel: 'Cancel',
      prepare: 'Preparation', work: 'Work', rest: 'Rest', rounds: 'Rounds',
      tip: 'Tip: tap a number and type it directly, e.g. 3:00 or 300.',
      soundSection: 'Sound, voice & language', sound: 'Sound', voice: 'Voice announcements', voiceType: 'Voice',
      voiceAuto: 'Automatic', voiceFemale: 'Female', voiceMale: 'Male', vibration: 'Vibration',
      colors: 'Colors', phasePrepare: 'Preparation', phaseWork: 'Work', phaseRest: 'Rest', phaseDone: 'Finish', reset: 'Default',
      language: 'Language', clubLogo: 'Club logo', change: 'Change', appSection: 'App', install: 'Install',
      share: 'Share', shareApp: 'Share app',
      donateTitle: 'Support',
      donateText: "MattenTakt is free and ad-free. If it helps you, I'd appreciate a small donation.",
      donateBtn: 'Donate with PayPal', donateShow: 'Donation note', notes: 'Notes', noteSound: 'Sound starts after your first tap.',
      installAndroid: 'To install: open the ⋮ menu in Chrome and choose “Install app”. This does not work inside WhatsApp etc.',
      installIos: 'To install: in Safari tap Share → “Add to Home Screen” → “Add”.',
      noteScreen: 'The screen stays on during training.',
      iosHint: 'iPhone: in Safari tap Share → Add to Home Screen to launch the timer like an app.',
      versionLabel: 'Version', version: 'MattenTakt 8',
      lastRound: 'Last round', round: 'Round', pause: 'Pause', resume: 'Resume', skip: 'Skip', stop: 'Stop', addRound: '+1 round',
      doneTitle: 'Session complete', deleteConfirm: 'Delete preset “{name}”?',
      alertImage: 'Please choose an image file.', alertLogo: 'The logo could not be saved. Try a smaller image.',
      voiceOn: 'Voice announcements on', extraRound: 'Extra round',
      spokenLast: 'Last round', spokenRound: 'Round {n}', spokenGo: 'Go', spokenDone: 'Done',
      helpTitle: 'How MattenTakt works', helpIntro: "Pick a preset, tap Start – the color shows what's next:",
      helpControls: 'Always available below: pause, skip, +1 round, stop.', helpStart: 'Got it',
    },
    fr: {
      tagline: 'Minuteur de lutte', help: 'Aide', settings: 'Réglages', back: 'Retour', start: 'Démarrer',
      total: 'Durée totale', template: 'Modèle', presetRingen: 'Lutte', presetBodenkampf: 'Combat au sol', presetCustom: 'Personnalisé',
      customPresets: 'Personnalisés', savePreset: '+ Enregistrer les valeurs actuelles', presetName: 'Nom, p. ex. sparring', save: 'Enregistrer', cancel: 'Annuler',
      prepare: 'Préparation', work: 'Effort', rest: 'Repos', rounds: 'Manches',
      tip: 'Astuce : touchez un chiffre et saisissez directement, p. ex. 3:00 ou 300.',
      soundSection: 'Son, voix et langue', sound: 'Son', voice: 'Annonces vocales', voiceType: 'Voix',
      voiceAuto: 'Automatique', voiceFemale: 'Féminine', voiceMale: 'Masculine', vibration: 'Vibration',
      colors: 'Couleurs', phasePrepare: 'Préparation', phaseWork: 'Effort', phaseRest: 'Repos', phaseDone: 'Fin', reset: 'Défaut',
      language: 'Langue', clubLogo: 'Logo du club', change: 'Changer', appSection: 'App', install: 'Installer',
      share: 'Partager', shareApp: "Partager l'app",
      donateTitle: 'Soutenir',
      donateText: 'MattenTakt est gratuit et sans publicité. Si cela vous aide, je serais ravi d’un petit don.',
      donateBtn: 'Faire un don via PayPal', donateShow: 'Note de don', notes: 'Remarques', noteSound: 'Le son démarre après le premier toucher.',
      installAndroid: 'Pour installer : dans Chrome, ouvrez le menu ⋮ en haut à droite et choisissez « Installer l’application ». Cela ne marche pas dans WhatsApp, etc.',
      installIos: 'Pour installer : dans Safari, touchez Partager → « Sur l’écran d’accueil » → « Ajouter ».',
      noteScreen: "L'écran reste allumé pendant l'entraînement.",
      iosHint: "iPhone : dans Safari, touchez Partager → Sur l'écran d'accueil pour lancer le minuteur comme une app.",
      versionLabel: 'Version', version: 'MattenTakt 8',
      lastRound: 'Dernière manche', round: 'Manche', pause: 'Pause', resume: 'Reprendre', skip: 'Passer', stop: 'Arrêter', addRound: '+1 manche',
      doneTitle: 'Séance terminée', deleteConfirm: 'Supprimer le modèle « {name} » ?',
      alertImage: 'Veuillez choisir un fichier image.', alertLogo: "Le logo n'a pas pu être enregistré. Essayez une image plus petite.",
      voiceOn: 'Annonces vocales activées', extraRound: 'Manche supplémentaire',
      spokenLast: 'Dernière manche', spokenRound: 'Manche {n}', spokenGo: 'Allez', spokenDone: 'Terminé',
      helpTitle: 'Comment fonctionne MattenTakt', helpIntro: 'Choisissez un modèle, touchez Démarrer – la couleur indique la phase :',
      helpControls: 'Toujours disponibles en bas : pause, passer, +1 manche, arrêter.', helpStart: "C'est parti",
    },
    ru: {
      tagline: 'Таймер для борьбы', help: 'Помощь', settings: 'Настройки', back: 'Назад', start: 'Старт',
      total: 'Общее время', template: 'Шаблон', presetRingen: 'Борьба', presetBodenkampf: 'Партер', presetCustom: 'Индивидуально',
      customPresets: 'Свои', savePreset: '+ Сохранить текущие значения', presetName: 'Название, напр. спарринг', save: 'Сохранить', cancel: 'Отмена',
      prepare: 'Подготовка', work: 'Нагрузка', rest: 'Отдых', rounds: 'Раунды',
      tip: 'Совет: коснитесь числа и введите его, напр. 3:00 или 300.',
      soundSection: 'Звук, голос и язык', sound: 'Звук', voice: 'Голосовые объявления', voiceType: 'Голос',
      voiceAuto: 'Автоматически', voiceFemale: 'Женский', voiceMale: 'Мужской', vibration: 'Вибрация',
      colors: 'Цвета', phasePrepare: 'Подготовка', phaseWork: 'Нагрузка', phaseRest: 'Отдых', phaseDone: 'Финиш', reset: 'По умолчанию',
      language: 'Язык', clubLogo: 'Логотип клуба', change: 'Изменить', appSection: 'Приложение', install: 'Установить',
      share: 'Поделиться', shareApp: 'Поделиться приложением',
      donateTitle: 'Поддержать',
      donateText: 'MattenTakt бесплатен и без рекламы. Если он помогает, буду рад небольшому пожертвованию.',
      donateBtn: 'Поддержать через PayPal', donateShow: 'Напоминание о донате', notes: 'Примечания', noteSound: 'Звук включится после первого нажатия.',
      installAndroid: 'Установка: в Chrome откройте меню ⋮ справа сверху и выберите «Установить приложение». В WhatsApp и т. п. это не работает.',
      installIos: 'Установка: в Safari нажмите «Поделиться» → «На экран Домой» → «Добавить».',
      noteScreen: 'Экран остаётся включённым во время тренировки.',
      iosHint: 'iPhone: в Safari нажмите «Поделиться» → «На экран Домой», чтобы запускать таймер как приложение.',
      versionLabel: 'Версия', version: 'MattenTakt 8',
      lastRound: 'Последний раунд', round: 'Раунд', pause: 'Пауза', resume: 'Продолжить', skip: 'Пропустить', stop: 'Стоп', addRound: '+1 раунд',
      doneTitle: 'Тренировка завершена', deleteConfirm: 'Удалить шаблон «{name}»?',
      alertImage: 'Выберите файл изображения.', alertLogo: 'Не удалось сохранить логотип. Попробуйте изображение меньше.',
      voiceOn: 'Голос включён', extraRound: 'Дополнительный раунд',
      spokenLast: 'Последний раунд', spokenRound: 'Раунд {n}', spokenGo: 'Начали', spokenDone: 'Готово',
      helpTitle: 'Как работает MattenTakt', helpIntro: 'Выберите шаблон, нажмите «Старт» – цвет показывает текущую фазу:',
      helpControls: 'Внизу всегда доступны: пауза, пропуск, +1 раунд, стоп.', helpStart: 'Понятно',
    },
    fa: {
      tagline: 'تایمر کشتی', help: 'کمک', settings: 'تنظیمات', back: 'بازگشت', start: 'شروع',
      total: 'زمان کل', template: 'قالب', presetRingen: 'کشتی', presetBodenkampf: 'مبارزه زمینی', presetCustom: 'دلخواه',
      customPresets: 'شخصی', savePreset: '+ ذخیره مقادیر فعلی به عنوان قالب', presetName: 'نام، مثلاً اسپارینگ', save: 'ذخیره', cancel: 'لغو',
      prepare: 'آماده‌سازی', work: 'فعالیت', rest: 'استراحت', rounds: 'راندها',
      tip: 'نکته: روی عدد بزنید و مستقیم وارد کنید، مثلاً 3:00 یا 300.',
      soundSection: 'صدا، گوینده و زبان', sound: 'صدا', voice: 'اعلان صوتی', voiceType: 'صدا',
      voiceAuto: 'خودکار', voiceFemale: 'زنانه', voiceMale: 'مردانه', vibration: 'لرزش',
      colors: 'رنگ‌ها', phasePrepare: 'آماده‌سازی', phaseWork: 'فعالیت', phaseRest: 'استراحت', phaseDone: 'پایان', reset: 'پیش‌فرض',
      language: 'زبان', clubLogo: 'لوگوی باشگاه', change: 'تغییر', appSection: 'برنامه', install: 'نصب',
      share: 'اشتراک‌گذاری', shareApp: 'اشتراک‌گذاری برنامه',
      donateTitle: 'پشتیبانی',
      donateText: 'MattenTakt رایگان و بدون تبلیغ است. اگر به شما کمک می‌کند، از کمک کوچک شما خوشحال می‌شوم.',
      donateBtn: 'کمک مالی با PayPal', donateShow: 'یادآوری کمک مالی', notes: 'نکته‌ها', noteSound: 'صدا پس از اولین لمس شروع می‌شود.',
      installAndroid: 'نصب: در مرورگر Chrome منوی ⋮ در بالا سمت راست را باز کنید و «نصب برنامه» را انتخاب کنید. در واتساپ و امثال آن کار نمی‌کند.',
      installIos: 'نصب: در Safari روی اشتراک‌گذاری → «افزودن به صفحه اصلی» → «افزودن» بزنید.',
      noteScreen: 'صفحه نمایش در طول تمرین روشن می‌ماند.',
      iosHint: 'آیفون: در سافاری روی اشتراک‌گذاری → افزودن به صفحه اصلی بزنید تا تایمر مثل یک برنامه باز شود.',
      versionLabel: 'نسخه', version: 'MattenTakt 8',
      lastRound: 'راند آخر', round: 'راند', pause: 'توقف', resume: 'ادامه', skip: 'رد کردن', stop: 'پایان', addRound: '+۱ راند',
      doneTitle: 'تمرین تمام شد', deleteConfirm: 'قالب «{name}» حذف شود؟',
      alertImage: 'لطفاً یک فایل تصویری انتخاب کنید.', alertLogo: 'لوگو ذخیره نشد. تصویر کوچک‌تری را امتحان کنید.',
      voiceOn: 'اعلان صوتی فعال شد', extraRound: 'راند اضافی',
      spokenLast: 'راند آخر', spokenRound: 'راند {n}', spokenGo: 'شروع', spokenDone: 'تمام شد',
      helpTitle: 'MattenTakt چگونه کار می‌کند', helpIntro: 'یک قالب انتخاب کنید و «شروع» را بزنید – رنگ نشان می‌دهد چه چیزی در جریان است:',
      helpControls: 'همیشه در پایین: توقف، رد کردن، +۱ راند، پایان.', helpStart: 'شروع',
    },
  };

  const $ = (id) => document.getElementById(id);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const round1 = (value) => Math.round(value * 10) / 10;

  const fmt = (totalSeconds) => {
    const s = Math.max(0, Math.ceil(totalSeconds));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  function t(key, vars) {
    const table = I18N[cfg.lang] || I18N.de;
    let text = table[key] || I18N.de[key] || key;
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.split('{' + name + '}').join(String(value));
      }
    }
    return text;
  }

  function matchesValues(settings, preset) {
    return PRESET_KEYS.every((key) => settings[key] === preset[key]);
  }

  function sessionTotalSeconds(rounds) {
    return cfg.prepare + rounds * cfg.work + Math.max(0, rounds - 1) * cfg.rest;
  }

  function validColor(value) {
    return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  }

  function contrastColor(hex) {
    const value = hex.replace('#', '');
    const r = parseInt(value.slice(0, 2), 16) / 255;
    const g = parseInt(value.slice(2, 4), 16) / 255;
    const b = parseInt(value.slice(4, 6), 16) / 255;
    const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    return lum > 0.42 ? '#101820' : '#ffffff';
  }

  /* ------------------------------------------------------------------ *
   *  Eigene Vorlagen & Einstellungen laden
   * ------------------------------------------------------------------ */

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
    const settings = { ...DEFAULTS, colors: { ...DEFAULT_COLORS } };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        for (const key of PRESET_KEYS) {
          if (Number.isFinite(saved[key])) {
            settings[key] = clamp(Math.round(saved[key]), LIMITS[key].min, LIMITS[key].max);
          }
        }
        if (typeof saved.sound === 'boolean') settings.sound = saved.sound;
        if (typeof saved.voice === 'boolean') settings.voice = saved.voice;
        if (typeof saved.vibration === 'boolean') settings.vibration = saved.vibration;
        if (typeof saved.donate === 'boolean') settings.donate = saved.donate;
        if (typeof saved.mode === 'string') settings.mode = saved.mode;
        if (typeof saved.lang === 'string' && I18N[saved.lang]) settings.lang = saved.lang;
        if (['auto', 'female', 'male'].includes(saved.voiceGender)) settings.voiceGender = saved.voiceGender;
        if (saved.colors && typeof saved.colors === 'object') {
          for (const key of COLOR_KEYS) {
            if (validColor(saved.colors[key])) settings.colors[key] = saved.colors[key].toLowerCase();
          }
        }
      }
    } catch {
      /* localStorage nicht verfügbar / kaputter Eintrag -> Standardwerte */
    }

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
  const settingsView = $('settingsView');
  const watermark = $('watermark');
  const presets = $('presets');
  const customPresetsEl = $('customPresets');
  const savePresetBtn = $('savePresetBtn');
  const presetForm = $('presetForm');
  const presetName = $('presetName');
  const presetCancel = $('presetCancel');
  const setupTotal = $('setupTotal');

  const outputs = {
    prepare: $('out-prepare'),
    work: $('out-work'),
    rest: $('out-rest'),
    rounds: $('out-rounds'),
  };

  const brandLogo = $('brandLogo');
  const logoPreview = $('logoPreview');
  const logoPick = $('logoPick');
  const logoClear = $('logoClear');
  const logoInput = $('logoInput');

  const settingsBtn = $('settingsBtn');
  const settingsBack = $('settingsBack');
  const helpBtn = $('helpBtn');
  const helpOverlay = $('helpOverlay');
  const helpClose = $('helpClose');
  const helpDemo = $('helpDemo');
  const helpRing = $('helpRing');
  const helpPhase = $('helpPhase');
  const helpTime = $('helpTime');
  const helpRound = $('helpRound');

  const soundToggle = $('soundToggle');
  const voiceToggle = $('voiceToggle');
  const voiceGenderRow = $('voiceGenderRow');
  const voiceGender = $('voiceGender');
  const vibrationToggle = $('vibrationToggle');
  const vibrationRow = $('vibrationRow');
  const langSelect = $('langSelect');
  const donateToggle = $('donateToggle');
  const startDonate = $('startDonate');
  const colorsReset = $('colorsReset');
  const colorInputs = {
    prepare: $('color-prepare'),
    work: $('color-work'),
    rest: $('color-rest'),
    done: $('color-done'),
  };

  const installRow = $('installRow');
  const installBtn = $('installBtn');
  const shareRow = $('shareRow');
  const shareBtn = $('shareBtn');
  const iosHint = $('iosHint');

  const startBtn = $('startBtn');
  const ring = $('ring');
  const phaseLabel = $('phaseLabel');
  const timeDisplay = $('timeDisplay');
  const roundLabel = $('roundLabel');
  const lastRoundBadge = $('lastRound');
  const totalTime = $('totalTime');
  const totalElapsed = $('totalElapsed');
  const totalFill = $('totalFill');
  const pauseBtn = $('pauseBtn');
  const skipBtn = $('skipBtn');
  const addRoundBtn = $('addRoundBtn');
  const stopBtn = $('stopBtn');

  const doneOverlay = $('doneOverlay');
  const doneSummary = $('doneSummary');
  const doneBack = $('doneBack');

  /* ------------------------------------------------------------------ *
   *  Zustand
   * ------------------------------------------------------------------ */

  const canVibrate = typeof navigator.vibrate === 'function';
  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const isIOS =
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  let cfg = loadSettings();
  let run = null;
  let ticker = null;
  let lastSecondBeep = null;
  let audioCtx = null;
  let masterGain = null;
  let wakeLock = null;
  let deferredInstall = null;
  let logoData = readStoredLogo();
  let helpTimer = null;
  let settingsOpen = false;
  const helpReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const watermarkCache = new Map();

  /* ------------------------------------------------------------------ *
   *  Logo & Wasserzeichen
   * ------------------------------------------------------------------ */

  function readStoredLogo() {
    try {
      const value = localStorage.getItem(LOGO_KEY);
      return value && value.startsWith('data:image/') ? value : null;
    } catch {
      return null;
    }
  }

  function loadImageFromSrc(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Bild konnte nicht geladen werden'));
      img.src = src;
    });
  }

  // Macher aus jedem Logo eine weiße Silhouette mit transparentem Hintergrund.
  // Dadurch wirkt das Vereinslogo als dezentes Wasserzeichen auf dunklem Grund.
  async function buildWatermark(src) {
    if (watermarkCache.has(src)) return watermarkCache.get(src);
    const img = await loadImageFromSrc(src);
    const longest = Math.max(img.naturalWidth, img.naturalHeight) || 1;
    const scale = Math.min(1, 900 / longest);
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const image = ctx.getImageData(0, 0, width, height);
    const data = image.data;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const alpha = clamp(Math.round((238 - lum) * 1.9), 0, 255);
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
      data[i + 3] = alpha;
    }
    ctx.putImageData(image, 0, 0);

    const uri = canvas.toDataURL('image/png');
    watermarkCache.set(src, uri);
    return uri;
  }

  async function applyLogo() {
    brandLogo.src = APP_LOGO;
    const current = logoData || DEFAULT_LOGO;
    logoPreview.hidden = false;
    logoPreview.onerror = () => {
      logoPreview.hidden = true;
    };
    logoPreview.src = current;
    logoClear.hidden = !logoData;

    try {
      const uri = await buildWatermark(current);
      watermark.style.backgroundImage = 'url("' + uri + '")';
    } catch {
      watermark.style.backgroundImage = 'url("' + current + '")';
    }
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

  /* ------------------------------------------------------------------ *
   *  Farben
   * ------------------------------------------------------------------ */

  function applyColors() {
    for (const key of COLOR_KEYS) {
      document.documentElement.style.setProperty('--c-' + key, cfg.colors[key]);
    }
  }

  function setPhaseTheme(phase) {
    const color = cfg.colors[phase] || cfg.colors.work;
    document.body.style.setProperty('--phase-bg', color);
    document.body.style.setProperty('--phase-fg', contrastColor(color));
  }

  function clearPhaseTheme() {
    document.body.style.removeProperty('--phase-bg');
    document.body.style.removeProperty('--phase-fg');
  }

  function updateHelpTheme() {
    const phase = helpDemo.dataset.phase || 'work';
    const color = cfg.colors[phase] || cfg.colors.work;
    helpDemo.style.setProperty('--demo-bg', color);
    helpDemo.style.setProperty('--demo-fg', contrastColor(color));
  }

  /* ------------------------------------------------------------------ *
   *  Ton & Pfeife
   * ------------------------------------------------------------------ */

  function unlockAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!audioCtx) {
      audioCtx = new AudioCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 1;
      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 18;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.002;
      compressor.release.value = 0.2;
      masterGain.connect(compressor);
      compressor.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }

  function tone(freq, duration, { volume = 0.4, delay = 0, type = 'triangle', endFreq = 0 } = {}) {
    if (!cfg.sound || !audioCtx || !masterGain) return;
    const start = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  // Schiedsrichter-Pfeife: hoher Sinuston mit Vibrato und Tremolo.
  function whistle({ delay = 0, duration = 0.5, volume = 0.62, base = 2450 } = {}) {
    if (!cfg.sound || !audioCtx || !masterGain) return;
    const start = audioCtx.currentTime + delay;

    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, start);

    const vibrato = audioCtx.createOscillator();
    vibrato.type = 'sine';
    vibrato.frequency.value = 33;
    const vibratoGain = audioCtx.createGain();
    vibratoGain.gain.value = 150;
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
    gain.gain.setValueAtTime(volume, start + Math.max(0.03, duration - 0.07));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    const tremolo = audioCtx.createOscillator();
    tremolo.type = 'sine';
    tremolo.frequency.value = 30;
    const tremoloGain = audioCtx.createGain();
    tremoloGain.gain.value = volume * 0.3;
    tremolo.connect(tremoloGain);
    tremoloGain.connect(gain.gain);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(start);
    vibrato.start(start);
    tremolo.start(start);
    osc.stop(start + duration + 0.03);
    vibrato.stop(start + duration + 0.03);
    tremolo.stop(start + duration + 0.03);
  }

  // Ring-/Boxglocke: mehrere inharmonische Partialtöne, drei Schläge.
  function bellStrike(delay, volume = 0.42) {
    if (!cfg.sound || !audioCtx || !masterGain) return;
    const start = audioCtx.currentTime + delay;
    const partials = [
      [1046, 1],
      [1568, 0.72],
      [2093, 0.52],
      [2637, 0.4],
      [3136, 0.28],
      [3920, 0.16],
    ];
    for (const [freq, amount] of partials) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume * amount, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.45);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(start);
      osc.stop(start + 1.5);
    }
  }

  function buzz(pattern) {
    if (cfg.vibration && canVibrate) navigator.vibrate(pattern);
  }

  /* ------------------------------------------------------------------ *
   *  Sprachansage & Stimmen
   * ------------------------------------------------------------------ */

  const FEMALE_HINTS = /\b(female|woman|frau|weiblich|sabine|anna|maria|helena|zira|hazel|samantha|karen|moira|tessa|fiona|am[eé]lie|audrey|denise|virginia|susan|linda|emma|sara|maja|katja|milena|yelena|irina|daria)\b/i;
  const MALE_HINTS = /\b(male|man|mann|m[aä]nnlich|daniel|thomas|markus|stefan|hans|david|george|alex|fred|ralf|yannick|pavel|dmitri|ivan|maxim|artem|ali|farid|ahmad)\b/i;

  function pickVoice() {
    if (!canSpeak) return null;
    let voices = [];
    try {
      voices = speechSynthesis.getVoices();
    } catch {
      return null;
    }
    if (!voices.length) return null;

    const prefix = (LOCALES[cfg.lang] || 'de-DE').slice(0, 2).toLowerCase();
    const byLang = voices.filter((voice) =>
      (voice.lang || '').toLowerCase().replace('_', '-').startsWith(prefix)
    );
    // Keine Stimme in der gewählten Sprache? Dann lieber die Systemstimme passend
    // zur utterance.lang arbeiten lassen, statt fremdsprachig vorzulesen.
    if (!byLang.length) return null;

    let candidates = byLang;

    if (cfg.voiceGender === 'female') {
      const female = byLang.filter((voice) => FEMALE_HINTS.test(voice.name) || FEMALE_HINTS.test(voice.voiceURI || ''));
      if (female.length) candidates = female;
    } else if (cfg.voiceGender === 'male') {
      const male = byLang.filter((voice) => MALE_HINTS.test(voice.name) || MALE_HINTS.test(voice.voiceURI || ''));
      if (male.length) candidates = male;
    }

    return candidates.find((voice) => voice.localService) || candidates[0] || null;
  }

  function speak(text, { rate = 1.05 } = {}) {
    if (!cfg.voice || !canSpeak || !text) return;
    try {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LOCALES[cfg.lang] || 'de-DE';
      const voice = pickVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || utterance.lang;
      }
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
      whistle({ duration: 0.2, volume: 0.5 });
      whistle({ delay: 0.24, duration: 0.5, volume: 0.62 });
      buzz([90, 60, 130]);
      if (!cfg.voice) return;
      if (run.round === 1) speak(t('spokenGo'));
      else if (run.round === run.totalRounds) speak(t('spokenLast'));
      else speak(t('spokenRound', { n: run.round }));
    } else if (phase === 'rest') {
      whistle({ duration: 0.55, volume: 0.58, base: 2250 });
      buzz([190]);
      speak(t('rest'));
    } else if (phase === 'prepare') {
      tone(660, 0.1, { volume: 0.32 });
      tone(880, 0.14, { volume: 0.34, delay: 0.14 });
      speak(t('prepare'));
    }
  }

  function doneCue() {
    bellStrike(0);
    bellStrike(0.52);
    bellStrike(1.04, 0.46);
    buzz([160, 70, 160, 70, 360]);
    speak(t('spokenDone'));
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
      wakeLock = null;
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
    unlockAudio();
    run = {
      phase: null,
      round: 1,
      totalRounds: cfg.rounds,
      endAt: 0,
      duration: 0,
      paused: false,
      remaining: 0,
    };
    setupView.hidden = true;
    timerView.hidden = false;
    doneOverlay.hidden = true;
    document.body.classList.add('running');
    setPhaseTheme(cfg.prepare > 0 ? 'prepare' : 'work');
    startTicker();
    keepScreenAwake();
    startPhase(cfg.prepare > 0 ? 'prepare' : 'work');
  }

  function startPhase(phase, silent = false) {
    run.phase = phase;
    run.duration = cfg[phase] * 1000;
    run.endAt = Date.now() + run.duration;
    run.paused = false;
    run.remaining = 0;
    lastSecondBeep = null;
    document.body.dataset.phase = phase;
    setPhaseTheme(phase);
    if (!silent) phaseCue(phase);
    render();
  }

  function advancePhase(silent = false) {
    if (!run) return;

    if (run.phase === 'prepare') {
      startPhase('work', silent);
      return;
    }

    if (run.phase === 'work') {
      if (run.round >= run.totalRounds) {
        finishWorkout(silent);
      } else if (cfg.rest > 0) {
        startPhase('rest', silent);
      } else {
        run.round += 1;
        startPhase('work', silent);
      }
      return;
    }

    run.round += 1;
    startPhase('work', silent);
  }

  function addSummaryRow(label, value) {
    const row = document.createElement('div');
    row.className = 'summary-row';
    const left = document.createElement('span');
    left.textContent = label;
    const right = document.createElement('strong');
    right.textContent = value;
    row.append(left, right);
    doneSummary.append(row);
  }

  function finishWorkout(silent = false) {
    if (!run) return;
    const stats = {
      rounds: run.totalRounds,
      work: cfg.work,
      rest: cfg.rest,
      total: sessionTotalSeconds(run.totalRounds),
    };
    run = null;
    stopTicker();
    releaseScreen();
    document.body.dataset.phase = 'done';
    setPhaseTheme('done');
    timeDisplay.textContent = '00:00';
    ring.style.setProperty('--p', 100);
    totalFill.style.width = '100%';
    totalTime.textContent = '00:00';
    if (!silent) doneCue();

    doneSummary.innerHTML = '';
    addSummaryRow(t('rounds'), String(stats.rounds));
    addSummaryRow(t('work'), fmt(stats.work));
    addSummaryRow(t('rest'), fmt(stats.rest));
    addSummaryRow(t('total'), fmt(stats.total));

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
    clearPhaseTheme();
    ring.style.setProperty('--p', 0);
    totalFill.style.width = '0%';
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
      advancePhase(guard > 0);
      guard += 1;
    }
    if (!run) return;

    const remaining = run.endAt - Date.now();
    const seconds = Math.ceil(remaining / 1000);
    if (seconds <= 3 && seconds >= 1) {
      const key = `${run.phase}:${run.round}:${seconds}`;
      if (lastSecondBeep !== key) {
        lastSecondBeep = key;
        tone(seconds === 1 ? 1175 : 740, 0.09, { volume: 0.4 });
        buzz(25);
        if ((run.phase === 'prepare' || run.phase === 'rest') && cfg.voice) {
          speak(String(seconds), { rate: 1 });
        }
      }
    }

    render();
  }

  function remainingTotalMs(current) {
    const work = cfg.work * 1000;
    const rest = cfg.rest * 1000;
    const rounds = current.totalRounds;
    const now = current.paused ? current.remaining : Math.max(0, current.endAt - Date.now());

    if (current.phase === 'prepare') {
      return now + rounds * work + Math.max(0, rounds - 1) * rest;
    }
    if (current.phase === 'work') {
      return now + (rounds - current.round) * (work + rest);
    }
    if (current.phase === 'rest') {
      return now + (rounds - current.round) * work + Math.max(0, rounds - current.round - 1) * rest;
    }
    return 0;
  }

  function render() {
    if (!run) return;
    const remaining = Math.max(0, run.endAt - Date.now());
    timeDisplay.textContent = fmt(remaining / 1000);
    phaseLabel.textContent = t(run.phase);
    roundLabel.textContent = `${t('round')} ${run.round} / ${run.totalRounds}`;
    lastRoundBadge.hidden = !(run.phase === 'work' && run.round === run.totalRounds);

    const progress = run.duration ? 1 - remaining / run.duration : 1;
    ring.style.setProperty('--p', (clamp(progress, 0, 1) * 100).toFixed(2));

    const totalMs = sessionTotalSeconds(run.totalRounds) * 1000;
    const leftMs = remainingTotalMs(run);
    const elapsed = clamp(totalMs - leftMs, 0, totalMs);
    totalFill.style.width = (totalMs ? (elapsed / totalMs) * 100 : 0).toFixed(2) + '%';
    totalElapsed.textContent = fmt(Math.floor(elapsed / 1000));
    totalTime.textContent = fmt(leftMs / 1000);

    pauseBtn.textContent = run.paused ? t('resume') : t('pause');
    addRoundBtn.disabled = run.totalRounds >= 99;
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
    advancePhase();
  }

  function addRound() {
    if (!run || run.totalRounds >= 99) return;
    run.totalRounds += 1;
    tone(880, 0.08, { volume: 0.35 });
    tone(1175, 0.1, { volume: 0.35, delay: 0.09 });
    buzz(40);
    speak(t('extraRound'));
    render();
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
      remove.setAttribute('aria-label', t('deleteConfirm', { name: preset.name }));
      remove.textContent = '×';

      chip.append(load, remove);
      customPresetsEl.append(chip);
    }
  }

  function syncSetup() {
    for (const key of ['prepare', 'work', 'rest']) {
      outputs[key].value = fmt(cfg[key]);
    }
    outputs.rounds.value = String(cfg.rounds);
    setupTotal.textContent = fmt(sessionTotalSeconds(cfg.rounds));

    presets.querySelectorAll('.preset').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === cfg.mode);
    });

    renderCustomPresets();

    soundToggle.checked = cfg.sound;
    voiceToggle.checked = cfg.voice;
    voiceGender.value = cfg.voiceGender;
    voiceGenderRow.hidden = !canSpeak;
    voiceToggle.closest('.row').hidden = !canSpeak;
    vibrationToggle.checked = cfg.vibration;
    vibrationRow.hidden = !canVibrate;
    langSelect.value = cfg.lang;
    donateToggle.checked = cfg.donate;
    startDonate.hidden = !cfg.donate;
    for (const key of COLOR_KEYS) colorInputs[key].value = cfg.colors[key];

    installRow.hidden = isStandalone;
    shareRow.hidden = !isShareable;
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

    if (text.includes(':')) {
      const parts = text.split(':');
      if (parts.length !== 2) return null;
      if (!/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) return null;
      return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    }

    if (!/^\d+$/.test(text)) return null;
    if (text.length <= 2) return parseInt(text, 10);

    // "300" als Uhrzeit lesen (3:00). Ist der Sekundenteil > 59, alles als Sekunden deuten (180 -> 3:00).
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
      if (!confirm(t('deleteConfirm', { name: preset.name }))) return;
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
    const name = value || `${t('template')} ${customPresets.length + 1}`;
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

  /* ------------------------------------------------------------------ *
   *  Einstellungs-Oberfläche
   * ------------------------------------------------------------------ */

  function openSettings() {
    if (settingsOpen) return;
    settingsOpen = true;
    settingsView.hidden = false;
    document.body.classList.add('settings-open');
    settingsBack.focus({ preventScroll: true });
  }

  function closeSettings() {
    if (!settingsOpen) return;
    settingsOpen = false;
    settingsView.hidden = true;
    document.body.classList.remove('settings-open');
    settingsBtn.focus({ preventScroll: true });
  }

  settingsBtn.addEventListener('click', openSettings);
  // Manche Mobilbrowser verschlucken den click nach einem leichten Wischen.
  settingsBtn.addEventListener('pointerup', (event) => {
    if (event.pointerType === 'mouse') return;
    event.preventDefault();
    openSettings();
  });
  settingsBack.addEventListener('click', closeSettings);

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
      speak(t('voiceOn'));
    } else {
      stopSpeech();
    }
  });

  voiceGender.addEventListener('change', () => {
    cfg.voiceGender = voiceGender.value;
    saveSettings();
    if (cfg.voice) speak(t('voiceOn'));
  });

  vibrationToggle.addEventListener('change', () => {
    cfg.vibration = vibrationToggle.checked;
    saveSettings();
  });

  langSelect.addEventListener('change', () => {
    cfg.lang = I18N[langSelect.value] ? langSelect.value : 'de';
    saveSettings();
    applyLanguage();
    speak(t('voiceOn'));
  });

  donateToggle.addEventListener('change', () => {
    cfg.donate = donateToggle.checked;
    saveSettings();
    syncSetup();
  });

  for (const key of COLOR_KEYS) {
    colorInputs[key].addEventListener('input', () => {
      if (!validColor(colorInputs[key].value)) return;
      cfg.colors[key] = colorInputs[key].value;
      saveSettings();
      applyColors();
      updateHelpTheme();
    });
  }

  colorsReset.addEventListener('click', () => {
    cfg.colors = { ...DEFAULT_COLORS };
    saveSettings();
    applyColors();
    for (const key of COLOR_KEYS) colorInputs[key].value = cfg.colors[key];
    updateHelpTheme();
  });

  logoPick.addEventListener('click', () => logoInput.click());

  logoInput.addEventListener('change', async () => {
    const file = logoInput.files && logoInput.files[0];
    logoInput.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert(t('alertImage'));
      return;
    }
    try {
      const data = await makeLogoDataUrl(file);
      localStorage.setItem(LOGO_KEY, data);
      logoData = data;
      await applyLogo();
    } catch {
      alert(t('alertLogo'));
    }
  });

  logoClear.addEventListener('click', async () => {
    try {
      localStorage.removeItem(LOGO_KEY);
    } catch {
      /* ignorieren */
    }
    logoData = null;
    await applyLogo();
  });

  /* ------------------------------------------------------------------ *
   *  Sprache anwenden
   * ------------------------------------------------------------------ */

  function applyLanguage() {
    const lang = I18N[cfg.lang] ? cfg.lang : 'de';
    document.documentElement.lang = LOCALES[lang];
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.title = `MattenTakt – ${t('tagline')}`;

    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((element) => {
      element.setAttribute('placeholder', t(element.dataset.i18nPh));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      element.setAttribute('aria-label', t(element.dataset.i18nAria));
      element.setAttribute('title', t(element.dataset.i18nAria));
    });

    langSelect.value = lang;
    syncSetup();

    if (run) render();
    if (!helpOverlay.hidden) {
      helpPhase.textContent = t(helpDemo.dataset.phase || 'work');
      helpRound.textContent = `${t('round')} 1 / 5`;
      updateHelpTheme();
    }
  }

  /* ------------------------------------------------------------------ *
   *  Timer-Bedienung
   * ------------------------------------------------------------------ */

  startBtn.addEventListener('click', startWorkout);
  pauseBtn.addEventListener('click', togglePause);
  skipBtn.addEventListener('click', skipPhase);
  addRoundBtn.addEventListener('click', addRound);
  stopBtn.addEventListener('click', resetToSetup);
  doneBack.addEventListener('click', resetToSetup);

  /* ------------------------------------------------------------------ *
   *  App teilen
   * ------------------------------------------------------------------ */

  const shareableUrl = location.href.split('#')[0];
  const isShareable =
    location.protocol === 'https:' &&
    !/^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)$/i.test(location.hostname);

  shareBtn.addEventListener('click', async () => {
    const text = `MattenTakt – ${t('tagline')}: ${shareableUrl}`;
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

    helpDemo.dataset.phase = 'work';
    helpPhase.textContent = t('work');
    helpTime.textContent = '00:30';
    helpRound.textContent = `${t('round')} 1 / 5`;
    helpRing.style.setProperty('--p', 0);
    updateHelpTheme();

    if (helpReducedMotion) return;

    let index = 0;
    let stepStart = Date.now();

    const renderStep = () => {
      const step = HELP_STEPS[index];
      const elapsed = Date.now() - stepStart;
      const ratio = Math.min(1, elapsed / step.real);

      helpDemo.dataset.phase = step.phase;
      helpPhase.textContent = t(step.phase);
      helpTime.textContent = fmt(step.seconds * (1 - ratio));
      helpRing.style.setProperty('--p', (ratio * 100).toFixed(2));
      helpRound.textContent = `${t('round')} 1 / 5`;
      updateHelpTheme();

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
    const target = event.target;
    const typing = target && target.closest && target.closest('input, select, textarea');

    if (!helpOverlay.hidden) {
      if (event.code === 'Escape') {
        event.preventDefault();
        closeHelp();
      }
      return;
    }

    if (settingsOpen) {
      if (event.code === 'Escape') {
        event.preventDefault();
        closeSettings();
      }
      return;
    }

    if (typing) return;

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
      return;
    }
    if ((event.key === '+' || event.key === '=') && running) {
      event.preventDefault();
      addRound();
    }
  });

  /* ------------------------------------------------------------------ *
   *  Installation (PWA) & Service Worker
   * ------------------------------------------------------------------ */

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstall = event;
    installRow.hidden = false;
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstall) {
      alert(t(isIOS ? 'installIos' : 'installAndroid'));
      return;
    }
    deferredInstall.prompt();
    try {
      await deferredInstall.userChoice;
    } catch {
      /* ignorieren */
    }
    deferredInstall = null;
    installRow.hidden = true;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstall = null;
    installRow.hidden = true;
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
    });

    // Nach einem Update einmal neu laden, damit die neue Version sicher aktiv ist.
    let reloadingForUpdate = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadingForUpdate || !navigator.serviceWorker.controller) return;
      reloadingForUpdate = true;
      location.reload();
    });
  }

  /* ------------------------------------------------------------------ *
   *  Start
   * ------------------------------------------------------------------ */

  iosHint.hidden = !(isIOS && !isStandalone);

  applyColors();
  applyLanguage();
  applyLogo();
})();
